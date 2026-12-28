// Càlculs d'estadístiques. Són funcions "pures": el resultat només depèn dels
// arguments, no llegeixen ni la base de dades ni internet. Per això són fàcils de provar.

import type { MatchSummary } from "./types.ts";

export function gamesPlayed(wins: number, losses: number): number {
  return wins + losses;
}

/** Entre 0 i 1 (0.55 = 55 %). null si encara no ha jugat cap partida. */
export function winrate(wins: number, losses: number): number | null {
  const games = gamesPlayed(wins, losses);
  return games === 0 ? null : wins / games;
}

export interface KdaTotals {
  kills: number;
  deaths: number;
  assists: number;
  games: number; // partides que compten (sense remakes)
}

type KdaInput = Pick<MatchSummary, "kills" | "deaths" | "assists" | "remake">;

/** Suma kills, morts i assistències de totes les partides, sense comptar els remakes. */
export function kdaTotals(matches: KdaInput[]): KdaTotals {
  const totals: KdaTotals = { kills: 0, deaths: 0, assists: 0, games: 0 };
  for (const m of matches) {
    if (m.remake) continue;
    totals.kills += m.kills;
    totals.deaths += m.deaths;
    totals.assists += m.assists;
    totals.games += 1;
  }
  return totals;
}

/** KDA d'una sola partida (per a la targeta de la partida). */
export function matchKda(m: Pick<MatchSummary, "kills" | "deaths" | "assists">): number {
  return (m.kills + m.assists) / Math.max(m.deaths, 1);
}

/** CS per minut d'una partida. */
export function csPerMinute(cs: number, durationSeconds: number): number {
  return durationSeconds === 0 ? 0 : cs / (durationSeconds / 60);
}

/** (kills + assistències) / morts. Amb 0 morts es divideix per 1. null si no hi ha partides. */
export function kdaRatio(totals: KdaTotals): number | null {
  if (totals.games === 0) return null;
  return (totals.kills + totals.assists) / Math.max(totals.deaths, 1);
}
