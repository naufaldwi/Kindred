import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyMonopolyRoll,
  applySnakesRoll,
  buildSnakesTileOrder,
  computeMonopolyNetWorth,
  createInitialMonopolyState,
  createInitialSnakesState,
  getMonopolyGridCoords,
  getSnakesTileCenter,
  MONOPOLY_MAX_ROUNDS,
  MONOPOLY_PASS_START_BONUS,
  MONOPOLY_SPACES,
  MONOPOLY_STARTING_CASH,
  MONOPOLY_WIN_PROPERTIES,
  resolveMonopolyBuy,
  SNAKES_FINAL_TILE,
} from './boardGames.ts';

test('Monopoly passing start awards pass bonus and buying assigns owner', () => {
  let state = createInitialMonopolyState();
  state.players.A.position = 13;
  state = applyMonopolyRoll(state, 2, 2, 'Maya', 'Leo'); // 13 + 4 = 17 -> wrap to 1 (Bakery, $110)
  assert.equal(state.players.A.position, 1);
  assert.equal(state.players.A.cash, MONOPOLY_STARTING_CASH + MONOPOLY_PASS_START_BONUS);
  assert.equal(state.pendingBuyIndex, 1);

  state = resolveMonopolyBuy(state, true, 'Maya', 'Leo');
  assert.equal(state.owners[1], 'A');
  assert.equal(state.players.A.cash, MONOPOLY_STARTING_CASH + MONOPOLY_PASS_START_BONUS - 110);
  assert.equal(state.turn, 'B');
  assert.equal(state.round, 1);
});

test('Monopoly charges rent to opponent and triggers bankruptcy cleanly', () => {
  let state = createInitialMonopolyState();
  state.owners[15] = 'A'; // Kyoto Ryokan, rent $175
  state.turn = 'B';
  state.players.B.position = 12;
  state.players.B.cash = 100;

  state = applyMonopolyRoll(state, 1, 2, 'Maya', 'Leo');
  assert.equal(state.winner, 'A');
  assert.equal(state.winReason, 'bankrupt');
});

test('Monopoly ends immediately on property majority win', () => {
  let state = createInitialMonopolyState();
  state.owners = { 1: 'A', 3: 'A', 5: 'A', 6: 'A' };
  state.players.A.position = 7;
  state = applyMonopolyRoll(state, 1, 1, 'Maya', 'Leo'); // 9 Night Market
  assert.equal(state.pendingBuyIndex, 9);
  state = resolveMonopolyBuy(state, true, 'Maya', 'Leo');
  assert.equal(MONOPOLY_WIN_PROPERTIES, 5);
  assert.equal(state.winner, 'A');
  assert.equal(state.winReason, 'majority');
});

test('Monopoly ends on round cap by net worth', () => {
  let state = createInitialMonopolyState();
  state.round = MONOPOLY_MAX_ROUNDS - 1;
  state.owners[15] = 'A'; // +300 property value
  state.players.A.cash = 400; // net worth = 700
  state.players.B.cash = 500;
  state.turn = 'B';
  state.players.B.position = 3; // +1 = 4 (rest)
  state = applyMonopolyRoll(state, 1, 0, 'Maya', 'Leo');
  assert.equal(state.winner, 'A');
  assert.equal(state.winReason, 'netWorth');
  assert.equal(computeMonopolyNetWorth(state, 'A'), 700);
});

test('Monopoly perimeter coordinates stay within 5x5 grid edges', () => {
  for (const sp of MONOPOLY_SPACES) {
    const { row, col } = getMonopolyGridCoords(sp.index);
    assert.ok(row === 0 || row === 4 || col === 0 || col === 4);
  }
});

test('Snakes & Ladders climbs ladders, slides down snakes, and wins at 64', () => {
  let state = createInitialSnakesState();
  state = applySnakesRoll(state, 3, 'Maya', 'Leo'); // 1 -> 4 -> ladder to 18
  assert.equal(state.positions.A, 18);
  assert.equal(state.event.code, 'ladder');

  state.positions.B = 18;
  state = applySnakesRoll(state, 2, 'Maya', 'Leo'); // 18 -> 20 -> snake to 7
  assert.equal(state.positions.B, 7);
  assert.equal(state.event.code, 'snake');

  state.positions.A = 61;
  state = applySnakesRoll(state, 5, 'Maya', 'Leo');
  assert.equal(state.positions.A, SNAKES_FINAL_TILE);
  assert.equal(state.winner, 'A');
});

test('Snakes & Ladders serpentine board contains 64 unique tiles with centered coords', () => {
  const order = buildSnakesTileOrder();
  assert.equal(order.length, 64);
  assert.equal(new Set(order).size, 64);
  const c1 = getSnakesTileCenter(1);
  const c64 = getSnakesTileCenter(64);
  assert.ok(c1.y > c64.y);
});
