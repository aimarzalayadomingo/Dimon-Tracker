// Dades d'exemple per a les proves (en anglès se'n diu "fixtures").

import type { MatchSummary } from "../src/domain/types.ts";

/**
 * Una partida d'exemple. Només cal indicar el que canvia:
 *   makeMatch({ kills: 10, win: false })
 * `Partial<MatchSummary>` vol dir "qualsevol camp de MatchSummary, tots opcionals".
 */
export function makeMatch(overrides: Partial<MatchSummary> = {}): MatchSummary {
  return {
    matchId: "EUW1_1",
    puuid: "p1",
    queue: "soloq",
    champion: "Ahri",
    kills: 8,
    deaths: 2,
    assists: 10,
    cs: 210,
    items: [3089, 3020, 0, 0, 0, 0, 3340],
    win: true,
    remake: false,
    durationSeconds: 1800,
    playedAt: new Date("2027-01-10T18:00:00Z"),
    damageToChampions: 30000,
    damageToTurrets: 2000,
    gold: 12000,
    visionScore: 30,
    teamKills: 30,
    firstBlood: false,
    pentaKills: 0,
    largestMultiKill: 2,
    ...overrides, // els camps que passis substitueixen els de dalt
  };
}
