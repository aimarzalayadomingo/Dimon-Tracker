import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatLpChange,
  ladderPoints,
  lpSeries,
  periodStart,
  periodSummary,
  type RankPoint,
} from "../src/domain/lpHistory.ts";
import type { Rank } from "../src/domain/rank.ts";
import { startOfDay } from "../src/domain/time.ts";

function snap(at: string, rank: Rank | null, wins = 0, losses = 0): RankPoint {
  return { at: new Date(at), rank, wins, losses };
}

describe("ladderPoints", () => {
  it("Iron IV 0 LP és 0 i cada divisió suma 100", () => {
    assert.equal(ladderPoints({ tier: "IRON", division: "IV", lp: 0 }), 0);
    assert.equal(ladderPoints({ tier: "IRON", division: "III", lp: 0 }), 100);
    assert.equal(ladderPoints({ tier: "BRONZE", division: "IV", lp: 0 }), 400);
  });

  it("ascendir de tier compta els LP de veritat (+20, no −80)", () => {
    const before = ladderPoints({ tier: "GOLD", division: "I", lp: 90 });
    const after = ladderPoints({ tier: "PLATINUM", division: "IV", lp: 10 });
    assert.equal(after - before, 20);
  });

  it("Master, Grandmaster i Challenger comparteixen l'escala de LP", () => {
    assert.equal(ladderPoints({ tier: "MASTER", division: null, lp: 0 }), 2800);
    assert.equal(ladderPoints({ tier: "GRANDMASTER", division: null, lp: 500 }), 3300);
    assert.equal(ladderPoints({ tier: "DIAMOND", division: "I", lp: 100 }), 2800);
  });
});

describe("periodSummary", () => {
  const history = [
    snap("2027-01-10T10:00:00Z", { tier: "SILVER", division: "II", lp: 50 }, 10, 10),
    snap("2027-01-12T10:00:00Z", { tier: "SILVER", division: "II", lp: 70 }, 11, 10),
    snap("2027-01-13T10:00:00Z", { tier: "SILVER", division: "I", lp: 10 }, 13, 10),
    snap("2027-01-14T10:00:00Z", { tier: "SILVER", division: "II", lp: 85 }, 13, 12),
  ];

  it("resta l'última foto d'abans de la data de la més nova", () => {
    // des del dia 11: punt de partida Silver II 50 (1050) → final Silver II 85 (1085)
    assert.deepEqual(periodSummary(history, new Date("2027-01-11T00:00:00Z")), { lp: 35, wins: 3, losses: 2 });
    // des del dia 13 a les 12:00: Silver I 10 (1110) → 1085
    assert.deepEqual(periodSummary(history, new Date("2027-01-13T12:00:00Z")), { lp: -25, wins: 0, losses: 2 });
  });

  it("si encara no el seguíem, compta des de la primera foto", () => {
    assert.deepEqual(periodSummary(history, new Date("2027-01-01T00:00:00Z")), { lp: 35, wins: 3, losses: 2 });
  });

  it("sense cap foto amb rang, retorna null", () => {
    assert.equal(periodSummary([], new Date()), null);
    assert.equal(periodSummary([snap("2027-01-10T10:00:00Z", null)], new Date("2027-01-01")), null);
  });

  it("si no ha jugat des de la data, són 0 LP", () => {
    assert.deepEqual(periodSummary(history, new Date("2027-01-20T00:00:00Z")), { lp: 0, wins: 0, losses: 0 });
  });

  it("no depèn de l'ordre de les fotos", () => {
    const shuffled = [history[2], history[0], history[3], history[1]];
    assert.deepEqual(periodSummary(shuffled, new Date("2027-01-11T00:00:00Z")), { lp: 35, wins: 3, losses: 2 });
  });
});

describe("lpSeries", () => {
  it("comença a 0, afegeix un punt per canvi i acaba a ara", () => {
    const history = [
      snap("2027-01-10T10:00:00Z", { tier: "SILVER", division: "II", lp: 50 }),
      snap("2027-01-12T10:00:00Z", { tier: "SILVER", division: "II", lp: 70 }),
      snap("2027-01-13T10:00:00Z", { tier: "SILVER", division: "II", lp: 40 }),
    ];
    const since = new Date("2027-01-11T00:00:00Z");
    const now = new Date("2027-01-15T00:00:00Z");
    assert.deepEqual(lpSeries(history, since, now), [
      { at: since.getTime(), change: 0 },
      { at: new Date("2027-01-12T10:00:00Z").getTime(), change: 20 },
      { at: new Date("2027-01-13T10:00:00Z").getTime(), change: -10 },
      { at: now.getTime(), change: -10 },
    ]);
  });

  it("sense fotos, cap punt", () => {
    assert.deepEqual(lpSeries([], new Date(), new Date()), []);
  });
});

describe("periodStart", () => {
  const now = new Date("2027-03-01T12:00:00Z");
  const season = new Date("2027-01-06T00:00:00Z");

  it("resta els dies del període", () => {
    assert.equal(periodStart("1s", now, season).toISOString(), "2027-02-22T12:00:00.000Z");
  });

  it("mai abans de l'inici de la temporada", () => {
    assert.equal(periodStart("2m", now, season).toISOString(), season.toISOString());
    assert.equal(periodStart("temporada", now, season).toISOString(), season.toISOString());
  });
});

describe("startOfDay (hora d'Espanya)", () => {
  it("a l'hivern, la mitjanit és a les 23:00 UTC del dia abans", () => {
    assert.equal(startOfDay(new Date("2027-01-15T10:00:00Z")).toISOString(), "2027-01-14T23:00:00.000Z");
  });

  it("a l'estiu, a les 22:00 UTC", () => {
    assert.equal(startOfDay(new Date("2027-07-01T10:00:00Z")).toISOString(), "2027-06-30T22:00:00.000Z");
  });

  it("a les 00:30 de Madrid ja és el dia nou", () => {
    assert.equal(startOfDay(new Date("2027-01-10T23:30:00Z")).toISOString(), "2027-01-10T23:00:00.000Z");
  });
});

describe("formatLpChange", () => {
  it("posa el signe", () => {
    assert.equal(formatLpChange(23), "+23");
    assert.equal(formatLpChange(-12), "−12");
    assert.equal(formatLpChange(0), "0");
  });
});
