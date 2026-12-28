import { test } from "node:test";
import assert from "node:assert/strict";
import { openDatabase } from "../src/persistence/db.ts";
import { getKnownMatchIds, getMatches, saveMatch } from "../src/persistence/matches.ts";
import { findPlayerByRiotId, upsertPlayer } from "../src/persistence/players.ts";
import { getLatestRank, saveRankIfChanged } from "../src/persistence/ranks.ts";
import type { MatchSummary } from "../src/domain/types.ts";

// ":memory:" = base de dades temporal en memòria, nova per a cada prova.
function freshDb() {
  const db = openDatabase(":memory:");
  upsertPlayer(db, { puuid: "p1", name: "Anna", gameName: "Anna Lol", tagLine: "EUW" });
  return db;
}

test("busca jugadors per Riot ID sense distingir majúscules", () => {
  const db = freshDb();
  assert.equal(findPlayerByRiotId(db, "anna lol", "euw")?.puuid, "p1");
  assert.equal(findPlayerByRiotId(db, "Algú", "EUW"), null);
});

test("el rang només es desa quan canvia", () => {
  const db = freshDb();
  const gold = { tier: "GOLD", division: "II", lp: 40, wins: 5, losses: 3 } as const;
  assert.equal(saveRankIfChanged(db, "p1", gold, new Date("2027-01-07T10:00:00Z")), true);
  assert.equal(saveRankIfChanged(db, "p1", gold, new Date("2027-01-07T10:05:00Z")), false);
  assert.equal(saveRankIfChanged(db, "p1", { ...gold, lp: 58, wins: 6 }, new Date("2027-01-07T10:40:00Z")), true);
  assert.equal(getLatestRank(db, "p1")?.lp, 58);
});

test("sense rang es desa com a canvi i es llegeix com a null", () => {
  const db = freshDb();
  saveRankIfChanged(db, "p1", { tier: "GOLD", division: "II", lp: 40, wins: 5, losses: 3 });
  assert.equal(saveRankIfChanged(db, "p1", null), true);
  assert.equal(getLatestRank(db, "p1"), null);
});

test("les partides es desen i es llegeixen iguals, filtrant per data", () => {
  const db = freshDb();
  const match = (id: string, date: string): MatchSummary => ({
    matchId: id,
    puuid: "p1",
    champion: "Ahri",
    kills: 8,
    deaths: 2,
    assists: 10,
    cs: 210,
    items: [3089, 3020, 0, 0, 0, 0, 3340],
    win: true,
    remake: false,
    durationSeconds: 1865,
    playedAt: new Date(date),
  });
  saveMatch(db, match("EUW1_1", "2026-12-20T18:00:00Z"));
  saveMatch(db, match("EUW1_2", "2027-01-08T18:00:00Z"));
  saveMatch(db, match("EUW1_2", "2027-01-08T18:00:00Z")); // repetida: s'ignora

  assert.deepEqual(getKnownMatchIds(db, "p1"), new Set(["EUW1_1", "EUW1_2"]));
  const since2027 = getMatches(db, "p1", new Date("2027-01-06"));
  assert.equal(since2027.length, 1);
  assert.deepEqual(since2027[0], match("EUW1_2", "2027-01-08T18:00:00Z"));
});
