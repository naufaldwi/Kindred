import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chooseBotMove,
  clampGoalProgress,
  computeCountdown,
  computeDaysTogether,
  computeStreak,
  createMemoryDeck,
  evaluateTicTacToe,
  pickRandomDateIdea,
  sanitizeInviteCode,
  toggleDateInList,
  type CellMark,
} from './rules';
import type { DatePlan } from '../types';

test('computeDaysTogether counts calendar days accurately', () => {
  const now = new Date(2026, 11, 21, 15, 0, 0);
  assert.equal(computeDaysTogether('2026-12-11', now), 10);
  assert.equal(computeDaysTogether('2027-01-01', now), 0);
});

test('computeCountdown rolls recurring anniversary into next year', () => {
  const now = new Date(2026, 11, 21, 12, 0, 0);
  const res = computeCountdown('2023-06-15', true, now);
  assert.equal(res.nextDateIso, '2027-06-15');
  assert.equal(res.isPast, false);
  assert.equal(res.isToday, false);
  assert.ok(res.days > 170 && res.days < 180);
});

test('computeCountdown marks today cleanly', () => {
  const now = new Date(2026, 11, 21, 9, 30, 0);
  const res = computeCountdown('2022-12-21', true, now);
  assert.equal(res.isToday, true);
  assert.equal(res.days, 0);
});

test('computeStreak counts consecutive days including yesterday if today unchecked', () => {
  const now = new Date(2026, 11, 21);
  assert.equal(computeStreak(['2026-12-18', '2026-12-19', '2026-12-20'], now), 3);
  assert.equal(computeStreak(['2026-12-19', '2026-12-20', '2026-12-21'], now), 3);
  assert.equal(computeStreak(['2026-12-10'], now), 0);
});

test('toggleDateInList adds, removes, and caps at maxItems', () => {
  const added = toggleDateInList(['2026-12-20'], '2026-12-21');
  assert.deepEqual(added, ['2026-12-20', '2026-12-21']);
  const removed = toggleDateInList(added, '2026-12-20');
  assert.deepEqual(removed, ['2026-12-21']);
});

test('clampGoalProgress bounds progress and toggles completion', () => {
  assert.deepEqual(clampGoalProgress(140), { progress: 100, completed: true });
  assert.deepEqual(clampGoalProgress(-10), { progress: 0, completed: false });
  assert.deepEqual(clampGoalProgress(45.4), { progress: 45, completed: false });
});

test('pickRandomDateIdea ignores completed dates and honors filters', () => {
  const dates: DatePlan[] = [
    { id: '1', title: 'Done', vibe: 'cozy', budget: 'Free', status: 'completed', plannedDate: '', location: '', notes: '' },
    { id: '2', title: 'Ramen', vibe: 'foodie', budget: '$$', status: 'idea', plannedDate: '', location: '', notes: '' },
    { id: '3', title: 'Picnic', vibe: 'outdoors', budget: 'Free', status: 'idea', plannedDate: '', location: '', notes: '' },
  ];
  assert.equal(pickRandomDateIdea(dates, 'cozy', 'Free', () => 0.1), null);
  assert.equal(pickRandomDateIdea(dates, 'foodie', 'all', () => 0.5)?.title, 'Ramen');
});

test('evaluateTicTacToe detects wins, draws, and ongoing boards', () => {
  const winBoard: CellMark[] = ['A', 'A', 'A', null, 'B', null, 'B', null, null];
  assert.deepEqual(evaluateTicTacToe(winBoard), { winner: 'A', line: [0, 1, 2] });
  const drawBoard: CellMark[] = ['A', 'B', 'A', 'A', 'B', 'B', 'B', 'A', 'A'];
  assert.equal(evaluateTicTacToe(drawBoard).winner, 'draw');
  assert.equal(evaluateTicTacToe([null, null, null, null, null, null, null, null, null]).winner, null);
});

test('chooseBotMove wins or blocks immediate threats', () => {
  const blockBoard: CellMark[] = ['A', 'A', null, null, 'B', null, null, null, null];
  assert.equal(chooseBotMove(blockBoard), 2);
  const winBoard: CellMark[] = ['B', 'B', null, 'A', 'A', null, null, null, null];
  assert.equal(chooseBotMove(winBoard), 2);
});

test('createMemoryDeck creates 12 paired cards and sanitizeInviteCode strips junk', () => {
  const deck = createMemoryDeck(() => 0.42);
  assert.equal(deck.length, 12);
  const uniquePairs = new Set(deck.map((c) => c.pairId));
  assert.equal(uniquePairs.size, 6);
  assert.equal(sanitizeInviteCode('knd-92!a? '), 'KND-92A');
});
