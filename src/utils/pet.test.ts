import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPetCareAction,
  computeDecayedPetStats,
  computePetCareComparison,
  computePetLevel,
  createAdoptedPet,
  MAX_PET_LOG,
} from './pet';

test('createAdoptedPet starts healthy with zero care points', () => {
  const pet = createAdoptedPet('Mochi', 'shiba', '2026-12-22', 1_000_000);
  assert.equal(pet.name, 'Mochi');
  assert.equal(pet.species, 'shiba');
  assert.equal(pet.partnerACarePoints, 0);
  assert.equal(pet.partnerBCarePoints, 0);
  assert.equal(computePetCareComparison(pet, '2026-12-22').leader, 'none');
});

test('computeDecayedPetStats lowers stats over elapsed hours and clamps at 0', () => {
  const start = 1_000_000;
  const pet = createAdoptedPet('Pebble', 'cat', '2026-12-22', start);
  const after10h = computeDecayedPetStats(pet, start + 10 * 3600 * 1000);
  assert.ok(after10h.hunger < pet.hunger);
  assert.ok(after10h.happiness < pet.happiness);
  assert.ok(after10h.cleanliness < pet.cleanliness);
  assert.ok(after10h.energy < pet.energy);

  const after72h = computeDecayedPetStats(pet, start + 72 * 3600 * 1000);
  assert.ok(after72h.hunger >= 0 && after72h.hunger <= 100);
  assert.ok(after72h.overallHealth >= 0 && after72h.overallHealth <= 100);
});

test('applyPetCareAction boosts targeted meter, tracks partner score, and resets daily count on new day', () => {
  const start = 1_000_000;
  let pet = createAdoptedPet('Boba', 'bunny', '2026-12-22', start);
  pet = { ...pet, hunger: 40, happiness: 50 };

  const fed = applyPetCareAction(pet, 'feed', 'b', '2026-12-22', start + 60_000);
  assert.ok(fed.hunger > 40);
  assert.equal(fed.partnerBCarePoints, 10);
  assert.equal(fed.partnerBActions, 1);
  assert.equal(fed.partnerBTodayActions, 1);
  assert.equal(fed.partnerACarePoints, 0);

  const cmp = computePetCareComparison(fed, '2026-12-22');
  assert.equal(cmp.leader, 'b');
  assert.equal(cmp.shareBPercent, 100);

  const nextDayFed = applyPetCareAction(fed, 'treat', 'a', '2026-12-23', start + 86_400_000);
  assert.equal(nextDayFed.partnerATodayActions, 1);
  assert.equal(nextDayFed.partnerBTodayActions, 0);
  assert.equal(nextDayFed.partnerACarePoints, 15);
  assert.equal(computePetCareComparison(nextDayFed, '2026-12-23').leader, 'a');
});

test('recentLog stays strictly bounded to MAX_PET_LOG', () => {
  let pet = createAdoptedPet('Pip', 'frog', '2026-12-22', 1_000);
  for (let i = 0; i < 15; i += 1) {
    pet = applyPetCareAction(pet, 'play', i % 2 === 0 ? 'a' : 'b', '2026-12-22', 2_000 + i * 1000);
  }
  assert.equal(pet.recentLog.length, MAX_PET_LOG);
  assert.equal(pet.partnerAActions + pet.partnerBActions, 15);
});

test('computePetLevel progresses across stages', () => {
  assert.equal(computePetLevel(0).stage, 'baby');
  assert.equal(computePetLevel(150).stage, 'young');
  assert.equal(computePetLevel(450).stage, 'adult');
  assert.equal(computePetLevel(950).stage, 'thriving');
});
