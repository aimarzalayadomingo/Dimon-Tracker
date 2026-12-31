import { QUEUES, queueFromId, type Queue } from "../domain/queues.ts";
import type { MatchSummary } from "../domain/types.ts";
import { riotGet } from "./client.ts";
import type { MatchDto } from "./dto.ts";

const PAGE_SIZE = 100; // el màxim que Riot dona en una sola petició
const MAX_PAGES = 10; // límit de seguretat: 1.000 partides

/**
 * Identificadors de totes les partides d'una cua (Solo/Duo o Flex) jugades des de `since`,
 * de la més nova a la més antiga.
 * Riot en dona com a màxim 100 per petició, així que es demanen per pàgines:
 * start=0 (les 100 més noves), start=100 (les 100 següents)... fins que en torni menys de 100.
 * `limit`: com a molt, aquestes (les més noves). Sense límit, totes (fins a 1.000).
 */
export async function getRankedMatchIds(puuid: string, queue: Queue, since: Date, limit?: number): Promise<string[]> {
  const pageSize = Math.min(PAGE_SIZE, limit ?? PAGE_SIZE);
  const maxPages = limit === undefined ? MAX_PAGES : Math.ceil(limit / pageSize);
  const all: string[] = [];
  for (let page = 0; page < maxPages; page++) {
    const ids = await riotGet<string[]>("europe", `/lol/match/v5/matches/by-puuid/${puuid}/ids`, {
      queue: QUEUES[queue].queueId,
      startTime: Math.floor(since.getTime() / 1000), // Riot el vol en segons
      start: page * pageSize,
      count: pageSize,
    });
    all.push(...ids);
    if (ids.length < pageSize) break; // última pàgina
  }
  return all;
}

export function getMatch(matchId: string): Promise<MatchDto> {
  return riotGet<MatchDto>("europe", `/lol/match/v5/matches/${matchId}`);
}

/** Les de Solo/Duo (per als scripts de prova antics). */
export function getSoloQueueMatchIds(puuid: string, since: Date): Promise<string[]> {
  return getRankedMatchIds(puuid, "soloq", since);
}

/**
 * Extreu d'una partida sencera només el resum d'un jugador.
 * null si no hi ha jugat o si la partida no és de cap cua que seguim.
 */
export function toMatchSummary(match: MatchDto, puuid: string): MatchSummary | null {
  const p = match.info.participants.find((x) => x.puuid === puuid);
  const queue = queueFromId(match.info.queueId);
  if (!p || queue === null) return null;
  const teamKills = match.info.participants
    .filter((x) => x.teamId === p.teamId)
    .reduce((sum, x) => sum + x.kills, 0); // reduce: suma les kills dels 5 de l'equip
  return {
    matchId: match.metadata.matchId,
    puuid,
    queue,
    champion: p.championName,
    kills: p.kills,
    deaths: p.deaths,
    assists: p.assists,
    cs: p.totalMinionsKilled + p.neutralMinionsKilled,
    items: [p.item0, p.item1, p.item2, p.item3, p.item4, p.item5, p.item6],
    win: p.win,
    remake: p.gameEndedInEarlySurrender,
    durationSeconds: match.info.gameDuration,
    playedAt: new Date(match.info.gameStartTimestamp ?? match.info.gameCreation),
    damageToChampions: p.totalDamageDealtToChampions,
    damageToTurrets: p.damageDealtToTurrets,
    gold: p.goldEarned,
    visionScore: p.visionScore,
    teamKills,
    firstBlood: p.firstBloodKill,
    pentaKills: p.pentaKills,
    largestMultiKill: p.largestMultiKill,
  };
}
