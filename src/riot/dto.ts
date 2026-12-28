// La forma de les respostes de Riot (DTO = Data Transfer Object: les dades tal com
// arriben de fora). Només hi posem els camps que fem servir; Riot n'envia molts més.
// Referència: https://developer.riotgames.com/apis

export interface AccountDto {
  puuid: string;
  gameName: string;
  tagLine: string;
}

export interface LeagueEntryDto {
  queueType: string; // "RANKED_SOLO_5x5", "RANKED_FLEX_SR"...
  tier: string; // "GOLD"
  rank: string; // "II" (a Master+ Riot hi posa "I")
  leaguePoints: number;
  wins: number;
  losses: number;
}

export interface MatchDto {
  metadata: {
    matchId: string;
    participants: string[]; // PUUID dels 10 jugadors
  };
  info: {
    gameCreation: number; // mil·lisegons des de 1970
    gameStartTimestamp?: number;
    gameDuration: number; // segons
    queueId: number;
    participants: ParticipantDto[];
  };
}

export interface ParticipantDto {
  puuid: string;
  teamId: number; // 100 = equip blau, 200 = equip vermell
  championName: string;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  win: boolean;
  gameEndedInEarlySurrender: boolean;
  totalDamageDealtToChampions: number;
  damageDealtToTurrets: number;
  goldEarned: number;
  visionScore: number;
  firstBloodKill: boolean;
  pentaKills: number;
  largestMultiKill: number; // 2 = doble, 3 = triple, 4 = quadra, 5 = penta
}
