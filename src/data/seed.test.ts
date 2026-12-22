import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createBlankWorkspace,
  createSeedWorkspace,
  isLegacyDemoDoc,
  isLegacyDemoGameScore,
  isLegacyDemoLoveNote,
  isLegacyDemoPreference,
} from './seed.ts';

test('legacy demo detection catches seeded Maya/Leo records cleanly', () => {
  const seed = createSeedWorkspace();
  assert.equal(isLegacyDemoLoveNote(seed.room.loveNoteText), true);
  assert.equal(isLegacyDemoDoc('milestones', 'm-anniv', 'Our Anniversary'), true);
  assert.equal(
    isLegacyDemoDoc(
      'dates',
      'custom-id',
      'Handmade lemon tagliatelle night',
      'Buy fresh basil, semolina flour, and sparklers for dessert.'
    ),
    true
  );
  assert.equal(isLegacyDemoPreference(seed.preferences[0]), true);
  assert.equal(isLegacyDemoPreference(seed.preferences[1]), true);
  assert.equal(isLegacyDemoGameScore(seed.gameScores['tic-tac-toe']), true);
  assert.equal(isLegacyDemoGameScore(seed.gameScores.monopoly), true);
});

test('legacy demo detection preserves genuine user data', () => {
  const blank = createBlankWorkspace();
  assert.equal(isLegacyDemoLoveNote('Happy 2 months together!'), false);
  assert.equal(isLegacyDemoDoc('milestones', 'ms-shared-start', 'Mulai pacaran', ''), false);
  assert.equal(isLegacyDemoDoc('milestones', 'ms-bday-a', 'Naufal', 'Tanggal lahirmu'), false);
  assert.equal(isLegacyDemoDoc('dates', 'date-123', 'Our Anniversary', 'Real dinner reservation'), false);
  assert.equal(isLegacyDemoPreference(blank.preferences[0]), false);
  assert.equal(
    isLegacyDemoPreference({
      coffeeOrder: 'Kopi susu gula aren',
      comfortMeal: 'Nasi goreng',
      flowersOrScent: 'Vanilla',
      allergies: 'None',
      sizes: 'M',
      wishlist: 'Sneakers',
    }),
    false
  );
  assert.equal(isLegacyDemoGameScore(blank.gameScores.monopoly), false);
});
