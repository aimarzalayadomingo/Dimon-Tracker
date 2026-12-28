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
