import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { RankPoint } from "../src/domain/lpHistory.ts";
import { positionChanges, rankAt } from "../src/domain/positions.ts";
import type { Rank } from "../src/domain/rank.ts";

const gold = (lp: number): Rank => ({ tier: "GOLD", division: "II", lp });
const snap = (at: string, rank: Rank | null): RankPoint => ({ at: new Date(at), rank, wins: 0, losses: 0 });
const since = new Date("2027-01-10T12:00:00Z");

describe("rankAt", () => {
  const history = [snap("2027-01-09T10:00:00Z", gold(10)), snap("2027-01-10T15:00:00Z", gold(50))];
  it("agafa l'última foto d'abans", () => {
    assert.deepEqual(rankAt(history, since), gold(10));
  });
  it("undefined si encara no el seguíem", () => {
    assert.equal(rankAt(history, new Date("2027-01-01")), undefined);
  });
});

describe("positionChanges", () => {
  it("qui avança suma posicions i qui és avançat en perd", () => {
    const changes = positionChanges(
      [
        // Anna era 1a (60 LP) i ara és 2a; Biel era 2n (40 LP) i ara és 1r (80 LP)
        { id: "anna", gameName: "Anna", current: gold(60), history: [snap("2027-01-09T00:00:00Z", gold(60))] },
        {
          id: "biel",
          gameName: "Biel",
          current: gold(80),
          history: [snap("2027-01-09T00:00:00Z", gold(40)), snap("2027-01-10T20:00:00Z", gold(80))],
        },
        // Carla no s'ha mogut: 3a abans i ara
        { id: "carla", gameName: "Carla", current: gold(5), history: [snap("2027-01-09T00:00:00Z", gold(5))] },
      ],
      since,
    );
    assert.equal(changes.get("biel"), 1);
    assert.equal(changes.get("anna"), -1);
    assert.equal(changes.get("carla"), 0);
  });

  it("un jugador nou no té canvi (null), però pot fer baixar els altres", () => {
    const changes = positionChanges(
      [
        { id: "anna", gameName: "Anna", current: gold(60), history: [snap("2027-01-09T00:00:00Z", gold(60))] },
        { id: "nou", gameName: "Nou", current: gold(90), history: [snap("2027-01-10T20:00:00Z", gold(90))] },
      ],
      since,
    );
    assert.equal(changes.get("nou"), null);
    assert.equal(changes.get("anna"), -1);
  });
});
