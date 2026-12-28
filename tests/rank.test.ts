import { test } from "node:test";
import assert from "node:assert/strict";
import { compareRanks, formatRank, type Rank } from "../src/domain/rank.ts";

const gold2_47: Rank = { tier: "GOLD", division: "II", lp: 47 };
const gold2_80: Rank = { tier: "GOLD", division: "II", lp: 80 };
const gold1_0: Rank = { tier: "GOLD", division: "I", lp: 0 };
const plat4_0: Rank = { tier: "PLATINUM", division: "IV", lp: 0 };
const master_10: Rank = { tier: "MASTER", division: null, lp: 10 };
const master_500: Rank = { tier: "MASTER", division: null, lp: 500 };
const gm_0: Rank = { tier: "GRANDMASTER", division: null, lp: 0 };

test("el tier mana sobre la divisió i els LP", () => {
  assert.ok(compareRanks(plat4_0, gold1_0) < 0); // Plat IV 0 LP > Gold I
});

test("amb el mateix tier, mana la divisió", () => {
  assert.ok(compareRanks(gold1_0, gold2_80) < 0); // Gold I 0 LP > Gold II 80 LP
});

test("amb el mateix tier i divisió, manen els LP", () => {
  assert.ok(compareRanks(gold2_80, gold2_47) < 0);
  assert.equal(compareRanks(gold2_47, { ...gold2_47 }), 0);
});

test("de Master en amunt no hi ha divisions: tier i LP", () => {
  assert.ok(compareRanks(gm_0, master_500) < 0);
  assert.ok(compareRanks(master_500, master_10) < 0);
});

test("sense rang va al final", () => {
  assert.ok(compareRanks(null, { tier: "IRON", division: "IV", lp: 0 }) > 0);
  assert.equal(compareRanks(null, null), 0);
});

test("sort ordena del més alt al més baix", () => {
  const sorted = [gold2_47, null, master_10, gold1_0, gm_0].sort(compareRanks);
  assert.deepEqual(sorted, [gm_0, master_10, gold1_0, gold2_47, null]);
});

test("formatRank", () => {
  assert.equal(formatRank(gold2_47), "Gold II · 47 LP");
  assert.equal(formatRank(master_10), "Master · 10 LP");
  assert.equal(formatRank(null), "Sense rang");
});
