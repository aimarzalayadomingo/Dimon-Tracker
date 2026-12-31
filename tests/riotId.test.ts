import { test } from "node:test";
import assert from "node:assert/strict";
import { deeplolUrl, opggUrl, parseRiotId } from "../src/domain/riotId.ts";

test("parseRiotId separa nom i tag, amb espais al nom", () => {
  assert.deepEqual(parseRiotId("Donnald Pump#Taco"), { gameName: "Donnald Pump", tagLine: "Taco" });
});

test("parseRiotId rebutja formats incorrectes", () => {
  assert.throws(() => parseRiotId("SenseTag"));
  assert.throws(() => parseRiotId("Nom#"));
  assert.throws(() => parseRiotId("a#b#c"));
});

test("opggUrl codifica l'espai", () => {
  assert.equal(
    opggUrl({ gameName: "Donnald Pump", tagLine: "Taco" }),
    "https://op.gg/lol/summoners/euw/Donnald%20Pump-Taco",
  );
});

test("deeplolUrl té el format de DeepLOL i codifica l'espai", () => {
  assert.equal(
    deeplolUrl({ gameName: "Donnald Pump", tagLine: "Taco" }),
    "https://www.deeplol.gg/summoner/euw/Donnald%20Pump-Taco",
  );
});
