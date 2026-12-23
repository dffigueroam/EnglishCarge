// normalize-phrasal-data.js
// Unifica data/phrasal-data-<nivel>.json al formato de A1–B2: una entrada por
// phrasal verb. C1–C3 agrupaban varios phrasal verbs por familia ("back" →
// back up, back away…) con definiciones, ejemplos, separable y transitivity
// por clave; aquí se separan y se conserva la familia en "family".
//
// Es idempotente: una entrada que ya está en el formato unificado no cambia.
// Uso: node scripts/normalize-phrasal-data.js   (o: npm run normalizar-phrasal)

const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'PV', 'PE'];
const SCHEMA = 'chargelearn-phrasal/1';

// Verbos irregulares que aparecen en los phrasal verbs del proyecto: [pasado, participio]
const IRREGULAR = {
  be: ['was', 'been'], bear: ['bore', 'borne'], break: ['broke', 'broken'], bring: ['brought', 'brought'],
  come: ['came', 'come'], cut: ['cut', 'cut'], do: ['did', 'done'], draw: ['drew', 'drawn'], fall: ['fell', 'fallen'],
  get: ['got', 'gotten'], give: ['gave', 'given'], go: ['went', 'gone'], hold: ['held', 'held'], keep: ['kept', 'kept'],
  lay: ['laid', 'laid'], let: ['let', 'let'], make: ['made', 'made'], put: ['put', 'put'], run: ['ran', 'run'],
  see: ['saw', 'seen'], set: ['set', 'set'], shut: ['shut', 'shut'], stand: ['stood', 'stood'], take: ['took', 'taken'],
  think: ['thought', 'thought'], throw: ['threw', 'thrown'], underwrite: ['underwrote', 'underwritten'], write: ['wrote', 'written'],
  find: ['found', 'found'], leave: ['left', 'left'], pay: ['paid', 'paid'], say: ['said', 'said'], tell: ['told', 'told'],
  sell: ['sold', 'sold'], send: ['sent', 'sent'], speak: ['spoke', 'spoken'], wear: ['wore', 'worn'], win: ['won', 'won'],
  lie: ['lay', 'lain'], sleep: ['slept', 'slept'], hang: ['hung', 'hung'], speed: ['sped', 'sped'], swing: ['swung', 'swung'],
  catch: ['caught', 'caught'], blow: ['blew', 'blown'], wind: ['wound', 'wound'], buy: ['bought', 'bought'], spin: ['spun', 'spun']
};
// Verbos que doblan la consonante final (cut → cutting, skim → skimmed)
const DOUBLE = new Set(['cut', 'put', 'set', 'get', 'run', 'shut', 'let', 'skim', 'stop', 'drop', 'step', 'plan', 'chip', 'sit', 'hit', 'win', 'trip', 'tip', 'pin', 'drag', 'drum', 'glom', 'gin', 'spin', 'rip', 'wrap']);
// Primeras palabras que no son el verbo principal: no se conjugan
const NOT_A_VERB = new Set(['be', 'fail', 'not', 'refuse', 'no', 'conditions', 'will', 'to']);

function inflect(verb) {
  const v = verb.toLowerCase();
  let s, past, part, ing;
  if (/(s|sh|ch|x|z|o)$/.test(v)) s = v + 'es';
  else if (/[^aeiou]y$/.test(v)) s = v.slice(0, -1) + 'ies';
  else s = v + 's';
  if (v === 'be') s = 'is';
  if (v === 'have') s = 'has';
  if (IRREGULAR[v]) { [past, part] = IRREGULAR[v]; }
  else if (DOUBLE.has(v)) { past = part = v + v.slice(-1) + 'ed'; }
  else if (/e$/.test(v)) { past = part = v + 'd'; }
  else if (/[^aeiou]y$/.test(v)) { past = part = v.slice(0, -1) + 'ied'; }
  else { past = part = v + 'ed'; }
  if (DOUBLE.has(v)) ing = v + v.slice(-1) + 'ing';
  else if (/ie$/.test(v)) ing = v.slice(0, -2) + 'ying';
  else if (/[^eoy]e$/.test(v)) ing = v.slice(0, -1) + 'ing';
  else ing = v + 'ing';
  return [v, s, past, part, ing];
}

// Formas conjugadas de un phrasal verb: conjuga la primera palabra
function variantsFor(base) {
  const words = base.split(/\s+/);
  if (words.length < 1 || NOT_A_VERB.has(words[0].toLowerCase())) return [base];
  const rest = words.slice(1).join(' ');
  return inflect(words[0]).map(f => (rest ? f + ' ' + rest : f));
}

const uniq = (arr) => Array.from(new Set(arr.filter(Boolean).map(x => String(x).trim()).filter(Boolean)));
const toList = (v) => (Array.isArray(v) ? v : v ? [v] : []).map(x => String(x).trim()).filter(Boolean);
const cleanBase = (k) => k.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
function toCategory(c) {
  if (c && typeof c === 'object' && !Array.isArray(c)) return { primary: c.primary || '', secondary: toList(c.secondary) };
  const parts = String(c || '').split(/[\/,]/).map(x => x.trim()).filter(Boolean);
  return { primary: parts[0] || '', secondary: parts.slice(1) };
}
// ¿A qué entrada pertenece una forma suelta? A la que comparta más palabras
function closest(form, bases) {
  const fw = new Set(form.toLowerCase().split(/\s+/));
  let best = bases[0], score = -1;
  bases.forEach(b => {
    const bw = b.toLowerCase().split(/\s+/);
    const s = bw.filter(w => fw.has(w) || fw.has(w + 'ed') || fw.has(w + 'd')).length + (form.toLowerCase().includes(b.toLowerCase()) ? 5 : 0);
    if (s > score) { score = s; best = b; }
  });
  return best;
}

const OPTIONAL = ['origin', 'register', 'grammar_note', 'common_error', 'usage_note', 'pragmatic_function'];

// Una familia agrupada (C1–C3) → una entrada por phrasal verb
function splitFamily(e) {
  const defs = e.definitions || {};
  const keys = Object.keys(defs).length ? Object.keys(defs) : toList(e.variants);
  const bases = keys.map(cleanBase);
  const out = keys.map((k, i) => {
    const d = defs[k];
    const entry = {
      base: bases[i],
      variants: [],
      definition: typeof d === 'string' ? d : (d && d.en) || '',
      definition_es: d && typeof d === 'object' ? (d.es || '') : '',
      examples: [],
      category: toCategory(e.category),
      level: e.level,
      separable: e.separable && typeof e.separable === 'object' ? !!e.separable[k] : !!e.separable,
      transitivity: e.transitivity && typeof e.transitivity === 'object' ? (e.transitivity[k] || '') : (e.transitivity || ''),
      frequency: typeof e.frequency === 'number' ? e.frequency : 3,
      token_key: bases[i].toLowerCase().replace(/\s+/g, '_'),
      family: e.base,
      id: (e.id || 'pv') + '_' + String(i + 1).padStart(2, '0')
    };
    if (k !== bases[i]) entry.usage_note = (k.match(/\(([^)]*)\)/) || [])[1] || '';
    OPTIONAL.forEach(f => { if (e[f] && !entry[f]) entry[f] = e[f]; });
    return entry;
  });
  const byBase = new Map(out.map(x => [x.base, x]));
  // Ejemplos: por clave; una clave que no tiene definición va a la entrada más cercana
  const ex = e.examples && typeof e.examples === 'object' && !Array.isArray(e.examples) ? e.examples : {};
  Object.keys(ex).forEach(k => {
    const target = byBase.get(cleanBase(k)) || byBase.get(closest(cleanBase(k), bases));
    target.examples.push(...toList(ex[k]));
    if (!byBase.has(cleanBase(k))) target.variants.push(cleanBase(k));
  });
  if (Array.isArray(e.examples)) out[0].examples.push(...toList(e.examples));
  // Las formas que ya existían se conservan todas (el tokenizador las sigue reconociendo)
  toList(e.variants).forEach(v => {
    const target = byBase.get(cleanBase(v)) || byBase.get(closest(cleanBase(v), bases));
    target.variants.push(cleanBase(v));
  });
  out.forEach(x => {
    x.variants = uniq([...variantsFor(x.base), ...x.variants]);
    x.examples = uniq(x.examples);
  });
  return out;
}

function isFamily(e) {
  return e && (typeof e.definitions === 'object' || (e.examples && typeof e.examples === 'object' && !Array.isArray(e.examples)));
}

function normalizeFile(level) {
  const file = path.join(DATA, `phrasal-data-${level}.json`);
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const data = JSON.parse(raw);
  const before = data.phrasal_verbs.length;
  const list = [];
  data.phrasal_verbs.forEach(e => {
    if (!e || typeof e !== 'object') return;
    if (isFamily(e)) list.push(...splitFamily(e));
    else list.push(e);
  });
  // Mismo phrasal verb repetido: se unen formas y ejemplos en la primera entrada
  const seen = new Map();
  const merged = [];
  list.forEach(e => {
    const key = String(e.base || '').toLowerCase().trim();
    if (!key) return;
    if (seen.has(key)) {
      const first = seen.get(key);
      first.variants = uniq([...(first.variants || []), ...(e.variants || [])]);
      first.examples = uniq([...(first.examples || []), ...(e.examples || [])]);
      return;
    }
    seen.set(key, e);
    merged.push(e);
  });
  data.phrasal_verbs = merged;
  data.metadata = Object.assign({}, data.metadata, { schema: SCHEMA, total_entries: merged.length });
  const text = JSON.stringify(data, null, 2) + '\n';
  const changed = text !== raw;
  if (changed) fs.writeFileSync(file, text, 'utf8');
  return { level, before, after: merged.length, changed };
}

if (require.main === module) {
  LEVELS.forEach(lv => {
    const r = normalizeFile(lv);
    console.log(`${r.changed ? '✏️ ' : '✅'} ${lv}: ${r.before} → ${r.after} entradas${r.changed ? '' : ' (sin cambios)'}`);
  });
}

module.exports = { normalizeFile, variantsFor, inflect, splitFamily };
