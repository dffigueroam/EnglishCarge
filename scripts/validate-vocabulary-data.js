// validate-vocabulary-data.js
// Revisa data/vocabulary-data-<nivel>.json: formato de cada palabra, totales y repetidas.
// Uso: node scripts/validate-vocabulary-data.js   (o: npm run validar-vocabulario)
//
// Errores (detienen): JSON inválido, palabra sin "word", "pos" o significado en
// español, total_words que no coincide.
// Avisos (no detienen): palabras repetidas dentro de un nivel o en varios niveles.
// PV (complemento) se arma con npm run generar-complemento y repite palabras de B1–C2 a propósito.

const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'PV', 'PE'];

const errors = [];
const warnings = [];
const summary = [];
const firstLevel = new Map(); // palabra → primer nivel donde aparece
let usCount = 0;

LEVELS.forEach(level => {
  const file = `vocabulary-data-${level}.json`;
  let data;
  try {
    data = JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    errors.push(`${file}: no es un JSON válido (${e.message})`);
    return;
  }
  const list = data && data.vocabulary;
  if (!Array.isArray(list)) { errors.push(`${file}: falta la lista "vocabulary"`); return; }

  const seen = new Set();
  list.forEach((e, i) => {
    const where = `${file} #${i + 1}${e && e.word ? ' «' + e.word + '»' : ''}`;
    if (!e || typeof e !== 'object') { errors.push(`${where}: no es un objeto`); return; }
    if (typeof e.word !== 'string' || !e.word.trim()) errors.push(`${where}: falta "word"`);
    if (typeof e.pos !== 'string' || !e.pos.trim()) errors.push(`${where}: falta "pos"`);
    const m = Array.isArray(e.meanings) ? e.meanings[0] : null;
    if (!m || !(m.definition_es || '').trim()) errors.push(`${where}: falta el significado en español (meanings[0].definition_es)`);
    if (m && !(m.definition_en || '').trim()) errors.push(`${where}: falta la definición en inglés (meanings[0].definition_en)`);
    if (e.variety === 'US' && level !== 'PV' && level !== 'PE') usCount++;

    const key = String(e.word || '').toLowerCase().trim();
    if (!key) return;
    if (seen.has(key)) warnings.push(`${level}: «${key}» está repetida en el mismo nivel`);
    seen.add(key);
    if (level === 'PV' || level === 'PE') return; // los complementos copian palabras de otros niveles a propósito
    if (!firstLevel.has(key)) firstLevel.set(key, level);
    else if (firstLevel.get(key) !== level && e.variety === 'US') {
      warnings.push(`${level}: «${key}» ya está en ${firstLevel.get(key)}`);
    }
  });

  const total = data.metadata && data.metadata.total_words;
  if (total !== undefined && total !== list.length) errors.push(`${file}: metadata.total_words dice ${total}, hay ${list.length}`);
  summary.push(`${level}: ${list.length}`);
});

warnings.forEach(w => console.warn('⚠️  ' + w));
if (errors.length) {
  errors.forEach(e => console.error('❌ ' + e));
  console.error(`\n${errors.length} problema(s) en el vocabulario.`);
  process.exit(1);
}
console.log(`✅ Vocabulario válido (${summary.join(', ')}), ${usCount} palabras marcadas como uso americano.`);
