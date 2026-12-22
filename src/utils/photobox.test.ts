import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHOTOBOX_COUNTDOWN_OPTIONS,
  computeRemainingSeconds,
  generateDuoCode,
  isValidCountdownSec,
  isValidDuoCode,
  makeDuoFrameDocId,
  normalizeDuoCode,
} from './photobox';

test('PHOTOBOX_COUNTDOWN_OPTIONS exposes exactly 2, 5, 10, 15, 30 seconds', () => {
  assert.deepEqual([...PHOTOBOX_COUNTDOWN_OPTIONS], [2, 5, 10, 15, 30]);
  assert.equal(isValidCountdownSec(2), true);
  assert.equal(isValidCountdownSec(5), true);
  assert.equal(isValidCountdownSec(10), true);
  assert.equal(isValidCountdownSec(15), true);
  assert.equal(isValidCountdownSec(30), true);
  assert.equal(isValidCountdownSec(3), false);
});

test('generateDuoCode returns a valid unambiguous DUO-XXXXXX code', () => {
  const code = generateDuoCode(() => 0.123);
  assert.equal(isValidDuoCode(code), true);
  assert.match(code, /^DUO-[A-Z2-9]{6}$/);
});

test('normalizeDuoCode handles bare 6-char codes, lowercase, spaces, and junk', () => {
  assert.equal(normalizeDuoCode('duo-ab12cd'), 'DUO-AB12CD');
  assert.equal(normalizeDuoCode(' ab12cd '), 'DUO-AB12CD');
  assert.equal(normalizeDuoCode('duo!ab12cd'), 'DUO-AB12CD');
  assert.equal(normalizeDuoCode('DUO-AB12CDEXTRA'), 'DUO-AB12CD');
  assert.equal(normalizeDuoCode(''), '');
});

test('computeRemainingSeconds counts down accurately in whole seconds', () => {
  assert.equal(computeRemainingSeconds(15000, 10000), 5);
  assert.equal(computeRemainingSeconds(10001, 10000), 1);
  assert.equal(computeRemainingSeconds(10000, 10000), 0);
  assert.equal(computeRemainingSeconds(9000, 10000), 0);
});

test('makeDuoFrameDocId clamps slot index to 0..3', () => {
  assert.equal(makeDuoFrameDocId('host', 0), 'host_0');
  assert.equal(makeDuoFrameDocId('guest', 3), 'guest_3');
  assert.equal(makeDuoFrameDocId('host', 9), 'host_3');
  assert.equal(makeDuoFrameDocId('guest', -2), 'guest_0');
});
