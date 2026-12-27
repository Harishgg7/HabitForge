import test from "node:test";
import assert from "node:assert/strict";
import {
  applyBossClear,
  applyNotesSession,
  applyPrismResults,
  applyReforgeRound,
  BOSS_GAUNTLETS,
  claimDailyChest,
  computeLiveXp,
  createInitialState,
  decodeDuelChallenge,
  encodeDuelChallenge,
  getDailyContract,
  getEarnedBadges,
  getLevelInfo,
  getTopicHeat,
  QUEST_BANK,
  TOPIC_CHALLENGES,
} from "../src/lib/forge-data.ts";

test("all topics have 3-stage challenges and valid sequence orders", () => {
  for (const id of Object.keys(QUEST_BANK)) {
    const stages = TOPIC_CHALLENGES[id];
    assert.ok(Array.isArray(stages) && stages.length === 3, `Expected 3 stages for ${id}`);
    for (const s of stages) {
      if (s.kind === "choice") {
        assert.ok(s.correctIndex >= 0 && s.correctIndex < s.choices.length);
      } else {
        assert.equal(s.correctOrder.length, s.items.length);
        assert.equal(new Set(s.correctOrder).size, s.items.length);
      }
    }
  }
  for (const trackId of ["dsa", "german"]) {
    assert.equal(BOSS_GAUNTLETS[trackId].stages.length, 4);
  }
});

test("topic heat cools over time, freezes under Exam Shield, and awards 2x Reforge comeback bonus", () => {
  const day1 = new Date("2026-12-20T12:00:00");
  let state = createInitialState("2026-12-20");
  assert.equal(getTopicHeat(state, "traversal", day1).status, "unforged");

  const run1 = applyReforgeRound(state, {
    topicId: "traversal",
    combo: 3,
    firstTryClears: 3,
    totalStages: 3,
    now: day1,
  });
  state = run1.state;
  assert.equal(run1.reforged, false);
  // First clear (30) + 3 clean stages (30) + 3x combo (15) = 75 XP
  assert.equal(run1.xpEarned, 75);
  assert.equal(computeLiveXp(state), 75);
  assert.equal(getTopicHeat(state, "traversal", day1).status, "hot");
  assert.equal(getTopicHeat(state, "traversal", day1).tier, 2);

  // 5 days later without shield: heat drops 100 - 5*15 = 25 (Cold)
  const day6 = new Date("2026-12-25T12:00:00");
  const cooled = getTopicHeat(state, "traversal", day6);
  assert.equal(cooled.status, "cold");
  assert.equal(cooled.needsReforge, true);

  // With Exam Shield active: heat stays frozen
  const shielded = getTopicHeat({ ...state, examShield: true }, "traversal", day6);
  assert.equal(shielded.status, "hot");

  // Reforging cooled topic awards +25 Comeback Bonus and upgrades tier to 3
  const run2 = applyReforgeRound(state, {
    topicId: "traversal",
    combo: 3,
    firstTryClears: 3,
    totalStages: 3,
    now: day6,
  });
  assert.equal(run2.reforged, true);
  assert.equal(run2.xpEarned, 70); // 30 mastery + 15 combo + 25 reforge
  assert.equal(getTopicHeat(run2.state, "traversal", day6).tier, 3);
  assert.equal(getTopicHeat(run2.state, "traversal", day6).status, "hot");
});

test("daily forge contract unlocks chest reward (+50 XP and +1 Shield Charge)", () => {
  const now = new Date("2026-12-27T12:00:00");
  let state = createInitialState("2026-12-27");
  assert.equal(claimDailyChest(state, now).claimed, false);

  // Complete a run with 2+ combo and quickSprint to satisfy spark, combo, and reforge
  state = applyReforgeRound(state, {
    topicId: "bst",
    combo: 2,
    firstTryClears: 2,
    totalStages: 3,
    wasQuickSprint: true,
    now,
  }).state;

  const contract = getDailyContract(state, "2026-12-27");
  assert.deepEqual(contract.completed.sort(), ["combo", "reforge", "spark"]);

  const chest = claimDailyChest(state, now);
  assert.equal(chest.claimed, true);
  assert.equal(chest.xpEarned, 50);
  assert.equal(chest.state.shieldCharges, 2);
  // Cannot double claim
  assert.equal(claimDailyChest(chest.state, now).claimed, false);
});

test("notes sessions, boss gauntlets, ranks, badges, and duel links work properly", () => {
  const now = new Date("2026-12-27T12:00:00");
  let state = createInitialState("2026-12-27");

  const notesOut = applyNotesSession(state, { masteredCount: 5, maxCombo: 3, deckCompleted: true }, now);
  state = notesOut.state;
  assert.equal(notesOut.xpEarned, 40);

  const bossOut = applyBossClear(state, "dsa", { combo: 4 }, now);
  state = bossOut.state;
  assert.equal(bossOut.firstCrown, true);
  assert.equal(bossOut.xpEarned, 80);
  assert.equal(computeLiveXp(state), 120);
  assert.equal(getLevelInfo(computeLiveXp(state)).level, 2);

  state = applyPrismResults(state, [{ id: "bst", name: "Binary search trees", state: "rusty", probabilities: { solid: 0.2, rusty: 0.7, faded: 0.1 }, score: 2, confidence: 0.7, refresher: "r", warmup: "w" }], false, now);
  assert.equal(getTopicHeat(state, "bst", now).needsReforge, true);

  const badges = getEarnedBadges(state);
  assert.equal(badges.find((b) => b.name === "Deck Master")?.won, true);
  assert.equal(badges.find((b) => b.name === "Boss Conqueror")?.won, true);
  assert.equal(badges.find((b) => b.name === "Combo Smith")?.won, true);

  const token = encodeDuelChallenge({
    challenger: "Harish",
    track: "dsa",
    xp: 240,
    level: 2,
    bestCombo: 4,
    bossCleared: true,
  });
  const decoded = decodeDuelChallenge(`https://habitforge.example/?duel=${token}`);
  assert.deepEqual(decoded, {
    challenger: "Harish",
    track: "dsa",
    xp: 240,
    level: 2,
    bestCombo: 4,
    bossCleared: true,
  });
  assert.equal(decodeDuelChallenge("not-valid-base64"), null);
});
