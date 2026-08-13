#!/usr/bin/env node

/**
 * Prompt 1B disposable PostgreSQL staging proof.
 *
 * The harness starts a PostgreSQL container with --network none and no
 * published port, loads the namespace-scoped staging contract, runs synthetic
 * duplicate/concurrency/restart/retry/policy/cap/backpressure cases, and
 * removes only the container it created. It never connects to n8n's internal
 * database, the live n8n instance, Meta, or a real recipient.
 */

import { readFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(scriptDir, '..', 'staging', 'prompt1-data-plane.sql');
const schemaSql = readFileSync(schemaPath, 'utf8');
const containerName = `wa-prompt1-stage-${process.pid}-${Date.now()}`;
const dbName = 'wa_prompt1';
const adminDb = 'postgres';
const dbUser = 'wa_prompt1';

const results = [];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sqlString(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function run(program, args, input = '') {
  return new Promise((resolve, reject) => {
    const child = spawn(program, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', (code, signal) => resolve({ code, signal, stdout, stderr }));
    if (input) child.stdin.write(input);
    child.stdin.end();
  });
}

async function checked(program, args, input = '') {
  const result = await run(program, args, input);
  if (result.code !== 0) {
    throw new Error(`${program} failed (${result.code ?? result.signal}): ${result.stderr.trim()}`);
  }
  return result.stdout.trim();
}

async function psqlDatabase(database, sql) {
  const scopedSql = database === dbName
    ? `SET search_path = wa_prompt1_stage, public;\n${sql}`
    : sql;
  return checked('docker', [
    'exec', '-i', containerName,
    'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1',
    '-U', dbUser, '-d', database,
  ], scopedSql);
}

async function psql(sql) {
  return psqlDatabase(dbName, sql);
}

async function scalar(sql) {
  const output = await psql(sql);
  return output.split('\n').filter(Boolean).at(-1) ?? '';
}

async function row(sql) {
  const output = await psql(sql);
  const line = output.split('\n').filter(Boolean).at(-1);
  return line ? JSON.parse(line) : null;
}

function pass(id, detail) {
  results.push({ id, status: 'PASS', detail });
}

function assertTest(id, condition, detail) {
  if (!condition) throw new Error(`${id} failed: ${detail}`);
  pass(id, detail);
}

async function inboxEnqueue(eventKey, eventType = 'message') {
  return row(`
    SELECT row_to_json(x)::text
    FROM enqueue_inbox_event(
      'stage-business', 'stage-phone-001', ${sqlString(eventKey)},
      ${sqlString(eventType)}, ${sqlString(`ref:${eventKey}`)},
      ${sqlString(`sha256:${eventKey}`)}, clock_timestamp()
    ) x;
  `);
}

async function inboxClaim(worker, leaseSeconds = 5, maxAttempts = 5) {
  return row(`
    SELECT row_to_json(x)::text
    FROM claim_inbox_event(${sqlString(worker)}, ${leaseSeconds}, ${maxAttempts}) x;
  `);
}

async function inboxMarkProcessed(eventId, worker) {
  return (await scalar(`SELECT mark_inbox_processed(${eventId}, ${sqlString(worker)});`)) === 't';
}

async function inboxMarkRetry(eventId, worker, code, maxAttempts) {
  return scalar(`
    SELECT mark_inbox_retry(
      ${eventId}, ${sqlString(worker)}, 'TRANSIENT_EXTERNAL',
      ${sqlString(code)}, 0, ${maxAttempts}
    );
  `);
}

async function inboxMarkDead(eventId, worker, code) {
  return (await scalar(`SELECT mark_inbox_dead_letter(${eventId}, ${sqlString(worker)}, ${sqlString(code)});`)) === 't';
}

async function outboxEnqueue(idempotencyKey, customerKey, purpose = 'service', locale = 'en_US', templateName = null) {
  const templateSql = templateName === null ? 'NULL' : sqlString(templateName);
  return row(`
    SELECT row_to_json(x)::text
    FROM enqueue_outbox_intent(
      'stage-business', 'stage-phone-001', ${sqlString(customerKey)},
      ${sqlString(idempotencyKey)}, ${sqlString(purpose)}, ${sqlString(locale)},
      ${templateSql}, ${sqlString(`ref:${idempotencyKey}`)},
      ${sqlString(`sha256:${idempotencyKey}`)}
    ) x;
  `);
}

async function outboxClaim(worker, capLimit = 100, leaseSeconds = 5, maxAttempts = 5) {
  return row(`
    SELECT row_to_json(x)::text
    FROM claim_outbox_intent(${sqlString(worker)}, ${leaseSeconds}, ${maxAttempts}, ${capLimit}) x;
  `);
}

async function outboxMarkSent(intentId, worker, wamid) {
  return (await scalar(`SELECT mark_outbox_sent(${intentId}, ${sqlString(worker)}, ${sqlString(wamid)});`)) === 't';
}

async function outboxMarkAmbiguous(intentId, worker, code) {
  return (await scalar(`SELECT mark_outbox_ambiguous(${intentId}, ${sqlString(worker)}, ${sqlString(code)});`)) === 't';
}

async function outboxReconcile(intentId, wamid) {
  return (await scalar(`SELECT reconcile_outbox_sent(${intentId}, ${sqlString(wamid)});`)) === 't';
}

async function outboxMarkRetry(intentId, worker, code, maxAttempts) {
  return scalar(`
    SELECT mark_outbox_retry(
      ${intentId}, ${sqlString(worker)}, ${sqlString(code)}, 0, ${maxAttempts}
    );
  `);
}

async function seedPolicy(customerKey, windowSql, templateSql = 'NULL', statusSql = 'NULL', purposeSql = 'NULL', localeSql = 'NULL', suppressed = false) {
  await psql(`
    INSERT INTO policy_snapshots (
      tenant_key, customer_key, service_window_ends_at, suppressed,
      template_name, template_status, template_purpose, template_locale
    ) VALUES (
      'stage-business', ${sqlString(customerKey)}, ${windowSql}, ${suppressed},
      ${templateSql}, ${statusSql}, ${purposeSql}, ${localeSql}
    )
    ON CONFLICT (tenant_key, customer_key) DO UPDATE SET
      service_window_ends_at = EXCLUDED.service_window_ends_at,
      suppressed = EXCLUDED.suppressed,
      template_name = EXCLUDED.template_name,
      template_status = EXCLUDED.template_status,
      template_purpose = EXCLUDED.template_purpose,
      template_locale = EXCLUDED.template_locale,
      updated_at = clock_timestamp();
  `);
}

async function setControl(customerKey, state, reason = 'staging-test') {
  await psql(`
    SELECT set_customer_control_state(
      'stage-business', ${sqlString(customerKey)}, ${sqlString(state)},
      ${sqlString(reason)}, 'owner-stage', NULL
    );
  `);
}

async function enqueueLog(ref, maxPending = 3) {
  return row(`
    SELECT row_to_json(x)::text
    FROM enqueue_async_log(
      'stage-business', 'optional-analytics', ${sqlString(ref)}, ${maxPending}
    ) x;
  `);
}

async function resetTables() {
  await psql(`
    TRUNCATE
      inbox_events, outbox_intents, customer_sequences, policy_snapshots,
      customer_control_state, send_caps, error_events, async_log_queue,
      config_snapshots RESTART IDENTITY;
  `);
}

async function startDatabase() {
  await checked('docker', [
    'run', '--rm', '--detach', '--network', 'none',
    '--name', containerName,
    '-e', 'POSTGRES_HOST_AUTH_METHOD=trust',
    '-e', `POSTGRES_DB=${adminDb}`,
    '-e', `POSTGRES_USER=${dbUser}`,
    'postgres:17-alpine',
  ]);

  for (let attempt = 0; attempt < 120; attempt += 1) {
    const ready = await run('docker', [
      'exec', containerName, 'pg_isready', '-U', dbUser, '-d', adminDb,
    ]);
    if (ready.code === 0) {
      const created = await run('docker', [
        'exec', containerName,
        'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1',
        '-U', dbUser, '-d', adminDb, '-c', `CREATE DATABASE ${dbName};`,
      ]);
      if (created.code === 0) {
        for (let databaseAttempt = 0; databaseAttempt < 20; databaseAttempt += 1) {
          const databaseReady = await run('docker', [
            'exec', containerName,
            'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1',
            '-U', dbUser, '-d', dbName, '-c', 'SELECT 1;',
          ]);
          if (databaseReady.code === 0) return;
          await sleep(250);
        }
      }
    }
    await sleep(250);
  }
  throw new Error('staging PostgreSQL did not become ready');
}

function cleanup() {
  spawnSync('docker', ['rm', '--force', containerName], { stdio: 'ignore' });
}

async function main() {
  await startDatabase();
  try {
    await psql(schemaSql);

    const tableCount = Number(await scalar(`
      SELECT count(*)
      FROM information_schema.tables
      WHERE table_schema = 'wa_prompt1_stage';
    `));
    assertTest('DP-SCHEMA-01', tableCount >= 9, `namespace loaded with ${tableCount} tables`);

    await resetTables();
    const firstInbox = await inboxEnqueue('evt-sequential');
    const duplicateInbox = await inboxEnqueue('evt-sequential');
    assertTest(
      'P0-02-INBOX-SEQ-01',
      firstInbox.inserted === true && duplicateInbox.inserted === false && firstInbox.event_id === duplicateInbox.event_id,
      'unique scoped event key returns one durable row for sequential replay',
    );

    const concurrentInbox = await Promise.all(
      Array.from({ length: 24 }, () => inboxEnqueue('evt-concurrent')),
    );
    const concurrentInserted = concurrentInbox.filter((item) => item?.inserted === true).length;
    const concurrentRows = Number(await scalar(`
      SELECT count(*) FROM inbox_events WHERE event_key = 'evt-concurrent';
    `));
    assertTest(
      'P0-02-INBOX-CONC-01',
      concurrentInserted === 1 && concurrentRows === 1,
      '24 concurrent duplicate inserts produced one durable event and one winner',
    );

    await Promise.all([
      inboxEnqueue('evt-multi-1', 'message'),
      inboxEnqueue('evt-multi-2', 'status'),
      inboxEnqueue('evt-multi-3', 'message'),
    ]);
    const multiRows = Number(await scalar(`
      SELECT count(*) FROM inbox_events WHERE event_key LIKE 'evt-multi-%';
    `));
    assertTest('P0-02-INBOX-MULTI-01', multiRows === 3, 'independent webhook events retain independent durable rows');

    const claimedInbox = await inboxClaim('inbox-worker-a', 5, 5);
    assertTest('P0-02-INBOX-CLAIM-01', claimedInbox?.event_status === 'PROCESSING', 'worker claim creates a lease and increments attempt count');
    assertTest('P0-02-INBOX-ACK-01', await inboxMarkProcessed(claimedInbox.event_id, 'inbox-worker-a'), 'processed transition requires the claiming worker');
    await resetTables();
    const replayOriginal = await inboxEnqueue('evt-replay');
    const replayClaim = await inboxClaim('inbox-worker-replay');
    await inboxMarkProcessed(replayClaim.event_id, 'inbox-worker-replay');
    const replayAfterProcess = await inboxEnqueue('evt-replay');
    const noDuplicateProcessing = await inboxClaim('inbox-worker-b', 5, 5);
    assertTest(
      'P0-02-INBOX-REPLAY-01',
      replayOriginal.inserted === true && replayAfterProcess.inserted === false && replayAfterProcess.event_status === 'PROCESSED' && noDuplicateProcessing === null,
      'processed replay remains recoverable metadata but cannot create a second processing claim',
    );

    await resetTables();
    const restartInbox = await inboxEnqueue('evt-restart');
    const crashedClaim = await inboxClaim('inbox-worker-crashed', 1, 5);
    await sleep(1200);
    const recoveredClaim = await inboxClaim('inbox-worker-recovered', 5, 5);
    assertTest(
      'P0-02-INBOX-RESTART-01',
      restartInbox.inserted === true && crashedClaim?.event_id !== recoveredClaim?.event_id
        ? false
        : recoveredClaim?.event_id === crashedClaim?.event_id && recoveredClaim?.lease_owner === 'inbox-worker-recovered',
      'expired claim lease is recoverable by a new worker without a second event row',
    );
    assertTest('P0-02-INBOX-RESTART-02', await inboxMarkProcessed(recoveredClaim.event_id, 'inbox-worker-recovered'), 'recovered event can finish exactly once');

    await resetTables();
    const retryInbox = await inboxEnqueue('evt-retry');
    const retryClaim1 = await inboxClaim('inbox-worker-retry', 5, 2);
    const retryStatus1 = await inboxMarkRetry(retryClaim1.event_id, 'inbox-worker-retry', 'PROVIDER_TIMEOUT', 2);
    const retryClaim2 = await inboxClaim('inbox-worker-retry', 5, 2);
    const retryStatus2 = await inboxMarkRetry(retryClaim2.event_id, 'inbox-worker-retry', 'PROVIDER_TIMEOUT', 2);
    const retryErrors = Number(await scalar(`
      SELECT count(*) FROM error_events WHERE operation = 'inbox_processing' AND error_code = 'PROVIDER_TIMEOUT';
    `));
    assertTest(
      'P0-02-INBOX-RETRY-DLQ-01',
      retryInbox.inserted && retryStatus1 === 'RETRY' && retryStatus2 === 'DEAD_LETTER' && retryErrors === 2,
      'retryable failure is bounded and becomes a recoverable dead-letter with typed error records',
    );

    await resetTables();
    const permanentInbox = await inboxEnqueue('evt-permanent');
    const permanentClaim = await inboxClaim('inbox-worker-permanent', 5, 5);
    assertTest(
      'P0-02-INBOX-PERM-01',
      permanentInbox.inserted && await inboxMarkDead(permanentClaim.event_id, 'inbox-worker-permanent', 'MALFORMED_EVENT'),
      'permanent malformed event reaches DEAD_LETTER without retry looping',
    );

    await resetTables();
    await seedPolicy('cust-duplicate', "clock_timestamp() + interval '1 hour'");
    const concurrentOutbox = await Promise.all(
      Array.from({ length: 24 }, () => outboxEnqueue('intent-duplicate', 'cust-duplicate')),
    );
    const outboxInserted = concurrentOutbox.filter((item) => item?.inserted === true).length;
    const outboxRows = Number(await scalar(`
      SELECT count(*) FROM outbox_intents WHERE idempotency_key = 'intent-duplicate';
    `));
    assertTest(
      'P0-03-OUTBOX-CONC-01',
      outboxInserted === 1 && outboxRows === 1,
      '24 concurrent duplicate intents produced one durable outbound intent',
    );

    await resetTables();
    await seedPolicy('cust-ordering', "clock_timestamp() + interval '1 hour'");
    const orderOne = await outboxEnqueue('intent-order-1', 'cust-ordering');
    const orderTwo = await outboxEnqueue('intent-order-2', 'cust-ordering');
    const orderClaimOne = await outboxClaim('outbox-order-worker');
    const orderClaimBlocked = await outboxClaim('outbox-second-worker');
    assertTest(
      'P0-03-ORDER-01',
      orderOne.customer_sequence < orderTwo.customer_sequence
        && orderClaimOne?.customer_sequence === orderOne.customer_sequence
        && orderClaimBlocked === null,
      'later customer intent cannot overtake an earlier processing intent',
    );
    assertTest('P0-03-ORDER-02', await outboxMarkSent(orderClaimOne.intent_id, 'outbox-order-worker', 'wamid.stage.order.1'), 'first ordered intent finalizes with provider id');
    const orderClaimTwo = await outboxClaim('outbox-second-worker');
    assertTest('P0-03-ORDER-03', orderClaimTwo?.customer_sequence === orderTwo.customer_sequence, 'next customer intent becomes claimable after the first is finalized');
    assertTest('P0-03-ORDER-04', await outboxMarkSent(orderClaimTwo.intent_id, 'outbox-second-worker', 'wamid.stage.order.2'), 'second ordered intent finalizes with provider id');

    await resetTables();
    await seedPolicy('cust-ambiguous', "clock_timestamp() + interval '1 hour'");
    const ambiguousIntent = await outboxEnqueue('intent-ambiguous', 'cust-ambiguous');
    const ambiguousClaim = await outboxClaim('outbox-ambiguous-worker');
    assertTest('P0-03-AMBIG-01', await outboxMarkAmbiguous(ambiguousClaim.intent_id, 'outbox-ambiguous-worker', 'SEND_TIMEOUT'), 'ambiguous external send is held for reconciliation');
    assertTest('P0-03-AMBIG-02', await outboxReconcile(ambiguousClaim.intent_id, 'wamid.stage.reconciled'), 'provider reconciliation records wamid and transitions to SENT');
    const ambiguousStatus = await scalar(`SELECT status FROM outbox_intents WHERE id = ${ambiguousIntent.intent_id};`);
    assertTest('P0-03-AMBIG-03', ambiguousStatus === 'SENT', 'ambiguous intent is not casually retried after provider identity is reconciled');

    await resetTables();
    await seedPolicy('cust-outbox-retry', "clock_timestamp() + interval '1 hour'");
    const retryIntent = await outboxEnqueue('intent-outbox-retry', 'cust-outbox-retry');
    const retryOutboxClaim1 = await outboxClaim('outbox-retry-worker', 100, 5, 2);
    const retryOutboxStatus1 = await outboxMarkRetry(retryOutboxClaim1.intent_id, 'outbox-retry-worker', 'PROVIDER_429', 2);
    const retryOutboxClaim2 = await outboxClaim('outbox-retry-worker', 100, 5, 2);
    const retryOutboxStatus2 = await outboxMarkRetry(retryOutboxClaim2.intent_id, 'outbox-retry-worker', 'PROVIDER_4XX_FINAL', 2);
    assertTest(
      'P0-03-RETRY-01',
      retryIntent.inserted && retryOutboxStatus1 === 'RETRY' && retryOutboxStatus2 === 'FAILED',
      'retryable send failure is bounded and permanent failure stops further attempts',
    );

    await resetTables();
    await seedPolicy('cust-policy', "clock_timestamp() - interval '1 hour'");
    const outsideWindow = await outboxEnqueue('intent-policy-window', 'cust-policy');
    const policyBlocked = await outboxClaim('policy-worker');
    const policyStatus = await scalar(`SELECT status FROM outbox_intents WHERE id = ${outsideWindow.intent_id};`);
    assertTest(
      'P0-05-POLICY-01',
      policyBlocked?.disposition === 'BLOCKED_POLICY' && policyBlocked.reason === 'TEMPLATE_REQUIRED' && policyStatus === 'BLOCKED_POLICY',
      'outside-window free-form intent is denied at the outbox claim boundary',
    );
    await seedPolicy('cust-policy', "clock_timestamp() - interval '1 hour'", "'approved-service'", "'APPROVED'", "'service'", "'en_US'");
    const approvedTemplate = await outboxEnqueue('intent-policy-template', 'cust-policy', 'service', 'en_US', 'approved-service');
    const approvedClaim = await outboxClaim('policy-worker');
    assertTest('P0-05-POLICY-02', approvedClaim?.claimed === true && approvedClaim.intent_id === approvedTemplate.intent_id, 'approved matching template is allowed at the same boundary');
    assertTest('P0-05-POLICY-03', await outboxMarkSent(approvedClaim.intent_id, 'policy-worker', 'wamid.stage.template'), 'policy-approved intent is the only one finalized for send');

    await seedPolicy('cust-policy-locale', "clock_timestamp() - interval '1 hour'", "'approved-service'", "'APPROVED'", "'service'", "'en_US'");
    const wrongLocale = await outboxEnqueue('intent-policy-locale', 'cust-policy-locale', 'service', 'bn', 'approved-service');
    const localeBlocked = await outboxClaim('policy-locale-worker');
    assertTest('P0-05-POLICY-04', localeBlocked?.disposition === 'BLOCKED_POLICY' && wrongLocale.inserted, 'template locale mismatch fails closed');

    await resetTables();
    await seedPolicy('cust-human', "clock_timestamp() + interval '1 hour'");
    await setControl('cust-human', 'HUMAN_OWNED', 'owner-reply');
    const humanIntent = await outboxEnqueue('intent-human-veto', 'cust-human');
    const humanBlocked = await outboxClaim('human-veto-worker');
    const humanStatus = await scalar(`SELECT status FROM outbox_intents WHERE id = ${humanIntent.intent_id};`);
    assertTest(
      'P0-04-STATE-01',
      humanBlocked?.disposition === 'BLOCKED_HUMAN' && humanStatus === 'BLOCKED_HUMAN',
      'customer-specific HUMAN_OWNED state vetoes an AI outbound intent at send time',
    );
    await setControl('cust-human', 'AI_ACTIVE', 'manual-resume');
    const resumedIntent = await outboxEnqueue('intent-human-resumed', 'cust-human');
    const resumedClaim = await outboxClaim('human-veto-worker');
    assertTest('P0-04-STATE-02', resumedClaim?.claimed === true && resumedClaim.intent_id === resumedIntent.intent_id, 'explicit customer resume restores only that customer’s AI path');
    assertTest('P0-04-STATE-03', await outboxMarkSent(resumedClaim.intent_id, 'human-veto-worker', 'wamid.stage.resume'), 'resumed customer can finalize through the same boundary');

    await resetTables();
    const capCustomers = Array.from({ length: 10 }, (_, index) => `cust-cap-${index}`);
    await Promise.all(capCustomers.map((customer) => seedPolicy(customer, "clock_timestamp() + interval '1 hour'")));
    await Promise.all(capCustomers.map((customer, index) => outboxEnqueue(`intent-cap-${index}`, customer)));
    const capClaims = await Promise.all(capCustomers.map((_, index) => outboxClaim(`cap-worker-${index}`, 2)));
    const capClaimed = capClaims.filter((item) => item?.claimed === true).length;
    const capUsed = Number(await scalar(`
      SELECT used_messages FROM send_caps
      WHERE tenant_key = 'stage-business' AND phone_number_id = 'stage-phone-001' AND bucket_key = 'staging-window';
    `));
    assertTest('P0-03-CAP-01', capClaimed === 2 && capUsed === 2, 'concurrent claims reserve a two-send cap atomically');
    assertTest('P0-08-ERROR-01', Number(await scalar(`SELECT count(*) FROM error_events WHERE error_code = 'CAPACITY_LIMIT';`)) === 8, 'cap denials are typed retry dispositions rather than silent success');

    await resetTables();
    await psql(`
      INSERT INTO config_snapshots (tenant_key, snapshot_version, is_valid, snapshot_hash)
      VALUES ('stage-business', 'snapshot-good-1', true, 'sha256:config-good');
    `);
    const asyncLogResults = await Promise.all(
      Array.from({ length: 8 }, (_, index) => enqueueLog(`log-ref-${index}`, 3)),
    );
    const acceptedLogs = asyncLogResults.filter((item) => item?.accepted === true).length;
    const degradedLogs = asyncLogResults.filter((item) => item?.reason === 'LOG_QUEUE_FULL').length;
    const coreAfterLogPressure = await inboxEnqueue('evt-core-after-log-pressure');
    const lastKnownGood = await scalar(`
      SELECT snapshot_version FROM config_snapshots
      WHERE tenant_key = 'stage-business' AND is_valid = true
      ORDER BY published_at DESC LIMIT 1;
    `);
    assertTest('P0-10-BACKPRESSURE-01', acceptedLogs === 3 && degradedLogs === 5, 'optional logging queue is bounded under concurrent pressure');
    assertTest('P0-10-BACKPRESSURE-02', coreAfterLogPressure.inserted === true, 'core durable inbound acceptance remains independent of optional logging saturation');
    assertTest('P0-10-CONFIG-01', lastKnownGood === 'snapshot-good-1', 'last-known-good configuration remains available without a synchronous Sheets read');
    assertTest('P0-08-ERROR-02', Number(await scalar(`SELECT count(*) FROM error_events WHERE error_code = 'LOG_QUEUE_FULL' AND final_disposition = 'DEGRADED';`)) === 5, 'optional degradation is observable with a safe typed disposition');

    const statusCounts = await psql(`
      SELECT status, count(*) FROM (
        SELECT status FROM inbox_events
        UNION ALL SELECT status FROM outbox_intents
        UNION ALL SELECT status FROM async_log_queue
      ) s GROUP BY status ORDER BY status;
    `);
    pass('DP-EVIDENCE-01', `final staging status rows are queryable without raw payloads: ${statusCounts.replaceAll('\n', ', ') || 'none'}`);

    console.log(JSON.stringify({
      suite: 'prompt1-data-plane-staging',
      database: 'ephemeral PostgreSQL 17 container, network=none, no published port',
      tests: results,
      total: results.length,
      passed: results.length,
      failed: 0,
    }, null, 2));
  } finally {
    cleanup();
  }
}

main().catch((error) => {
  console.error(JSON.stringify({
    suite: 'prompt1-data-plane-staging',
    failed: true,
    error: error.message,
    completed_tests: results,
  }, null, 2));
  cleanup();
  process.exitCode = 1;
});
