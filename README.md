# NHT — Tarot

Webapp experimental para explorar la lectura de una combinación de cartas mediante dos lenguajes interpretativos complementarios: **canónico** y **energético**.

> **Estado:** definición conceptual.  
> Este repositorio funciona como laboratorio creativo dentro de `n0m4dH`; no parte con la escala ni las obligaciones de un proyecto de producto.

## Hipótesis

¿Puede una webapp interpretar una misma tirada de tarot desde dos capas distintas y producir respuestas coherentes, diferenciadas y relacionadas entre sí?

- La **lectura canónica** se apoya en los significados tradicionales de las cartas, su orientación, su posición y sus relaciones.
- La **lectura energética** observa la combinación como un sistema: corrientes dominantes, tensiones, bloqueos, aperturas y dirección del movimiento.

## Tirada inicial: cruz latina de cinco cartas

La primera versión utilizará una tirada de cinco cartas dispuestas en forma de cruz latina.

|  | **Carta 5** |  |
|:---:|:---:|:---:|
|  | Hacia dónde dirigir el foco |  |
| **Carta 2** | **Carta 1** | **Carta 3** |
| Pasado cercano | Momento actual | Futuro cercano |
|  | **Carta 4** |  |
|  | Entorno en el que se desarrolla todo |  |

### Posiciones

| Carta | Posición | Función |
|:---:|---|---|
| **1** | Centro | Momento actual |
| **2** | Izquierda | Pasado cercano |
| **3** | Derecha | Futuro cercano |
| **4** | Debajo | Entorno en el que se desarrolla todo |
| **5** | Arriba | Hacia dónde dirigir el foco |

La carta central actúa como núcleo de la tirada. Las demás no se interpretan de manera aislada: modifican, refuerzan, contradicen o desplazan el significado de ese núcleo.

## Las dos lecturas

### Lectura canónica

Analizará:

- el significado tradicional de cada carta;
- la función de la posición que ocupa;
- su aparición derecha o invertida;
- las relaciones simbólicas entre las cinco cartas;
- la secuencia temporal formada por pasado, presente y futuro;
- la influencia del entorno y la orientación final del foco.

El resultado deberá explicar primero cada posición y cerrar con una síntesis conjunta de la tirada.

### Lectura energética

Analizará:

- la corriente dominante de la combinación;
- dónde se concentra la tensión;
- qué energía se arrastra desde el pasado;
- qué comienza a manifestarse;
- cómo influye el entorno;
- hacia dónde conviene desplazar la atención;
- si el conjunto expresa expansión, contención, ruptura, transición, integración o estancamiento.

No será una repetición poética de la lectura canónica, sino una interpretación relacional del movimiento global de la tirada.

## Alcance de la primera versión

- Tradición simbólica inicial: **Rider–Waite–Smith**.
- Baraja completa: **78 cartas** —22 arcanos mayores y 56 arcanos menores—.
- Tirada única: **cruz latina de cinco cartas**.
- Cartas derechas e invertidas.
- Pregunta o intención opcional.
- Introducción manual de las cartas extraídas físicamente.
- Lectura canónica y lectura energética claramente separadas.
- Funcionamiento local en el navegador.
- Sin cuentas, backend, sincronización ni servicios externos.
- Publicación como webapp estática mediante GitHub Pages.

## Principios interpretativos

1. **Relación antes que concatenación.** La lectura no unirá cinco definiciones independientes.
2. **Coherencia interna.** Las dos respuestas deben partir de la misma tirada sin contradecirse arbitrariamente.
3. **Diferenciación real.** La capa energética debe aportar una perspectiva propia.
4. **Transparencia.** Las reglas interpretativas estarán definidas en datos y lógica comprensibles.
5. **Orientación reflexiva.** La aplicación ofrecerá lenguaje simbólico para pensar una situación, no certezas objetivas sobre el futuro.

## Límites

Tarot es una herramienta experimental de interpretación simbólica y reflexión personal. Sus lecturas no sustituyen decisiones profesionales, médicas, psicológicas, jurídicas o financieras.

## Modelo de la baraja

Las 78 cartas comparten el mismo modelo interpretativo. Cada registro contiene:

- identidad, arcano y palo;
- arquetipos, temas, símbolos y correspondencias;
- significado canónico derecho e invertido;
- corriente energética, potencial, tensión y vector;
- perfiles de inversión y reglas de combinación;
- fuentes, versión y estado de revisión.

**El Loco** y **El Mago** están validados. Los demás arcanos mayores y los 56 menores permanecen como borradores pendientes de revisión por Arya.

## Hito interpretativo

El motor debe conseguir que una misma tirada produzca:

1. una lectura canónica consistente;
2. una lectura energética claramente diferenciada;
3. una relación comprensible entre ambas.

## Primera versión web

La primera interfaz permite trasladar a la webapp una tirada realizada con una baraja física:

1. introducir manualmente los cinco arcanos;
2. indicar si cada carta está derecha o invertida;
3. procesar la cruz íntegramente en el navegador;
4. obtener una lectura canónica y otra energética.

La aplicación no extrae cartas automáticamente, no necesita cuenta y no envía la consulta ni la tirada a servicios externos.

Al seleccionar una carta, la cruz muestra su imagen Rider–Waite–Smith y respeta visualmente la orientación derecha o invertida. Las 78 ilustraciones de Pamela Colman Smith proceden de Wikimedia Commons y están identificadas como dominio público.

### Ejecución local

```bash
npm run serve
```

Después puede abrirse `http://localhost:4173`.

### Pruebas

```bash
npm test
```


