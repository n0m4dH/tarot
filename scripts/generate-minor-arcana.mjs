import { mkdir, writeFile } from "node:fs/promises";
import { artworkForCard } from "./artwork-map.mjs";

const OUTPUT = new URL("../data/cards/", import.meta.url);

const SUITS = {
  wands: {
    es: "Bastos",
    element: "fire",
    archetypes: ["creator", "pioneer"],
    themes: ["will", "creativity", "action", "vitality"],
    amplifies: ["initiative", "passion", "growth", "movement"],
    challenges: ["passivity", "apathy", "stagnation"],
    resolves: ["inertia", "lack-of-motivation"]
  },
  cups: {
    es: "Copas",
    element: "water",
    archetypes: ["feeler", "connector"],
    themes: ["emotion", "relationship", "intuition", "receptivity"],
    amplifies: ["empathy", "bonding", "imagination", "healing"],
    challenges: ["detachment", "emotional-avoidance", "isolation"],
    resolves: ["disconnection", "emotional-silence"]
  },
  swords: {
    es: "Espadas",
    element: "air",
    archetypes: ["thinker", "truth-seeker"],
    themes: ["thought", "truth", "decision", "conflict"],
    amplifies: ["clarity", "analysis", "communication", "discernment"],
    challenges: ["confusion", "denial", "indecision"],
    resolves: ["ambiguity", "lack-of-clarity"]
  },
  pentacles: {
    es: "Oros",
    element: "earth",
    archetypes: ["builder", "steward"],
    themes: ["matter", "body", "work", "resources"],
    amplifies: ["stability", "practice", "prosperity", "embodiment"],
    challenges: ["instability", "impracticality", "neglect"],
    resolves: ["scarcity", "lack-of-foundation"]
  }
};

const RANKS = {
  ace: { es: "As", en: "Ace", number: "one", roles: ["initiator", "threshold"] },
  two: { es: "Dos", en: "Two", number: "two", roles: ["mirror", "threshold"] },
  three: { es: "Tres", en: "Three", number: "three", roles: ["amplifier", "integrator"] },
  four: { es: "Cuatro", en: "Four", number: "four", roles: ["stabilizer"] },
  five: { es: "Cinco", en: "Five", number: "five", roles: ["challenger", "transformer"] },
  six: { es: "Seis", en: "Six", number: "six", roles: ["integrator", "guide"] },
  seven: { es: "Siete", en: "Seven", number: "seven", roles: ["challenger", "threshold"] },
  eight: { es: "Ocho", en: "Eight", number: "eight", roles: ["amplifier", "transformer"] },
  nine: { es: "Nueve", en: "Nine", number: "nine", roles: ["stabilizer", "closer"] },
  ten: { es: "Diez", en: "Ten", number: "ten", roles: ["closer", "transformer"] },
  page: { es: "Sota", en: "Page", number: "court-page", roles: ["initiator", "guide"] },
  knight: { es: "Caballero", en: "Knight", number: "court-knight", roles: ["amplifier", "challenger"] },
  queen: { es: "Reina", en: "Queen", number: "court-queen", roles: ["integrator", "guide"] },
  king: { es: "Rey", en: "King", number: "court-king", roles: ["stabilizer", "guide"] }
};

function d(rank, themes, core, meaning, opportunity, warning, shadow, symbols, vector) {
  return { rank, themes, core, meaning, opportunity, warning, shadow, symbols, vector };
}

const CARDS = {
  wands: [
    d("ace", ["spark", "inspiration", "beginning"],
      "El nacimiento de una fuerza creativa que pide cauce y acción.",
      "Aparece una posibilidad fértil, todavía inicial, capaz de encender deseo, iniciativa o vocación.",
      "Tomar la chispa en serio y darle una primera forma concreta.",
      "El entusiasmo sin dirección puede consumirse antes de producir algo sostenible.",
      "impulso bloqueado, arranque precipitado o inspiración sin continuidad",
      [["La mano y la vara brotada", "Una oportunidad viva que llega antes de estar completamente formada."], ["El paisaje abierto", "El espacio real en el que la inspiración tendrá que encarnarse."]],
      [2, 2, 0, 2, 4, "fast", ["initiate", "nurture"]]),
    d("two", ["planning", "horizon", "personal-power"],
      "La voluntad que contempla el horizonte y elige una dirección antes de avanzar.",
      "El impulso inicial ya existe; ahora requiere perspectiva, estrategia y una decisión sobre el territorio que se quiere explorar.",
      "Comparar posibilidades y comprometerse con una dirección suficientemente clara.",
      "Observar todas las rutas puede convertirse en control, demora o miedo a salir de lo conocido.",
      "planificación inmóvil, ambición cerrada o elección evitada",
      [["El globo sostenido", "La capacidad de imaginar un campo de acción más amplio."], ["Las dos varas", "La tensión entre la base conocida y la posibilidad futura."]],
      [1, 1, 1, 2, 3, "gradual", ["choose", "direct"]]),
    d("three", ["expansion", "foresight", "enterprise"],
      "La expansión de una iniciativa que empieza a relacionarse con un mundo más amplio.",
      "Lo iniciado sale del ámbito privado y permite prever alianzas, consecuencias y siguientes etapas.",
      "Sostener la visión a medio plazo y abrir el proyecto a cooperación, intercambio o nuevos escenarios.",
      "La expectativa puede adelantarse a los resultados o ignorar los límites del contexto.",
      "expansión retrasada, horizonte estrecho o espera improductiva",
      [["Las naves en el horizonte", "Resultados y oportunidades que circulan más allá del punto de origen."], ["La figura elevada", "La perspectiva necesaria para leer el recorrido completo."]],
      [1, 2, 1, 2, 3, "gradual", ["advance", "transmit"]]),
    d("four", ["celebration", "belonging", "foundation"],
      "La estabilidad compartida que permite celebrar un umbral alcanzado.",
      "Una base, alianza o comunidad ofrece sostén suficiente para reconocer el avance y habitarlo por un momento.",
      "Celebrar, consolidar vínculos y convertir un logro temporal en suelo habitable.",
      "La armonía visible puede ocultar asuntos pendientes o dependencia de la aprobación del grupo.",
      "celebración vacía, pertenencia frágil o base doméstica inestable",
      [["La guirnalda", "El umbral adornado que reconoce una etapa cumplida."], ["Las figuras celebrando", "La dimensión comunitaria del sostén y la alegría."]],
      [1, 1, 2, 1, 3, "gradual", ["structure", "integrate"]]),
    d("five", ["competition", "friction", "testing"],
      "La fricción entre voluntades que obliga a diferenciar fuerza, juego y conflicto.",
      "Varias energías compiten por espacio; la situación puede entrenar capacidades o dispersarlas en una lucha sin centro.",
      "Usar el contraste para ensayar, negociar reglas y reconocer la fuerza propia y ajena.",
      "La rivalidad puede escalar y convertir una diferencia fértil en desgaste colectivo.",
      "conflicto evitado, competencia destructiva o energía dispersa",
      [["Las varas cruzadas", "Impulsos que se interfieren mientras buscan posición."], ["Los jóvenes en movimiento", "Una confrontación todavía abierta entre juego, práctica y disputa."]],
      [2, 1, -2, 1, 4, "abrupt", ["disrupt", "change"]]),
    d("six", ["recognition", "victory", "visibility"],
      "El reconocimiento público de una acción que ha logrado abrirse paso.",
      "La voluntad recibe confirmación externa y puede integrar el éxito como confianza, responsabilidad y nueva visibilidad.",
      "Aceptar el reconocimiento sin reducir el proceso a la mirada ajena.",
      "El triunfo puede alimentar dependencia de aprobación, comparación o superioridad.",
      "éxito no reconocido, orgullo defensivo o victoria aparente",
      [["La corona de laurel", "La validación de una capacidad demostrada."], ["La comitiva", "La dimensión social y cambiante del reconocimiento."]],
      [2, 2, 1, 2, 4, "fast", ["advance", "reveal"]]),
    d("seven", ["defense", "conviction", "boundary"],
      "La defensa activa de una posición conquistada frente a presiones múltiples.",
      "La situación exige sostener criterio y límites aunque el entorno cuestione, compita o intente desplazar la posición propia.",
      "Definir qué merece defensa y responder desde convicción, no desde reacción automática.",
      "La vigilancia constante puede volver toda diferencia una amenaza y agotar la capacidad de sostenerse.",
      "límites débiles, defensividad excesiva o resistencia agotada",
      [["La figura en altura", "Una posición con ventaja que también requiere responsabilidad."], ["Las seis varas ascendentes", "Presiones diversas que reclaman respuesta y criterio."]],
      [2, 0, 0, 2, 4, "fast", ["structure", "direct"]]),
    d("eight", ["speed", "messages", "alignment"],
      "La aceleración de fuerzas que por fin comparten una dirección.",
      "Los acontecimientos, mensajes o decisiones avanzan con rapidez y reducen el intervalo entre intención y consecuencia.",
      "Aprovechar la alineación, comunicar con claridad y actuar mientras el canal permanece abierto.",
      "La velocidad puede eliminar pausas necesarias y producir errores difíciles de corregir.",
      "retraso, señales cruzadas o aceleración sin presencia",
      [["Las ocho varas en vuelo", "Fuerzas coordinadas que atraviesan el espacio sin obstáculos visibles."], ["El terreno despejado", "Un canal temporalmente abierto para la acción."]],
      [2, 2, 0, 2, 5, "fast", ["transmit", "advance"]]),
    d("nine", ["resilience", "vigilance", "persistence"],
      "La resistencia de quien protege lo construido después de atravesar desgaste.",
      "Queda fuerza para sostener el límite, pero la experiencia previa mantiene el sistema en alerta y anticipa un nuevo impacto.",
      "Distinguir perseverancia de hipervigilancia y reservar energía para lo verdaderamente importante.",
      "Convertir la herida en identidad defensiva impide reconocer cuándo el peligro ya ha pasado.",
      "agotamiento, cierre defensivo o abandono en el último tramo",
      [["La venda en la cabeza", "La memoria corporal de las pruebas ya atravesadas."], ["La barrera de varas", "Una defensa útil que puede convertirse en encierro."]],
      [1, -1, 1, 1, 4, "suspended", ["structure", "suspend"]]),
    d("ten", ["burden", "responsibility", "overload"],
      "La culminación de un esfuerzo que se ha convertido en carga excesiva.",
      "La voluntad ha asumido tantas tareas que el objetivo continúa visible, pero el trayecto pierde amplitud, ayuda y libertad.",
      "Reordenar responsabilidades, delegar y decidir qué peso pertenece realmente al propósito.",
      "Normalizar la sobrecarga puede transformar compromiso en agotamiento y resentimiento.",
      "peso retenido, responsabilidad evitada o liberación mal gestionada",
      [["El haz de diez varas", "La acumulación de tareas que bloquea la visión."], ["La ciudad próxima", "La meta cercana que no justifica cualquier coste."]],
      [1, -2, -2, 1, 5, "slow", ["complete", "bind"]]),
    d("page", ["discovery", "message", "creative-curiosity"],
      "La curiosidad que descubre una posibilidad creativa y quiere experimentar con ella.",
      "Llega una noticia, deseo o idea que todavía necesita juego, aprendizaje y contacto directo antes de convertirse en proyecto.",
      "Explorar sin exigir maestría inmediata y escuchar qué posibilidad enciende atención auténtica.",
      "La novedad puede producir entusiasmo fugaz, promesas inmaduras o búsqueda continua de estímulo.",
      "inmadurez creativa, noticias frustradas o curiosidad dispersa",
      [["La vara observada", "Un potencial nuevo examinado con asombro y atención."], ["Las salamandras", "El fuego en proceso de aprendizaje y transformación."]],
      [2, 1, 0, 1, 3, "fast", ["initiate", "reveal"]]),
    d("knight", ["pursuit", "adventure", "impulse"],
      "La fuerza que persigue una visión con velocidad, coraje y deseo de experiencia.",
      "La energía avanza sin dificultad para iniciar, arriesgar o movilizar, aunque todavía debe aprender a sostener una trayectoria.",
      "Usar el impulso para atravesar la inercia y comprometerlo con una dirección real.",
      "La intensidad puede convertirse en impulsividad, dramatismo o abandono cuando desaparece la novedad.",
      "acción temeraria, energía errática o impulso frustrado",
      [["El caballo encabritado", "Movimiento apasionado difícil de contener."], ["El desierto", "Un entorno que exige crear dirección sin apoyos abundantes."]],
      [2, 2, -1, 2, 5, "abrupt", ["advance", "disrupt"]]),
    d("queen", ["confidence", "warmth", "magnetism"],
      "La soberanía interior que convierte vitalidad y deseo en presencia cálida y magnética.",
      "La creatividad se sostiene desde autoconocimiento, confianza corporal y capacidad para animar la expresión propia y ajena.",
      "Ocupar espacio sin pedir disculpas y usar el carisma para nutrir autonomía.",
      "La seguridad puede deformarse en necesidad de atención, celos o control del clima colectivo.",
      "confianza quebrada, dominación afectiva o fuego replegado",
      [["El girasol", "La orientación consciente hacia vida, calor y expresión."], ["El gato negro", "La intuición y la autonomía que acompañan al magnetismo visible."]],
      [1, 2, 2, 1, 4, "gradual", ["nurture", "reveal"]]),
    d("king", ["leadership", "vision", "enterprise"],
      "El dominio maduro del fuego que convierte visión en liderazgo y dirección sostenida.",
      "La voluntad puede inspirar, organizar recursos y asumir riesgos sin perder de vista el propósito de conjunto.",
      "Dirigir con amplitud, delegar capacidad y mantener viva la visión sin monopolizarla.",
      "El liderazgo puede endurecerse como autoritarismo, impaciencia o culto a la propia voluntad.",
      "autoridad impulsiva, visión rígida o poder creativo bloqueado",
      [["El trono de salamandras", "Una relación consolidada con el fuego y sus ciclos."], ["La vara florecida", "Poder que conserva capacidad de crear y renovar."]],
      [2, 2, 1, 2, 5, "fast", ["direct", "structure"]])
  ],
  cups: [
    d("ace", ["emotional-opening", "love", "grace"],
      "La apertura de un cauce emocional capaz de recibir, nutrir y desbordar vida.",
      "Nace una experiencia afectiva, intuitiva o espiritual que amplía la capacidad de sentir y de entrar en relación.",
      "Recibir lo que emerge sin apresarlo y ofrecerle una expresión sincera.",
      "La intensidad inicial puede idealizar el vínculo o confundir apertura con ausencia de límites.",
      "emoción bloqueada, desborde afectivo o dificultad para recibir",
      [["La copa desbordante", "Una capacidad emocional que excede el recipiente individual."], ["La paloma y la hostia", "La entrada de sentido, gracia o reconciliación en la experiencia."]],
      [1, 2, 1, 0, 4, "gradual", ["initiate", "nurture"]]),
    d("two", ["union", "reciprocity", "attraction"],
      "El encuentro recíproco entre dos centros que se reconocen sin dejar de ser distintos.",
      "La carta señala alianza, atracción o acuerdo cuando existe intercambio, consentimiento y capacidad de mirarse en igualdad.",
      "Nombrar la reciprocidad y construir un vínculo donde dar y recibir puedan circular.",
      "La conexión puede convertirse en fusión, proyección o dependencia de confirmación mutua.",
      "desencuentro, desequilibrio relacional o vínculo fusionado",
      [["Las copas intercambiadas", "La reciprocidad consciente entre dos partes."], ["El caduceo alado", "La fuerza transformadora y compleja que emerge del vínculo."]],
      [1, 1, 1, 0, 4, "gradual", ["bind", "balance"]]),
    d("three", ["friendship", "celebration", "community"],
      "La alegría que crece al circular dentro de una comunidad afectiva.",
      "La experiencia se comparte, se celebra y encuentra apoyo en amistades, redes o colaboraciones que multiplican su sentido.",
      "Participar, reconocer el sostén colectivo y permitir que la alegría también sea una práctica común.",
      "La pertenencia puede volverse superficial, excluyente o usada para evitar conversaciones necesarias.",
      "aislamiento, exceso social o comunidad sin profundidad",
      [["Las tres copas alzadas", "La emoción que se reconoce y amplifica en común."], ["La cosecha a los pies", "Los frutos producidos por cooperación y cuidado compartido."]],
      [2, 2, 1, 1, 4, "fast", ["integrate", "transmit"]]),
    d("four", ["apathy", "contemplation", "discontent"],
      "La retirada emocional que suspende el deseo para reconsiderar qué puede nutrirlo de verdad.",
      "Hay una oferta disponible, pero el mundo afectivo permanece replegado, saturado o incapaz de reconocerla como significativa.",
      "Escuchar el descontento sin instalarse en él y revisar qué necesidad no está siendo nombrada.",
      "La introspección puede convertirse en apatía, rechazo automático o desconexión de posibilidades reales.",
      "apatía profunda, oportunidad ignorada o reactivación sin discernimiento",
      [["La copa ofrecida", "Una posibilidad que existe aunque todavía no pueda recibirse."], ["Los brazos cruzados", "Protección y cierre frente a la circulación afectiva."]],
      [-1, -1, 1, -2, 3, "suspended", ["withdraw", "incubate"]]),
    d("five", ["grief", "loss", "regret"],
      "El duelo que concentra la mirada en lo perdido mientras algo valioso todavía permanece.",
      "La tristeza necesita ser reconocida; no obstante, la escena recuerda que la pérdida no agota toda posibilidad de vínculo o continuidad.",
      "Dar espacio al dolor y, cuando sea posible, volver la mirada hacia los recursos que siguen presentes.",
      "Negar la pérdida la enquista, pero identificarse por completo con ella vuelve invisible cualquier resto de vida.",
      "duelo retenido, culpa circular o dolor evitado",
      [["Las copas derramadas", "Lo que ya no puede recuperarse en su forma anterior."], ["Las dos copas en pie", "Vínculos y recursos que sobreviven al acontecimiento de pérdida."]],
      [-1, -2, -1, -2, 4, "slow", ["withdraw", "transform"]]),
    d("six", ["memory", "innocence", "return"],
      "La memoria afectiva que regresa para ofrecer ternura, continuidad o una perspectiva más sencilla.",
      "El pasado reaparece mediante recuerdos, personas o gestos que conectan con seguridad, infancia y formas antiguas de intercambio.",
      "Recuperar lo nutritivo del pasado sin exigir que el presente reproduzca su forma.",
      "La nostalgia puede idealizar lo vivido, infantilizar el vínculo o impedir habitar la etapa actual.",
      "nostalgia inmovilizadora, pasado idealizado o memoria dolorosa",
      [["Las copas con flores", "Recuerdos y afectos ofrecidos en una forma amable."], ["El patio protegido", "Un espacio psíquico de familiaridad y seguridad."]],
      [0, 0, 2, -1, 3, "slow", ["restore", "integrate"]]),
    d("seven", ["fantasy", "options", "projection"],
      "La proliferación de imágenes emocionales que exige distinguir deseo, miedo y posibilidad real.",
      "Muchas opciones seducen a la vez; algunas contienen potencial y otras funcionan como proyecciones que dispersan la elección.",
      "Nombrar los deseos, comprobarlos contra la realidad y escoger sin esperar una opción completamente pura.",
      "La fantasía puede sustituir la experiencia, alimentar ilusión o mantener abierta toda posibilidad para no comprometerse.",
      "confusión afectiva, idealización o parálisis ante demasiadas opciones",
      [["Las siete copas", "Un campo de posibilidades cargadas de deseo y temor."], ["Las figuras veladas", "Contenido psíquico todavía no comprendido ni discriminado."]],
      [0, 2, -2, -1, 4, "suspended", ["obscure", "choose"]]),
    d("eight", ["departure", "disillusionment", "search"],
      "La decisión de dejar una situación emocionalmente agotada para buscar un sentido más profundo.",
      "Aunque existe inversión afectiva, algo esencial falta; la retirada no niega lo vivido, sino que reconoce que ya no basta.",
      "Aceptar el vacío, cerrar con honestidad y orientar el movimiento hacia una necesidad más verdadera.",
      "Marcharse puede ser un acto de claridad o una repetición evasiva si no se comprende qué se abandona.",
      "salida aplazada, huida repetitiva o retorno a lo agotado",
      [["Las copas ordenadas con un hueco", "Una estructura casi completa que no satisface la necesidad central."], ["La figura que se aleja", "El valor de abandonar lo conocido para buscar profundidad."]],
      [-1, -1, 0, 1, 4, "slow", ["withdraw", "advance"]]),
    d("nine", ["satisfaction", "pleasure", "wish"],
      "La satisfacción de reconocer un deseo cumplido y permitirse disfrutarlo.",
      "Existe abundancia emocional o sensorial suficiente para descansar en el placer, valorar lo obtenido y recuperar autoestima.",
      "Disfrutar conscientemente y distinguir la satisfacción propia de la necesidad de exhibirla.",
      "El bienestar puede cerrarse sobre sí mismo como complacencia, exceso o indiferencia hacia otras necesidades.",
      "deseo insatisfecho, indulgencia o felicidad usada como apariencia",
      [["Las nueve copas expuestas", "La abundancia emocional que se hace visible y reconocible."], ["La figura satisfecha", "El permiso para habitar el placer y la autoestima."]],
      [1, 1, 2, 0, 4, "gradual", ["complete", "integrate"]]),
    d("ten", ["emotional-fulfillment", "family", "harmony"],
      "La plenitud afectiva que se construye como pertenencia, confianza y horizonte compartido.",
      "Los vínculos encuentran una forma de continuidad que incluye alegría, hogar simbólico y reconocimiento mutuo.",
      "Cuidar la red relacional como práctica cotidiana y celebrar la diversidad de quienes la componen.",
      "La imagen de armonía puede imponer un ideal familiar, negar conflictos o exigir felicidad permanente.",
      "armonía rota, ideal familiar opresivo o desconexión dentro del vínculo",
      [["El arco de diez copas", "Una totalidad emocional que cubre y conecta el paisaje común."], ["La familia bajo el arco", "La alegría vivida como red, hogar y continuidad."]],
      [1, 2, 2, 1, 5, "gradual", ["complete", "integrate"]]),
    d("page", ["emotional-message", "sensitivity", "imagination"],
      "La sensibilidad curiosa que recibe un mensaje inesperado del mundo emocional o imaginativo.",
      "Una intuición, conversación o sentimiento nuevo pide escucha sin cinismo y permite aprender otra forma de relacionarse.",
      "Dar lenguaje a lo sentido y conservar apertura para lo extraño, tierno o no previsto.",
      "La receptividad puede confundirse con ingenuidad, fantasía sin suelo o inmadurez emocional.",
      "mensaje emocional bloqueado, sensibilidad herida o fantasía evasiva",
      [["El pez que emerge de la copa", "Un contenido inesperado que rompe la lógica habitual."], ["El mar ondulado", "La movilidad del campo emocional del que procede el mensaje."]],
      [1, 1, 0, -1, 3, "gradual", ["reveal", "incubate"]]),
    d("knight", ["romance", "invitation", "idealism"],
      "El movimiento afectivo que persigue una visión, una relación o una propuesta significativa.",
      "La emoción se convierte en gesto, invitación y búsqueda; avanza con delicadeza, aunque puede enamorarse de su propia imagen ideal.",
      "Expresar lo que se ofrece con sinceridad y comprobar que la otra parte puede recibirlo.",
      "El idealismo puede producir promesas vacías, seducción evasiva o decepción ante la realidad ordinaria.",
      "encanto manipulador, propuesta retirada o idealización romántica",
      [["La copa ofrecida", "Un sentimiento convertido en propuesta y movimiento hacia otra persona."], ["El caballo pausado", "Una acción afectiva deliberada, sensible al ritmo del encuentro."]],
      [1, 1, 0, 1, 4, "gradual", ["advance", "bind"]]),
    d("queen", ["empathy", "intuition", "emotional-depth"],
      "La madurez receptiva que comprende la emoción sin quedar completamente absorbida por ella.",
      "La intuición ofrece lectura profunda del campo afectivo y capacidad para sostener cuidado, imaginación y escucha.",
      "Escuchar la percepción interna, mantener límites porosos y convertir empatía en comprensión practicable.",
      "La profundidad puede volverse absorción, espejado o aislamiento dentro del mundo emocional propio.",
      "hipersensibilidad sin límite, intuición confusa o cuidado sacrificial",
      [["La copa cerrada y ornamentada", "Un mundo emocional complejo que requiere contemplación antes de abrirse."], ["El trono junto al mar", "La capacidad de permanecer estable al borde de corrientes intensas."]],
      [0, 1, 2, -2, 4, "slow", ["incubate", "nurture"]]),
    d("king", ["emotional-mastery", "diplomacy", "compassion"],
      "La autoridad emocional que sostiene intensidad, vínculo y criterio sin negar ninguno.",
      "Los sentimientos son reconocidos y regulados, permitiendo responder con compasión, diplomacia y estabilidad relacional.",
      "Conducir el clima emocional sin controlarlo y ofrecer seguridad sin ocultar vulnerabilidad.",
      "La regulación puede degradarse en frialdad, manipulación afectiva o serenidad usada como máscara.",
      "emociones reprimidas, control afectivo o inestabilidad bajo apariencia serena",
      [["El trono sobre el agua", "Estabilidad consciente dentro de un campo emocional móvil."], ["La nave y el pez", "La vida afectiva continúa circulando más allá del centro de control."]],
      [0, 1, 2, 1, 4, "gradual", ["regulate", "integrate"]])
  ],
  swords: [
    d("ace", ["clarity", "breakthrough", "truth"],
      "La irrupción de una verdad o idea capaz de cortar confusión y abrir una decisión.",
      "Una comprensión nítida organiza el campo mental y ofrece lenguaje, criterio o estrategia para intervenir.",
      "Nombrar lo verdadero con precisión y usar la claridad para construir, no solo para separar.",
      "La certeza inicial puede volverse rigidez, agresión verbal o simplificación de una realidad compleja.",
      "confusión, verdad usada como arma o idea sin aplicación",
      [["La espada coronada", "La claridad que alcanza autoridad y capacidad de decisión."], ["Las montañas lejanas", "La verdad abre camino, pero no elimina la dificultad del recorrido."]],
      [2, 1, 0, 2, 5, "abrupt", ["reveal", "direct"]]),
    d("two", ["stalemate", "avoidance", "difficult-choice"],
      "La suspensión de una decisión cuando dos posiciones parecen incompatibles.",
      "La mente mantiene un equilibrio provisional cerrando parte de la percepción; la pausa protege, pero no puede sustituir indefinidamente a la elección.",
      "Retirar la venda de forma gradual, incorporar emoción y definir qué criterio permite decidir.",
      "Evitar información conserva una calma frágil y desplaza el conflicto hacia el futuro.",
      "indecisión crónica, negación o elección forzada sin escucha",
      [["Las espadas cruzadas", "Dos argumentos que se neutralizan y mantienen la acción suspendida."], ["La venda", "La protección mental que limita la información disponible."]],
      [-1, -1, 1, -1, 3, "suspended", ["suspend", "choose"]]),
    d("three", ["heartbreak", "sorrow", "painful-truth"],
      "El dolor producido cuando una verdad atraviesa directamente el mundo afectivo.",
      "La separación, decepción o comprensión difícil ya no puede mantenerse fuera de conciencia y necesita ser sentida y nombrada.",
      "Permitir que verdad y duelo compartan espacio sin apresurar una reparación falsa.",
      "Repetir mentalmente la herida puede prolongar el sufrimiento y convertir el dolor en identidad.",
      "dolor reprimido, herida reactivada o dificultad para elaborar la verdad",
      [["Las tres espadas en el corazón", "La intersección directa entre pensamiento, vínculo y dolor."], ["La lluvia", "La atmósfera de duelo que acompaña una verdad difícil."]],
      [-1, -2, -2, -1, 5, "abrupt", ["disrupt", "reveal"]]),
    d("four", ["rest", "recovery", "mental-pause"],
      "La retirada necesaria para que mente y sistema recuperen capacidad después del conflicto.",
      "La acción se suspende deliberadamente; el silencio, el sueño o la distancia permiten integrar lo vivido antes de responder.",
      "Proteger un intervalo real de descanso y dejar que la claridad vuelva sin exigirla.",
      "La pausa puede convertirse en evitación o interrumpirse antes de que exista recuperación suficiente.",
      "agotamiento persistente, reposo negado o aislamiento prolongado",
      [["La figura yacente", "La inmovilidad elegida como condición de restauración."], ["La espada horizontal", "El pensamiento que permanece disponible, pero temporalmente en reposo."]],
      [-2, -1, 2, -2, 2, "suspended", ["suspend", "restore"]]),
    d("five", ["defeat", "hostility", "hollow-victory"],
      "El conflicto ganado de una forma que deteriora relación, confianza o sentido.",
      "La escena obliga a examinar el coste de vencer, humillar o continuar una lucha cuando ya no existe un beneficio compartido.",
      "Interrumpir la escalada, reconocer daño y decidir si reparar, retirarse o redefinir las reglas.",
      "La necesidad de tener razón puede producir aislamiento, resentimiento y repetición del daño.",
      "hostilidad encubierta, derrota no asumida o reconciliación sin responsabilidad",
      [["Las espadas recogidas", "El poder obtenido dentro de una confrontación desigual."], ["Las figuras que se alejan", "El coste relacional y emocional de la victoria."]],
      [1, -1, -2, 2, 5, "abrupt", ["disrupt", "withdraw"]]),
    d("six", ["transition", "passage", "moving-on"],
      "El tránsito consciente desde un campo turbulento hacia otro más habitable.",
      "El dolor no ha desaparecido, pero existe dirección, apoyo y distancia suficiente para comenzar una recuperación gradual.",
      "Aceptar ayuda, transportar el aprendizaje útil y permitir que el cambio tenga un ritmo lento.",
      "Llevar intacto todo el conflicto al nuevo lugar puede reproducir allí la misma estructura.",
      "transición bloqueada, equipaje mental excesivo o cambio impuesto",
      [["La barca", "Un vehículo de paso entre dos estados de conciencia."], ["Las seis espadas transportadas", "Ideas y heridas que acompañan el cambio y necesitan integración."]],
      [-1, 0, 1, 1, 3, "slow", ["advance", "integrate"]]),
    d("seven", ["strategy", "secrecy", "independence"],
      "La estrategia individual que actúa fuera de la mirada común y exige revisar intención y ética.",
      "Puede ser necesario pensar de forma no convencional, reservar información o abandonar una estructura; también puede existir engaño o evasión de responsabilidad.",
      "Distinguir autonomía de deslealtad y elegir una estrategia cuyos efectos puedan sostenerse.",
      "La inteligencia táctica se distorsiona cuando ocultar sustituye a negociar o reparar.",
      "engaño expuesto, autoengaño o estrategia que pierde coherencia",
      [["Las espadas tomadas a escondidas", "La acción estratégica separada del acuerdo colectivo."], ["Las dos espadas restantes", "Aquello que no puede controlarse o llevarse sin consecuencias."]],
      [1, 0, -1, 2, 4, "fast", ["obscure", "withdraw"]]),
    d("eight", ["restriction", "self-limitation", "entrapment"],
      "La experiencia de estar atrapada dentro de un marco mental que restringe opciones visibles.",
      "Los límites son reales en parte, pero la venda y las ataduras muestran que la percepción del encierro también participa en su continuidad.",
      "Comprobar una limitación cada vez, pedir perspectiva externa y recuperar un margen concreto de movimiento.",
      "Culparse por el bloqueo ignora condicionantes reales; absolutizarlo elimina las salidas que sí existen.",
      "impotencia aprendida, miedo a actuar o liberación sin orientación",
      [["La venda y las ataduras", "Una capacidad de acción restringida por percepción, miedo y contexto."], ["El círculo de espadas", "Ideas que protegen y a la vez mantienen el encierro."]],
      [-2, -2, -1, -2, 4, "suspended", ["bind", "suspend"]]),
    d("nine", ["anxiety", "rumination", "night-fear"],
      "La mente nocturna que amplifica temor, culpa y anticipación hasta volverlos experiencia corporal.",
      "El sufrimiento es real aunque parte de su forma proceda de pensamientos repetitivos, aislamiento y ausencia de contraste con el presente.",
      "Sacar el miedo del circuito cerrado, nombrarlo y buscar regulación, compañía o evidencia.",
      "Tratar toda anticipación como certeza intensifica la angustia y debilita descanso y discernimiento.",
      "rumiación severa, miedo oculto o inicio de liberación mental",
      [["Las nueve espadas en la pared", "Pensamientos repetidos que ocupan el espacio de descanso."], ["Las manos en el rostro", "La intensidad corporal y solitaria de la angustia."]],
      [-1, -2, -2, -2, 5, "suspended", ["obscure", "bind"]]),
    d("ten", ["ending", "collapse", "finality"],
      "El final inequívoco de una estructura mental, conflicto o relato que ya no puede sostenerse.",
      "La culminación es dolorosa y total, pero precisamente por ello impide continuar negando el cierre y abre un amanecer posterior.",
      "Aceptar lo terminado, detener la repetición y orientar los primeros recursos hacia recuperación.",
      "Dramatizar el final puede ocultar la ayuda disponible; resistirlo prolonga una forma ya agotada.",
      "final resistido, victimización o recuperación que comienza tras el colapso",
      [["Las diez espadas", "Una forma completamente agotada que no admite otra extensión."], ["El amanecer", "La continuidad de la vida después de un cierre extremo."]],
      [-2, -2, -2, -1, 5, "abrupt", ["complete", "transform"]]),
    d("page", ["inquiry", "alertness", "new-idea"],
      "La mente joven que observa, pregunta y detecta movimientos antes de comprenderlos por completo.",
      "Llega información o nace una idea que estimula curiosidad, vigilancia y deseo de aprender o comunicar.",
      "Investigar, contrastar fuentes y usar la pregunta para abrir comprensión.",
      "La alerta puede transformarse en sospecha, indiscreción, rumor o discusión sin profundidad.",
      "información confusa, vigilancia ansiosa o comunicación inmadura",
      [["La espada elevada", "Una idea preparada para ser examinada y expresada."], ["Las nubes y aves", "Un entorno mental móvil lleno de señales por interpretar."]],
      [2, 1, -1, 1, 3, "fast", ["reveal", "transmit"]]),
    d("knight", ["ambition", "direct-action", "intellectual-force"],
      "La inteligencia que avanza con determinación para defender una idea o atravesar un obstáculo.",
      "Existe velocidad, argumento y capacidad de confrontación; bien orientadas pueden resolver, pero dejan poco margen para escuchar.",
      "Actuar con claridad y coraje conservando una pausa mínima para comprobar dirección y efectos.",
      "La urgencia mental puede producir agresión, conclusiones prematuras o conflicto por el conflicto.",
      "acción imprudente, palabras cortantes o energía mental bloqueada",
      [["El caballo lanzado", "La aceleración de una idea convertida inmediatamente en acción."], ["Los árboles inclinados", "El impacto que la fuerza mental produce en el entorno."]],
      [2, 1, -2, 2, 5, "abrupt", ["advance", "disrupt"]]),
    d("queen", ["discernment", "independence", "clear-boundaries"],
      "La claridad soberana que integra experiencia, verdad y límites sin renunciar a sensibilidad.",
      "La mente ve patrones, separa lo esencial de lo accesorio y comunica con precisión desde autonomía ganada.",
      "Nombrar límites y verdades con firmeza, dejando una mano abierta al diálogo.",
      "La lucidez puede endurecerse como juicio, aislamiento o defensa frente a cualquier vulnerabilidad.",
      "crítica destructiva, frialdad defensiva o percepción nublada por dolor",
      [["La espada vertical", "Un criterio claro que ordena y delimita."], ["La mano extendida", "La apertura relacional que equilibra la firmeza del juicio."]],
      [1, 0, 2, 1, 4, "gradual", ["reveal", "balance"]]),
    d("king", ["reason", "authority", "ethical-judgment"],
      "La autoridad mental que organiza conocimiento y decide desde principios verificables.",
      "La comprensión puede estructurar sistemas, resolver disputas y ofrecer dirección cuando mantiene coherencia entre razón, ética y efectos.",
      "Ejercer criterio con transparencia, escuchar evidencia contraria y asumir responsabilidad por la decisión.",
      "La razón puede convertirse en dogma, control intelectual o autoridad desconectada de cuerpos y vínculos.",
      "abuso de autoridad, juicio rígido o estrategia manipuladora",
      [["El trono frontal", "Una autoridad que debe responder de forma directa por su criterio."], ["Las mariposas grabadas", "La capacidad del pensamiento para transformarse y transformar."]],
      [1, 0, 2, 2, 5, "gradual", ["direct", "structure"]])
  ],
  pentacles: [
    d("ace", ["material-opportunity", "seed", "embodiment"],
      "La aparición de una posibilidad material que puede convertirse en sustento, habilidad o realidad tangible.",
      "Se ofrece una semilla de estabilidad relacionada con cuerpo, trabajo, hogar, dinero o recursos; su valor depende del cultivo.",
      "Aceptar la oportunidad y traducirla en una primera práctica concreta y sostenible.",
      "Confundir posibilidad con resultado puede producir pasividad, apego o inversión sin fundamento.",
      "oportunidad perdida, materialismo o semilla sin cultivo",
      [["La moneda sostenida", "Un recurso real ofrecido para ser recibido y trabajado."], ["El sendero del jardín", "El proceso gradual que conecta oportunidad y realización."]],
      [1, 1, 2, 1, 3, "gradual", ["initiate", "structure"]]),
    d("two", ["adaptation", "priorities", "resource-balance"],
      "La coordinación flexible de recursos, ritmos y responsabilidades en un entorno cambiante.",
      "Varias demandas necesitan movimiento continuo; el equilibrio no es inmovilidad, sino capacidad de ajustar sin perder el centro.",
      "Ordenar prioridades, reconocer límites y crear margen para la variación cotidiana.",
      "Sostener demasiados ciclos a la vez puede ocultar precariedad, agotamiento o ausencia de elección.",
      "desorganización, sobrecarga o rigidez ante el cambio",
      [["El lazo infinito", "La continuidad dinámica entre recursos y tareas que compiten."], ["Las naves sobre las olas", "Un contexto variable que exige adaptación práctica."]],
      [1, 0, 0, 1, 3, "fast", ["balance", "regulate"]]),
    d("three", ["craft", "collaboration", "competence"],
      "La construcción competente que une oficio, aprendizaje y colaboración.",
      "El trabajo adquiere calidad cuando distintas capacidades dialogan, se someten a revisión y contribuyen a una estructura común.",
      "Mostrar el proceso, pedir retroalimentación y convertir habilidad individual en resultado compartido.",
      "La coordinación puede degradarse en jerarquía estéril, trabajo invisible o conflicto sobre el reconocimiento.",
      "colaboración fallida, baja calidad o talento no reconocido",
      [["La obra arquitectónica", "Un resultado que requiere técnica, diseño y continuidad."], ["Las tres figuras", "Saberes distintos coordinados alrededor de una tarea común."]],
      [1, 1, 2, 1, 4, "gradual", ["structure", "integrate"]]),
    d("four", ["security", "possession", "control"],
      "La necesidad de conservar recursos y proteger una base material conseguida.",
      "La contención puede ofrecer seguridad, pero también inmovilizar el intercambio y convertir lo poseído en una defensa frente al mundo.",
      "Diferenciar reserva prudente de cierre y definir qué recursos pueden circular sin destruir la base.",
      "El miedo a perder puede producir avaricia, control, aislamiento o identificación con la propiedad.",
      "apego material, miedo a compartir o pérdida de control sobre recursos",
      [["Las monedas sujetas al cuerpo", "Recursos convertidos en protección, identidad y límite."], ["La ciudad distante", "La separación entre seguridad privada y vida compartida."]],
      [-1, -1, 2, -1, 3, "suspended", ["bind", "structure"]]),
    d("five", ["hardship", "scarcity", "exclusion"],
      "La experiencia de carencia que afecta cuerpo, seguridad y sentido de pertenencia.",
      "Existe dificultad material o aislamiento; la escena también pregunta si el apoyo cercano resulta invisible, inaccesible o difícil de pedir.",
      "Nombrar la necesidad, buscar redes concretas y separar precariedad de valor personal.",
      "La vergüenza y la desesperanza pueden impedir reconocer ayuda o construir una salida gradual.",
      "escasez prolongada, ayuda rechazada o recuperación material incipiente",
      [["Las figuras en la nieve", "La vulnerabilidad corporal y social producida por la carencia."], ["La vidriera iluminada", "Un recurso comunitario cercano que todavía no se ha alcanzado."]],
      [-2, -2, -2, -1, 5, "slow", ["withdraw", "restore"]]),
    d("six", ["generosity", "exchange", "power-balance"],
      "La circulación de recursos que hace visible la relación entre ayuda, justicia y poder.",
      "Dar y recibir pueden restaurar equilibrio cuando reconocen necesidades y autonomía; también pueden crear deuda o dependencia si el poder queda oculto.",
      "Compartir con criterios claros, recibir sin vergüenza y revisar quién decide la medida del intercambio.",
      "La generosidad puede utilizarse para controlar, exhibirse o perpetuar una desigualdad.",
      "intercambio desigual, deuda afectiva o dificultad para recibir",
      [["La balanza", "La evaluación de necesidad, medida y justicia en el intercambio."], ["Las monedas entregadas", "Recursos que circulan dentro de una relación asimétrica."]],
      [1, 1, 1, 1, 3, "gradual", ["balance", "transmit"]]),
    d("seven", ["assessment", "patience", "long-term-growth"],
      "La pausa productiva que evalúa un proceso de crecimiento antes de seguir invirtiendo.",
      "El trabajo ha generado resultados parciales; ahora conviene observar ritmo, rendimiento y sentido sin exigir una cosecha prematura.",
      "Medir lo aprendido, ajustar la inversión y sostener aquello cuyo crecimiento sigue siendo viable.",
      "La paciencia puede convertirse en espera indefinida o frustración por comparar ritmos incompatibles.",
      "impaciencia, inversión estancada o evaluación excesivamente severa",
      [["La planta cargada de monedas", "Resultados acumulados que aún forman parte de un ciclo vivo."], ["La figura apoyada en la herramienta", "El descanso evaluativo dentro de un trabajo prolongado."]],
      [0, 0, 2, 0, 3, "slow", ["incubate", "nurture"]]),
    d("eight", ["practice", "apprenticeship", "dedication"],
      "La maestría que se construye mediante repetición consciente, atención y mejora gradual.",
      "El trabajo se concentra en una habilidad concreta; cada repetición integra técnica, error y conocimiento corporal.",
      "Mantener una práctica deliberada, visible y suficientemente pequeña para sostener continuidad.",
      "La disciplina puede volverse perfeccionismo, monotonía o producción desconectada de propósito.",
      "falta de constancia, trabajo mecánico o perfeccionismo improductivo",
      [["Las monedas talladas", "Resultados sucesivos de una práctica que acumula competencia."], ["El banco de trabajo", "Un entorno preparado para concentrar atención y oficio."]],
      [1, 0, 2, 1, 4, "gradual", ["structure", "nurture"]]),
    d("nine", ["self-sufficiency", "harvest", "refinement"],
      "La autonomía material y personal nacida de una práctica sostenida y bien cuidada.",
      "Existe capacidad para disfrutar recursos, espacio y criterio propios sin negar los procesos y apoyos que los hicieron posibles.",
      "Habitar el logro, reconocer autonomía y usar la abundancia para ampliar libertad real.",
      "La autosuficiencia puede ocultar soledad, elitismo o miedo a necesitar a otras personas.",
      "dependencia oculta, lujo sin sentido o autonomía debilitada",
      [["El jardín abundante", "Una seguridad cultivada con tiempo, cuidado y criterio."], ["El halcón enguantado", "Poder y deseo regulados mediante aprendizaje consciente."]],
      [1, 1, 2, 0, 4, "slow", ["complete", "structure"]]),
    d("ten", ["legacy", "continuity", "shared-wealth"],
      "La consolidación de recursos dentro de una red de generaciones, vínculos y estructuras compartidas.",
      "La riqueza se entiende como continuidad material, memoria, hogar y capacidad de sostener a más de una persona o etapa.",
      "Pensar a largo plazo, cuidar la transmisión y revisar qué valores acompañan a los recursos heredados.",
      "La estabilidad puede fosilizar jerarquías, imponer lealtades o convertir herencia en obligación.",
      "conflicto familiar, legado opresivo o seguridad estructural fracturada",
      [["Las diez monedas en el árbol de la vida", "Recursos integrados en una estructura amplia de continuidad."], ["Las generaciones reunidas", "La transmisión material y simbólica entre tiempos distintos."]],
      [0, 1, 2, 1, 5, "slow", ["complete", "integrate"]]),
    d("page", ["study", "practical-message", "new-skill"],
      "La atención principiante que descubre una oportunidad de aprendizaje, trabajo o encarnación.",
      "Una propuesta material exige curiosidad seria, observación y voluntad de convertir interés en competencia.",
      "Empezar a estudiar o practicar con un objetivo pequeño, verificable y conectado con la realidad.",
      "La cautela puede demorar el comienzo; la fascinación por el resultado puede sustituir al aprendizaje.",
      "procrastinación, oportunidad desaprovechada o estudio sin aplicación",
      [["La moneda contemplada", "Un recurso u objeto de estudio observado con concentración."], ["El campo fértil", "Un entorno donde la atención puede convertirse en crecimiento real."]],
      [1, 0, 1, 1, 3, "gradual", ["initiate", "incubate"]]),
    d("knight", ["reliability", "routine", "steady-effort"],
      "La constancia que avanza lentamente y cumple mediante método, cuidado y responsabilidad.",
      "La energía no busca velocidad sino continuidad; construye confianza porque vuelve, repite y termina lo acordado.",
      "Crear una rutina realista y permitir que la repetición produzca seguridad y oficio.",
      "La estabilidad puede endurecerse como estancamiento, terquedad o trabajo sin revisión.",
      "inercia, perfeccionismo lento o compromiso incumplido",
      [["El caballo inmóvil", "Una fuerza disponible que prioriza evaluación y firmeza sobre velocidad."], ["Los campos arados", "El resultado acumulativo de una labor paciente y regular."]],
      [0, -1, 2, 1, 3, "slow", ["structure", "advance"]]),
    d("queen", ["practical-care", "abundance", "groundedness"],
      "La capacidad de nutrir cuerpos, recursos y entornos desde una presencia práctica y arraigada.",
      "El cuidado se materializa en condiciones concretas: tiempo, alimento, seguridad, espacio y atención a los ritmos naturales.",
      "Cuidar sin borrarse, recibir apoyo y convertir recursos en bienestar habitable.",
      "La entrega puede volverse sobrecarga, control doméstico o valoración propia ligada únicamente a ser útil.",
      "autocuidado descuidado, sobreprotección o inseguridad material",
      [["La moneda sostenida con cuidado", "El recurso tratado como algo vivo que requiere atención."], ["El jardín y el conejo", "Fertilidad, corporalidad y abundancia vinculadas al entorno."]],
      [0, 1, 2, 0, 4, "slow", ["nurture", "structure"]]),
    d("king", ["material-mastery", "stewardship", "prosperity"],
      "La autoridad material que administra recursos con visión, estabilidad y responsabilidad.",
      "La experiencia permite construir, proteger y distribuir valor a largo plazo sin depender de resultados inmediatos.",
      "Gestionar con transparencia, sostener lo fértil y poner la prosperidad al servicio de vida compartida.",
      "El éxito puede transformarse en posesividad, explotación o creencia de que todo valor es cuantificable.",
      "control material, corrupción o seguridad basada en acumulación",
      [["El trono rodeado de cosecha", "Poder material sostenido por ciclos de producción y cuidado."], ["La ciudad al fondo", "La dimensión social y estructural de la prosperidad administrada."]],
      [1, 1, 2, 2, 5, "slow", ["structure", "complete"]])
  ]
};

const MAJOR_FILES = [
  "major-00-the-fool.json",
  "major-01-the-magician.json",
  "major-02-the-high-priestess.json",
  "major-03-the-empress.json",
  "major-04-the-emperor.json",
  "major-05-the-hierophant.json",
  "major-06-the-lovers.json",
  "major-07-the-chariot.json",
  "major-08-strength.json",
  "major-09-the-hermit.json",
  "major-10-wheel-of-fortune.json",
  "major-11-justice.json",
  "major-12-the-hanged-man.json",
  "major-13-death.json",
  "major-14-temperance.json",
  "major-15-the-devil.json",
  "major-16-the-tower.json",
  "major-17-the-star.json",
  "major-18-the-moon.json",
  "major-19-the-sun.json",
  "major-20-judgement.json",
  "major-21-the-world.json"
];

function unique(values) {
  return [...new Set(values)];
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function lowerFirst(text) {
  return text.charAt(0).toLocaleLowerCase("es") + text.slice(1);
}

function vectorFrom(values) {
  const [activation, expansion, stability, direction, intensity, rhythm, movement] = values;
  return { activation, expansion, stability, direction, intensity, rhythm, movement };
}

function reversedVector(base, mode) {
  if (mode === "blockage") {
    return {
      activation: clamp(Math.min(-1, base.activation - 1), -2, 2),
      expansion: clamp(Math.min(0, base.expansion - 1), -2, 2),
      stability: clamp(base.stability - 1, -2, 2),
      direction: -1,
      intensity: clamp(base.intensity - 1, 1, 5),
      rhythm: "suspended",
      movement: ["suspend", "withdraw"]
    };
  }
  if (mode === "excess") {
    return {
      activation: clamp(Math.max(1, base.activation + 1), -2, 2),
      expansion: clamp(base.expansion + 1, -2, 2),
      stability: clamp(base.stability - 2, -2, 2),
      direction: clamp(Math.max(1, base.direction), -2, 2),
      intensity: clamp(base.intensity + 1, 1, 5),
      rhythm: "abrupt",
      movement: unique([base.movement[0], "disrupt"])
    };
  }
  if (mode === "internalization") {
    return {
      activation: clamp(Math.min(0, base.activation - 1), -2, 2),
      expansion: clamp(Math.min(0, base.expansion), -2, 2),
      stability: clamp(base.stability, -2, 2),
      direction: -2,
      intensity: clamp(base.intensity - 1, 1, 5),
      rhythm: "slow",
      movement: ["incubate", "suspend"]
    };
  }
  return {
    activation: clamp(base.activation, -2, 2),
    expansion: clamp(base.expansion - 1, -2, 2),
    stability: clamp(base.stability - 2, -2, 2),
    direction: clamp(base.direction, -2, 2),
    intensity: clamp(base.intensity, 1, 5),
    rhythm: base.rhythm === "slow" ? "suspended" : base.rhythm,
    movement: unique([base.movement[0], "obscure"])
  };
}

function makeCard(suitKey, definition, order) {
  const suit = SUITS[suitKey];
  const rank = RANKS[definition.rank];
  const nameEs = `${rank.es} de ${suit.es}`;
  const nameEn = `${rank.en} of ${suitKey.charAt(0).toUpperCase()}${suitKey.slice(1)}`;
  const baseVector = vectorFrom(definition.vector);
  const shadowTag = `${definition.rank}-${suitKey}-shadow`;
  const reversalModes = ["blockage", "excess", "internalization", "distortion"];

  const card = {
    schemaVersion: "1.2.0",
    id: `minor-${suitKey}-${definition.rank}`,
    order,
    slug: `${definition.rank}-of-${suitKey}`,
    names: { es: nameEs, en: nameEn },
    arcana: { type: "minor", suit: suitKey },
    tradition: "rider-waite-smith",
    archetypes: unique([...suit.archetypes, `${definition.rank}-${suitKey}`]),
    themes: unique([...suit.themes, ...definition.themes]),
    symbols: definition.symbols.map(([name, meaning]) => ({ name, meaning })),
    correspondences: {
      element: suit.element,
      astrology: { type: "element", value: suit.element },
      numerology: [rank.number, suitKey]
    },
    canonical: {
      core: definition.core,
      upright: {
        keywords: unique([...definition.themes, ...suit.themes.slice(0, 3)]),
        meaning: definition.meaning,
        opportunity: definition.opportunity,
        warning: definition.warning
      },
      reversed: {
        keywords: ["blockage", "excess", "internalization", shadowTag],
        meaning: `La dinámica de ${nameEs} pierde regulación: puede bloquearse, exagerarse o replegarse como ${definition.shadow}.`,
        modes: [
          {
            type: "blockage",
            text: `La cualidad central de ${nameEs} no encuentra una vía practicable y queda detenida antes de producir cambio.`
          },
          {
            type: "excess",
            text: `La dinámica ocupa demasiado espacio y expresa su sombra como ${definition.shadow}.`
          },
          {
            type: "internalization",
            text: `El proceso permanece dentro como percepción, deseo o preocupación, pero todavía no se traduce en relación o acción.`
          },
          {
            type: "distortion",
            text: `La cualidad original se desvía de su propósito y termina reforzando ${definition.shadow}.`
          }
        ]
      }
    },
    energetic: {
      upright: {
        current: `La carta concentra el campo en su dinámica central: ${lowerFirst(definition.core)}`,
        potential: `Convertir esa corriente en práctica: ${lowerFirst(definition.opportunity)}`,
        tension: `Si pierde regulación: ${lowerFirst(definition.warning)}`,
        vector: baseVector
      },
      reversed: {
        profiles: reversalModes.map((mode) => ({
          mode,
          current: mode === "blockage"
            ? `La corriente de ${nameEs} encuentra resistencia y no logra circular hacia una forma concreta.`
            : mode === "excess"
              ? `La corriente de ${nameEs} se intensifica sin suficiente regulación y ocupa más espacio del que el campo puede integrar.`
              : mode === "internalization"
                ? `La corriente de ${nameEs} se repliega hacia el interior como experiencia todavía no expresada.`
                : `La corriente de ${nameEs} conserva fuerza, pero se orienta hacia una forma que contradice su sentido central.`,
          potential: mode === "blockage"
            ? `Localizar el punto exacto de resistencia y recuperar un movimiento mínimo relacionado con ${definition.themes[0]}.`
            : mode === "excess"
              ? `Reducir intensidad y devolver proporción, límite y escucha a ${definition.themes[0]}.`
              : mode === "internalization"
                ? `Dar lenguaje a la experiencia interna y elegir una vía segura para hacerla visible.`
                : `Restablecer coherencia entre intención, medios y efectos antes de continuar.`,
          tension: `La sombra activa puede expresarse como ${definition.shadow}.`,
          vector: reversedVector(baseVector, mode)
        }))
      }
    },
    combination: {
      roles: rank.roles,
      amplifies: unique([...definition.themes.slice(0, 3), ...suit.amplifies.slice(0, 2)]),
      challenges: unique([...suit.challenges, shadowTag]),
      resolves: unique([...suit.resolves, `${definition.rank}-${suitKey}-stagnation`])
    },
    artwork: null,
    sourceRefs: ["waite-pictorial-key-1910"],
    review: {
      status: "draft",
      contentVersion: "0.1.0",
      notes: "Borrador de arcano menor pendiente de revisión y validación por Arya."
    }
  };
  card.artwork = artworkForCard(card);
  return card;
}

await mkdir(OUTPUT, { recursive: true });

const minorFiles = [];
let order = 22;
for (const [suitKey, definitions] of Object.entries(CARDS)) {
  if (definitions.length !== 14) {
    throw new Error(`${suitKey} debe contener exactamente 14 cartas.`);
  }
  for (const definition of definitions) {
    const card = makeCard(suitKey, definition, order);
    const filename = `${card.id}.json`;
    await writeFile(new URL(filename, OUTPUT), `${JSON.stringify(card, null, 2)}\n`, "utf8");
    minorFiles.push(filename);
    order += 1;
  }
}

const manifest = {
  schemaVersion: "1.1.0",
  deck: "rider-waite-smith",
  cardCount: 78,
  cards: [...MAJOR_FILES, ...minorFiles]
};

await writeFile(new URL("manifest.json", OUTPUT), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`Generated ${minorFiles.length} Minor Arcana cards and a ${manifest.cardCount}-card manifest.`);
