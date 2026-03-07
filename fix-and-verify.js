const fs = require('fs');

// Read file and remove BOM if present
function readJSONWithoutBOM(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  // Remove BOM if present
  if (content.charCodeAt(0) === 0xFEFF) {
    content = content.slice(1);
  }
  return JSON.parse(content);
}

console.log('=== ARREGLANDO ARCHIVOS JSON ===\n');

// Fix A2
try {
  const a2Data = readJSONWithoutBOM('data/phrasal-data-A2.json');
  fs.writeFileSync('data/phrasal-data-A2.json', JSON.stringify(a2Data, null, 2), 'utf8');
  console.log('✓ A2 arreglado:', a2Data.metadata.total_entries, 'entradas');
} catch (e) {
  console.log('❌ Error con A2:', e.message);
}

// Fix B1
try {
  const b1Data = readJSONWithoutBOM('data/phrasal-data-B1.json');
  fs.writeFileSync('data/phrasal-data-B1.json', JSON.stringify(b1Data, null, 2), 'utf8');
  console.log('✓ B1 arreglado:', b1Data.metadata.total_entries, 'entradas');
} catch (e) {
  console.log('❌ Error con B1:', e.message);
}

console.log('\n✅ Archivos corregidos, ahora ejecutando verificación...\n');

// Now verify
const a2Data = JSON.parse(fs.readFileSync('data/phrasal-data-A2.json', 'utf8'));
const b1Data = JSON.parse(fs.readFileSync('data/phrasal-data-B1.json', 'utf8'));
const c1Data = JSON.parse(fs.readFileSync('data/phrasal-data-C1.json', 'utf8'));

const requested = [
  'run into',
  'come over',
  'drop by',
  'drop in',
  'catch up',
  'show around',
  'come along'
];

console.log('=== PHRASAL VERBS SOLICITADOS ===\n');

requested.forEach(verb => {
  let found = '';
  
  if (a2Data.phrasal_verbs.find(pv => pv.base === verb)) {
    found = 'A2';
  } else if (b1Data.phrasal_verbs.find(pv => pv.base === verb)) {
    found = 'B1';
  } else {
    // Check C1 variants
    const c1Entry = c1Data.phrasal_verbs.find(pv => 
      pv.variants && pv.variants.includes(verb)
    );
    if (c1Entry) {
      found = `C1 (variant de "${c1Entry.base}")`;
    } else {
      found = '❌ NO ENCONTRADO';
    }
  }
  
  const status = found.includes('❌') ? '❌' : '✓';
  console.log(`${status} ${verb.padEnd(15)} → ${found}`);
});

console.log('\n=== RESUMEN ===');
console.log(`A2: ${a2Data.metadata.total_entries} entradas`);
console.log(`B1: ${b1Data.metadata.total_entries} entradas`);
console.log(`C1: ${c1Data.metadata.total_entries} entradas`);
console.log('\n✅ Verificación completa');
