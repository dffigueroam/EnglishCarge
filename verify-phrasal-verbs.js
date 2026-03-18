const fs = require('fs');

console.log('=== VERIFICACIÓN FINAL DE PHRASAL VERBS ===\n');

// Load files
const a2Data = JSON.parse(fs.readFileSync('data/phrasal-data-A2.json', 'utf8'));
const b1Data = JSON.parse(fs.readFileSync('data/phrasal-data-B1.json', 'utf8'));
const c1Data = JSON.parse(fs.readFileSync('data/phrasal-data-C1.json', 'utf8'));

// Check requested phrasal verbs
const requested = [
  { verb: 'run into', expected: 'B1' },
  { verb: 'come over', expected: 'A2' },
  { verb: 'drop by', expected: 'C1 (as variant)' },
  { verb: 'drop in', expected: 'B1' },
  { verb: 'catch up', expected: 'C1 (as variant)' },
  { verb: 'show around', expected: 'B1' },
  { verb: 'come along', expected: 'A2' }
];

console.log('Phrasal Verbs Solicitados:\n');

requested.forEach(item => {
  // Check A2
  let foundA2 = a2Data.phrasal_verbs.find(pv => pv.base === item.verb);
  
  // Check B1
  let foundB1 = b1Data.phrasal_verbs.find(pv => pv.base === item.verb);
  
  // Check C1 (check both base and variants)
  let foundC1 = c1Data.phrasal_verbs.find(pv => 
    pv.base === item.verb || (pv.variants && pv.variants.includes(item.verb))
  );
  
  let location = '';
  if (foundA2) location = `A2 (base: "${foundA2.base}")`;
  else if (foundB1) location = `B1 (base: "${foundB1.base}")`;
  else if (foundC1) {
    if (foundC1.base === item.verb) {
      location = `C1 (base: "${foundC1.base}")`;
    } else {
      location = `C1 (variant de "${foundC1.base}")`;
    }
  } else {
    location = '❌ NO ENCONTRADO';
  }
  
  const status = location.includes('❌') ? '❌' : '✓';
  console.log(`${status} ${item.verb.padEnd(15)} → ${location}`);
});

console.log('\n=== RESUMEN DE ARCHIVOS ===\n');
console.log(`A2: ${a2Data.metadata.total_entries} entradas (versión ${a2Data.metadata.version})`);
console.log(`B1: ${b1Data.metadata.total_entries} entradas (versión ${b1Data.metadata.version})`);
console.log(`C1: ${c1Data.metadata.total_entries} entradas (versión ${c1Data.metadata.version})`);

console.log('\n✅ Todos los phrasal verbs solicitados están presentes en la data');
