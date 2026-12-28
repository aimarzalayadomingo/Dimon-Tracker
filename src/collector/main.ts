// Punt d'entrada del recol·lector.
//   npm run collect        -> s'executa cada 5 minuts fins que l'aturis (Ctrl + C)
//   npm run collect:once   -> fa una sola volta i acaba (per provar)

import { getSeasonStart } from "../config.ts";
import { openDatabase } from "../persistence/db.ts";
import { collectOnce, type Log } from "./collect.ts";
import { loadPlayersConfig } from "./playersConfig.ts";

const INTERVAL_MS = 5 * 60 * 1000;
const once = process.argv.includes("--once");

const log: Log = (message) => console.log(`[${new Date().toLocaleString("ca-ES")}] ${message}`);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const db = openDatabase();
const seasonStart = getSeasonStart();
log(`Recol·lector engegat. Partides des del ${seasonStart.toLocaleDateString("ca-ES")}.`);

for (;;) {
  try {
    // La llista es torna a llegir a cada volta: si afegeixes un amic, no cal reiniciar.
    await collectOnce(db, loadPlayersConfig(), seasonStart, log);
    log("Volta acabada. Si no surt res més amunt, és que no hi havia res de nou.");
  } catch (error) {
    // Un error no ha d'aturar el recol·lector: ho tornarà a provar a la volta següent.
    log(`Error a la volta: ${(error as Error).message}`);
  }
  if (once) break;
  const next = new Date(Date.now() + INTERVAL_MS).toLocaleTimeString("ca-ES");
  log(`Propera volta a les ${next}. Per aturar-lo: Ctrl + C`);
  await sleep(INTERVAL_MS);
}

db.close();
