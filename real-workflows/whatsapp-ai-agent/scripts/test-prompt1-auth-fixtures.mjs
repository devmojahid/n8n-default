import assert from 'node:assert/strict';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const syntheticAppSecret = 'synthetic-prompt1-app-secret';
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const signatureFor = (bytes) => 'sha256=' + createHmac('sha256', syntheticAppSecret).update(bytes).digest('hex');

function authenticate(rawBytes, header) {
  if (!Buffer.isBuffer(rawBytes) || typeof header !== 'string') return false;
  const prefix = 'sha256=';
  if (!header.startsWith(prefix)) return false;
  const supplied = Buffer.from(header.slice(prefix.length), 'hex');
  const expected = createHmac('sha256', syntheticAppSecret).update(rawBytes).digest();
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

function verifyGet(query, expectedToken) {
  return query['hub.verify_token'] === expectedToken
    ? { status: 200, body: query['hub.challenge'] }
    : { status: 403, body: '' };
}

const fixtures = [
  ['P1-AUTH-01-ASCII', Buffer.from(JSON.stringify({ entry: [{ changes: [{ value: { text: 'hello' } }] }] }), 'utf8')],
  ['P1-AUTH-02-BANGLA', Buffer.from(JSON.stringify({ entry: [{ changes: [{ value: { text: 'হ্যালো' } }] }] }), 'utf8')],
  ['P1-AUTH-03-EMOJI', Buffer.from(JSON.stringify({ entry: [{ changes: [{ value: { text: 'hello 👋🏽' } }] }] }), 'utf8')],
  ['P1-AUTH-04-BANGLA-EMOJI', Buffer.from(JSON.stringify({ entry: [{ changes: [{ value: { text: 'হ্যালো 🌸' } }] }] }), 'utf8')],
  ['P1-AUTH-05-ESCAPED-UNICODE', Buffer.from('{"entry":[{"changes":[{"value":{"text":"\\u09b9\\u09be\\u09b2\\u09cb"}}]}]}', 'utf8')],
  ['P1-AUTH-06-WHITESPACE', Buffer.from('{ "entry" : [ { "changes" : [ { "value" : { "text" : "spaces" } } ] } ] }', 'utf8')],
  ['P1-AUTH-07-CRLF', Buffer.from('{\r\n  "entry": [\r\n    {\r\n      "changes": [\r\n        { "value": { "text": "crlf" } }\r\n      ]\r\n    }\r\n  ]\r\n}\r\n', 'utf8')],
  ['P1-AUTH-08-MULTI-ENTRY-CHANGE', Buffer.from(JSON.stringify({
    entry: [
      { changes: [{ value: { messages: [{ id: 'm-1' }] } }, { value: { messages: [{ id: 'm-2' }] } }] },
      { changes: [{ value: { statuses: [{ id: 's-1' }] } }] }
    ]
  }), 'utf8')]
];

const results = [];
for (const [id, rawBytes] of fixtures) {
  const header = signatureFor(rawBytes);
  assert.equal(authenticate(rawBytes, header), true, id + ' should authenticate');
  assert.equal(authenticate(Buffer.from(rawBytes), header), true, id + ' copied bytes should authenticate');

  const parsedAndReserialized = Buffer.from(JSON.stringify(JSON.parse(rawBytes.toString('utf8'))), 'utf8');
  if (id === 'P1-AUTH-05-ESCAPED-UNICODE' || id === 'P1-AUTH-06-WHITESPACE' || id === 'P1-AUTH-07-CRLF') {
    assert.equal(authenticate(parsedAndReserialized, header), false, id + ' must demonstrate byte sensitivity');
  }
  results.push({ id, byte_length: rawBytes.length, body_sha256: sha256(rawBytes), valid: true });
}

const mutation = Buffer.from(fixtures[1][1]);
mutation[mutation.length - 2] ^= 1;
const negativeFixtures = [
  ['P1-AUTH-09-MISSING-SIGNATURE', fixtures[0][1], undefined],
  ['P1-AUTH-10-WRONG-SIGNATURE', fixtures[0][1], 'sha256=' + '0'.repeat(64)],
  ['P1-AUTH-11-ONE-BYTE-MUTATION', mutation, signatureFor(fixtures[1][1])],
  ['P1-AUTH-12-EXACT-RETRY', fixtures[3][1], signatureFor(fixtures[3][1])]
];
assert.equal(authenticate(negativeFixtures[0][1], negativeFixtures[0][2]), false, negativeFixtures[0][0] + ' must fail');
assert.equal(authenticate(negativeFixtures[1][1], negativeFixtures[1][2]), false, negativeFixtures[1][0] + ' must fail');
assert.equal(authenticate(negativeFixtures[2][1], negativeFixtures[2][2]), false, negativeFixtures[2][0] + ' must fail');
assert.equal(authenticate(negativeFixtures[3][1], negativeFixtures[3][2]), true, negativeFixtures[3][0] + ' must authenticate identically');
assert.equal(authenticate(fixtures[0][1], 'bad-format'), false, 'malformed signature must fail');

let businessSideEffects = 0;
const gatedBusinessHandler = (rawBytes, header) => {
  if (!authenticate(rawBytes, header)) return { authenticated: false, side_effect: false };
  businessSideEffects += 1;
  return { authenticated: true, side_effect: true };
};
assert.deepEqual(gatedBusinessHandler(fixtures[0][1], undefined), { authenticated: false, side_effect: false });
assert.deepEqual(gatedBusinessHandler(fixtures[0][1], 'sha256=' + 'f'.repeat(64)), { authenticated: false, side_effect: false });
assert.deepEqual(gatedBusinessHandler(fixtures[0][1], signatureFor(fixtures[0][1])), { authenticated: true, side_effect: true });
assert.equal(businessSideEffects, 1, 'unauthenticated requests must not reach business handling');

const retryBody = fixtures[3][1];
const retrySignature = signatureFor(retryBody);
assert.equal(authenticate(retryBody, retrySignature), true, 'exact retry should authenticate');
assert.equal(authenticate(retryBody, retrySignature), true, 'same retry remains deterministic');

assert.deepEqual(
  verifyGet({ 'hub.verify_token': 'fixture-token', 'hub.challenge': 'fixture-challenge' }, 'fixture-token'),
  { status: 200, body: 'fixture-challenge' },
  'GET verification must remain independent'
);
assert.deepEqual(
  verifyGet({ 'hub.verify_token': 'wrong', 'hub.challenge': 'fixture-challenge' }, 'fixture-token'),
  { status: 403, body: '' },
  'GET invalid token must remain rejected'
);

console.log(JSON.stringify({
  test: 'P0-01 raw-byte webhook authenticity fixtures',
  fixture_count: fixtures.length + negativeFixtures.length,
  fixture_ids: fixtures.map(([id]) => id).concat(negativeFixtures.map(([id]) => id)),
  results,
  negative_cases: 5,
  get_verification_cases: 2,
  business_side_effects_after_gate: businessSideEffects,
  passed: true
}));
