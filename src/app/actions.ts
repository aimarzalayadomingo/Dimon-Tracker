"use server";
// "use server": les funcions d'aquest fitxer s'executen AL SERVIDOR, encara que les
// cridi un botó del navegador. El navegador només envia "executa refreshNow" i rep la resposta.
// Per això aquí es pot fer servir la clau de Riot sense que arribi mai al navegador.

import { refresh } from "next/cache";
import { collectOnce } from "@/collector/collect.ts";
import { loadPlayersConfig } from "@/collector/playersConfig.ts";
import { getSeasonStart } from "@/config.ts";
import { getSharedDatabase } from "@/persistence/db.ts";

export interface RefreshState {
  ok: boolean;
  message: string;
}

// Mínim 60 s entre actualitzacions manuals, encara que cliquin diverses persones,
// per no gastar el límit de peticions de Riot (100 cada 2 minuts).
const COOLDOWN_MS = 60_000;
let lastRun = 0;

export async function refreshNow(): Promise<RefreshState> {
  const wait = lastRun + COOLDOWN_MS - Date.now();
  if (wait > 0) {
    return { ok: false, message: `Espera ${Math.ceil(wait / 1000)} s para volver a actualizar.` };
  }
  lastRun = Date.now();

  let changes = 0;
  try {
    // La mateixa volta que fa el recol·lector cada 5 minuts.
    await collectOnce(getSharedDatabase(), loadPlayersConfig(), getSeasonStart(), (message) => {
      changes += 1;
      console.log(`[actualització manual] ${message}`);
    });
  } catch (error) {
    console.error("[actualització manual]", error);
    return { ok: false, message: "No se ha podido actualizar. Inténtalo más tarde." };
  }

  refresh(); // torna a generar la pàgina actual amb les dades noves
  return {
    ok: true,
    message: changes === 0 ? "Todo al día: no había nada nuevo." : "¡Actualizado!",
  };
}
