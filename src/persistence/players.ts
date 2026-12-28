import type { Player } from "../domain/types.ts";
import type { Db } from "./db.ts";

interface PlayerRow {
  puuid: string;
  name: string;
  game_name: string;
  tag_line: string;
}

function toPlayer(row: PlayerRow): Player {
  return { puuid: row.puuid, name: row.name, gameName: row.game_name, tagLine: row.tag_line };
}

/** Insereix el jugador, o l'actualitza si ja hi era (per si ha canviat de nom). */
export function upsertPlayer(db: Db, p: Player): void {
  db.prepare(
    `INSERT INTO players (puuid, name, game_name, tag_line)
     VALUES (:puuid, :name, :gameName, :tagLine)
     ON CONFLICT (puuid) DO UPDATE SET
       name = excluded.name, game_name = excluded.game_name, tag_line = excluded.tag_line`,
  ).run({ puuid: p.puuid, name: p.name, gameName: p.gameName, tagLine: p.tagLine });
}

/**
 * Tots els jugadors, en l'ordre en què es van afegir (rowid és el número de fila intern de SQLite).
 * Així cadascú conserva el seu color als gràfics encara que n'entrin de nous.
 */
export function listPlayers(db: Db): Player[] {
  const rows = db.prepare("SELECT * FROM players ORDER BY rowid").all() as unknown as PlayerRow[];
  return rows.map(toPlayer);
}

/** Busca per Riot ID sense distingir majúscules (Riot tampoc no ho fa). */
export function findPlayerByRiotId(db: Db, gameName: string, tagLine: string): Player | null {
  const row = db
    .prepare(
      `SELECT * FROM players
       WHERE game_name = :gameName COLLATE NOCASE AND tag_line = :tagLine COLLATE NOCASE`,
    )
    .get({ gameName, tagLine }) as unknown as PlayerRow | undefined;
  return row ? toPlayer(row) : null;
}
