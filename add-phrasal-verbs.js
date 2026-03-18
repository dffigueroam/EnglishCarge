const fs = require('fs');

// Cargar A2
const a2Path = 'data/phrasal-data-A2.json';
const a2Data = JSON.parse(fs.readFileSync(a2Path, 'utf8'));

// Verificar si ya existen
const a2Bases = a2Data.phrasal_verbs.map(v => v.base);
const hasComeOver = a2Bases.includes('come over');
const hasComeAlong = a2Bases.includes('come along');

if (!hasComeOver) {
  a2Data.phrasal_verbs.push({
    base: "come over",
    variants: ["come over", "comes over", "came over", "coming over"],
    examples: [
      "Do you want to come over this weekend?",
      "My friends are coming over for dinner tonight.",
      "She came over to help me with my homework."
    ],
    definition: "To visit someone at their home.",
    category: {
      primary: "social",
      secondary: ["relationships"]
    },
    level: "A2",
    separable: false,
    transitivity: "intransitive",
    frequency: 5,
    token_key: "come_over",
    definition_es: "Visitar a alguien en su casa. Ejemplo: '¿Quieres venir este fin de semana?'"
  });
  console.log('✓ Agregado: come over a A2');
} else {
  console.log('- Ya existe: come over en A2');
}

if (!hasComeAlong) {
  a2Data.phrasal_verbs.push({
    base: "come along",
    variants: ["come along", "comes along", "came along", "coming along"],
    examples: [
      "Why don't you come along with us to the party?",
      "How is your English coming along?",
      "Come along, we're going to be late!"
    ],
    definition: "To accompany someone; or to make progress; or to hurry (imperative).",
    category: {
      primary: "social",
      secondary: ["movement"]
    },
    level: "A2",
    separable: false,
    transitivity: "intransitive",
    frequency: 4,
    token_key: "come_along",
    definition_es: "Acompañar a alguien; o progresar; o apurarse (imperativo). Ejemplo: '¿Por qué no vienes con nosotros a la fiesta?'"
  });
  console.log('✓ Agregado: come along a A2');
} else {
  console.log('- Ya existe: come along en A2');
}

// Actualizar metadata A2
a2Data.metadata.total_entries = a2Data.phrasal_verbs.length;
fs.writeFileSync(a2Path, JSON.stringify(a2Data, null, 2), 'utf8');
console.log(`✓ A2 actualizado: ${a2Data.metadata.total_entries} entradas totales`);

// Cargar B1
const b1Path = 'data/phrasal-data-B1.json';
const b1Data = JSON.parse(fs.readFileSync(b1Path, 'utf8'));

// Verificar si ya existen
const b1Bases = b1Data.phrasal_verbs.map(v => v.base);
const hasDropIn = b1Bases.includes('drop in');
const hasShowAround = b1Bases.includes('show around');

if (!hasDropIn) {
  b1Data.phrasal_verbs.push({
    base: "drop in",
    variants: ["drop in", "drops in", "dropped in", "dropping in"],
    examples: [
      "Feel free to drop in anytime you're in the neighborhood.",
      "I dropped in to see how she was doing.",
      "My neighbor often drops in for coffee."
    ],
    definition: "To visit someone casually and without prior arrangement.",
    category: {
      primary: "social",
      secondary: ["relationships"]
    },
    level: "B1",
    separable: false,
    transitivity: "intransitive",
    frequency: 3,
    token_key: "drop_in",
    definition_es: "Visitar a alguien de manera informal y sin previo aviso. Ejemplo: 'No dudes en pasar cuando estés en el barrio.'"
  });
  console.log('✓ Agregado: drop in a B1');
} else {
  console.log('- Ya existe: drop in en B1');
}

if (!hasShowAround) {
  b1Data.phrasal_verbs.push({
    base: "show around",
    variants: ["show around", "shows around", "showed around", "showing around"],
    examples: [
      "Let me show you around the office.",
      "The tour guide showed us around the museum.",
      "Can someone show the new student around the school?"
    ],
    definition: "To give someone a tour of a place.",
    category: {
      primary: "social",
      secondary: ["work_study"]
    },
    level: "B1",
    separable: true,
    transitivity: "transitive",
    frequency: 4,
    token_key: "show_around",
    definition_es: "Dar un recorrido a alguien por un lugar. Ejemplo: 'Déjame mostrarte la oficina.'"
  });
  console.log('✓ Agregado: show around a B1');
} else {
  console.log('- Ya existe: show around en B1');
}

// Actualizar metadata B1
b1Data.metadata.total_entries = b1Data.phrasal_verbs.length;
fs.writeFileSync(b1Path, JSON.stringify(b1Data, null, 2), 'utf8');
console.log(`✓ B1 actualizado: ${b1Data.metadata.total_entries} entradas totales`);

console.log('\n✅ Proceso completado');
