import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generatePlayCode,
  isValidPlayCode,
  mapSeatWinnerToRoomOutcome,
  normalizePlayCode,
  resolveGamePlayers,
} from './duoGames';

test('generatePlayCode creates valid PLAY-XXXXXX codes', () => {
  const code = generatePlayCode(() => 0);
  assert.equal(code, 'PLAY-AAAAAA');
  assert.equal(isValidPlayCode(code), true);
  assert.equal(isValidPlayCode('DUO-AAAAAA'), false);
});

test('normalizePlayCode normalizes bare and prefixed codes', () => {
  assert.equal(normalizePlayCode('abc123'), 'PLAY-ABC123');
  assert.equal(normalizePlayCode('play-k9m2p4'), 'PLAY-K9M2P4');
  assert.equal(normalizePlayCode(' play k9m2p4 '), 'PLAY-K9M2P4');
  assert.equal(normalizePlayCode(''), '');
});

test('resolveGamePlayers uses Partner B name as Player 1 when Partner B plays vs Bot', () => {
  const room = { partnerAName: 'Naufal', partnerBName: 'Ismi' };
  const resolved = resolveGamePlayers({
    room,
    myRole: 'b',
    mode: 'bot',
    botName: 'Bot',
    waitingLabel: 'Waiting',
  });
  assert.equal(resolved.seatAName, 'Ismi');
  assert.equal(resolved.seatBName, 'Bot');
  assert.equal(resolved.myName, 'Ismi');
});

test('resolveGamePlayers uses Partner A name as Player 1 when Partner A plays vs Bot', () => {
  const room = { partnerAName: 'Naufal', partnerBName: 'Ismi' };
  const resolved = resolveGamePlayers({
    room,
    myRole: 'a',
    mode: 'bot',
    botName: 'Bot',
    waitingLabel: 'Waiting',
  });
  assert.equal(resolved.seatAName, 'Naufal');
  assert.equal(resolved.seatBName, 'Bot');
});

test('mapSeatWinnerToRoomOutcome credits Partner B when Partner B beats Bot, and bot when Bot wins', () => {
  assert.equal(
    mapSeatWinnerToRoomOutcome({ seatWinner: 'A', mode: 'bot', myRole: 'b' }),
    'b'
  );
  assert.equal(
    mapSeatWinnerToRoomOutcome({ seatWinner: 'B', mode: 'bot', myRole: 'b' }),
    'bot'
  );
  assert.equal(
    mapSeatWinnerToRoomOutcome({ seatWinner: 'A', mode: 'bot', myRole: 'a' }),
    'a'
  );
  assert.equal(
    mapSeatWinnerToRoomOutcome({ seatWinner: 'B', mode: 'bot', myRole: 'a' }),
    'bot'
  );
});

test('mapSeatWinnerToRoomOutcome maps online host/guest seats accurately even when Partner B hosts', () => {
  assert.equal(
    mapSeatWinnerToRoomOutcome({
      seatWinner: 'A',
      mode: 'online',
      myRole: 'b',
      hostRole: 'b',
      guestRole: 'a',
    }),
    'b'
  );
  assert.equal(
    mapSeatWinnerToRoomOutcome({
      seatWinner: 'B',
      mode: 'online',
      myRole: 'b',
      hostRole: 'b',
      guestRole: 'a',
    }),
    'a'
  );
  assert.equal(
    mapSeatWinnerToRoomOutcome({
      seatWinner: 'draw',
      mode: 'online',
      myRole: 'a',
      hostRole: 'a',
      guestRole: 'b',
    }),
    'draw'
  );
});
