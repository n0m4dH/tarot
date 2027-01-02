const AXES = ["activation", "expansion", "stability", "direction"];

const MOVEMENT_LABELS = {
  initiate: "inicio",
  direct: "dirección",
  incubate: "incubación",
  nurture: "crecimiento",
  structure: "estructuración",
  transmit: "transmisión",
  choose: "elección",
  advance: "avance",
  regulate: "regulación",
  withdraw: "retirada",
  change: "cambio",
  balance: "equilibrio",
  suspend: "suspensión",
  transform: "transformación",
  integrate: "integración",
  bind: "vinculación",
  disrupt: "ruptura",
  restore: "restauración",
  obscure: "ocultación",
  reveal: "revelación",
  awaken: "despertar",
  complete: "culminación"
};

const ORIENTATION_LABELS = {
  upright: "derecha",
  reversed: "invertida"
};

const SUIT_LABELS = {
  wands: {
    name: "Bastos",
    emphasis: "la iniciativa, el deseo de actuar y la capacidad creadora"
  },
  cups: {
    name: "Copas",
    emphasis: "la experiencia emocional, los vínculos y la receptividad"
  },
  swords: {
    name: "Espadas",
    emphasis: "el pensamiento, la comunicación y los conflictos de criterio"
  },
  pentacles: {
    name: "Oros",
    emphasis: "la realidad material, los recursos y la construcción sostenida"
  }
};

function unique(values) {
  return [...new Set(values)];
}

function intersection(left = [], right = []) {
  const rightSet = new Set(right);
  return unique(left.filter((item) => rightSet.has(item)));
}

function lowerFirst(text = "") {
  return text ? text.charAt(0).toLocaleLowerCase("es") + text.slice(1) : "";
}

function asClause(text = "") {
  return lowerFirst(text.trim().replace(/[.!?]+$/, ""));
}

function average(values) {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function rounded(value) {
  return Math.round(value * 10) / 10;
}

function orientationFor(card, orientation, position) {
  if (orientation === "upright") {
    return {
      orientation,
      orientationLabel: ORIENTATION_LABELS[orientation],
      mode: null,
      canonical: card.canonical.upright,
      canonicalMode: null,
      energetic: card.energetic.upright
    };
  }

  const profiles = card.energetic.reversed.profiles;
  const preferred = position.reversedPreference || [];
  const energetic = preferred
    .map((mode) => profiles.find((profile) => profile.mode === mode))
    .find(Boolean) || profiles[0];
  const canonicalMode = card.canonical.reversed.modes.find((mode) => mode.type === energetic.mode)
    || card.canonical.reversed.modes[0];

  return {
    orientation,
    orientationLabel: ORIENTATION_LABELS[orientation],
    mode: energetic.mode,
    canonical: card.canonical.reversed,
    canonicalMode,
    energetic
  };
}

function prepareEntries(cards, spread, selections) {
  const cardMap = new Map(cards.map((card) => [card.id, card]));
  const selectionMap = new Map(selections.map((selection) => [selection.positionId, selection]));
  const usedCards = selections.map((selection) => selection.cardId).filter(Boolean);

  if (usedCards.length !== spread.positions.length) {
    throw new Error("Selecciona una carta para cada una de las cinco posiciones.");
  }

  if (new Set(usedCards).size !== usedCards.length) {
    throw new Error("Una misma carta no puede ocupar dos posiciones en la tirada.");
  }

  return spread.positions.map((position) => {
    const selection = selectionMap.get(position.id);
    const card = cardMap.get(selection?.cardId);
    if (!selection || !card) {
      throw new Error(`No se ha podido resolver la posición «${position.label}».`);
    }
    if (!ORIENTATION_LABELS[selection.orientation]) {
      throw new Error("La orientación de una carta no es válida.");
    }
    return {
      position,
      card,
      ...orientationFor(card, selection.orientation, position)
    };
  });
}

function relationBetween(left, right, label) {
  const sharedThemes = intersection(left.card.themes, right.card.themes);
  const support = unique([
    ...intersection(left.card.combination.amplifies, right.card.themes),
    ...intersection(right.card.combination.amplifies, left.card.themes)
  ]);
  const friction = unique([
    ...intersection(left.card.combination.challenges, right.card.themes),
    ...intersection(right.card.combination.challenges, left.card.themes)
  ]);
  const distance = AXES.reduce((total, axis) => (
    total + Math.abs(left.energetic.vector[axis] - right.energetic.vector[axis])
  ), 0);

  let type = "transition";
  if (friction.length > 0 || distance >= 6) type = "tension";
  else if (sharedThemes.length + support.length >= 2) type = "reinforcement";

  const pair = `${left.card.names.es} y ${right.card.names.es}`;
  const passage = `${left.position.shortLabel.toLocaleLowerCase("es")} → ${right.position.shortLabel.toLocaleLowerCase("es")}`;
  const messages = {
    reinforcement: `${pair} se apoyan en el paso ${passage}: lo que abre la primera carta encuentra continuidad en la segunda.`,
    tension: `${pair} no empujan en la misma dirección en el paso ${passage}. La lectura pide integrar el contraste, no elegir una carta y anular la otra.`,
    transition: `${pair} forman un cambio de fase en el paso ${passage}: la experiencia de la primera carta se transforma al entrar en la segunda posición.`
  };

  return { type, label, message: messages[type], sharedThemes, support, friction, distance };
}

function selectedCanonical(entry) {
  return entry.orientation === "upright"
    ? entry.canonical.meaning
    : entry.canonicalMode.text;
}

function relationshipByLabel(relations, label) {
  return relations.find((relation) => relation.label === label);
}

function bridgeFor(relation, destination) {
  if (relation?.type === "reinforcement") {
    return `Esa corriente llega a ${destination} con continuidad y se refuerza`;
  }
  if (relation?.type === "tension") {
    return `Al llegar a ${destination} aparece un contraste que obliga a reajustar la dirección`;
  }
  return `Al llegar a ${destination}, esa corriente cambia de forma`;
}

function buildSpreadPattern(entries, relations) {
  const majorCount = entries.filter((entry) => entry.card.arcana.type === "major").length;
  const reversedCount = entries.filter((entry) => entry.orientation === "reversed").length;
  const relationCounts = relations.reduce((counts, relation) => {
    counts[relation.type] += 1;
    return counts;
  }, { reinforcement: 0, tension: 0, transition: 0 });

  const suitCounts = entries.reduce((counts, entry) => {
    const suit = entry.card.arcana.suit;
    if (suit) counts[suit] = (counts[suit] || 0) + 1;
    return counts;
  }, {});
  const orderedSuits = Object.entries(suitCounts)
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]));
  const dominantSuit = orderedSuits[0]?.[1] >= 2 && orderedSuits[0][1] > (orderedSuits[1]?.[1] || 0)
    ? orderedSuits[0][0]
    : null;

  const layers = [];
  if (majorCount >= 3) {
    layers.push("Predominan los arcanos mayores, por lo que la tirada habla de un proceso de fondo y no solo de circunstancias puntuales");
  } else if (majorCount === 0) {
    layers.push("La ausencia de arcanos mayores concentra la lectura en decisiones, hábitos y circunstancias modificables del presente");
  } else {
    layers.push("Los arcanos mayores señalan el núcleo del proceso, mientras los menores muestran cómo se concreta en la vida cotidiana");
  }

  if (reversedCount >= 3) {
    layers.push("las inversiones desplazan buena parte del movimiento hacia bloqueos, ajustes internos o energías que todavía no circulan con claridad");
  } else if (reversedCount > 0) {
    layers.push("las cartas invertidas localizan los puntos concretos donde la corriente pierde fluidez o necesita revisión");
  } else {
    layers.push("la ausencia de inversiones deja una corriente visible y relativamente directa, aunque las advertencias de cada carta siguen activas");
  }

  if (relationCounts.tension >= 2) {
    layers.push("la cruz se organiza principalmente mediante contrastes que necesitan integración");
  } else if (relationCounts.reinforcement >= 2) {
    layers.push("la cruz presenta varias continuidades internas y una dirección bastante coherente");
  } else {
    layers.push("la cruz combina continuidad, contraste y transformación, de modo que ningún eje explica por sí solo el conjunto");
  }

  if (dominantSuit) {
    const suit = SUIT_LABELS[dominantSuit];
    layers.push(`la presencia dominante de ${suit.name} lleva la atención hacia ${suit.emphasis}`);
  }

  return {
    majorCount,
    reversedCount,
    dominantSuit,
    relationCounts,
    summary: `${layers.join("; ")}.`
  };
}

function buildRelations(entries, spread) {
  const entryMap = new Map(entries.map((entry) => [entry.position.id, entry]));
  return spread.relationships.map((relationship) => relationBetween(
    entryMap.get(relationship.from),
    entryMap.get(relationship.to),
    relationship.label
  ));
}

function aggregateEnergy(entries) {
  const vector = Object.fromEntries(AXES.map((axis) => [
    axis,
    rounded(average(entries.map((entry) => entry.energetic.vector[axis])))
  ]));
  vector.intensity = rounded(average(entries.map((entry) => entry.energetic.vector.intensity)));

  const movementCounts = new Map();
  for (const entry of entries) {
    for (const movement of entry.energetic.vector.movement) {
      movementCounts.set(movement, (movementCounts.get(movement) || 0) + 1);
    }
  }
  const movements = [...movementCounts.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .slice(0, 2)
    .map(([movement]) => movement);

  return { vector, movements };
}

function activationLabel(value) {
  if (value >= 0.75) return "activa e impulsora";
  if (value <= -0.75) return "receptiva y contenida";
  return "regulada entre acción y espera";
}

function expansionLabel(value) {
  if (value >= 0.75) return "expansiva";
  if (value <= -0.75) return "contractiva";
  return "concentrada";
}

function stabilityLabel(value) {
  if (value >= 0.75) return "estable";
  if (value <= -0.75) return "volátil";
  return "en transición";
}

function directionLabel(value) {
  if (value >= 0.75) return "orientada hacia el exterior";
  if (value <= -0.75) return "orientada hacia el interior";
  return "de dirección relacional";
}

function intensityLabel(value) {
  if (value >= 4.3) return "muy alta";
  if (value >= 3.4) return "alta";
  if (value >= 2.5) return "media";
  return "suave";
}

function positionCanonical(entry) {
  if (entry.orientation === "upright") {
    return {
      number: entry.position.number,
      position: entry.position.label,
      card: entry.card.names.es,
      orientation: entry.orientationLabel,
      text: `${entry.position.canonicalLead}: ${entry.canonical.meaning}`,
      detail: `Puede abrir ${asClause(entry.canonical.opportunity)}. Conviene vigilar ${asClause(entry.canonical.warning)}.`
    };
  }

  return {
    number: entry.position.number,
    position: entry.position.label,
    card: entry.card.names.es,
    orientation: entry.orientationLabel,
    text: `${entry.position.canonicalLead}: ${entry.canonical.meaning}`,
    detail: `En esta posición, la inversión toma la forma de ${entry.mode}: ${lowerFirst(entry.canonicalMode.text)}`
  };
}

function positionEnergetic(entry) {
  return {
    number: entry.position.number,
    position: entry.position.label,
    card: entry.card.names.es,
    orientation: entry.orientationLabel,
    text: `${entry.position.energeticLead}: ${entry.energetic.current}`,
    detail: `El potencial consiste en ${asClause(entry.energetic.potential)}. La tensión aparece cuando ${asClause(entry.energetic.tension)}.`
  };
}

function buildCanonical(entries, relations, pattern, question) {
  const byPosition = new Map(entries.map((entry) => [entry.position.id, entry]));
  const current = byPosition.get("current");
  const past = byPosition.get("recent-past");
  const future = byPosition.get("near-future");
  const environment = byPosition.get("environment");
  const focus = byPosition.get("focus");
  const pastCurrent = relationshipByLabel(relations, "pasado → presente");
  const currentFuture = relationshipByLabel(relations, "presente → futuro");
  const environmentCurrent = relationshipByLabel(relations, "entorno ↔ presente");
  const currentFocus = relationshipByLabel(relations, "presente → foco");
  const questionLead = question
    ? `Respecto a «${question}», `
    : "En esta lectura, ";

  const trajectory = [
    `${past.card.names.es} muestra el antecedente: ${asClause(selectedCanonical(past))}.`,
    `${bridgeFor(pastCurrent, "el presente")}: ${current.card.names.es} señala ${asClause(selectedCanonical(current))}.`,
    `${bridgeFor(currentFuture, "el futuro cercano")}: ${future.card.names.es} apunta hacia ${asClause(selectedCanonical(future))}.`
  ].join(" ");

  const environmentBridge = environmentCurrent?.type === "tension"
    ? "introduce una presión o condición que no encaja de forma automática con el núcleo"
    : environmentCurrent?.type === "reinforcement"
      ? "favorece y amplifica la dinámica central"
      : "modifica el modo en que la situación central puede expresarse";
  const focusBridge = currentFocus?.type === "tension"
    ? "no confirma simplemente el impulso central: propone compensarlo o corregirlo"
    : currentFocus?.type === "reinforcement"
      ? "confirma la dirección que ya aparece en el centro"
      : "transforma el núcleo en una orientación práctica";

  return {
    title: `La tirada se organiza alrededor de ${current.card.names.es}`,
    summary: `${questionLead}${current.card.names.es} ocupa el centro. ${current.card.canonical.core}`,
    trajectory,
    synthesis: `${environment.card.names.es}, en el entorno, ${environmentBridge}. ${focus.card.names.es} ${focusBridge}: ${asClause(focus.orientation === "upright" ? focus.canonical.opportunity : focus.energetic.potential)}.`,
    pattern: pattern.summary,
    positions: entries.map(positionCanonical),
    relations,
    focus: focus.orientation === "upright"
      ? focus.canonical.opportunity
      : focus.energetic.potential
  };
}

function buildEnergetic(entries, pattern, question) {
  const aggregate = aggregateEnergy(entries);
  const vector = aggregate.vector;
  const byPosition = new Map(entries.map((entry) => [entry.position.id, entry]));
  const past = byPosition.get("recent-past");
  const current = byPosition.get("current");
  const future = byPosition.get("near-future");
  const environment = byPosition.get("environment");
  const focus = entries.find((entry) => entry.position.id === "focus");
  const movementText = aggregate.movements.map((movement) => MOVEMENT_LABELS[movement] || movement).join(" e ");
  const questionLead = question
    ? `Aplicada a «${question}», la corriente `
    : "La corriente ";

  return {
    title: `Campo ${expansionLabel(vector.expansion)} y ${stabilityLabel(vector.stability)}`,
    summary: `${questionLead}se presenta ${activationLabel(vector.activation)}, ${expansionLabel(vector.expansion)}, ${stabilityLabel(vector.stability)} y ${directionLabel(vector.direction)}, con intensidad ${intensityLabel(vector.intensity)}. Sus movimientos dominantes son ${movementText}.`,
    trajectory: `La energía arrastrada por ${past.card.names.es} —${asClause(past.energetic.current)}— entra en el núcleo de ${current.card.names.es}, donde ${asClause(current.energetic.current)}. La tendencia de ${future.card.names.es} desplaza después el campo hacia esta posibilidad: ${asClause(future.energetic.potential)}.`,
    synthesis: `${environment.card.names.es} actúa como condición envolvente: ${asClause(environment.energetic.current)}. ${focus.card.names.es} concentra la salida operativa en ${asClause(focus.energetic.potential)}. ${pattern.reversedCount >= 3 ? "Antes de actuar conviene reconocer qué parte de esta energía permanece bloqueada o interiorizada." : "La dirección puede observarse sin forzarla: importa tanto el ritmo como el resultado."}`,
    positions: entries.map(positionEnergetic),
    vector,
    vectorLabels: {
      activation: activationLabel(vector.activation),
      expansion: expansionLabel(vector.expansion),
      stability: stabilityLabel(vector.stability),
      direction: directionLabel(vector.direction)
    },
    movements: aggregate.movements,
    focus: `${focus.card.names.es} orienta el foco hacia esta posibilidad: ${focus.energetic.potential}`
  };
}

export function interpretSpread({ cards, spread, selections, question = "" }) {
  if (!Array.isArray(cards) || !cards.length) throw new Error("No se han cargado las cartas.");
  if (!spread?.positions?.length) throw new Error("No se ha cargado la tirada.");
  const entries = prepareEntries(cards, spread, selections);
  const relations = buildRelations(entries, spread);
  const normalizedQuestion = question.trim();
  const pattern = buildSpreadPattern(entries, relations);

  return {
    question: normalizedQuestion,
    generatedAt: new Date().toISOString(),
    pattern,
    canonical: buildCanonical(entries, relations, pattern, normalizedQuestion),
    energetic: buildEnergetic(entries, pattern, normalizedQuestion),
    entries
  };
}

export const labels = {
  movements: MOVEMENT_LABELS,
  orientations: ORIENTATION_LABELS
};

