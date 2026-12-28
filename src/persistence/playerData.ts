// Junta tot el que hi ha a la base de dades de cada jugador en objectes del domini.
// És el que llegiran la web i l'script de standings.

import type { PlayerData } from "../domain/types.ts";
import type { Db } from "./db.ts";
import { getMatches } from "./matches.ts";
import { listPlayers } from "./players.ts";
import { getLatestRank } from "./ranks.ts";

export function loadAllPlayerData(db: Db, seasonStart: Date): PlayerData[] {
  return listPlayers(db).map((player) => ({
    player,
    rank: getLatestRank(db, player.puuid),
    matches: getMatches(db, player.puuid, seasonStart),
  }));
}
