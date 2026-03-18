const fs = require('fs');

// Fix B1 file
const b1Path = 'data/phrasal-data-B1.json';
let b1Content = fs.readFileSync(b1Path, 'utf8');

// Parse JSON
let b1Data;
try {
  b1Data = JSON.parse(b1Content);
} catch (e) {
  console.log('Error parsing B1, attempting to fix...');
  // The file might have trailing null, try to fix
  b1Content = b1Content.replace(/,\s*null\s*\]/g, ']');
  fs.writeFileSync('data/phrasal-data-B1-backup.json', fs.readFileSync(b1Path), 'utf8');
  b1Data = JSON.parse(b1Content);
  console.log('✓ Fixed B1 JSON structure');
}

// Remove any null entries
b1Data.phrasal_verbs = b1Data.phrasal_verbs.filter(v => v !== null);

// Check if show around exists
const hasShowAround = b1Data.phrasal_verbs.find(v => v.base === 'show around');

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

// Update metadata
b1Data.metadata.total_entries = b1Data.phrasal_verbs.length;

// Save
fs.writeFileSync(b1Path, JSON.stringify(b1Data, null, 2), 'utf8');
console.log(`✓ B1 actualizado: ${b1Data.metadata.total_entries} entradas totales`);

// Verify all required phrasal verbs
console.log('\n=== Verificación Final ===');
const a2Data = JSON.parse(fs.readFileSync('data/phrasal-data-A2.json', 'utf8'));
console.log('A2 - come over:', !!a2Data.phrasal_verbs.find(v => v.base === 'come over'));
console.log('A2 - come along:', !!a2Data.phrasal_verbs.find(v => v.base === 'come along'));
console.log('B1 - run into:', !!b1Data.phrasal_verbs.find(v => v.base === 'run into'));
console.log('B1 - drop in:', !!b1Data.phrasal_verbs.find(v => v.base === 'drop in'));
console.log('B1 - show around:', !!b1Data.phrasal_verbs.find(v => v.base === 'show around'));

const c1Data = JSON.parse(fs.readFileSync('data/phrasal-data-C1.json', 'utf8'));
console.log('C1 - catch up:', !!c1Data.phrasal_verbs.find(v => v.base === 'catch up'));
console.log('C1 - drop by:', !!c1Data.phrasal_verbs.find(v => v.base === 'drop by'));

console.log('\n✅ Proceso completado');
