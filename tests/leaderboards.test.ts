import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computePlayerStats,
  rankLeaderboard,
  statLeader,
  statLeaderboard,
} from "../src/domain/leaderboards.ts";
import type { MatchSummary, PlayerData, RankSnapshot } from "../src/domain/types.ts";

function player(name: string, rank: Omit<RankSnapshot, "recordedAt"> | null, kda?: [number, number, number]): PlayerData {
  const matches: MatchSummary[] = kda
    ? [
        {
          matchId: `EUW1_${name}`,
          puuid: name,
          champion: "Ahri",
          kills: kda[0],
          deaths: kda[1],
          assists: kda[2],
          cs: 200,
          items: [0, 0, 0, 0, 0, 0, 0],
          win: true,
          remake: false,
          durationSeconds: 1800,
          playedAt: new Date("2027-01-10"),
        },
      ]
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

test("si ningú té l'estadística, no hi ha líder", () => {
  assert.equal(statLeader([computePlayerStats(carla)], "kda"), null);
});
