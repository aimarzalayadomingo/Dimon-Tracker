import type { MatchSummary } from "../domain/types.ts";
import { riotGet } from "./client.ts";
import type { MatchDto } from "./dto.ts";

/** Identificador de la cua Solo/Duo a l'API de partides. */
export const SOLO_QUEUE_ID = 420;

/** Identificadors de les partides de Solo/Duo jugades des de `since`, de la més nova a la més antiga (màx. 100). */
export function getSoloQueueMatchIds(puuid: string, since: Date): Promise<string[]> {
  return riotGet<string[]>("europe", `/lol/match/v5/matches/by-puuid/${puuid}/ids`, {
    queue: SOLO_QUEUE_ID,
    startTime: Math.floor(since.getTime() / 1000), // Riot el vol en segons
    start: 0,
    count: 100,
  });
}

export function getMatch(matchId: string): Promise<MatchDto> {
  return riotGet<MatchDto>("europe", `/lol/match/v5/matches/${matchId}`);
}

/** Extreu d'una partida sencera només el resum d'un jugador. null si no hi ha jugat. */
export function toMatchSummary(match: MatchDto, puuid: string): MatchSummary | null {
  const p = match.info.participants.find((x) => x.puuid === puuid);
  if (!p) return null;
  return {
    matchId: match.metadata.matchId,
    puuid,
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
  };
}
