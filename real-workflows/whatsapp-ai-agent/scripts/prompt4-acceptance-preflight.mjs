#!/usr/bin/env node

/**
 * Prompt-4 acceptance preflight.
 *
 * CUSTOMER_TEST_WA_ID and ADMIN_WA_ID are optional compatibility overrides.
 * They are never used as the acceptance identity or runtime operator source.
 * The acceptance customer is bound later from the first valid, signed
 * n8n/WhatsApp runtime envelope.
 *
 * Before the first inbound message, an open window returns pass=true with:
 *   identity_binding=PENDING_FIRST_SIGNED_INBOUND
 * This is an intentional pending state, not an identity failure.
 *
 * To bind without persisting a raw runtime envelope, pipe it to this command
 * and provide a state file that will contain fingerprints only:
 *
 *   cat verified-runtime-envelope.json | node prompt4-acceptance-preflight.mjs \
 *     --bind-runtime-envelope - --runtime-state-file /secure/path/state.json
 *
 * The envelope must be produced by the verified RF1 webhook path and include
 * the canonical runtime config snapshot. The script never prints the input.
 */

import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  bindAndCheckRuntimeIdentity,
  evaluateAcceptancePreflight,
  RUNTIME_OPERATOR_DESTINATION_SOURCE,
  sanitizeAcceptanceState,
} from './prompt4-acceptance-identity.mjs';

function option(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? String(process.argv[index + 1] || '') : '';
}

function readJson(path, input = false) {
  const text = input ? readFileSync(0, 'utf8') : readFileSync(resolve(path), 'utf8');
  const parsed = JSON.parse(text);
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
}

function writeSanitizedState(path, state) {
  const target = resolve(path);
  const temporary = `${target}.tmp-${process.pid}`;
  writeFileSync(temporary, `${JSON.stringify(sanitizeAcceptanceState(state), null, 2)}\n`, {
    encoding: 'utf8',
    mode: 0o600,
  });
  renameSync(temporary, target);
}

const statePath = option('--runtime-state-file') || process.env.ACCEPTANCE_RUNTIME_STATE_FILE || '';
let state = {};
if (statePath && existsSync(resolve(statePath))) {
  try {
    state = sanitizeAcceptanceState(readJson(statePath));
  } catch {
    // A malformed prior state must not become an identity or operator bypass.
    state = {};
  }
}

const bindPath = option('--bind-runtime-envelope');
const windowState = sanitizeAcceptanceState({
  ...state,
  window_start_utc: state.window_start_utc || process.env.WINDOW_START_UTC || '',
  window_end_utc: state.window_end_utc || process.env.WINDOW_END_UTC || '',
});
let result;
if (bindPath) {
  if (!statePath) {
    result = {
      pass: false,
      reason: 'ACCEPTANCE_RUNTIME_STATE_TARGET_REQUIRED',
      identity_binding: windowState.identity_binding || 'PENDING_FIRST_SIGNED_INBOUND',
      operator_identity_source: RUNTIME_OPERATOR_DESTINATION_SOURCE,
      operator_destination: windowState.operator_destination_status || 'PENDING_RUNTIME_READ',
      customer_operator_collision: windowState.customer_operator_collision || 'PENDING',
      state_persisted: false,
    };
  } else try {
    const envelope = readJson(bindPath, bindPath === '-');
    const binding = bindAndCheckRuntimeIdentity({
      state: windowState,
      envelope,
      runtimeConfig: envelope.runtime_config,
      now: new Date(),
    });
    state = sanitizeAcceptanceState(binding.state || windowState);
    if (statePath) writeSanitizedState(statePath, state);
    result = {
      pass: binding.ok,
      reason: binding.reason,
      identity_binding: state.identity_binding,
      operator_identity_source: RUNTIME_OPERATOR_DESTINATION_SOURCE,
      operator_destination: state.operator_destination_status,
      customer_operator_collision: state.customer_operator_collision,
      state_persisted: Boolean(statePath),
    };
  } catch {
    result = {
      pass: false,
      reason: 'SIGNED_RUNTIME_ENVELOPE_INVALID',
      identity_binding: windowState.identity_binding || 'PENDING_FIRST_SIGNED_INBOUND',
      operator_identity_source: RUNTIME_OPERATOR_DESTINATION_SOURCE,
      operator_destination: windowState.operator_destination_status || 'PENDING_RUNTIME_READ',
      customer_operator_collision: windowState.customer_operator_collision || 'PENDING',
      state_persisted: false,
    };
  }
} else {
  result = evaluateAcceptancePreflight({ env: process.env, state });
}

// Boolean/status-only output. No identity values, runtime config, or input
// envelope is ever included in the report.
console.log(JSON.stringify(result));
process.exit(result.pass ? 0 : 1);
