import { test } from "node:test";
import assert from "node:assert/strict";
import { csPerMinute, gamesPlayed, kdaRatio, kdaTotals, matchKda, winrate } from "../src/domain/stats.ts";

test("KDA d'una partida", () => {
  assert.equal(matchKda({ kills: 9, deaths: 4, assists: 5 }), 3.5);
  assert.equal(matchKda({ kills: 3, deaths: 0, assists: 4 }), 7);
});

test("CS per minut", () => {
  assert.equal(csPerMinute(240, 1800), 8); // 240 CS en 30 minuts
  assert.equal(csPerMinute(0, 0), 0);
});

const game = (kills: number, deaths: number, assists: number, remake = false) => ({
  kills,
  deaths,
  assists,
  remake,
});

test("partides jugades = victòries + derrotes", () => {
  assert.equal(gamesPlayed(30, 25), 55);
});

test("winrate", () => {
  assert.equal(winrate(3, 1), 0.75);
  assert.equal(winrate(0, 0), null);
});

test("el KDA suma totes les partides abans de dividir", () => {
  // (10 + 20) / 5 = 6, no la mitjana de KDA de cada partida
  const totals = kdaTotals([game(8, 1, 10), game(2, 4, 10)]);
  assert.deepEqual(totals, { kills: 10, deaths: 5, assists: 20, games: 2 });
  assert.equal(kdaRatio(totals), 6);
});

test("amb 0 morts es divideix per 1", () => {
  assert.equal(kdaRatio(kdaTotals([game(5, 0, 7)])), 12);
});

test("els remakes no compten per al KDA", () => {
  const totals = kdaTotals([game(4, 2, 4), game(0, 3, 0, true)]);
  assert.equal(totals.games, 1);
  assert.equal(kdaRatio(totals), 4);
});

test("sense partides no hi ha KDA", () => {
  assert.equal(kdaRatio(kdaTotals([])), null);
});

// --- Estadístiques de partides ---
import {
  bestWinStreak,
  killParticipation,
  matchTotals,
  perGame,
  perMinute,
} from "../src/domain/stats.ts";
import { makeMatch } from "./fixtures.ts";

test("per minut: suma tot i divideix pels minuts totals", () => {
  // 300 CS en 30 min + 100 CS en 20 min = 400 CS en 50 min = 8/min
  const t = matchTotals([makeMatch({ cs: 300, durationSeconds: 1800 }), makeMatch({ cs: 100, durationSeconds: 1200 })]);
  assert.equal(perMinute(t.cs, t), 8);
});

test("participació en kills", () => {
  // (8 + 10) / 30 = 60 %
  assert.equal(killParticipation(matchTotals([makeMatch()])), 0.6);
});

test("els remakes no compten per a cap estadística", () => {
  const t = matchTotals([makeMatch({ gold: 10000 }), makeMatch({ gold: 999999, remake: true })]);
  assert.equal(t.games, 1);
  assert.equal(perGame(t.gold, t), 10000);
});

test("primeres sangs i pentakills es sumen", () => {
  const t = matchTotals([makeMatch({ firstBlood: true, pentaKills: 1 }), makeMatch({ firstBlood: true })]);
  assert.equal(t.firstBloods, 2);
  assert.equal(t.pentaKills, 1);
});

test("millor ratxa de victòries, en ordre de data", () => {
  const day = (d: number, win: boolean, remake = false) => makeMatch({ playedAt: new Date(`2027-01-0${d}`), win, remake });
  // Per dates: 1V 2V 3D 4V 5V 6(remake) 7V 8D → la millor ratxa és 4-5-7 = 3 (el remake no la trenca)
  // Les passem desordenades a propòsit: la funció les ha d'ordenar per data.
  const matches = [day(8, false), day(4, true), day(1, true), day(6, false, true), day(3, false), day(7, true), day(2, true), day(5, true)];
  assert.equal(bestWinStreak(matches), 3);
});

test("sense partides, les mitjanes són null", () => {
  const t = matchTotals([]);
  assert.equal(perMinute(t.cs, t), null);
  assert.equal(killParticipation(t), null);
});
