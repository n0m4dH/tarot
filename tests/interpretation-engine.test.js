import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { interpretSpread } from "../js/interpretation-engine.js";

const root = new URL("../", import.meta.url);

async function json(path) {
  return JSON.parse(await readFile(new URL(path, root), "utf8"));
}

const manifest = await json("data/cards/manifest.json");
const spread = await json("data/spreads/latin-cross.json");
const cards = await Promise.all(manifest.cards.map((name) => json(`data/cards/${name}`)));

const baseSelections = spread.positions.map((position, index) => ({
  positionId: position.id,
  cardId: cards[index].id,
  orientation: "upright"
}));

test("the manifest contains the complete and unique Major Arcana set", () => {
  assert.equal(cards.length, 22);
  assert.equal(new Set(cards.map((card) => card.id)).size, 22);
  assert.deepEqual(cards.map((card) => card.order), [...Array(22).keys()]);
});

test("a complete physical spread produces both readings", () => {
  const reading = interpretSpread({
    cards,
    spread,
    selections: baseSelections,
    question: "¿Qué necesita atención?"
  });

  assert.equal(reading.canonical.positions.length, 5);
  assert.equal(reading.energetic.positions.length, 5);
  assert.equal(reading.canonical.relations.length, 4);
  assert.equal(reading.question, "¿Qué necesita atención?");
  assert.ok(Number.isFinite(reading.energetic.vector.activation));
  assert.ok(reading.canonical.title.includes("El Loco"));
});

test("duplicate cards are rejected", () => {
  const duplicated = baseSelections.map((selection) => ({ ...selection }));
  duplicated[1].cardId = duplicated[0].cardId;

  assert.throws(
    () => interpretSpread({ cards, spread, selections: duplicated }),
    /misma carta/
  );
});

test("a reversed card chooses a profile that exists in its data", () => {
  const selections = baseSelections.map((selection) => ({ ...selection }));
  selections[4].orientation = "reversed";

  const reading = interpretSpread({ cards, spread, selections });
  const focus = reading.entries.find((entry) => entry.position.id === "focus");

  assert.equal(focus.card.id, "major-04");
  assert.equal(focus.mode, "blockage");
  assert.ok(focus.energetic.vector);
});
