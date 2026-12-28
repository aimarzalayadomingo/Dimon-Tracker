// D'on treuen les dades les pàgines. Fa el mateix que scripts/standings.ts:
// base de dades → objectes del domini → estadístiques calculades.
// (Aquest fitxer no és cap pàgina: a src/app/ només són pàgines els que es diuen page.tsx.)

import { connection } from "next/server";
import { getSeasonStart } from "@/config.ts";
import { computePlayerStats, type PlayerStats } from "@/domain/leaderboards.ts";
import { getSharedDatabase } from "@/persistence/db.ts";
import { loadAllPlayerData } from "@/persistence/playerData.ts";

export async function loadPlayerStats(): Promise<PlayerStats[]> {
  // "Espera't que arribi una visita de veritat abans de continuar."
  // Sense això, Next.js llegiria la base de dades un sol cop en compilar la web
  // i mostraria sempre aquella foto, encara que el recol·lector l'actualitzi.
  await connection();
  const data = loadAllPlayerData(getSharedDatabase(), getSeasonStart());
  return data.map(computePlayerStats);
}
