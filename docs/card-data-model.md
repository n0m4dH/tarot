# Modelo de datos de una carta

## Propósito

Cada carta debe contener suficiente información para alimentar dos interpretaciones de una misma tirada:

1. una lectura **canónica**, basada en la tradición Rider–Waite–Smith;
2. una lectura **energética**, basada en el movimiento relacional del conjunto.

El modelo se valida mediante [`schemas/card.schema.json`](../schemas/card.schema.json).

## Separación de responsabilidades

El sistema se divide en tres capas:

| Capa | Contiene | No contiene |
|---|---|---|
| **Carta** | Identidad, símbolos, significado canónico, firma energética y etiquetas relacionales | El significado concreto de ocupar una posición |
| **Tirada** | Posiciones: momento actual, pasado, futuro, entorno y foco | Significados propios de las cartas |
| **Motor** | Reglas para cruzar carta, orientación, posición y relaciones | Contenido editorial duplicado |

Por tanto, una carta **no** guarda cinco interpretaciones diferentes para las cinco posiciones. El motor aplica el significado de la posición sobre los datos intrínsecos de la carta.

## Estructura general

```text
card
├── identidad
├── clasificación simbólica
├── lectura canónica
│   ├── significado nuclear
│   ├── posición derecha
│   └── posición invertida
├── lectura energética
│   ├── posición derecha
│   └── posición invertida
├── comportamiento en combinaciones
├── referencias
└── estado de revisión
```

## 1. Identidad

| Campo | Función |
|---|---|
| `schemaVersion` | Versión del modelo de datos utilizado |
| `id` | Identificador estable: `major-00`…`major-21` o `minor-{suit}-{rank}` |
| `order` | Orden único dentro de la baraja completa: 0 a 77 |
| `slug` | Nombre técnico legible por URL |
| `names.es` | Nombre mostrado en español |
| `names.en` | Nombre internacional en inglés |
| `arcana` | Tipo de arcano y palo: mayor sin palo o menor con `wands`, `cups`, `swords` o `pentacles` |
| `tradition` | Tradición interpretativa de referencia |

Los identificadores técnicos y las etiquetas usan minúsculas ASCII en formato `kebab-case`. Los textos dirigidos a la usuaria se redactan en español.

La baraja queda organizada así:

| Tipo | Cantidad | Identificación |
|---|---:|---|
| Arcanos mayores | 22 | `major-00` a `major-21` |
| Bastos | 14 | `minor-wands-{rank}` |
| Copas | 14 | `minor-cups-{rank}` |
| Espadas | 14 | `minor-swords-{rank}` |
| Oros | 14 | `minor-pentacles-{rank}` |

## 2. Clasificación simbólica

| Campo | Función |
|---|---|
| `archetypes` | Figuras o funciones arquetípicas representadas |
| `themes` | Temas principales de la carta |
| `symbols` | Elementos visuales relevantes y su significado |
| `correspondences.element` | Atribución elemental directa; queda en `null` cuando la atribución primaria es planetaria o zodiacal |
| `correspondences.astrology` | Correspondencia planetaria, zodiacal o elemental |
| `correspondences.numerology` | Claves numerológicas útiles para relacionar cartas |

Esta información permite explicar la carta y detectar afinidades o contrastes sin depender únicamente de textos preescritos. La versión `1.2.0` permite que la atribución elemental quede vacía: no se fuerza un elemento secundario cuando la tradición asigna directamente un planeta o signo.

## 3. Lectura canónica

### Núcleo

`canonical.core` expresa el significado estable de la carta antes de considerar orientación o posición.

### Carta derecha

`canonical.upright` contiene:

- `keywords`: conceptos normalizados;
- `meaning`: interpretación tradicional;
- `opportunity`: posibilidad constructiva;
- `warning`: riesgo o desequilibrio que no debe ignorarse.

### Carta invertida

`canonical.reversed` no se limita a negar el significado derecho. Contiene:

- `keywords`: conceptos asociados;
- `meaning`: síntesis de la inversión;
- `modes`: posibles formas de manifestación.

Los modos admitidos son:

| Modo | Interpretación |
|---|---|
| `blockage` | La expresión está detenida |
| `excess` | La cualidad aparece sobredimensionada |
| `internalization` | El proceso ocurre principalmente en el interior |
| `distortion` | La cualidad se expresa de forma desviada |
| `delay` | La manifestación se aplaza o ralentiza |
| `release` | Una atadura comienza a disolverse |

Esto evita tratar todas las inversiones como automáticamente negativas.

## 4. Lectura energética

La energía es aquí un **lenguaje simbólico operacional**, no una magnitud física ni una afirmación objetiva sobre fuerzas medibles.

La posición derecha contiene un perfil principal. La posición invertida contiene uno o varios perfiles asociados a sus posibles modos de manifestación —por ejemplo, bloqueo o exceso— porque una inversión puede alterar la energía en direcciones opuestas.

| Campo | Función |
|---|---|
| `mode` | Forma de inversión; solo aparece en los perfiles invertidos |
| `current` | Corriente que introduce la carta |
| `potential` | Capacidad de desarrollo o apertura |
| `tension` | Fricción, bloqueo o coste asociado |
| `vector` | Firma estructurada que el motor puede comparar |

El contexto de la pregunta, la posición y las cartas relacionadas permitirán que el motor seleccione el perfil invertido más coherente. Esta estructura se incorporó en la versión `1.1.0` del esquema al comprobar que El Loco invertido podía expresar tanto apatía como impulsividad.

### Vector energético

| Eje | Escala | Significado |
|---|---:|---|
| `activation` | −2 a +2 | Receptiva o suspendida → activa o impulsora |
| `expansion` | −2 a +2 | Contractiva → expansiva |
| `stability` | −2 a +2 | Volátil → estable |
| `direction` | −2 a +2 | Interior → exterior; 0 indica equilibrio o reciprocidad |
| `intensity` | 1 a 5 | Presencia leve → presencia dominante |
| `rhythm` | categoría | Suspendido, lento, gradual, rápido o abrupto |
| `movement` | lista | Funciones dinámicas como iniciar, transformar, integrar o completar |

Los valores no determinan por sí solos si una carta es favorable o desfavorable. Describen **cómo se mueve** dentro de la tirada.

## 5. Comportamiento en combinaciones

`combination` permite que el motor razone sobre relaciones entre cartas sin almacenar manualmente las 3003 parejas posibles de la baraja completa.

| Campo | Función |
|---|---|
| `roles` | Papel que la carta suele adoptar en una combinación |
| `amplifies` | Temas que tiende a reforzar |
| `challenges` | Temas que cuestiona o desestabiliza |
| `resolves` | Tensiones que puede integrar o cerrar |

Roles admitidos:

- `initiator`
- `amplifier`
- `stabilizer`
- `challenger`
- `transformer`
- `integrator`
- `closer`
- `mirror`
- `guide`
- `threshold`

Las excepciones especialmente significativas entre dos cartas concretas se definirán más adelante en un registro relacional separado.

## 6. Imagen, referencias y revisión

### Imagen opcional

`artwork` registra:

- ruta del recurso;
- texto alternativo accesible;
- autoría o crédito;
- licencia de uso.

La imagen no es obligatoria mientras se define el contenido interpretativo.

La baraja actual asocia las 78 cartas con escaneos Rider–Waite–Smith de Pamela Colman Smith alojados en Wikimedia Commons. El campo `artwork` conserva la URL, el texto alternativo, el crédito y la marca de dominio público; la interfaz carga únicamente las cinco imágenes seleccionadas.

### Fuentes

`sourceRefs` contiene identificadores hacia un futuro registro común de fuentes. Así evitamos repetir en cada carta los mismos datos bibliográficos.

### Revisión

`review` distingue entre:

- `draft`: contenido inicial;
- `reviewed`: contenido revisado;
- `validated`: contenido aceptado para el motor.

`contentVersion` versiona el contenido de la carta independientemente de la versión del esquema.

## Flujo de interpretación

```mermaid
flowchart TD
    A["Carta y orientación"] --> B["Significado intrínseco"]
    C["Posición en la cruz"] --> D["Función contextual"]
    B --> E["Motor relacional"]
    D --> E
    F["Otras cuatro cartas"] --> E
    E --> G["Canónica + energética"]
```

## Criterio de aceptación de cada carta

El modelo quedará validado cuando podamos completar una primera carta y utilizar sus datos para:

1. interpretarla derecha e invertida;
2. colocarla en cualquiera de las cinco posiciones;
3. compararla con otra carta;
4. producir material diferenciado para las lecturas canónica y energética;
5. conservar trazabilidad editorial y estado de revisión.

