// Les entitats del domini: la forma de les dades amb què treballa tota l'aplicació.
// Són com les classes del model de domini, però només amb atributs (sense mètodes).

import type { Queue } from "./queues.ts";
import type { RankedStanding } from "./rank.ts";

export interface Player {
  puuid: string; // identificador fix de Riot, no canvia encara que es canviï el nom
  name: string; // sobrenom del config (ex.: "Dimon"); la web mostra el gameName
  gameName: string; // la part del Riot ID abans del # (ex.: "Donnald Pump")
  tagLine: string; // la part després del # (ex.: "Taco")
}

/** Una foto del rang en un moment concret. */
export interface RankSnapshot extends RankedStanding {
  recordedAt: Date;
}

/** El resum d'una partida d'un jugador: només el que necessitem, no tota la resposta de Riot. */
export interface MatchSummary {
  matchId: string;
  puuid: string;
  queue: Queue; // Solo/Duo o Flex
  champion: string;
  kills: number;
  deaths: number;
  assists: number;
  cs: number; // súbdits + monstres de la jungla
  items: number[]; // 7 identificadors d'objecte (0 = buit); l'últim és el ward
  win: boolean;
  remake: boolean; // partida acabada amb rendició primerenca: no compta per a les estadístiques
  durationSeconds: number;
  playedAt: Date;
  damageToChampions: number;
  damageToTurrets: number;
  gold: number;
  visionScore: number;
  teamKills: number; // kills de tot el seu equip (per a la participació en kills)
  firstBlood: boolean;
  pentaKills: number;
  largestMultiKill: number; // 2 = doble, 3 = triple, 4 = quadra, 5 = penta
}

/** Tot el que sabem d'un jugador: les dades en brut, abans de fer càlculs. */
export interface PlayerData {
  player: Player;
  rank: RankSnapshot | null; // null = sense rang en aquesta cua
  matches: MatchSummary[]; // de la més nova a la més antiga
}
