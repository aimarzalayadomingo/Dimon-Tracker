import { QUEUE_KEYS, QUEUES, type Queue } from "../domain/queues.ts";
import { isApexTier, isDivision, isTier, type RankedStanding } from "../domain/rank.ts";
import { riotGet } from "./client.ts";
import type { LeagueEntryDto } from "./dto.ts";

/**
 * Rang actual a Solo/Duo i a Flex, amb una sola petició: Riot torna una entrada per cada cua
 * en què el jugador té rang. null = sense rang en aquella cua.
 */
export async function getStandings(puuid: string): Promise<Record<Queue, RankedStanding | null>> {
  const entries = await riotGet<LeagueEntryDto[]>("euw1", `/lol/league/v4/entries/by-puuid/${puuid}`);
  const standingOf = (queue: Queue) => {
    const entry = entries.find((e) => e.queueType === QUEUES[queue].leagueType);
    return entry ? toStanding(entry) : null;
  };
  return Object.fromEntries(QUEUE_KEYS.map((q) => [q, standingOf(q)])) as Record<Queue, RankedStanding | null>;
}

/** Rang actual a la Solo/Duo, o null si el jugador no té rang en aquesta cua. */
export async function getSoloQueueStanding(puuid: string): Promise<RankedStanding | null> {
  return (await getStandings(puuid)).soloq;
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
