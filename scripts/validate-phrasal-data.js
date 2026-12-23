// validate-phrasal-data.js
// Revisa que data/phrasal-data-<nivel>.json tenga el formato unificado.
// Uso: npm run validar-phrasal

const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'PV', 'PE'];
const errors = [];
const summary = [];

LEVELS.forEach(level => {
  const file = `phrasal-data-${level}.json`;
  let data;
  try {
    data = JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    errors.push(`${file}: no es un JSON válido (${e.message})`);
    return;
  }
  const list = Array.isArray(data.phrasal_verbs) ? data.phrasal_verbs : null;
  if (!list) { errors.push(`${file}: falta la lista "phrasal_verbs"`); return; }
  const err = (i, e, msg) => errors.push(`${file} #${i + 1}${e && e.base ? ' «' + e.base + '»' : ''}: ${msg}`);
  const bases = new Set();
  let forms = 0;

  list.forEach((e, i) => {
    if (!e || typeof e !== 'object') { err(i, null, 'no es un objeto'); return; }
    if (typeof e.base !== 'string' || !e.base.trim()) err(i, e, 'falta "base"');
    const key = String(e.base || '').toLowerCase().trim();
    if (bases.has(key)) err(i, e, 'phrasal verb repetido');
    bases.add(key);
    if (!Array.isArray(e.variants) || !e.variants.length || e.variants.some(v => typeof v !== 'string' || !v.trim())) err(i, e, '"variants" debe ser una lista de textos');
    // La forma base debe estar en variants, salvo que lleve un marcador (wake someone up)
    else if (!/\b(someone|somebody|something|sb|sth|oneself)\b/.test(key) && !e.variants.some(v => v.toLowerCase().trim() === key)) err(i, e, '"variants" no incluye la forma base');
    else forms += e.variants.length;
    if (typeof e.definition !== 'string' || !e.definition.trim()) err(i, e, 'falta "definition"');
    if (e.definition_es !== undefined && typeof e.definition_es !== 'string') err(i, e, '"definition_es" debe ser texto');
    if (!Array.isArray(e.examples) || e.examples.some(x => typeof x !== 'string')) err(i, e, '"examples" debe ser una lista de textos');
    if (!e.category || typeof e.category !== 'object' || typeof e.category.primary !== 'string' || !Array.isArray(e.category.secondary)) err(i, e, '"category" debe ser { primary, secondary: [] }');
    if (e.level !== level) err(i, e, `"level" es ${e.level}, el archivo es ${level}`);
    if (typeof e.separable !== 'boolean') err(i, e, '"separable" debe ser true o false');
    if (typeof e.transitivity !== 'string') err(i, e, '"transitivity" debe ser texto');
    if (!Number.isInteger(e.frequency)) err(i, e, '"frequency" debe ser un número entero');
    if (typeof e.token_key !== 'string' || !e.token_key) err(i, e, 'falta "token_key"');
  });
  if (data.metadata && data.metadata.total_entries !== list.length) errors.push(`${file}: metadata.total_entries dice ${data.metadata.total_entries}, hay ${list.length}`);
  summary.push(`${level}: ${list.length}`);
  summary.forms = (summary.forms || 0) + forms;
});

if (errors.length) {
  console.error(`❌ ${errors.length} problema(s) en los phrasal verbs:`);
  errors.slice(0, 50).forEach(e => console.error('  - ' + e));
  if (errors.length > 50) console.error(`  … y ${errors.length - 50} más`);
  process.exit(1);
}
console.log(`✅ Phrasal verbs válidos (${summary.join(', ')}), ${summary.forms} formas reconocibles.`);
