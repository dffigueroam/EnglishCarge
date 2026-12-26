// build-complement-data.js
// Arma los datos del complemento "Phrasal Verbs Mastery" (nivel PV del roadmap)
// a partir de los niveles que ya existen, para que el formulario tenga
// autocompletado y significados al trabajar un delivery PV:
//   data/phrasal-data-PV.json          ← phrasal verbs de A1 a C3 (sin repetir)
//   data/vocabulary-data-PV.json       ← vocabulario de B1 a C2 (sin repetir)
//   data/wordfamily/wordfamily-pv.json ← word families de B1 a C2 (sin repetir)
// Cada entrada guarda en "source_level" el nivel de donde viene.
//
// También arma el complemento "Palabras exactas" (nivel PE) con data/palabras-exactas.json.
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

// ── Complemento "Palabras exactas" (nivel PE) ──
// Vocabulario: cada palabra inglesa de data/palabras-exactas.json (con su uso y ejemplo),
// más el vocabulario de A2 a B2. Phrasal verbs de A1 a B2. Word families de A2 a B2.
const pe = read(path.join(DATA, 'palabras-exactas.json'));
const LESSON_POS = { 7: 'Noun', 8: 'Adjective' };
const peVocab = [];
const peIndex = new Map();
pe.groups.forEach((g) => {
  g.options.forEach((o) => {
    const k = key(o.en);
    const meaning = {
      context: 'una palabra en español: ' + g.es,
      definition_en: o.example_en,
      definition_es: o.use_es + ` (${g.es}). Ejemplo: '${o.example_es}'`
    };
    if (peIndex.has(k)) { peIndex.get(k).meanings.push(meaning); return; }
    const entry = {
      word: k, pos: k.includes(' ') ? 'Expression' : (LESSON_POS[g.lesson] || 'Verb'), level: 'PE',
      meanings: [meaning], source_level: 'PE', group: g.id
    };
    peIndex.set(k, entry);
    peVocab.push(entry);
  });
});
const peFromComparisons = peVocab.length;
['A2', 'B1', 'B2'].forEach((lv) => {
  read(path.join(DATA, `vocabulary-data-${lv}.json`)).vocabulary.forEach((e) => {
    const k = key(e && e.word);
    if (!k) return;
    const prev = peIndex.get(k);
    if (prev) {
      // Palabra de las comparaciones que también está en A2–B2: hereda sus formas y su origen
      if (typeof prev === 'object') {
        if (!prev.variants && Array.isArray(e.variants)) prev.variants = e.variants.slice();
        if (!prev.origin && e.origin) prev.origin = e.origin;
      }
      return;
    }
    peIndex.set(k, true);
    peVocab.push(Object.assign({}, e, { level: 'PE', source_level: lv }));
  });
});
const pePhrasal = [];
const seenPP = new Set();
['A1', 'A2', 'B1', 'B2'].forEach((lv) => {
  read(path.join(DATA, `phrasal-data-${lv}.json`)).phrasal_verbs.forEach((e) => {
    const k = key(e.base);
    if (!k || seenPP.has(k)) return;
    seenPP.add(k);
    pePhrasal.push(Object.assign({}, e, { level: 'PE', source_level: lv }));
  });
});
const peFamilies = [];
const seenPF = new Set();
['a2', 'b1', 'b2'].forEach((lv) => {
  const wf = path.join(DATA, 'wordfamily', `wordfamily-${lv}.json`);
  if (!fs.existsSync(wf)) return;
  read(wf).forEach((e) => { const k = key(e && e.root); if (k && !seenPF.has(k)) { seenPF.add(k); peFamilies.push(e); } });
});
const peV = write(path.join(DATA, 'vocabulary-data-PE.json'), {
  metadata: {
    level: 'PE', total_words: peVocab.length, from_comparisons: peFromComparisons, generated_by: 'scripts/build-complement-data.js',
    description: 'Complemento Palabras exactas: palabras de data/palabras-exactas.json más vocabulario de A2 a B2. No editar a mano; se regenera.'
  },
  vocabulary: peVocab
});
const peP = write(path.join(DATA, 'phrasal-data-PE.json'), {
  metadata: {
    level: 'PE', schema: SCHEMA, total_entries: pePhrasal.length, generated_by: 'scripts/build-complement-data.js',
    description: 'Complemento Palabras exactas: phrasal verbs de A1 a B2. No editar a mano; se regenera.'
  },
  phrasal_verbs: pePhrasal
});
const peF = write(path.join(DATA, 'wordfamily', 'wordfamily-pe.json'), peFamilies);

const mark = (c) => (c ? '✏️ ' : '✅');
console.log(`${mark(pChanged)} phrasal-data-PV.json: ${phrasal.length} phrasal verbs`);
console.log(`${mark(vChanged)} vocabulary-data-PV.json: ${vocab.length} palabras`);
console.log(`${mark(fChanged)} wordfamily-pv.json: ${families.length} familias`);
console.log(`${mark(peV)} vocabulary-data-PE.json: ${peVocab.length} palabras (${peFromComparisons} de las comparaciones)`);
console.log(`${mark(peP)} phrasal-data-PE.json: ${pePhrasal.length} phrasal verbs`);
console.log(`${mark(peF)} wordfamily-pe.json: ${peFamilies.length} familias`);
