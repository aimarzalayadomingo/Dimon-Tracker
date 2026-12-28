// Llegeix la llista d'amics de config/players.json (fitxer ignorat per git).

import { existsSync, readFileSync } from "node:fs";

export interface PlayerConfig {
  name: string; // com l'anomenem nosaltres
  riotId: string; // "Nom#TAG"
}

export const PLAYERS_CONFIG_PATH = "config/players.json";

export function loadPlayersConfig(path: string = PLAYERS_CONFIG_PATH): PlayerConfig[] {
  // turbopackIgnore: el fitxer es llegeix mentre el programa funciona; Next.js no l'ha
  // d'empaquetar dins la web (ni a ell ni la resta del projecte).
  if (!existsSync(/* turbopackIgnore: true */ path)) {
    throw new Error(`No existeix ${path}. Copia config/players.example.json a ${path} i omple-hi els amics.`);
  }
  // `unknown`: no ens fiem del contingut fins que l'hàgim comprovat.
  const data: unknown = JSON.parse(readFileSync(/* turbopackIgnore: true */ path, "utf8"));
  if (!Array.isArray(data)) throw new Error(`${path} ha de ser una llista: [ {...}, {...} ]`);

  return data.map((entry: unknown, i): PlayerConfig => {
    const e = entry as Partial<PlayerConfig> | null;
    if (typeof e?.name !== "string" || typeof e?.riotId !== "string") {
      throw new Error(`${path}, entrada ${i + 1}: cal "name" i "riotId" (text).`);
    }
    return { name: e.name, riotId: e.riotId };
  });
}
