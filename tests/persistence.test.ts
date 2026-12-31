import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { openDatabase } from "../src/persistence/db.ts";
import { getKnownMatchIds, getMatches, saveMatch } from "../src/persistence/matches.ts";
import { findPlayerByRiotId, upsertPlayer } from "../src/persistence/players.ts";
import { getLatestRank, saveRankIfChanged } from "../src/persistence/ranks.ts";
import { makeMatch } from "./fixtures.ts";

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
  assert.equal(saveRankIfChanged(db, "p1", "soloq", gold, new Date("2027-01-07T10:00:00Z")), true);
  assert.equal(saveRankIfChanged(db, "p1", "soloq", gold, new Date("2027-01-07T10:05:00Z")), false);
  assert.equal(saveRankIfChanged(db, "p1", "soloq", { ...gold, lp: 58, wins: 6 }, new Date("2027-01-07T10:40:00Z")), true);
  assert.equal(getLatestRank(db, "p1", "soloq")?.lp, 58);
});

test("sense rang es desa com a canvi i es llegeix com a null", () => {
  const db = freshDb();
  saveRankIfChanged(db, "p1", "soloq", { tier: "GOLD", division: "II", lp: 40, wins: 5, losses: 3 });
  assert.equal(saveRankIfChanged(db, "p1", "soloq", null), true);
  assert.equal(getLatestRank(db, "p1", "soloq"), null);
});

test("les partides es desen i es llegeixen iguals, filtrant per data", () => {
  const db = freshDb();
  const match = (id: string, date: string) =>
    makeMatch({ matchId: id, playedAt: new Date(date), firstBlood: true, pentaKills: 1 });
  saveMatch(db, match("EUW1_1", "2026-12-20T18:00:00Z"));
  saveMatch(db, match("EUW1_2", "2027-01-08T18:00:00Z"));
  saveMatch(db, match("EUW1_2", "2027-01-08T18:00:00Z")); // repetida: s'ignora

  assert.deepEqual(getKnownMatchIds(db, "p1"), new Set(["EUW1_1", "EUW1_2"]));
  const since2027 = getMatches(db, "p1", "soloq", new Date("2027-01-06"));
  assert.equal(since2027.length, 1);
  assert.deepEqual(since2027[0], match("EUW1_2", "2027-01-08T18:00:00Z"));
});

test("SoloQ i Flex es desen per separat", () => {
  const db = freshDb();
  const gold = { tier: "GOLD", division: "II", lp: 40, wins: 5, losses: 3 } as const;
  const silver = { tier: "SILVER", division: "I", lp: 10, wins: 1, losses: 2 } as const;
  saveRankIfChanged(db, "p1", "soloq", gold);
  assert.equal(saveRankIfChanged(db, "p1", "flex", silver), true); // l'altra cua no compta com a "igual"
  assert.equal(getLatestRank(db, "p1", "soloq")?.tier, "GOLD");
  assert.equal(getLatestRank(db, "p1", "flex")?.tier, "SILVER");

  saveMatch(db, makeMatch({ matchId: "EUW1_S", queue: "soloq" }));
  saveMatch(db, makeMatch({ matchId: "EUW1_F", queue: "flex" }));
  const since = new Date("2027-01-01");
  assert.deepEqual(getMatches(db, "p1", "soloq", since).map((m) => m.matchId), ["EUW1_S"]);
  assert.deepEqual(getMatches(db, "p1", "flex", since).map((m) => m.matchId), ["EUW1_F"]);
  assert.equal(getMatches(db, "p1", "flex", since)[0].queue, "flex");
});

test("la migració a v3 conserva les dades antigues com a SoloQ", () => {
  const dir = mkdtempSync(join(tmpdir(), "dimon-"));
  const path = join(dir, "old.db");
  try {
    // Una base de dades com les d'abans: sense queue_id, versió 2.
    const old = new DatabaseSync(path);
    old.exec(`
      CREATE TABLE players (puuid TEXT PRIMARY KEY, name TEXT NOT NULL, game_name TEXT NOT NULL, tag_line TEXT NOT NULL);
      CREATE TABLE rank_snapshots (id INTEGER PRIMARY KEY, puuid TEXT NOT NULL, tier TEXT, division TEXT,
        lp INTEGER NOT NULL, wins INTEGER NOT NULL, losses INTEGER NOT NULL, recorded_at TEXT NOT NULL);
      INSERT INTO players VALUES ('p1', 'Anna', 'Anna Lol', 'EUW');
      INSERT INTO rank_snapshots (puuid, tier, division, lp, wins, losses, recorded_at)
        VALUES ('p1', 'GOLD', 'II', 40, 5, 3, '2027-01-07T10:00:00Z');
      PRAGMA user_version = 2;
    `);
    old.close();

    const db = openDatabase(path);
    assert.equal(getLatestRank(db, "p1", "soloq")?.lp, 40);
    assert.equal(getLatestRank(db, "p1", "flex"), null);
    db.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
