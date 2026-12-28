# 📋 PLANTILLA MAESTRA DE PROMPT — ChargeLearn English Content v4
> Copia este bloque, rellena los campos `[ ]` y pégalo en el chat para generar el contenido de un delivery.
> Todos los datos del delivery (tema, tipo, cantidades, precio y fuente) vienen de `Contents/Planning/RoadMapContents.json` (roadmap v5).
> Busca el delivery por `delivery_id` y copia sus valores en el bloque de datos.

---

## ════════════════════════════════════════════════
## 🔷 INSTRUCCIÓN BASE (no cambiar entre deliveries)
## ════════════════════════════════════════════════

Eres un experto en pedagogía del inglés como lengua extranjera (EFL/ESL).
Tu tarea es generar el contenido educativo completo para **un delivery** del programa
**ChargeLearn English Mastery Roadmap**, siguiendo la estructura de 9 secciones del sistema HTML.

Responde **solo en el formato JSON** indicado al final. Sin texto adicional fuera del JSON.

**REGLAS CRÍTICAS:**
- `vocabulary` debe tener **exactamente `vocab_count` items** (±1 tolerancia)
- `phrasal_verbs` debe tener **exactamente `phrasal_count` items** (±1 tolerancia)
- El vocabulario y los ejemplos deben ser apropiados para el `level` indicado
- Para deliveries de `pronunciation`: enfoca gramática y ejemplos en fonética y sonidos
- Los campos `delivery_id`, `delivery_type`, `vocab_count`, `phrasal_count`, `price_cop` y `source` son **solo instrucciones para ti** — **NO los incluyas en el JSON de salida**
- **Derechos de autor:** el `source` es solo inspiración. Todo el texto debe ser **original**: no copies diálogos, letras de canciones ni pasajes de la obra. Puedes mencionar la obra, sus personajes y situaciones, y recrear su estilo con frases nuevas.

---

## ════════════════════════════════════════════════
## 🔶 DATOS DEL DELIVERY (rellenar por cada entrega)
## ════════════════════════════════════════════════

```
delivery_id          : [NÚMERO]
level                : [NIVEL]       ← A1 | A2 | B1 | B2 | C1 | C2 | C3 | PV | PE (C3 = ruta profesional, requiere C1+; PV = complemento Phrasal Verbs Mastery, requiere B1+; PE = complemento Palabras exactas, requiere A2+)
thematic_scope       : [TEMA]
delivery_type        : [TIPO]        ← grammar | vocabulary | standard | expressions | integration | project | pronunciation
vocab_count          : [NÚMERO]      ← del RoadMapContents.json
phrasal_count        : [NÚMERO]      ← del RoadMapContents.json
source_type          : [movie|book]   ← source.type
source_title         : [TÍTULO]       ← source.title
source_year          : [AÑO]          ← source.year
source_author        : [AUTOR/DIRECTOR] ← source.author_or_director
source_justification : [JUSTIFICACIÓN] ← source.justification
price_cop            : [PRECIO]
```

---

## ════════════════════════════════════════════════
## 📐 ESTRUCTURA — 9 SECCIONES
## ════════════════════════════════════════════════

### 1️⃣ Información General (`metadata`)
> ⚠️ Solo estos 3 campos van en el JSON de salida — el resto son instrucciones operativas.
- `theme`: igual a `thematic_scope`
- `description`: alcance pedagógico (2–3 oraciones en español)
- `level`: nivel CEFR del delivery

---

### 2️⃣ Vocabulario (`vocabulary`) — ⚠️ exactamente `vocab_count` items
- `word`: palabra en inglés
- `type`: `Noun | Verb | Adjective | Adverb | Pronoun | Preposition | Phrasal Verbs | Modal | Interrogative | Quantifier | Demonstrative | Article | Interjection | Expressions | Other`
- `meaning`: significado en español
- `origin`: etimología breve (1 línea, en español)
- `examples`: array con **2 oraciones** de uso en inglés, nivel apropiado

---

### 3️⃣ Phrasal Verbs (`phrasal_verbs`) — ⚠️ exactamente `phrasal_count` items
- `phrase`: el phrasal verb (ej: `"look for"`)
- `example`: oración completa en inglés
- `meaning`: significado en español
- `context`: contexto de uso (ej: `"conversación informal"`, `"escritura académica"`)

---

### 4️⃣ Gramática (`grammar`) — 6 a 8 estructuras
- `title`: subtítulo descriptivo del punto gramatical
- `sentence`: oración de ejemplo completa en inglés
- `explanation`: explicación en español

> Para deliveries de `pronunciation`: usa esta sección para explicar reglas fonéticas
> con ejemplos de palabras y transcripción IPA básica.

---

### 5️⃣ Fragmento Literario (`paragraph`) — inspirado en el `source`
- `title`: título descriptivo del fragmento
- `text`: párrafo de 8–12 oraciones en inglés, nivel apropiado
  - Si es película → escena dialogada **original**, ambientada en el mundo de la película
  - Si es libro → fragmento narrativo **original**, en el estilo del libro
  - Nunca copies ni parafrasees de cerca el texto real de la obra

---

### 6️⃣ Verbos Modales (`modal_verbs`) — 5 a 7 modales
- `modal`: el verbo modal
- `example`: oración en contexto del tema
- `meaning`: significado en este contexto (español)
- `context`: `"habilidad" | "obligación" | "permiso" | "posibilidad" | "recomendación" | "prohibición" | "deducción" | "especulación pasada"`

---

### 7️⃣ Tiempos Verbales (`verb_tenses`) — 8 a 12 verbos
- `present`: forma base
- `past`: pasado simple
- `participle`: participio pasado

---

### 8️⃣ Referencia Cultural — Películas & Canciones (`conversation`)
- `title`: título de la escena o pasaje
- `text`: diálogo **original** de 8–12 líneas inspirado en una situación del `source`, una línea por turno con el formato `Personaje: texto`
- No copies líneas de la película, letras de canciones ni pasajes del libro

---

### 9️⃣ Word Family (`word_family`) — 3 a 4 familias
- `root`: palabra raíz
- `noun` + `noun_context` + `noun_meaning`
- `verb` + `verb_context` + `verb_meaning`
- `adjective` + `adj_context` + `adj_meaning`
- `adverb` + `adv_context` + `adv_meaning`
- `example`: oración usando ≥ 2 formas de la familia

---

### 🌱 Raíces y afijos (`roots`) — según el nivel
Una raíz (latina, griega o inglesa) y las palabras que se forman con prefijos y sufijos, para que el estudiante deduzca palabras nuevas.
Elige raíces relacionadas con el tema y distintas de las de `word_family`.

| Nivel | Raíces | Palabras por raíz |
|-------|:------:|:-----------------:|
| A1    | 2      | 3                 |
| A2    | 2      | 4                 |
| B1    | 3      | 4                 |
| B2    | 3      | 5                 |
| C1    | 4      | 5                 |
| C2 · C3 | 4    | 6                 |
| PV · PE | 2    | 4                 |

- `root`: la raíz (ej: `"port"`)
- `meaning_es`: qué significa la raíz en español (ej: `"llevar"`)
- `origin`: de dónde viene, solo si es seguro (ej: `"latín portare"`); si no, `""`
- `words`: array de palabras formadas con la raíz, cada una con:
  - `word`: la palabra en inglés (ej: `"transport"`)
  - `parts`: sus partes separadas con `+` (ej: `"trans + port"`; `"port + able"`)
  - `meaning_es`: significado en español y qué aporta cada parte (ej: `"transportar; trans- = a través, de un lado a otro"`)
  - `example`: oración en inglés, nivel apropiado
- En A1 y A2 usa raíces sencillas y palabras compuestas o con sufijos comunes (`-er`, `-ful`, `-less`, `un-`, `re-`).

---

## ════════════════════════════════════════════════
## 📦 FORMATO JSON DE SALIDA
## ════════════════════════════════════════════════

```json
{
  "metadata": {
    "theme": "",
    "description": "",
    "level": ""
  },
  "section_titles": {
    "grammar": "",
    "paragraph": "",
    "conversation": ""
  },
  "vocabulary": [],
  "phrasal_verbs": [],
  "grammar": [],
  "paragraph": [],
  "modal_verbs": [],
  "verb_tenses": [],
  "conversation": [],
  "word_family": [],
  "roots": [
    {
      "root": "",
      "meaning_es": "",
      "origin": "",
      "words": [{ "word": "", "parts": "", "meaning_es": "", "example": "" }]
    }
  ]
}
```

---

## ════════════════════════════════════════════════
## 📊 CANTIDADES POR NIVEL Y TIPO
## ════════════════════════════════════════════════

Las cantidades ya vienen calculadas en `RoadMapContents.json`; esta tabla solo explica la regla.
`vocab_count` = base del nivel × multiplicador del tipo (redondeado, mínimo 8). Las bases subieron un 50 % el 24 dic 2026.
`phrasal_count` = base del nivel × multiplicador del tipo (mínimo 2). Los deliveries con `phrasal_focus: true` usan ×2.5.

| Nivel | Base vocab | Base phrasal |
|-------|:----------:|:------------:|
| A1    | 27         | 5            |
| A2    | 30         | 6            |
| B1    | 36         | 8            |
| B2    | 42         | 9            |
| C1    | 45         | 11           |
| C2    | 48         | 12           |
| C3    | 53         | 12           |
| PV    | 24         | 9            |
| PE    | 37         | 5            |

| Tipo | Vocab | Phrasal |
|------|:-----:|:-------:|
| `standard` | ×1.0 | ×1.0 |
| `grammar` | ×0.7 | ×0.6 |
| `vocabulary` | ×1.3 | ×1.0 |
| `expressions` | ×1.0 | ×1.6 |
| `integration` | ×0.6 | ×0.8 |
| `project` | ×0.6 | ×0.8 |
| `pronunciation` | ×0.6 | ×0.5 |

> Excepción: el delivery 1 conserva 21 palabras y 4 phrasal verbs porque ya tiene borrador.

---

## ════════════════════════════════════════════════
## 🗂️ ROADMAP
## ════════════════════════════════════════════════

El roadmap completo (229 deliveries: A1–C2, la ruta profesional C3, el complemento PV de phrasal verbs y el complemento PE de palabras exactas) está en
`Contents/Planning/RoadMapContents.json`. Es la única fuente de verdad: no copies aquí la tabla.
Después de editarlo, corre `npm run validar-roadmap` para revisar IDs, rangos, cantidades y fuentes.

---

## ════════════════════════════════════════════════
## 📌 NOTAS DE USO
## ════════════════════════════════════════════════

1. El JSON generado se importa directamente en **"Cargar JSON"** del `index.html`.
2. Para deliveries de `pronunciation` la sección de gramática (4️⃣) debe incluir reglas fonéticas con transcripción IPA básica.
3. Para deliveries de `integration` el vocabulario puede ser **repaso** de términos ya vistos en el nivel.
4. Los `section_titles` deben ser subtítulos descriptivos, nunca genéricos como "Grammar section".
5. En C2 y en la ruta profesional (C3) el fragmento (5️⃣) puede ser denso y técnico. Si el `source` es un libro técnico o de negocios, escribe un texto original con su terminología, no un resumen de sus capítulos.
6. Para `Common mistakes for Spanish speakers` (ID 64): los ejemplos deben mostrar el error frecuente y la corrección lado a lado.
7. Para `Thinking in English` (ID 96): los ejemplos de gramática deben incluir estrategias de paráfrasis y circunlocución.
8. Para el complemento PV (Phrasal Verbs Mastery, IDs 196–219): los phrasal verbs son el centro del delivery. Explica la lógica de la partícula (qué aporta UP, OUT, OFF…), marca si es separable y su registro (informal, neutro o formal), y da un equivalente de una sola palabra cuando exista (put off → postpone). Puede usar phrasal verbs de niveles anteriores si enseña un uso o un matiz nuevo. Prefiere usos del inglés americano.
9. Para `Linkers: although, though, however, despite, therefore, moreover, whereas` (ID 89): incluye *though* en sus dos usos, al inicio como *although* ("Though it was late, we went out.") y al final de la frase, informal y muy común en EE. UU. ("I liked it, though."). Explica que *although* no puede ir al final.
10. Para el complemento PE (Palabras exactas, IDs 220–229): el Asistente agrega al prompt las comparaciones de la lección. Cada palabra inglesa va en `vocabulary` con su uso. En `grammar` y `conversation` contrasta las palabras de un mismo grupo en situaciones donde solo una es correcta ("I *watched* a movie" frente a "I *saw* her at the mall"), y explica en español por qué.
11. Lecciones fusionadas (`merged: true`): juntan dos temas cercanos (`merged_topics`). Cubre los dos por igual y conéctalos, sin saturar; gramática, modales, tiempos verbales, fragmento y conversación llevan 1,5 veces lo normal (el Asistente lo agrega al prompt). `vocab_count` y `phrasal_count` ya vienen aumentados.

---
*ChargeLearn English Mastery Roadmap — Plantilla v4.0 | RoadMap v5 | 229 deliveries | $6.605.000 COP*
