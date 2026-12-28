// Script de prova del pas 2: escriu el rang d'un jugador al terminal.
// Ús:  npm run rank -- "Nom#TAG"

import { formatRank } from "../src/domain/rank.ts";
import { formatRiotId, opggUrl, parseRiotId } from "../src/domain/riotId.ts";
import { winrate } from "../src/domain/stats.ts";
import { getAccountByRiotId } from "../src/riot/account.ts";
import { getSoloQueueStanding } from "../src/riot/league.ts";

const input = process.argv[2]; // argv[0] és "node", argv[1] el nom de l'script
if (!input) {
  console.error('Falta el Riot ID. Ús: npm run rank -- "Nom#TAG"');
  process.exit(1);
}

const account = await getAccountByRiotId(parseRiotId(input));
console.log(`Jugador: ${formatRiotId(account)}`);

const standing = await getSoloQueueStanding(account.puuid);
console.log(`Solo/Duo: ${formatRank(standing)}`);
if (standing) {
  const wr = winrate(standing.wins, standing.losses);
  console.log(`Partides: ${standing.wins}V ${standing.losses}D (${((wr ?? 0) * 100).toFixed(1)} %)`);
}
console.log(`OP.GG: ${opggUrl(account)}`);
