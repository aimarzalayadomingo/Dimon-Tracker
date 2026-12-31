// Rànquings: el principal (per rang) i els d'estadístiques (KDA, winrate, partides...).

import { compareRanks } from "./rank.ts";
import {
  bestWinStreak,
  gamesPlayed,
  kdaRatio,
  killParticipation,
  matchTotals,
  perGame,
  perMinute,
  soloGameCounts,
  winrate,
  type MatchTotals,
} from "./stats.ts";
import type { Player, PlayerData, RankSnapshot } from "./types.ts";

/** Un jugador amb totes les estadístiques ja calculades. */
export interface PlayerStats {
  player: Player;
  rank: RankSnapshot | null;
  games: number;
  winrate: number | null;
  totals: MatchTotals; // sumes de les partides desades (sense remakes)
  kda: number | null;
  bestWinStreak: number | null;
  soloGames: number | null; // partides sense cap altre jugador del rànquing a l'equip (vegeu computeAllPlayerStats)
}

const byGameName = (a: Player, b: Player) => a.gameName.localeCompare(b.gameName);

export function computePlayerStats(data: PlayerData): PlayerStats {
  const wins = data.rank?.wins ?? 0;
  const losses = data.rank?.losses ?? 0;
  const totals = matchTotals(data.matches);
  return {
    player: data.player,
    rank: data.rank,
    games: gamesPlayed(wins, losses),
    winrate: winrate(wins, losses),
    totals,
    kda: kdaRatio(totals),
    bestWinStreak: totals.games === 0 ? null : bestWinStreak(data.matches),
    soloGames: null, // necessita les partides de tothom: el calcula computeAllPlayerStats
  };
}

/** Les estadístiques de tots els jugadors, incloses les que depenen dels altres (partides en solitari). */
export function computeAllPlayerStats(all: PlayerData[]): PlayerStats[] {
  const solo = soloGameCounts(all.map((d) => d.matches));
  return all.map((data) => {
    const stats = computePlayerStats(data);
    return { ...stats, soloGames: stats.totals.games === 0 ? null : (solo.get(data.player.puuid) ?? 0) };
  });
}

/** El rànquing principal: del rang més alt al més baix. A igualtat, per ordre alfabètic del nom de LoL. */
export function rankLeaderboard(stats: PlayerStats[]): PlayerStats[] {
  return [...stats].sort(
    (a, b) => compareRanks(a.rank, b.rank) || byGameName(a.player, b.player),
  );
}

// --- Rànquings d'estadístiques ---
// Cada estadística es defineix un sol cop aquí. Per afegir-ne una de nova (pentakills,
// primeres sangs...) n'hi ha prou amb afegir una entrada a STATS.

export interface StatDefinition {
  label: string; // nom curt (títol de la targeta)
  hint: string; // explicació d'una línia
  value: (s: PlayerStats) => number | null;
  format: (value: number) => string;
}

const decimals = (n: number) => (v: number) => v.toFixed(n);
const percent = (v: number) => `${(v * 100).toFixed(1)} %`;
const integer = (v: number) => Math.round(v).toLocaleString("es-ES");

export const STATS = {
  kda: {
    label: "KDA",
    hint: "(kills + asistencias) / muertes",
    value: (s) => s.kda,
    format: decimals(2),
  },
  winrate: {
    label: "Winrate",
    hint: "Victorias de la temporada en esta cola",
    value: (s) => s.winrate,
    format: percent,
  },
  games: {
    label: "Partidas",
    hint: "Partidas jugadas en esta cola",
    value: (s) => s.games,
    format: integer,
  },
  soloGames: {
    label: "Partidas solo",
    hint: "Sin nadie más del ranking en su equipo",
    value: (s) => s.soloGames,
    format: integer,
  },
  killParticipation: {
    label: "Participación",
    hint: "Kills del equipo en las que participa",
    value: (s) => killParticipation(s.totals),
    format: percent,
  },
  csPerMinute: {
    label: "CS/min",
    hint: "Súbditos y monstruos por minuto",
    value: (s) => perMinute(s.totals.cs, s.totals),
    format: decimals(1),
  },
  damagePerMinute: {
    label: "Daño/min",
    hint: "Daño a campeones por minuto",
    value: (s) => perMinute(s.totals.damageToChampions, s.totals),
    format: integer,
  },
  goldPerMinute: {
    label: "Oro/min",
    hint: "Oro ganado por minuto",
    value: (s) => perMinute(s.totals.gold, s.totals),
    format: integer,
  },
  visionPerMinute: {
    label: "Visión/min",
    hint: "Puntuación de visión por minuto",
    value: (s) => perMinute(s.totals.visionScore, s.totals),
    format: decimals(2),
  },
  turretDamage: {
    label: "Daño a torres",
    hint: "Media por partida",
    value: (s) => perGame(s.totals.damageToTurrets, s.totals),
    format: integer,
  },
  firstBloods: {
    label: "Primeras sangres",
    hint: "Total de first bloods",
    value: (s) => (s.totals.games === 0 ? null : s.totals.firstBloods),
    format: integer,
  },
  pentaKills: {
    label: "Pentakills",
    hint: "Total de pentakills",
    value: (s) => (s.totals.games === 0 ? null : s.totals.pentaKills),
    format: integer,
  },
  bestWinStreak: {
    label: "Mejor racha",
    hint: "Victorias seguidas",
    value: (s) => s.bestWinStreak,
    format: integer,
  },
} satisfies Record<string, StatDefinition>;

export type StatKey = keyof typeof STATS;

export const STAT_KEYS = Object.keys(STATS) as StatKey[];

/** Comprova si un text (p. ex. el tros "kda" de l'adreça /tops/kda) és una estadística que existeix. */
export function isStatKey(value: string): value is StatKey {
  return (STAT_KEYS as string[]).includes(value);
}

/** El valor d'una estadística com a text: "3.23", "53.7 %"... o "—" si no en té. */
export function formatStatValue(key: StatKey, value: number | null): string {
  return value === null ? "—" : STATS[key].format(value);
}

export interface StatEntry {
  player: Player;
  value: number | null;
}

/** Tots els jugadors ordenats per una estadística, del millor al pitjor. Els que no en tenen, al final. */
export function statLeaderboard(stats: PlayerStats[], key: StatKey): StatEntry[] {
  const def: StatDefinition = STATS[key];
  return stats
    .map((s) => ({ player: s.player, value: def.value(s) }))
    .sort((a, b) => {
      if (a.value === null && b.value === null) return byGameName(a.player, b.player);
      if (a.value === null) return 1;
      if (b.value === null) return -1;
      return b.value - a.value || byGameName(a.player, b.player);
    });
}

/** Qui lidera una estadística (el primer del seu rànquing), o null si ningú en té o el millor és 0. */
export function statLeader(stats: PlayerStats[], key: StatKey): StatEntry | null {
  const first = statLeaderboard(stats, key)[0];
  return first && first.value !== null && first.value > 0 ? first : null;
}
