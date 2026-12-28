// Una "volta" del recol·lector: demana a Riot el que hi ha de nou i ho desa.
// Fa servir les altres capes: riot/ (d'on surten les dades), domain/ (què són)
// i persistence/ (on es desen).

import { formatRank } from "../domain/rank.ts";
import { parseRiotId } from "../domain/riotId.ts";
import type { Player } from "../domain/types.ts";
import type { Db } from "../persistence/db.ts";
import { transaction } from "../persistence/db.ts";
import { getKnownMatchIds, saveMatch } from "../persistence/matches.ts";
import { findPlayerByRiotId, upsertPlayer } from "../persistence/players.ts";
import { saveRankIfChanged } from "../persistence/ranks.ts";
import { getAccountByRiotId } from "../riot/account.ts";
import { getSoloQueueStanding } from "../riot/league.ts";
import { getMatch, getSoloQueueMatchIds, toMatchSummary } from "../riot/match.ts";
import type { MatchDto } from "../riot/dto.ts";
import type { PlayerConfig } from "./playersConfig.ts";

export type Log = (message: string) => void;

/**
 * 1. Assegura que tots els amics de la llista són a la base de dades (amb el PUUID).
 *    El PUUID només es demana a Riot el primer cop.
 */
async function syncPlayers(db: Db, config: PlayerConfig[], log: Log): Promise<Player[]> {
  const players: Player[] = [];
  for (const entry of config) {
    try {
      const id = parseRiotId(entry.riotId);
      let player = findPlayerByRiotId(db, id.gameName, id.tagLine);
      if (!player) {
        const account = await getAccountByRiotId(id);
        player = { puuid: account.puuid, name: entry.name, gameName: account.gameName, tagLine: account.tagLine };
        log(`Jugador nou: ${entry.name} (${account.gameName}#${account.tagLine})`);
      } else {
        player = { ...player, name: entry.name };
      }
      upsertPlayer(db, player);
      players.push(player);
    } catch (error) {
      log(`No s'ha pogut afegir ${entry.name} (${entry.riotId}): ${(error as Error).message}`);
    }
  }
  return players;
}

/** 2. Rang de cada jugador: es desa una fila nova només si ha canviat. */
async function updateRanks(db: Db, players: Player[], log: Log): Promise<void> {
  for (const player of players) {
    try {
      const standing = await getSoloQueueStanding(player.puuid);
      if (saveRankIfChanged(db, player.puuid, standing)) {
        log(`Rang de ${player.name}: ${formatRank(standing)}`);
      }
    } catch (error) {
      log(`Error amb el rang de ${player.name}: ${(error as Error).message}`);
    }
  }
}

/**
 * 3. Partides noves de cada jugador. Si diversos amics han jugat la mateixa partida,
 *    només la demanem un cop (`cache`) i en desem el resum de cadascun.
 */
async function updateMatches(db: Db, players: Player[], seasonStart: Date, log: Log): Promise<void> {
  const byPuuid = new Map(players.map((p) => [p.puuid, p]));
  const cache = new Map<string, MatchDto>();

  for (const player of players) {
    try {
      const known = getKnownMatchIds(db, player.puuid);
      const ids = await getSoloQueueMatchIds(player.puuid, seasonStart);
      const newIds = ids.filter((id) => !known.has(id));
      if (newIds.length === 0) continue;

      for (const matchId of newIds) {
        const match = cache.get(matchId) ?? (await getMatch(matchId));
        cache.set(matchId, match);
        // Desem el resum de tots els amics que hi han jugat, en una sola transacció.
        transaction(db, () => {
          for (const puuid of match.metadata.participants) {
            const friend = byPuuid.get(puuid);
            const summary = friend && toMatchSummary(match, friend.puuid);
            if (summary) saveMatch(db, summary);
          }
        });
      }
      log(`${player.name}: ${newIds.length} partida/es nova/es`);
    } catch (error) {
      log(`Error amb les partides de ${player.name}: ${(error as Error).message}`);
    }
  }
}

export async function collectOnce(
  db: Db,
  config: PlayerConfig[],
  seasonStart: Date,
  log: Log,
): Promise<void> {
  const players = await syncPlayers(db, config, log);
  await updateRanks(db, players, log);
  await updateMatches(db, players, seasonStart, log);
}
