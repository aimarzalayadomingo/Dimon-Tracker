// D'on treuen les dades les pàgines. Fa el mateix que scripts/standings.ts:
// base de dades → objectes del domini → estadístiques calculades.
// (Aquest fitxer no és cap pàgina: a src/app/ només són pàgines els que es diuen page.tsx.)

import { connection } from "next/server";
import { getSeasonStart } from "@/config.ts";
import { computePlayerStats, type PlayerStats } from "@/domain/leaderboards.ts";
import type { MatchSummary } from "@/domain/types.ts";
import { getSharedDatabase } from "@/persistence/db.ts";
import { loadAllPlayerData } from "@/persistence/playerData.ts";

export interface PlayerDetail {
  stats: PlayerStats;
  recentMatches: MatchSummary[];
}

/** Un sol jugador: les seves estadístiques i les últimes 5 partides. null si no existeix. */
export async function loadPlayerDetail(puuid: string): Promise<PlayerDetail | null> {
  await connection();
  const data = loadAllPlayerData(getSharedDatabase(), getSeasonStart()).find(
    (d) => d.player.puuid === puuid,
  );
  if (!data) return null;
  return { stats: computePlayerStats(data), recentMatches: data.matches.slice(0, 5) };
}

export async function loadPlayerStats(): Promise<PlayerStats[]> {
  // "Espera't que arribi una visita de veritat abans de continuar."
  // Sense això, Next.js llegiria la base de dades un sol cop en compilar la web
  // i mostraria sempre aquella foto, encara que el recol·lector l'actualitzi.
  await connection();
  const data = loadAllPlayerData(getSharedDatabase(), getSeasonStart());
  return data.map(computePlayerStats);
}
