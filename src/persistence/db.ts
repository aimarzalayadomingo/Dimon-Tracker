// Obre la base de dades SQLite i crea les taules si encara no existeixen.
// SQLite és tota en un sol fitxer (data/dimon.db); no cal cap servidor.

import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { getDatabasePath } from "../config.ts";

export type Db = DatabaseSync;

const SCHEMA = `
  -- Jugadors que seguim
  CREATE TABLE IF NOT EXISTS players (
    puuid     TEXT PRIMARY KEY,
    name      TEXT NOT NULL,
    game_name TEXT NOT NULL,
    tag_line  TEXT NOT NULL
  );

  -- Historial de rangs: una fila nova només quan el rang canvia, per a cada cua.
  -- tier NULL = el jugador no té rang en aquell moment.
  CREATE TABLE IF NOT EXISTS rank_snapshots (
    id          INTEGER PRIMARY KEY,
    puuid       TEXT NOT NULL REFERENCES players(puuid),
    queue_id    INTEGER NOT NULL DEFAULT 420, -- 420 = Solo/Duo, 440 = Flex
    tier        TEXT,
    division    TEXT,
    lp          INTEGER NOT NULL,
    wins        INTEGER NOT NULL,
    losses      INTEGER NOT NULL,
    recorded_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS rank_snapshots_by_player_queue ON rank_snapshots (puuid, queue_id, recorded_at);

  -- Resum de cada partida per a cada jugador nostre que hi ha jugat.
  CREATE TABLE IF NOT EXISTS matches (
    match_id         TEXT NOT NULL,
    puuid            TEXT NOT NULL REFERENCES players(puuid),
    queue_id         INTEGER NOT NULL DEFAULT 420, -- 420 = Solo/Duo, 440 = Flex
    champion         TEXT NOT NULL,
    kills            INTEGER NOT NULL,
    deaths           INTEGER NOT NULL,
    assists          INTEGER NOT NULL,
    cs               INTEGER NOT NULL,
    items            TEXT NOT NULL,     -- llista JSON: [3089, 3020, ...]
    win              INTEGER NOT NULL,  -- SQLite no té booleans: 1 = sí, 0 = no
    remake           INTEGER NOT NULL,
    duration_seconds INTEGER NOT NULL,
    played_at        TEXT NOT NULL,
    damage_to_champions INTEGER NOT NULL,
    damage_to_turrets   INTEGER NOT NULL,
    gold                INTEGER NOT NULL,
    vision_score        INTEGER NOT NULL,
    team_kills          INTEGER NOT NULL,
    first_blood         INTEGER NOT NULL,
    penta_kills         INTEGER NOT NULL,
    largest_multi_kill  INTEGER NOT NULL,
    PRIMARY KEY (match_id, puuid)
  );
  CREATE INDEX IF NOT EXISTS matches_by_player_queue ON matches (puuid, queue_id, played_at);
`;

export function openDatabase(path: string = getDatabasePath()): Db {
  mkdirSync(dirname(path), { recursive: true }); // crea la carpeta data/ si no hi és
  const db = new DatabaseSync(path);
  // WAL permet que la web llegeixi mentre el recol·lector escriu.
  // busy_timeout: si l'altre programa (web o recol·lector) està escrivint, espera fins a 5 s en lloc de fallar.
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  migrate(db);
  db.exec(SCHEMA);
  return db;
}

/**
 * Migracions: canvis a l'estructura d'una base de dades que ja té dades.
 * SQLite guarda un número (user_version) que fem servir per saber en quina versió està.
 */
const SCHEMA_VERSION = 3;

function migrate(db: Db): void {
  const { user_version: version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
  if (version < 2) {
    // v2: la taula matches té columnes noves (daño, oro, visión...). Les partides antigues
    // no les tenen, així que s'esborren: el recol·lector les torna a demanar a Riot.
    db.exec("DROP TABLE IF EXISTS matches");
  }
  if (version < 3) {
    // v3: Flex. Les dues taules tenen una columna nova, queue_id. Tot el que hi havia era de
    // Solo/Duo, i per això el valor per defecte és 420. Els índexs antics se substitueixen.
    for (const table of ["rank_snapshots", "matches"]) {
      if (tableExists(db, table) && !columnExists(db, table, "queue_id")) {
        db.exec(`ALTER TABLE ${table} ADD COLUMN queue_id INTEGER NOT NULL DEFAULT 420`);
      }
    }
    db.exec("DROP INDEX IF EXISTS rank_snapshots_by_player; DROP INDEX IF EXISTS matches_by_player;");
  }
  db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
}

function tableExists(db: Db, table: string): boolean {
  return db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(table) !== undefined;
}

function columnExists(db: Db, table: string, column: string): boolean {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  return columns.some((c) => c.name === column);
}

let shared: Db | undefined;

/**
 * Una sola connexió per a tot el programa (la fa servir la web).
 * S'obre la primera vegada que algú la demana i després es reutilitza.
 */
export function getSharedDatabase(): Db {
  shared ??= openDatabase();
  return shared;
}

/** Executa `fn` dins d'una transacció: o es desa tot, o no es desa res. */
export function transaction<T>(db: Db, fn: () => T): T {
  db.exec("BEGIN");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
