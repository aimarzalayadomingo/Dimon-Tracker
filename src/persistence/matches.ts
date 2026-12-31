import { QUEUES, queueFromId, type Queue } from "../domain/queues.ts";
import type { MatchSummary } from "../domain/types.ts";
import type { Db } from "./db.ts";

interface MatchRow {
  match_id: string;
  puuid: string;
  queue_id: number;
  champion: string;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  items: string;
  win: number;
  remake: number;
  duration_seconds: number;
  played_at: string;
  damage_to_champions: number;
  damage_to_turrets: number;
  gold: number;
  vision_score: number;
  team_kills: number;
  first_blood: number;
  penta_kills: number;
  largest_multi_kill: number;
}

function toMatch(row: MatchRow): MatchSummary {
  return {
    matchId: row.match_id,
    puuid: row.puuid,
    queue: queueFromId(row.queue_id) ?? "soloq",
    champion: row.champion,
    kills: row.kills,
    deaths: row.deaths,
    assists: row.assists,
    cs: row.cs,
    items: JSON.parse(row.items) as number[],
    win: row.win === 1,
    remake: row.remake === 1,
    durationSeconds: row.duration_seconds,
    playedAt: new Date(row.played_at),
    damageToChampions: row.damage_to_champions,
    damageToTurrets: row.damage_to_turrets,
    gold: row.gold,
    visionScore: row.vision_score,
    teamKills: row.team_kills,
    firstBlood: row.first_blood === 1,
    pentaKills: row.penta_kills,
    largestMultiKill: row.largest_multi_kill,
  };
}

/** Els identificadors de les partides que ja tenim d'un jugador (per no tornar-les a demanar). */
export function getKnownMatchIds(db: Db, puuid: string): Set<string> {
  const rows = db.prepare("SELECT match_id FROM matches WHERE puuid = ?").all(puuid) as unknown as {
    match_id: string;
  }[];
  return new Set(rows.map((r) => r.match_id));
}

export function saveMatch(db: Db, m: MatchSummary): void {
  db.prepare(
    `INSERT OR IGNORE INTO matches
       (match_id, puuid, queue_id, champion, kills, deaths, assists, cs, items, win, remake, duration_seconds, played_at,
        damage_to_champions, damage_to_turrets, gold, vision_score, team_kills, first_blood, penta_kills,
        largest_multi_kill)
     VALUES
       (:matchId, :puuid, :queueId, :champion, :kills, :deaths, :assists, :cs, :items, :win, :remake, :durationSeconds, :playedAt,
        :damageToChampions, :damageToTurrets, :gold, :visionScore, :teamKills, :firstBlood, :pentaKills,
        :largestMultiKill)`,
  ).run({
    matchId: m.matchId,
    puuid: m.puuid,
    queueId: QUEUES[m.queue].queueId,
    champion: m.champion,
    kills: m.kills,
    deaths: m.deaths,
    assists: m.assists,
    cs: m.cs,
    items: JSON.stringify(m.items),
    win: m.win ? 1 : 0,
    remake: m.remake ? 1 : 0,
    durationSeconds: m.durationSeconds,
    playedAt: m.playedAt.toISOString(),
    damageToChampions: m.damageToChampions,
    damageToTurrets: m.damageToTurrets,
    gold: m.gold,
    visionScore: m.visionScore,
    teamKills: m.teamKills,
    firstBlood: m.firstBlood ? 1 : 0,
    pentaKills: m.pentaKills,
    largestMultiKill: m.largestMultiKill,
  });
}

/** Partides d'un jugador en una cua des de `since`, de la més nova a la més antiga. */
export function getMatches(db: Db, puuid: string, queue: Queue, since: Date, limit?: number): MatchSummary[] {
  const rows = db
    .prepare(
      `SELECT * FROM matches WHERE puuid = :puuid AND queue_id = :queueId AND played_at >= :since
       ORDER BY played_at DESC LIMIT :limit`,
    )
    .all({ puuid, queueId: QUEUES[queue].queueId, since: since.toISOString(), limit: limit ?? -1 }) as unknown as MatchRow[];
  return rows.map(toMatch);
}
