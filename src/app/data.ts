// D'on treuen les dades les pàgines. Fa el mateix que scripts/standings.ts:
// base de dades → objectes del domini → estadístiques calculades.
// (Aquest fitxer no és cap pàgina: a src/app/ només són pàgines els que es diuen page.tsx.)

import { connection } from "next/server";
import { getSeasonStart } from "@/config.ts";
import { computePlayerStats, type PlayerStats } from "@/domain/leaderboards.ts";
import type { MatchSummary } from "@/domain/types.ts";
import { getSharedDatabase } from "@/persistence/db.ts";
import { loadAllPlayerData } from "@/persistence/playerData.ts";

export interface PlayerRow {
  stats: PlayerStats;
  recentMatches: MatchSummary[]; // les 5 últimes, per al desplegable
}

/** Tots els jugadors, amb les estadístiques i les últimes 5 partides. */
export async function loadPlayers(): Promise<PlayerRow[]> {
  // "Espera't que arribi una visita de veritat abans de continuar."
  // Sense això, Next.js llegiria la base de dades un sol cop en compilar la web
  // i mostraria sempre aquella foto, encara que el recol·lector l'actualitzi.
  await connection();
  return loadAllPlayerData(getSharedDatabase(), getSeasonStart()).map((data) => ({
    stats: computePlayerStats(data),
    recentMatches: data.matches.slice(0, 5),
  }));
}

/** Només les estadístiques (per a les pàgines de tops). */
export async function loadPlayerStats(): Promise<PlayerStats[]> {
  return (await loadPlayers()).map((p) => p.stats);
}
