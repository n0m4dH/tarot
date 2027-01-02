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

test("the manifest contains the complete and unique 78-card deck", () => {
  assert.equal(manifest.cardCount, 78);
  assert.equal(cards.length, 78);
  assert.equal(new Set(cards.map((card) => card.id)).size, 78);
  assert.deepEqual(cards.map((card) => card.order), [...Array(78).keys()]);
  assert.equal(cards.filter((card) => card.arcana.type === "major").length, 22);
  assert.equal(cards.filter((card) => card.arcana.type === "minor").length, 56);
  for (const suit of ["wands", "cups", "swords", "pentacles"]) {
    assert.equal(cards.filter((card) => card.arcana.suit === suit).length, 14);
  }
});

test("every card has unique public-domain Rider–Waite–Smith artwork", () => {
  const artworkUrls = cards.map((card) => card.artwork?.src);
  assert.equal(artworkUrls.filter(Boolean).length, 78);
  assert.equal(new Set(artworkUrls).size, 78);
  for (const card of cards) {
    assert.match(card.artwork.src, /^https:\/\/commons\.wikimedia\.org\/wiki\/Special:Redirect\/file\//);
    assert.ok(card.artwork.alt.includes(card.names.es));
    assert.ok(card.artwork.credit.includes("Pamela Colman Smith"));
    assert.equal(card.artwork.license, "Public Domain Mark 1.0");
  }
});

test("the browser tab identifies the project as NHT Tarot", async () => {
  const html = await readFile(new URL("index.html", root), "utf8");
  assert.ok(html.includes("<title>NHT | Tarot</title>"));
  assert.ok(html.includes('class="card-preview__image"'));
  assert.ok(html.includes('id="study-cards"'));
  assert.ok(html.includes('id="personal-interpretation"'));
  assert.ok(html.includes('id="toggle-interpretation"'));
  assert.ok(html.includes('id="nht-interpretation" class="nht-interpretation" hidden'));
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
  assert.ok(reading.canonical.summary.includes("Respecto a «¿Qué necesita atención?»"));
  assert.ok(reading.canonical.trajectory.includes("El Mago"));
  assert.ok(reading.canonical.synthesis.includes("El Emperador"));
  assert.ok(reading.energetic.trajectory.includes("La Sacerdotisa"));
  assert.equal(reading.pattern.majorCount, 5);
  assert.match(reading.pattern.summary, /arcanos mayores/i);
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

test("a spread made only of Minor Arcana is interpreted by the same engine", () => {
  const minorCards = cards.filter((card) => card.arcana.type === "minor").slice(0, 5);
  const selections = spread.positions.map((position, index) => ({
    positionId: position.id,
    cardId: minorCards[index].id,
    orientation: index === 2 ? "reversed" : "upright"
  }));

  const reading = interpretSpread({ cards, spread, selections });

  assert.equal(reading.entries.length, 5);
  assert.equal(reading.entries[0].card.names.es, "As de Bastos");
  assert.equal(reading.entries[2].orientation, "reversed");
  assert.ok(reading.canonical.summary.includes("Bastos"));
  assert.ok(Number.isFinite(reading.energetic.vector.intensity));
});
