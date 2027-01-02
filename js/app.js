import { interpretSpread } from "./interpretation-engine.js?v=20270102-2";

const form = document.querySelector("#spread-form");
const spreadGrid = document.querySelector("#spread-grid");
const template = document.querySelector("#position-template");
const formMessage = document.querySelector("#form-message");
const resetButton = document.querySelector("#reset-button");
const questionInput = document.querySelector("#question");
const resultsSection = document.querySelector("#results");
const submitButton = form.querySelector("button[type='submit']");
const studyCards = document.querySelector("#study-cards");
const personalInterpretation = document.querySelector("#personal-interpretation");
const toggleInterpretationButton = document.querySelector("#toggle-interpretation");
const nhtInterpretation = document.querySelector("#nht-interpretation");

let cards = [];
let cardById = new Map();
let spread = null;

const roman = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];

const cardGroups = [
  { key: "major", label: "Arcanos mayores", matches: (card) => card.arcana.type === "major" },
  { key: "wands", label: "Bastos · Fuego", matches: (card) => card.arcana.suit === "wands" },
  { key: "cups", label: "Copas · Agua", matches: (card) => card.arcana.suit === "cups" },
  { key: "swords", label: "Espadas · Aire", matches: (card) => card.arcana.suit === "swords" },
  { key: "pentacles", label: "Oros · Tierra", matches: (card) => card.arcana.suit === "pentacles" }
];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`No se ha podido cargar ${path}.`);
  return response.json();
}

async function loadData() {
  submitButton.disabled = true;
  submitButton.querySelector("span").textContent = "Cargando cartas…";
  const [manifest, spreadData] = await Promise.all([
    loadJson("data/cards/manifest.json"),
    loadJson("data/spreads/latin-cross.json")
  ]);
  cards = await Promise.all(manifest.cards.map((filename) => loadJson(`data/cards/${filename}`)));
  cards.sort((left, right) => left.order - right.order);
  cardById = new Map(cards.map((card) => [card.id, card]));
  spread = spreadData;
  renderSpreadInputs();
  submitButton.disabled = false;
  submitButton.querySelector("span").textContent = "Preparar lectura";
}

function renderSpreadInputs() {
  spreadGrid.replaceChildren();
  for (const position of spread.positions) {
    const fragment = template.content.cloneNode(true);
    const fieldset = fragment.querySelector(".card-input");
    const legend = fragment.querySelector("legend");
    const number = fragment.querySelector(".position-number");
    const label = fragment.querySelector(".position-label");
    const description = fragment.querySelector(".position-description");
    const cardSelect = fragment.querySelector(".card-select");
    const orientationSelect = fragment.querySelector(".orientation-select");
    const preview = fragment.querySelector(".card-preview");
    const previewImage = fragment.querySelector(".card-preview__image");
    const previewPlaceholder = fragment.querySelector(".card-preview__placeholder");

    fieldset.dataset.position = position.id;
    legend.textContent = `Carta ${position.number}: ${position.label}`;
    number.textContent = position.number;
    label.textContent = position.label;
    description.textContent = position.description;
    cardSelect.name = `card-${position.id}`;
    cardSelect.id = `card-${position.id}`;
    cardSelect.dataset.positionId = position.id;
    orientationSelect.name = `orientation-${position.id}`;
    orientationSelect.id = `orientation-${position.id}`;
    orientationSelect.dataset.positionId = position.id;

    for (const group of cardGroups) {
      const optgroup = document.createElement("optgroup");
      optgroup.label = group.label;
      for (const card of cards.filter(group.matches)) {
        const option = document.createElement("option");
        option.value = card.id;
        option.textContent = card.arcana.type === "major"
          ? `${roman[card.order]} · ${card.names.es}`
          : card.names.es;
        optgroup.append(option);
      }
      cardSelect.append(optgroup);
    }

    previewImage.addEventListener("load", () => {
      preview.dataset.state = "ready";
      previewImage.hidden = false;
      previewPlaceholder.hidden = true;
    });
    previewImage.addEventListener("error", () => {
      preview.dataset.state = "error";
      previewImage.hidden = true;
      previewPlaceholder.hidden = false;
      previewPlaceholder.querySelector("small").textContent = "Imagen no disponible";
    });

    cardSelect.addEventListener("change", () => {
      fieldset.dataset.filled = cardSelect.value ? "true" : "false";
      updateCardPreview(fieldset, cardSelect.value, orientationSelect.value);
      syncDuplicateOptions();
      clearMessage();
    });
    orientationSelect.addEventListener("change", () => {
      updateCardPreview(fieldset, cardSelect.value, orientationSelect.value);
      clearMessage();
    });
    spreadGrid.append(fragment);
  }
}

function updateCardPreview(fieldset, cardId, orientation) {
  const preview = fieldset.querySelector(".card-preview");
  const image = fieldset.querySelector(".card-preview__image");
  const placeholder = fieldset.querySelector(".card-preview__placeholder");
  const placeholderText = placeholder.querySelector("small");
  const caption = fieldset.querySelector(".card-preview__caption");
  const card = cardById.get(cardId);

  image.classList.toggle("is-reversed", orientation === "reversed");
  if (!card) {
    preview.dataset.state = "empty";
    image.hidden = true;
    image.removeAttribute("src");
    image.alt = "";
    placeholder.hidden = false;
    placeholderText.textContent = "Selecciona una carta";
    caption.textContent = "Sin carta seleccionada";
    return;
  }

  preview.dataset.state = "loading";
  placeholder.hidden = false;
  placeholderText.textContent = "Cargando imagen…";
  image.hidden = false;
  image.alt = card.artwork.alt;
  image.src = card.artwork.src;
  caption.textContent = `${card.names.es} · ${orientation === "reversed" ? "invertida" : "derecha"}`;
}

function syncDuplicateOptions() {
  const selects = [...spreadGrid.querySelectorAll(".card-select")];
  const selected = selects.map((select) => select.value).filter(Boolean);
  for (const select of selects) {
    for (const option of select.options) {
      option.disabled = Boolean(option.value)
        && option.value !== select.value
        && selected.includes(option.value);
    }
  }
}

function collectSelections() {
  return spread.positions.map((position) => ({
    positionId: position.id,
    cardId: document.querySelector(`#card-${position.id}`).value,
    orientation: document.querySelector(`#orientation-${position.id}`).value
  }));
}

function showMessage(message) {
  formMessage.textContent = message;
}

function clearMessage() {
  formMessage.textContent = "";
}

function renderSummary(targetId, reading) {
  const target = document.querySelector(targetId);
  const content = [
    [reading.summary, ""],
    [reading.trajectory, "reading-summary__trajectory"],
    [reading.synthesis, "reading-summary__synthesis"],
    [reading.pattern, "reading-summary__pattern"]
  ].filter(([text]) => text);

  target.replaceChildren(element("strong", "", reading.title));
  for (const [text, className] of content) {
    target.append(element("p", className, text));
  }
}

function detailRow(label, text) {
  const wrapper = element("div", "study-card__detail");
  wrapper.append(
    element("dt", "", label),
    element("dd", "", text)
  );
  return wrapper;
}

function renderStudyCards(reading) {
  studyCards.replaceChildren();

  for (const entry of reading.entries) {
    const article = element("article", "study-card");
    const figure = element("figure", "study-card__figure");
    const image = element("img", "study-card__image");
    image.src = entry.card.artwork.src;
    image.alt = entry.card.artwork.alt;
    image.loading = "lazy";
    image.decoding = "async";
    if (entry.orientation === "reversed") image.classList.add("is-reversed");
    figure.append(image);

    const content = element("div", "study-card__content");
    const heading = element("div", "study-card__heading");
    const headingText = element("div");
    headingText.append(
      element("p", "step-label", `CARTA ${entry.position.number} · ${entry.position.label.toLocaleUpperCase("es")}`),
      element("h3", "", `${entry.card.names.es} · ${entry.orientationLabel}`)
    );
    heading.append(
      element("span", "study-card__number", entry.position.number),
      headingText
    );

    const positionContext = element("p", "study-card__position");
    positionContext.append(
      element("strong", "", "Función en la cruz: "),
      document.createTextNode(entry.position.description)
    );

    const canonicalText = entry.orientation === "upright"
      ? entry.canonical.meaning
      : `${entry.canonical.meaning} En esta posición se expresa como ${entry.mode}: ${entry.canonicalMode.text}`;
    const practicalText = entry.orientation === "upright"
      ? entry.canonical.opportunity
      : entry.energetic.potential;
    const details = element("dl", "study-card__details");
    details.append(
      detailRow("Significado canónico", canonicalText),
      detailRow("Movimiento energético", entry.energetic.current),
      detailRow("Posibilidad que abre", practicalText),
      detailRow("Tensión que conviene observar", entry.energetic.tension)
    );

    content.append(heading, positionContext, details);
    article.append(figure, content);
    studyCards.append(article);
  }
}

function renderPositions(targetId, positions) {
  const target = document.querySelector(targetId);
  target.replaceChildren();
  for (const reading of positions) {
    const article = element("article", "position-reading");
    const number = element("span", "position-reading__number", reading.number);
    const content = element("div");
    const heading = element("h4");
    heading.append(
      document.createTextNode(reading.card + " "),
      element("span", "", `· ${reading.position} · ${reading.orientation}`)
    );
    content.append(
      heading,
      element("p", "", reading.text),
      element("p", "reading-detail", reading.detail)
    );
    article.append(number, content);
    target.append(article);
  }
}

function renderRelations(relations) {
  const target = document.querySelector("#canonical-relations");
  target.replaceChildren();
  target.append(element("h4", "", "Relaciones de la cruz"));
  const list = element("ul");
  for (const relation of relations) list.append(element("li", "", relation.message));
  target.append(list);
}

function renderVector(energetic) {
  const target = document.querySelector("#energy-vector");
  target.replaceChildren();
  const axes = [
    ["activation", "Activación"],
    ["expansion", "Expansión"],
    ["stability", "Estabilidad"],
    ["direction", "Dirección"]
  ];

  for (const [key, label] of axes) {
    const value = energetic.vector[key];
    const row = element("div", "vector-row");
    const track = element("div", "vector-row__track");
    const fill = element("span", "vector-row__fill");
    fill.style.width = `${Math.abs(value) * 25}%`;
    if (value < 0) fill.classList.add("is-negative");
    track.append(fill);
    row.append(
      element("span", "vector-row__label", label),
      track,
      element("span", "vector-row__value", energetic.vectorLabels[key])
    );
    target.append(row);
  }
}

function renderFocus(text) {
  const target = document.querySelector("#focus-block");
  target.replaceChildren(
    element("h4", "", "Dirección del foco"),
    element("p", "", text)
  );
}

function renderReading(reading) {
  const context = document.querySelector("#reading-context");
  context.textContent = reading.question
    ? `Consulta: «${reading.question}»`
    : "Lectura general sin pregunta asociada";

  renderSummary("#canonical-summary", reading.canonical);
  renderPositions("#canonical-positions", reading.canonical.positions);
  renderRelations(reading.canonical.relations);
  renderSummary("#energetic-summary", reading.energetic);
  renderVector(reading.energetic);
  renderPositions("#energetic-positions", reading.energetic.positions);
  renderFocus(reading.energetic.focus);
  renderStudyCards(reading);

  personalInterpretation.value = "";
  nhtInterpretation.hidden = true;
  toggleInterpretationButton.setAttribute("aria-expanded", "false");
  toggleInterpretationButton.querySelector("span:first-child").textContent = "Mostrar interpretación de NHT";
  toggleInterpretationButton.querySelector("span:last-child").textContent = "↓";

  resultsSection.hidden = false;
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

toggleInterpretationButton.addEventListener("click", () => {
  const willShow = nhtInterpretation.hidden;
  nhtInterpretation.hidden = !willShow;
  toggleInterpretationButton.setAttribute("aria-expanded", String(willShow));
  toggleInterpretationButton.querySelector("span:first-child").textContent = willShow
    ? "Ocultar interpretación de NHT"
    : "Mostrar interpretación de NHT";
  toggleInterpretationButton.querySelector("span:last-child").textContent = willShow ? "↑" : "↓";
  if (willShow) nhtInterpretation.scrollIntoView({ behavior: "smooth", block: "start" });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearMessage();
  try {
    const reading = interpretSpread({
      cards,
      spread,
      selections: collectSelections(),
      question: questionInput.value
    });
    renderReading(reading);
  } catch (error) {
    resultsSection.hidden = true;
    showMessage(error.message || "No se ha podido interpretar la tirada.");
  }
});

resetButton.addEventListener("click", () => {
  form.reset();
  questionInput.value = "";
  resultsSection.hidden = true;
  nhtInterpretation.hidden = true;
  personalInterpretation.value = "";
  studyCards.replaceChildren();
  clearMessage();
  for (const fieldset of spreadGrid.querySelectorAll(".card-input")) {
    fieldset.dataset.filled = "false";
    updateCardPreview(fieldset, "", "upright");
  }
  syncDuplicateOptions();
  spreadGrid.querySelector(".card-select")?.focus();
});

loadData().catch((error) => {
  showMessage(error.message || "No se han podido cargar los datos de la baraja.");
  submitButton.disabled = true;
  submitButton.querySelector("span").textContent = "Datos no disponibles";
});

