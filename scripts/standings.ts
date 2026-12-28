// Escriu al terminal tot el que mostrarà la web, llegint NOMÉS la base de dades
// (igual que farà la web). Serveix per comprovar les dades abans de fer la part visual.
// Ús:  npm run standings

import { getSeasonStart } from "../src/config.ts";
import { formatDuration, formatKdaLine } from "../src/domain/format.ts";
import {
  computePlayerStats,
  rankLeaderboard,
  STATS,
  statLeader,
  statLeaderboard,
  type StatKey,
} from "../src/domain/leaderboards.ts";
import { formatRank } from "../src/domain/rank.ts";
import { opggUrl } from "../src/domain/riotId.ts";
import { openDatabase } from "../src/persistence/db.ts";
import { loadAllPlayerData } from "../src/persistence/playerData.ts";

const db = openDatabase();
const data = loadAllPlayerData(db, getSeasonStart());
db.close();

if (data.length === 0) {
  console.log("La base de dades és buida. Executa primer: npm run collect:once");
  process.exit(0);
}

const stats = data.map(computePlayerStats);
const fmt = (key: StatKey, v: number | null) => (v === null ? "—" : STATS[key].format(v));

console.log("\n=== RÀNQUING ===");
console.table(
  rankLeaderboard(stats).map((s, i) => ({
    "#": i + 1,
    Jugador: s.player.name,
    Rang: formatRank(s.rank),
    Partides: s.games,
    Winrate: fmt("winrate", s.winrate),
    KDA: fmt("kda", s.kda),
  })),
);

const keys = Object.keys(STATS) as StatKey[];

console.log("\n=== TOPS ===");
for (const key of keys) {
  const leader = statLeader(stats, key);
  console.log(`${STATS[key].label}: ${leader ? `${leader.player.name} (${fmt(key, leader.value)})` : "—"}`);
}

for (const key of keys) {
  console.log(`\n=== RÀNQUING DE ${STATS[key].label.toUpperCase()} ===`);
  statLeaderboard(stats, key).forEach((e, i) => console.log(`${i + 1}. ${e.player.name}: ${fmt(key, e.value)}`));
}

console.log("\n=== ÚLTIMES 5 PARTIDES ===");
for (const { player, matches } of data) {
  console.log(`\n${player.name} — ${opggUrl(player)}`);
  if (matches.length === 0) console.log("  (cap partida des de l'inici de la competició)");
  for (const m of matches.slice(0, 5)) {
    const result = m.remake ? "REMAKE " : m.win ? "VICTÒRIA" : "DERROTA ";
    console.log(
      `  ${result}  ${m.champion.padEnd(12)} ${formatKdaLine(m.kills, m.deaths, m.assists).padEnd(9)}` +
        ` ${String(m.cs).padStart(3)} CS  ${formatDuration(m.durationSeconds)}  ${m.playedAt.toLocaleString("ca-ES")}`,
    );
  }
}
