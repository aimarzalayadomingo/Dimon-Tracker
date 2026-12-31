// Riot ID ("Nom#TAG") i enllaços a OP.GG i DeepLOL.

export interface RiotId {
  gameName: string;
  tagLine: string;
}

/** "Donnald Pump#Taco" -> { gameName: "Donnald Pump", tagLine: "Taco" } */
export function parseRiotId(text: string): RiotId {
  const parts = text.trim().split("#");
  if (parts.length !== 2 || parts[0].trim() === "" || parts[1].trim() === "") {
    throw new Error(`Riot ID no vàlid: "${text}". El format és Nom#TAG.`);
  }
  return { gameName: parts[0].trim(), tagLine: parts[1].trim() };
}

export function formatRiotId(id: RiotId): string {
  return `${id.gameName}#${id.tagLine}`;
}

/**
 * Enllaç al perfil d'OP.GG (servidor EUW).
 * Format: https://op.gg/lol/summoners/euw/Nom-TAG
 * encodeURIComponent converteix els caràcters que no poden anar en una adreça
 * (com l'espai, que passa a ser %20).
 */
export function opggUrl(id: RiotId): string {
  return `https://op.gg/lol/summoners/euw/${encodeURIComponent(`${id.gameName}-${id.tagLine}`)}`;
}

/** Enllaç al perfil de DeepLOL (servidor EUW). Format: https://www.deeplol.gg/summoner/euw/Nom-TAG */
export function deeplolUrl(id: RiotId): string {
  return `https://www.deeplol.gg/summoner/euw/${encodeURIComponent(`${id.gameName}-${id.tagLine}`)}`;
}
