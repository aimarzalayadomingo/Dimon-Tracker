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

// --- Totals de partides per a la resta d'estadístiques ---

export interface MatchTotals extends KdaTotals {
  cs: number;
  minutes: number;
  damageToChampions: number;
  damageToTurrets: number;
  gold: number;
  visionScore: number;
  teamKills: number;
  firstBloods: number;
  pentaKills: number;
}

/** Suma tot el que ens interessa de les partides, sense els remakes. */
export function matchTotals(matches: MatchSummary[]): MatchTotals {
  const t: MatchTotals = {
    ...kdaTotals(matches),
    cs: 0,
    minutes: 0,
    damageToChampions: 0,
    damageToTurrets: 0,
    gold: 0,
    visionScore: 0,
    teamKills: 0,
    firstBloods: 0,
    pentaKills: 0,
  };
  for (const m of matches) {
    if (m.remake) continue;
    t.cs += m.cs;
    t.minutes += m.durationSeconds / 60;
    t.damageToChampions += m.damageToChampions;
    t.damageToTurrets += m.damageToTurrets;
    t.gold += m.gold;
    t.visionScore += m.visionScore;
    t.teamKills += m.teamKills;
    t.firstBloods += m.firstBlood ? 1 : 0;
    t.pentaKills += m.pentaKills;
  }
  return t;
}

/** Un total dividit pels minuts jugats (CS/min, daño/min...). null si no hi ha partides. */
export function perMinute(total: number, totals: MatchTotals): number | null {
  return totals.minutes === 0 ? null : total / totals.minutes;
}

/** Mitjana per partida (daño a torres...). null si no hi ha partides. */
export function perGame(total: number, totals: MatchTotals): number | null {
  return totals.games === 0 ? null : total / totals.games;
}

/** (kills + assistències) / kills de l'equip. Entre 0 i 1. null si no hi ha partides. */
export function killParticipation(totals: MatchTotals): number | null {
  if (totals.games === 0) return null;
  return totals.teamKills === 0 ? 0 : (totals.kills + totals.assists) / totals.teamKills;
}

/** La ratxa més llarga de victòries seguides (els remakes no la trenquen ni la sumen). */
export function bestWinStreak(matches: Pick<MatchSummary, "win" | "remake" | "playedAt">[]): number {
  const inOrder = [...matches].sort((a, b) => a.playedAt.getTime() - b.playedAt.getTime());
  let best = 0;
  let current = 0;
  for (const m of inOrder) {
    if (m.remake) continue;
    current = m.win ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return best;
}

/**
 * Partides "en solitari" de cada jugador: les que ha jugat sense cap altre jugador del rànquing
 * al seu equip. Rep les partides de TOTS els jugadors, perquè cal mirar qui més hi era.
 *
 * Només guardem si cadascú va guanyar o perdre, no l'equip. Però en una partida un equip guanya
 * i l'altre perd: dos jugadors eren al mateix equip si tenen el mateix resultat.
 * Els remakes no compten. Retorna puuid → nombre de partides.
 */
export function soloGameCounts(
  matchesByPlayer: Pick<MatchSummary, "matchId" | "puuid" | "win" | "remake">[][],
): Map<string, number> {
  // Per a cada partida, qui dels nostres hi era i amb quin resultat.
  const byMatch = new Map<string, { puuid: string; win: boolean }[]>();
  for (const m of matchesByPlayer.flat()) {
    const list = byMatch.get(m.matchId) ?? [];
    list.push({ puuid: m.puuid, win: m.win });
    byMatch.set(m.matchId, list);
  }

  const counts = new Map<string, number>();
  for (const m of matchesByPlayer.flat()) {
    if (m.remake) continue;
    const teammates = byMatch.get(m.matchId)!.filter((o) => o.puuid !== m.puuid && o.win === m.win);
    if (teammates.length === 0) counts.set(m.puuid, (counts.get(m.puuid) ?? 0) + 1);
    else counts.set(m.puuid, counts.get(m.puuid) ?? 0);
  }
  return counts;
}
