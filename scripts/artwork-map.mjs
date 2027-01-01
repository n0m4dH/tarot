const MAJOR_FILENAMES = [
  "Fool",
  "Magician",
  "High_Priestess",
  "Empress",
  "Emperor",
  "Hierophant",
  "Lovers",
  "Chariot",
  "Strength",
  "Hermit",
  "Wheel_of_Fortune",
  "Justice",
  "Hanged_Man",
  "Death",
  "Temperance",
  "Devil",
  "Tower",
  "Star",
  "Moon",
  "Sun",
  "Judgement",
  "World"
];

const SUIT_FILENAMES = {
  wands: "Wands",
  cups: "Cups",
  swords: "Swords",
  pentacles: "Pents"
};

const RANK_NUMBERS = {
  ace: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  page: 11,
  knight: 12,
  queen: 13,
  king: 14
};

function pad(number) {
  return String(number).padStart(2, "0");
}

export function commonsFilename(card) {
  if (card.arcana.type === "major") {
    const name = MAJOR_FILENAMES[card.order];
    if (!name) throw new Error(`No hay imagen mayor asociada a ${card.id}.`);
    return `RWS_Tarot_${pad(card.order)}_${name}.jpg`;
  }

  const suit = SUIT_FILENAMES[card.arcana.suit];
  const rank = card.slug.split("-of-")[0];
  const number = RANK_NUMBERS[rank];
  if (!suit || !number) throw new Error(`No hay imagen menor asociada a ${card.id}.`);
  return `${suit}${pad(number)}.jpg`;
}

export function artworkForCard(card) {
  const filename = commonsFilename(card);
  return {
    src: `https://commons.wikimedia.org/wiki/Special:Redirect/file/${filename}?width=330`,
    alt: `${card.names.es}, baraja Rider–Waite–Smith`,
    credit: "Pamela Colman Smith · Rider–Waite–Smith (1910) · Wikimedia Commons",
    license: "Public Domain Mark 1.0"
  };
}
