// Rànquings: el principal (per rang) i els d'estadístiques (KDA, winrate, partides...).

import { compareRanks } from "./rank.ts";
import { gamesPlayed, kdaRatio, kdaTotals, winrate, type KdaTotals } from "./stats.ts";
import type { Player, PlayerData, RankSnapshot } from "./types.ts";

/** Un jugador amb totes les estadístiques ja calculades. */
export interface PlayerStats {
  player: Player;
  rank: RankSnapshot | null;
  games: number;
  winrate: number | null;
  kdaTotals: KdaTotals;
  kda: number | null;
}

const byGameName = (a: Player, b: Player) => a.gameName.localeCompare(b.gameName);

export function computePlayerStats(data: PlayerData): PlayerStats {
  const wins = data.rank?.wins ?? 0;
  const losses = data.rank?.losses ?? 0;
  const totals = kdaTotals(data.matches);
  return {
    player: data.player,
    rank: data.rank,
    games: gamesPlayed(wins, losses),
    winrate: winrate(wins, losses),
    kdaTotals: totals,
    kda: kdaRatio(totals),
  };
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
  label: string;
  value: (s: PlayerStats) => number | null;
  format: (value: number) => string;
}

export const STATS = {
  kda: {
    label: "KDA",
    value: (s) => s.kda,
    format: (v) => v.toFixed(2),
  },
  winrate: {
    label: "Winrate",
    value: (s) => s.winrate,
    format: (v) => `${(v * 100).toFixed(1)} %`,
  },
  games: {
    label: "Partidas jugadas",
    value: (s) => s.games,
    format: (v) => String(v),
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

/** Qui lidera una estadística (el primer del seu rànquing), o null si ningú en té. */
export function statLeader(stats: PlayerStats[], key: StatKey): StatEntry | null {
  const first = statLeaderboard(stats, key)[0];
  return first && first.value !== null ? first : null;
}
