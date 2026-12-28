// Data Dragon: el servei d'imatges oficial i gratuït de Riot (campions, objectes...).
// No cal clau: són fitxers públics. Les adreces porten la versió del joc, per exemple:
//   https://ddragon.leagueoflegends.com/cdn/16.24.1/img/champion/Nunu.png

import { cacheLife } from "next/cache";

const BASE = "https://ddragon.leagueoflegends.com";
const FALLBACK_VERSION = "16.24.1"; // per si un dia no es pot consultar la llista

/**
 * La versió més nova de Data Dragon. Canvia cada pegat (unes 2 setmanes),
 * així que no cal demanar-la a cada visita.
 * "use cache" + cacheLife("days"): Next.js recorda el resultat i només el torna a
 * demanar al cap d'un dia.
 */
export async function getDdragonVersion(): Promise<string> {
  "use cache";
  cacheLife("days");
  try {
    const res = await fetch(`${BASE}/api/versions.json`);
    const versions = (await res.json()) as string[];
    return versions[0] ?? FALLBACK_VERSION;
  } catch {
    return FALLBACK_VERSION;
  }
}

// L'API de partides i Data Dragon no sempre anomenen igual els campions.
const CHAMPION_IMAGE_NAMES: Record<string, string> = {
  FiddleSticks: "Fiddlesticks",
};

export function championIconUrl(version: string, championName: string): string {
  const name = CHAMPION_IMAGE_NAMES[championName] ?? championName;
  return `${BASE}/cdn/${version}/img/champion/${name}.png`;
}

/** null si l'espai és buit (id 0). */
export function itemIconUrl(version: string, itemId: number): string | null {
  return itemId === 0 ? null : `${BASE}/cdn/${version}/img/item/${itemId}.png`;
}
