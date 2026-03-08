# 📋 PLANTILLA MAESTRA DE PROMPT — ChargeLearn English Content v3
> Copia este bloque, rellena los campos `[ ]` y pégalo en el chat para generar el contenido de un delivery.
> Los campos `vocab_count` y `phrasal_count` vienen del `RoadMapContents_v4.json`.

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

---

## ════════════════════════════════════════════════
## 🔶 DATOS DEL DELIVERY (rellenar por cada entrega)
## ════════════════════════════════════════════════

```
delivery_id          : [NÚMERO]
level                : [NIVEL]       ← A1 | A2 | B1 | B2 | C1 | C2 | C3
thematic_scope       : [TEMA]
delivery_type        : [TIPO]        ← grammar | vocabulary | standard | expressions | integration | project | pronunciation
vocab_count          : [NÚMERO]      ← del RoadMapContents_v4.json
phrasal_count        : [NÚMERO]      ← del RoadMapContents_v4.json
source_type          : [movie|book]
source_title         : [TÍTULO]
source_year          : [AÑO]
source_author        : [AUTOR/DIRECTOR]
source_justification : [JUSTIFICACIÓN]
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

### 4️⃣ Gramática (`grammar`) — 4 a 6 estructuras
- `title`: subtítulo descriptivo del punto gramatical
- `sentence`: oración de ejemplo completa en inglés
- `explanation`: explicación en español

> Para deliveries de `pronunciation`: usa esta sección para explicar reglas fonéticas
> con ejemplos de palabras y transcripción IPA básica.

---

### 5️⃣ Fragmento Literario (`paragraph`) — del `source`
- `title`: título descriptivo del fragmento
- `text`: párrafo de 5–8 oraciones en inglés, nivel apropiado
  - Si es película → escena dialogada adaptada
  - Si es libro → fragmento narrativo adaptado

---

### 6️⃣ Verbos Modales (`modal_verbs`) — 3 a 5 modales
- `modal`: el verbo modal
- `example`: oración en contexto del tema
- `meaning`: significado en este contexto (español)
- `context`: `"habilidad" | "obligación" | "permiso" | "posibilidad" | "recomendación" | "prohibición" | "deducción" | "especulación pasada"`

---

### 7️⃣ Tiempos Verbales (`verb_tenses`) — 5 a 8 verbos
- `present`: forma base
- `past`: pasado simple
- `participle`: participio pasado

---

### 8️⃣ Referencia Cultural — Películas & Canciones (`conversation`)
- `title`: título de la escena o pasaje
- `text`: diálogo o pasaje del `source` (4–6 líneas, con etiquetas de hablante si aplica)

---

### 9️⃣ Word Family (`word_family`) — 3 a 4 familias
- `root`: palabra raíz
- `noun` + `noun_context` + `noun_meaning`
- `verb` + `verb_context` + `verb_meaning`
- `adjective` + `adj_context` + `adj_meaning`
- `adverb` + `adv_context` + `adv_meaning`
- `example`: oración usando ≥ 2 formas de la familia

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
  "word_family": []
}
```

---

## ════════════════════════════════════════════════
## 📊 DENSIDAD POR NIVEL
## ════════════════════════════════════════════════

| Nivel | Vocab avg | Phrasal avg | Rango vocab | Rango phrasal |
|-------|:---------:|:-----------:|:-----------:|:-------------:|
| A1    | ~19       | ~3          | 10–29       | 2–7           |
| A2    | ~17       | ~5          | 9–25        | 2–9           |
| B1    | ~36       | ~9          | 20–55       | 2–13          |
| B2    | ~55       | ~10         | 33–92       | 2–16          |
| C1    | ~96       | ~14         | 54–153      | 2–25          |
| C2    | ~140      | ~18         | 75–210      | 2–32          |
| C3    | ~210      | ~30         | 100–584     | 20–45         |

**Multiplicadores por tipo de delivery:**
| Tipo | Vocab | Phrasal | Precio base |
|------|:-----:|:-------:|:-----------:|
| `grammar` | ×0.7 | mínimo | ×0.9 |
| `standard` | ×1.0 | ×1.0 | ×1.0 |
| `vocabulary` | ×1.4 | ×1.3 | ×1.1 |
| `expressions` | ×1.1 | ×1.8 | ×1.15 |
| `integration` | ×0.5 | ×0.8 | ×1.2 |
| `project` | ×0.5 | ×0.8 | ×1.4 |
| `pronunciation` | ×0.6 | ×0.5 | ×0.95 |

---

## ════════════════════════════════════════════════
## 🗂️ ROADMAP COMPLETO v4 — 221 deliveries / $3.022.000 COP
## ════════════════════════════════════════════════

### A1 (IDs 1–27) — $8.000–$12.500 COP
| ID | Tema | Type | vocab | phrasal | precio |
|----|------|:----:|:-----:|:-------:|-------:|
| 1 | Greetings and introductions | standard | 21 | 4 | $9.000 |
| 2 | Verb to Be: full structure (affirmative, negative, questions) | grammar | 15 | 2 | $8.000 |
| 3 | Do / Does vs. Verb to Be (contrast) | grammar | 15 | 2 | $8.000 |
| 4 | Numbers, ages and telling the time | vocabulary | 21 | 2 | $10.000 |
| 5 | Countries, nationalities and basic adjectives | vocabulary | 29 | 4 | $10.000 |
| 6 | Basic adjectives and opposites | vocabulary | 15 | 4 | $10.000 |
| 7 | Articles, plural nouns and There is / There are | grammar | 15 | 2 | $8.000 |
| 8 | Pronunciation: alphabet sounds and basic vowel sounds | pronunciation | 13 | 2 | $8.500 |
| 9 | Present simple structure and adverbs of frequency | grammar | 15 | 4 | $8.000 |
| 10 | Daily routines | standard | 21 | 7 | $9.000 |
| 11 | Regular and common irregular verbs | grammar | 21 | 4 | $8.000 |
| 12 | Family vocabulary and physical description | vocabulary | 29 | 5 | $10.000 |
| 13 | Jobs, professions and colors | vocabulary | 29 | 5 | $10.000 |
| 14 | WH questions | grammar | 15 | 2 | $8.000 |
| 15 | Prepositions of place and time | grammar | 15 | 4 | $8.000 |
| 16 | Days, months, dates and weather | vocabulary | 29 | 4 | $10.000 |
| 17 | Modal can / can't and imperatives | grammar | 15 | 4 | $8.000 |
| 18 | Food vocabulary and restaurant basics | vocabulary | 29 | 5 | $10.000 |
| 19 | Like + ing and basic connectors | grammar | 15 | 4 | $8.000 |
| 20 | Possessive adjectives and Have / Has | grammar | 15 | 4 | $8.000 |
| 21 | Mini story integration | integration | 10 | 3 | $11.000 |
| 22 | Skills integration: listening and reading | integration | 10 | 3 | $11.000 |
| 23 | Mini story: A day in the life | integration | 10 | 3 | $11.000 |
| 24 | A1 writing integration | integration | 10 | 3 | $11.000 |
| 25 | Dialogue practice | standard | 21 | 7 | $9.000 |
| 26 | A1 grammar review | integration | 10 | 3 | $11.000 |
| 27 | A1 final project | project | 10 | 3 | $12.500 |

### A2 (IDs 28–60) — $11.000–$17.000 COP
| ID | Tema | Type | vocab | phrasal | precio |
|----|------|:----:|:-----:|:-------:|-------:|
| 28 | Past simple: regular and irregular verbs | grammar | 13 | 5 | $11.000 |
| 29 | Past simple: negatives and questions | grammar | 13 | 5 | $11.000 |
| 30 | Future: will and going to | grammar | 18 | 5 | $11.000 |
| 31 | Present continuous structure | grammar | 13 | 5 | $11.000 |
| 32 | Present continuous for future arrangements | grammar | 13 | 5 | $11.000 |
| 33 | Present simple vs present continuous | standard | 13 | 5 | $12.000 |
| 34 | Past continuous and When/While | grammar | 13 | 5 | $11.000 |
| 35 | Present perfect: introduction and ever/never | standard | 13 | 5 | $12.000 |
| 36 | Passive voice: introduction at A2 | grammar | 13 | 5 | $11.000 |
| 37 | Comparative and superlative adjectives | grammar | 13 | 5 | $11.000 |
| 38 | Modal verbs: should, must, have to | grammar | 13 | 5 | $11.000 |
| 39 | Quantifiers: much, many, some, any, few, little | grammar | 13 | 5 | $11.000 |
| 40 | Determiners: each, every, either, neither, both, all | grammar | 13 | 2 | $11.000 |
| 41 | Prepositions of time (at, in, on) | grammar | 13 | 5 | $11.000 |
| 42 | Conjunctions and connectors | grammar | 13 | 5 | $11.000 |
| 43 | Word families: introduction (act, create, decide, use) | vocabulary | 25 | 5 | $13.000 |
| 44 | Object and possessive pronouns | grammar | 13 | 2 | $11.000 |
| 45 | Question tags basics | standard | 13 | 5 | $12.000 |
| 46 | Question tags: advanced intonation and rhetorical use | grammar | 11 | 2 | $11.000 |
| 47 | Making offers, requests and suggestions | standard | 18 | 5 | $12.000 |
| 48 | Directions and locations | standard | 18 | 5 | $12.000 |
| 49 | Shopping, money and restaurant vocabulary | vocabulary | 25 | 9 | $13.000 |
| 50 | Travel and transportation vocabulary | vocabulary | 25 | 9 | $13.000 |
| 51 | Pronunciation: word stress and syllables | pronunciation | 11 | 2 | $11.500 |
| 52 | Health and body parts vocabulary | vocabulary | 25 | 6 | $13.000 |
| 53 | Technology, house and furniture vocabulary | vocabulary | 25 | 6 | $13.000 |
| 54 | Clothes, fashion, sports and hobbies | vocabulary | 25 | 6 | $13.000 |
| 55 | Storytelling in past tenses | standard | 13 | 9 | $12.000 |
| 56 | Describing past experiences: a travel story | integration | 25 | 9 | $14.500 |
| 57 | Mini dialogue creation | standard | 18 | 9 | $12.000 |
| 58 | A2 writing integration | integration | 9 | 4 | $14.500 |
| 59 | A2 review and consolidation | integration | 9 | 4 | $14.500 |
| 60 | A2 final project | project | 9 | 4 | $17.000 |

### B1 (IDs 61–96) — $11.500–$18.000 COP
| ID | Tema | Type | vocab | phrasal | precio |
|----|------|:----:|:-----:|:-------:|-------:|
| 61 | Present perfect with for/since and vs past simple | standard | 27 | 7 | $13.000 |
| 62 | Present perfect continuous and past perfect | standard | 27 | 7 | $13.000 |
| 63 | Reported speech: statements, questions and commands | standard | 27 | 7 | $13.000 |
| 64 | Zero, first and second conditional | grammar | 27 | 7 | $11.500 |
| 65 | Passive voice: present and past | standard | 27 | 7 | $13.000 |
| 66 | Used to and would for past habits | grammar | 39 | 7 | $11.500 |
| 67 | Modal verbs: possibility and deduction | grammar | 27 | 7 | $11.500 |
| 68 | Expressions of obligation: owe, must, have to, be supposed to | grammar | 27 | 13 | $11.500 |
| 69 | Relative clauses: defining and non-defining | standard | 27 | 7 | $13.000 |
| 70 | Collocations: make, do, have, take, get | vocabulary | 55 | 13 | $14.500 |
| 71 | Common phrasal verbs in context (separable/inseparable) | expressions | 43 | 13 | $15.000 |
| 72 | Common mistakes for Spanish speakers (actually, make/do, say/tell, sensible) | standard | 27 | 13 | $13.000 |
| 73 | Phrasal verbs with OFF and OUT | expressions | 43 | 13 | $15.000 |
| 74 | Phrasal verbs with UP, ON and WITH | expressions | 43 | 13 | $15.000 |
| 75 | Emphatic do / does / did | grammar | 27 | 2 | $11.500 |
| 76 | Connecting words: although, however, despite, so that | grammar | 39 | 7 | $11.500 |
| 77 | Advanced linkers: therefore, consequently, moreover, whereas, hence | grammar | 27 | 9 | $11.500 |
| 78 | Gerunds vs infinitives: verb patterns (stop, remember, try, like, want) | grammar | 27 | 7 | $11.500 |
| 79 | So, such, too, enough | grammar | 39 | 7 | $11.500 |
| 80 | Environment and nature vocabulary | vocabulary | 55 | 7 | $14.500 |
| 81 | Describing feelings and emotional vocabulary | vocabulary | 55 | 9 | $14.500 |
| 82 | Education system vocabulary | vocabulary | 55 | 7 | $14.500 |
| 83 | B1 vocabulary: academic word list intro | vocabulary | 55 | 9 | $14.500 |
| 84 | Word formation: nouns, adjectives and verbs from roots | vocabulary | 55 | 9 | $14.500 |
| 85 | Social issues, media and entertainment | standard | 39 | 13 | $13.000 |
| 86 | Thinking in English: paraphrasing and circumlocution | standard | 27 | 13 | $13.000 |
| 87 | Formal vs informal language | standard | 39 | 7 | $13.000 |
| 88 | Expressing opinions and agreeing/disagreeing | standard | 39 | 7 | $13.000 |
| 89 | Describing processes and email writing basics | standard | 39 | 7 | $13.000 |
| 90 | Storytelling with complex narratives | standard | 39 | 13 | $13.000 |
| 91 | Movie dialogue analysis: B1 listening | integration | 20 | 13 | $15.500 |
| 92 | Describing graphs and making predictions | standard | 39 | 7 | $13.000 |
| 93 | B1 speaking: discussions and presentations | standard | 39 | 13 | $13.000 |
| 94 | Pronunciation: sentence stress and rhythm | pronunciation | 23 | 4 | $12.500 |
| 95 | B1 review and consolidation | integration | 20 | 6 | $15.500 |
| 96 | B1 final project | project | 20 | 6 | $18.000 |

### B2 (IDs 97–126) — $15.500–$24.000 COP
| ID | Tema | Type | vocab | phrasal | precio |
|----|------|:----:|:-----:|:-------:|-------:|
| 97 | Passive voice: all tenses and with modals | grammar | 46 | 9 | $15.500 |
| 98 | Third and mixed conditionals | grammar | 46 | 9 | $15.500 |
| 99 | Wish, If only and subjunctive were | grammar | 46 | 2 | $15.500 |
| 100 | Causative: have/get something done | standard | 66 | 9 | $17.000 |
| 101 | Reported speech: advanced structures and verbs | grammar | 46 | 9 | $15.500 |
| 102 | Future perfect and future continuous | standard | 46 | 9 | $17.000 |
| 103 | Past perfect continuous | standard | 46 | 9 | $17.000 |
| 104 | Modal verbs for past speculation: must have, might have, can't have, should have, could have | grammar | 46 | 9 | $15.500 |
| 105 | Cleft sentences and emphasis with inversion | grammar | 46 | 2 | $15.500 |
| 106 | Participle clauses: present and past | grammar | 46 | 9 | $15.500 |
| 107 | Advanced relative clauses | standard | 46 | 9 | $17.000 |
| 108 | Reduced relative clauses (the man standing there, the book written by) | grammar | 46 | 9 | $15.500 |
| 109 | Advanced phrasal verbs, idioms and collocations | expressions | 73 | 16 | $19.500 |
| 110 | Discourse markers: sequencing, contrast and concession | grammar | 66 | 9 | $15.500 |
| 111 | Advanced linkers: hence, furthermore, nonetheless, in contrast, as a result | grammar | 46 | 12 | $15.500 |
| 112 | Academic word list: B2 core vocabulary | vocabulary | 92 | 12 | $18.500 |
| 113 | Ellipsis and substitution (do so / one / ones) | grammar | 46 | 2 | $15.500 |
| 114 | Prefixes and suffixes: un-, re-, over-, -ness, -ity, -ment, -tion | vocabulary | 92 | 9 | $18.500 |
| 115 | Word formation: advanced B2 word families | vocabulary | 92 | 12 | $18.500 |
| 116 | Formal and academic vocabulary | vocabulary | 92 | 12 | $18.500 |
| 117 | Business English: meetings and presentations | standard | 66 | 16 | $17.000 |
| 118 | Negotiation, persuasion and debate language | standard | 66 | 16 | $17.000 |
| 119 | Essay writing: structure and argumentation | standard | 46 | 9 | $17.000 |
| 120 | Report writing and abstract concepts | standard | 66 | 9 | $17.000 |
| 121 | Advanced listening: TED talks and podcasts | standard | 33 | 7 | $17.000 |
| 122 | Podcast comprehension: B2 listening | integration | 33 | 4 | $20.500 |
| 123 | B2 speaking: debates and presentations | standard | 66 | 16 | $17.000 |
| 124 | B2 writing portfolio: essays and reports | integration | 33 | 7 | $20.500 |
| 125 | B2 review and consolidation | integration | 33 | 7 | $20.500 |
| 126 | B2 final project | project | 33 | 7 | $24.000 |

### C1 (IDs 127–152) — $19.000–$29.500 COP
| ID | Tema | Type | vocab | phrasal | precio |
|----|------|:----:|:-----:|:-------:|-------:|
| 127 | Inversion structures: basic and negative adverbials | grammar | 76 | 2 | $19.000 |
| 128 | Fronting for emphasis and ellipsis | grammar | 76 | 2 | $19.000 |
| 129 | Advanced conditionals and subjunctive mood | grammar | 76 | 2 | $19.000 |
| 130 | Participle clauses: advanced | grammar | 76 | 14 | $19.000 |
| 131 | Nominalisation techniques | grammar | 76 | 2 | $19.000 |
| 132 | Hedging, boosting and intensifying language | grammar | 109 | 14 | $19.000 |
| 133 | Complex discourse markers and critical discourse | grammar | 109 | 14 | $19.000 |
| 134 | Intonation patterns and prominence: C1 pronunciation | pronunciation | 65 | 7 | $20.000 |
| 135 | Register variation and figurative language | expressions | 120 | 14 | $24.000 |
| 136 | Metaphor, idioms and advanced phrasal verbs | expressions | 120 | 25 | $24.000 |
| 137 | Academic writing: research papers and abstracts | standard | 109 | 18 | $21.000 |
| 138 | Literature analysis and rhetorical devices | standard | 109 | 14 | $21.000 |
| 139 | Complex argumentation strategies | standard | 109 | 14 | $21.000 |
| 140 | Corpus linguistics and language patterns | standard | 109 | 14 | $21.000 |
| 141 | Technical and specialized vocabulary | vocabulary | 153 | 14 | $23.000 |
| 142 | C1 vocabulary: academic word list advanced | vocabulary | 153 | 18 | $23.000 |
| 143 | Professional presentations and conference language | standard | 109 | 25 | $21.000 |
| 144 | Negotiation, diplomacy and seminar language | standard | 109 | 25 | $21.000 |
| 145 | Grant, proposal and peer review writing | standard | 54 | 11 | $21.000 |
| 146 | Advanced listening: authentic lectures | standard | 54 | 11 | $21.000 |
| 147 | Debate and lecture listening analysis: C1 | integration | 54 | 7 | $25.000 |
| 148 | C1 speaking: seminars and viva preparation | standard | 109 | 14 | $21.000 |
| 149 | C1 integrated skills review | integration | 54 | 11 | $25.000 |
| 150 | C1 writing portfolio review | integration | 54 | 11 | $25.000 |
| 151 | C1 review and consolidation | integration | 54 | 11 | $25.000 |
| 152 | C1 final project | project | 54 | 11 | $29.500 |

### C2 (IDs 153–193) — $11.000–$17.000 COP
| ID | Tema | Type | vocab | phrasal |
|----|------|:----:|:-----:|:-------:|
| 153 | Advanced syntax: inversion and transformation | grammar | 105 | 2 |
| 154 | Advanced syntax: cleft and fronting at C2 level | grammar | 105 | 2 |
| 155 | Subtle meaning distinctions: synonyms and near-synonyms | standard | 150 | 18 |
| 156 | Subtle meaning distinctions: connotation and nuance | standard | 150 | 18 |
| 157 | Pragmatics: implicature and inference | grammar | 105 | 2 |
| 158 | Pragmatics: speech acts and politeness strategies | grammar | 105 | 2 |
| 159 | Advanced stylistic devices: parallelism and chiasmus | standard | 150 | 18 |
| 160 | Advanced stylistic devices: irony and understatement | standard | 150 | 18 |
| 161 | Historical English variation: Old and Middle English roots | standard | 150 | 18 |
| 162 | Dialectal and regional English variation | standard | 150 | 18 |
| 163 | Literary criticism: structuralism and formalism | standard | 150 | 18 |
| 164 | Literary criticism: post-structuralism and deconstruction | standard | 150 | 18 |
| 165 | Philosophical discourse: logic and argumentation | standard | 150 | 18 |
| 166 | Philosophical discourse: ethics and aesthetics vocabulary | standard | 210 | 18 |
| 167 | Research methodology: quantitative and qualitative writing | standard | 150 | 18 |
| 168 | Research methodology: citations and academic integrity | standard | 150 | 23 |
| 169 | Advanced academic genres: reviews and responses | standard | 75 | 23 |
| 170 | Thesis and dissertation: structure and language | standard | 105 | 18 |
| 171 | Thesis and dissertation: defense and viva language | standard | 75 | 14 |
| 172 | Professional conferences: abstracts and proceedings | standard | 150 | 18 |
| 173 | Policy and white paper writing | standard | 150 | 18 |
| 174 | Executive communication: memos and briefings | standard | 150 | 32 |
| 175 | Executive communication: boardroom and leadership language | standard | 150 | 32 |
| 176 | Legal and contract language: fundamentals | standard | 150 | 23 |
| 177 | Legal and contract language: negotiation and clauses | standard | 150 | 32 |
| 178 | Media and journalism: news writing and reporting | standard | 150 | 23 |
| 179 | Media and journalism: opinion and editorial writing | standard | 150 | 23 |
| 180 | Cultural nuances: British vs American English | standard | 150 | 18 |
| 181 | Cultural nuances: intercultural communication strategies | standard | 150 | 32 |
| 182 | C2 vocabulary mastery: rare and literary words | vocabulary | 210 | 18 |
| 183 | C2 vocabulary: technical academic lexicon | vocabulary | 210 | 23 |
| 184 | C2 listening: philosophy lectures and documentaries | standard | 75 | 14 |
| 185 | C2 translation and interpretation strategies | standard | 150 | 18 |
| 186 | C2 speaking: masterclass and expert discourse | standard | 150 | 18 |
| 187 | C2 cross-cultural academic writing | standard | 150 | 23 |
| 188 | Publishing and peer review process | integration | 75 | 14 |
| 189 | C2 writing portfolio: academic texts | integration | 75 | 23 |
| 190 | C2 writing portfolio: professional texts | integration | 75 | 14 |
| 191 | C2 oral skills: debates and panel discussions | standard | 75 | 14 |
| 192 | C2 review and consolidation | integration | 75 | 14 |
| 193 | C2 mastery project | project | 150 | 18 |

### C3 (IDs 194–221) — $10.000–$14.000 COP
| ID | Tema | Type | vocab | phrasal |
|----|------|:----:|:-----:|:-------:|
| 194 | Business English: corporate culture and etiquette | standard | 200 | 45 |
| 195 | Business English: strategic planning and OKRs | standard | 200 | 45 |
| 196 | Financial terminology: markets and instruments | vocabulary | 280 | 25 |
| 197 | Financial terminology: analysis and reporting | vocabulary | 280 | 25 |
| 198 | Trading language: equities, bonds and derivatives | standard | 200 | 25 |
| 199 | Trading language: risk management vocabulary | standard | 280 | 25 |
| 200 | Market analysis: macroeconomic language | standard | 200 | 25 |
| 201 | Market analysis: data interpretation and forecasting | standard | 200 | 25 |
| 202 | Technical software English: documentation and APIs | standard | 200 | 32 |
| 203 | Technical software English: user stories and agile | standard | 200 | 32 |
| 204 | DevOps vocabulary: CI/CD, containers and cloud | vocabulary | 280 | 32 |
| 205 | DevOps vocabulary: monitoring, logging and SRE | vocabulary | 280 | 32 |
| 206 | Professional documentation: technical specs and RFPs | standard | 200 | 25 |
| 207 | Professional documentation: SOPs and process maps | standard | 200 | 25 |
| 208 | Academic research writing: literature reviews | standard | 100 | 32 |
| 209 | Academic research writing: methodology and findings | standard | 200 | 32 |
| 210 | White paper construction: structure and evidence | standard | 140 | 25 |
| 211 | White paper construction: executive summary writing | standard | 200 | 25 |
| 212 | Executive communication: board presentations | standard | 200 | 45 |
| 213 | Executive communication: stakeholder management | standard | 200 | 45 |
| 214 | Startup and venture capital language | standard | 200 | 25 |
| 215 | Data science and AI vocabulary in English | vocabulary | 280 | 25 |
| 216 | International trade and supply chain language | standard | 280 | 25 |
| 217 | Specialized domain integration: tech and finance | integration | 100 | 32 |
| 218 | Specialized domain integration: academic and legal | integration | 100 | 32 |
| 219 | C3 capstone: professional portfolio | project | 200 | 20 |
| 220 | C3 capstone: expert presentation and defense | project | 100 | 45 |
| 221 | C3 final oral defense: expert panel simulation | project | 100 | 20 |

---

## ════════════════════════════════════════════════
## 📌 NOTAS DE USO
## ════════════════════════════════════════════════

1. El JSON generado se importa directamente en **"Cargar JSON"** del `index.html`.
2. Para deliveries de `pronunciation` la sección de gramática (4️⃣) debe incluir reglas fonéticas con transcripción IPA básica.
3. Para deliveries de `integration` el vocabulario puede ser **repaso** de términos ya vistos en el nivel.
4. Los `section_titles` deben ser subtítulos descriptivos, nunca genéricos como "Grammar section".
5. En C2 y C3 el fragmento literario (5️⃣) puede ser denso y técnico; el source puede ser reemplazado por material especializado del área.
6. Para `Common mistakes for Spanish speakers` (ID 72): los ejemplos deben mostrar el error frecuente y la corrección lado a lado.
7. Para `Thinking in English` (ID 86): los ejemplos de gramática deben incluir estrategias de paráfrasis y circunlocución.

---
*ChargeLearn English Mastery Roadmap — Plantilla v3.0 | RoadMap v4 | 221 deliveries | $3.022.000 COP*
