import { isApexTier, isDivision, isTier, type RankedStanding } from "../domain/rank.ts";
import { riotGet } from "./client.ts";
import type { LeagueEntryDto } from "./dto.ts";

const SOLO_QUEUE = "RANKED_SOLO_5x5";

/** Rang actual a la Solo/Duo, o null si el jugador no té rang en aquesta cua. */
export async function getSoloQueueStanding(puuid: string): Promise<RankedStanding | null> {
  const entries = await riotGet<LeagueEntryDto[]>("euw1", `/lol/league/v4/entries/by-puuid/${puuid}`);
  const solo = entries.find((e) => e.queueType === SOLO_QUEUE);
  if (!solo) return null;
  return toStanding(solo);
}

/** Converteix la resposta de Riot (text lliure) en el tipus del domini (valors comprovats). */
export function toStanding(entry: LeagueEntryDto): RankedStanding {
  if (!isTier(entry.tier)) throw new Error(`Tier desconegut: ${entry.tier}`);
  const division = isApexTier(entry.tier) ? null : entry.rank;
  if (division !== null && !isDivision(division)) throw new Error(`Divisió desconeguda: ${entry.rank}`);
  return {
    tier: entry.tier,
    division,
    lp: entry.leaguePoints,
    wins: entry.wins,
    losses: entry.losses,
  };
}
