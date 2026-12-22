import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyUnoDraw,
  applyUnoPass,
  applyUnoPlay,
  buildUnoDeck,
  canPlayUnoCard,
  chooseUnoBotCard,
  createInitialUnoState,
} from './uno.ts';

test('UNO deck contains 108 cards and initial state deals 7 each', () => {
  const deck = buildUnoDeck(() => 0.42);
  assert.equal(deck.length, 108);
  const state = createInitialUnoState(() => 0.42);
  assert.equal(state.hands.A.length, 7);
  assert.equal(state.hands.B.length, 7);
  assert.equal(state.discard.length, 1);
  assert.notEqual(state.discard[0].color, 'wild');
});

test('UNO allows matching color, value, or wild card', () => {
  const top = { id: 't', color: 'red' as const, value: '5' as const };
  assert.equal(canPlayUnoCard({ id: '1', color: 'red', value: '9' }, top, 'red'), true);
  assert.equal(canPlayUnoCard({ id: '2', color: 'blue', value: '5' }, top, 'red'), true);
  assert.equal(canPlayUnoCard({ id: '3', color: 'wild', value: 'wild' }, top, 'red'), true);
  assert.equal(canPlayUnoCard({ id: '4', color: 'green', value: '2' }, top, 'red'), false);
});

test('UNO +2 forces opponent to draw 2 and keeps actor turn, and empty hand wins', () => {
  let state = createInitialUnoState(() => 0.1);
  state.discard = [{ id: 'top', color: 'blue', value: '3' }];
  state.activeColor = 'blue';
  state.turn = 'A';
  state.hands.A = [
    { id: 'd2', color: 'blue', value: 'draw2' },
    { id: 'end', color: 'blue', value: '7' },
  ];
  const prevBLen = state.hands.B.length;
  state = applyUnoPlay(state, 'd2');
  assert.equal(state.hands.B.length, prevBLen + 2);
  assert.equal(state.turn, 'A');

  state = applyUnoPlay(state, 'end');
  assert.equal(state.winner, 'A');
});

test('UNO draw/pass toggles turn and bot picks playable card', () => {
  let state = createInitialUnoState(() => 0.25);
  state.discard = [{ id: 'top', color: 'green', value: '4' }];
  state.activeColor = 'green';
  state.turn = 'B';
  state.hands.B = [
    { id: 'x', color: 'red', value: '9' },
    { id: 'ok', color: 'green', value: '8' },
  ];
  assert.equal(chooseUnoBotCard(state)?.id, 'ok');

  state = applyUnoDraw(state);
  assert.equal(state.drawnThisTurn, true);
  state = applyUnoPass(state);
  assert.equal(state.turn, 'A');
  assert.equal(state.drawnThisTurn, false);
});
