import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeAllPlayerStats,
  computePlayerStats,
  rankLeaderboard,
  STAT_KEYS,
  STATS,
  statLeader,
  statLeaderboard,
} from "../src/domain/leaderboards.ts";
import type { PlayerData, RankSnapshot } from "../src/domain/types.ts";
import { makeMatch } from "./fixtures.ts";

function player(name: string, rank: Omit<RankSnapshot, "recordedAt"> | null, kda?: [number, number, number]): PlayerData {
  const matches = kda
    ? [makeMatch({ matchId: `EUW1_${name}`, puuid: name, kills: kda[0], deaths: kda[1], assists: kda[2] })]
    : [];
  return {
    player: { puuid: name, name, gameName: name, tagLine: "EUW" },
    rank: rank && { ...rank, recordedAt: new Date("2027-01-10") },
    matches,
  };
}

const anna = player("Anna", { tier: "GOLD", division: "II", lp: 10, wins: 6, losses: 4 }, [5, 5, 5]);
const biel = player("Biel", { tier: "SILVER", division: "I", lp: 90, wins: 30, losses: 10 }, [9, 1, 9]);
const carla = player("Carla", null);
const stats = [carla, biel, anna].map(computePlayerStats);

test("computePlayerStats calcula partides, winrate i KDA", () => {
  const a = computePlayerStats(anna);
  assert.equal(a.games, 10);
  assert.equal(a.winrate, 0.6);
  assert.equal(a.kda, 2);
});

test("el rànquing principal ordena per rang, sense rang al final", () => {
  assert.deepEqual(
    rankLeaderboard(stats).map((s) => s.player.name),
    ["Anna", "Biel", "Carla"],
  );
});

test("rànquing de KDA: el millor primer, qui no en té al final", () => {
  const board = statLeaderboard(stats, "kda");
  assert.deepEqual(board.map((e) => e.player.name), ["Biel", "Anna", "Carla"]);
  assert.equal(board[0].value, 18);
  assert.equal(board[2].value, null);
});

test("líder de partides jugades", () => {
  const leader = statLeader(stats, "games");
  assert.equal(leader?.player.name, "Biel");
  assert.equal(leader?.value, 40);
});

test("totes les estadístiques donen un valor o null, mai un error", () => {
  for (const key of STAT_KEYS) {
    for (const s of stats) {
      const value = STATS[key].value(s);
      assert.ok(value === null || Number.isFinite(value), `${key} de ${s.player.name}: ${value}`);
    }
  }
});

test("qui no té partides no surt com a líder de les estadístiques de partides", () => {
  const onlyCarla = [computePlayerStats(carla)];
  assert.equal(statLeader(onlyCarla, "csPerMinute"), null);
  assert.equal(statLeader(onlyCarla, "pentaKills"), null);
});

test("amb un 0 no es lidera res (p. ex. ningú no té cap pentakill)", () => {
  assert.equal(statLeader(stats, "pentaKills"), null);
});

test("si ningú té l'estadística, no hi ha líder", () => {
  assert.equal(statLeader([computePlayerStats(carla)], "kda"), null);
});

test("partides solo: sense cap altre jugador del rànquing al mateix equip", () => {
  const p = (name: string, matches: [string, boolean, boolean?][]): PlayerData => ({
    player: { puuid: name, name, gameName: name, tagLine: "EUW" },
    rank: null,
    matches: matches.map(([matchId, win, remake]) => makeMatch({ matchId, puuid: name, win, remake: remake ?? false })),
  });
  const all = [
    // M1: Anna i Biel junts (mateix resultat). M2: Anna contra Biel (resultat contrari). M3: Anna sola. M4: remake.
    p("Anna", [["M1", true], ["M2", true], ["M3", false], ["M4", false, true]]),
    p("Biel", [["M1", true], ["M2", false]]),
    p("Carla", []),
  ];
  const [anna, biel, carla] = computeAllPlayerStats(all);
  assert.equal(anna.soloGames, 2); // M2 (Biel era a l'altre equip) i M3; el remake no compta
  assert.equal(biel.soloGames, 1); // M2
  assert.equal(carla.soloGames, null); // sense partides
  assert.equal(statLeader([anna, biel, carla], "soloGames")?.player.gameName, "Anna");
});
