// build-complement-data.js
// Arma los datos del complemento "Phrasal Verbs Mastery" (nivel PV del roadmap)
// a partir de los niveles que ya existen, para que el formulario tenga
// autocompletado y significados al trabajar un delivery PV:
//   data/phrasal-data-PV.json          ← phrasal verbs de A1 a C3 (sin repetir)
//   data/vocabulary-data-PV.json       ← vocabulario de B1 a C2 (sin repetir)
//   data/wordfamily/wordfamily-pv.json ← word families de B1 a C2 (sin repetir)
// Cada entrada guarda en "source_level" el nivel de donde viene.
//
// Es idempotente. Vuelve a correrlo cuando edites los datos de otro nivel.
// Uso: node scripts/build-complement-data.js   (o: npm run generar-complemento)

const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');
const SCHEMA = 'chargelearn-phrasal/1';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const key = (s) => String(s || '').toLowerCase().trim();

function write(file, data) {
  const text = JSON.stringify(data, null, 2) + '\n';
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (old !== text) fs.writeFileSync(file, text, 'utf8');
  return old !== text;
}

// Phrasal verbs: todos los niveles
const phrasal = [];
const seenP = new Set();
['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3'].forEach((lv) => {
  read(path.join(DATA, `phrasal-data-${lv}.json`)).phrasal_verbs.forEach((e) => {
    const k = key(e.base);
    if (!k || seenP.has(k)) return;
    seenP.add(k);
    phrasal.push(Object.assign({}, e, { level: 'PV', source_level: lv }));
  });
});
const pChanged = write(path.join(DATA, 'phrasal-data-PV.json'), {
  metadata: {
    level: 'PV', schema: SCHEMA, total_entries: phrasal.length, generated_by: 'scripts/build-complement-data.js',
    description: 'Complemento Phrasal Verbs Mastery: todos los phrasal verbs de A1 a C3. No editar a mano; se regenera.'
  },
  phrasal_verbs: phrasal
});

// Vocabulario y word families: B1 a C2
const vocab = [];
const seenV = new Set();
const families = [];
const seenF = new Set();
['B1', 'B2', 'C1', 'C2'].forEach((lv) => {
  read(path.join(DATA, `vocabulary-data-${lv}.json`)).vocabulary.forEach((e) => {
    const k = key(e && e.word);
    if (!k || seenV.has(k)) return;
    seenV.add(k);
    vocab.push(Object.assign({}, e, { level: 'PV', source_level: lv }));
  });
  const wf = path.join(DATA, 'wordfamily', `wordfamily-${lv.toLowerCase()}.json`);
  if (fs.existsSync(wf)) {
    read(wf).forEach((e) => {
      const k = key(e && e.root);
      if (!k || seenF.has(k)) return;
      seenF.add(k);
      families.push(e);
    });
  }
});
const vChanged = write(path.join(DATA, 'vocabulary-data-PV.json'), {
  metadata: {
    level: 'PV', total_words: vocab.length, generated_by: 'scripts/build-complement-data.js',
    description: 'Complemento Phrasal Verbs Mastery: vocabulario de B1 a C2. No editar a mano; se regenera.'
  },
  vocabulary: vocab
});
const fChanged = write(path.join(DATA, 'wordfamily', 'wordfamily-pv.json'), families);

const mark = (c) => (c ? '✏️ ' : '✅');
console.log(`${mark(pChanged)} phrasal-data-PV.json: ${phrasal.length} phrasal verbs`);
console.log(`${mark(vChanged)} vocabulary-data-PV.json: ${vocab.length} palabras`);
console.log(`${mark(fChanged)} wordfamily-pv.json: ${families.length} familias`);
