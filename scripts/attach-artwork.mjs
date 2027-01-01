import { readFile, writeFile } from "node:fs/promises";
import { artworkForCard } from "./artwork-map.mjs";

const cardsDirectory = new URL("../data/cards/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("manifest.json", cardsDirectory), "utf8"));

for (const filename of manifest.cards) {
  const path = new URL(filename, cardsDirectory);
  const card = JSON.parse(await readFile(path, "utf8"));
  card.artwork = artworkForCard(card);
  await writeFile(path, `${JSON.stringify(card, null, 2)}\n`, "utf8");
}

console.log(`Artwork associated with ${manifest.cards.length} cards.`);
