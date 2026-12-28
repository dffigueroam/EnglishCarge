// validate-roadmap.js
// Revisa que RoadMapContents.json sea consistente.
// Uso: npm run validar-roadmap   (o: node Contents/Planning/validate-roadmap.js)

const fs = require('fs');
const path = require('path');

const file = process.argv[2] || path.join(__dirname, 'RoadMapContents.json');
const roadmap = JSON.parse(fs.readFileSync(file, 'utf8'));

const TYPES = ['standard', 'grammar', 'vocabulary', 'expressions', 'integration', 'project', 'pronunciation'];
const SOURCE_TYPES = ['movie', 'book'];
const OVERRIDES = { 1: { vocab: 21, phrasal: 4 } }; // delivery 1: borrador existente
const errors = [];
const err = (id, msg) => errors.push(`Delivery ${id}: ${msg}`);

const { deliveries, levels, count_rules: rules } = roadmap;

if (roadmap.total_deliveries !== deliveries.length) {
  errors.push(`total_deliveries (${roadmap.total_deliveries}) no coincide con la lista (${deliveries.length})`);
}

const titles = new Map();
deliveries.forEach((d, i) => {
  const id = d.delivery_id;
  if (id !== i + 1) err(id, `ID fuera de secuencia; se esperaba ${i + 1}`);

  for (const k of ['level', 'track', 'price_cop', 'thematic_scope', 'thematic_scope_es', 'delivery_type', 'vocab_count', 'phrasal_count', 'source']) {
    if (d[k] === undefined || d[k] === '') err(id, `falta el campo "${k}"`);
  }
  if (d.key_vocabulary !== undefined && (!Array.isArray(d.key_vocabulary) || !d.key_vocabulary.every((w) => typeof w === 'string' && w.trim()))) {
    err(id, 'key_vocabulary debe ser una lista de palabras');
  }
  if (!TYPES.includes(d.delivery_type)) err(id, `delivery_type inválido: ${d.delivery_type}`);

  const lv = levels[d.level];
  if (!lv) {
    err(id, `nivel desconocido: ${d.level}`);
  } else {
    if (id < lv.first_id || id > lv.last_id) err(id, `está fuera del rango de ${d.level} (${lv.first_id}–${lv.last_id})`);
    if (d.price_cop !== lv.price_cop) err(id, `precio ${d.price_cop} distinto al del nivel (${lv.price_cop})`);
    if (d.track !== lv.track) err(id, `track ${d.track} distinto al del nivel (${lv.track})`);
  }

  // Cantidades según las reglas
  const base = rules.base_by_level[d.level];
  const mult = rules.multiplier_by_type[d.delivery_type];
  if (base && mult) {
    // Lección fusionada (dos temas en una): x merged_factor
    const f = d.merged ? (rules.merged_factor || 1) : 1;
    const expected = OVERRIDES[id] || {
      vocab: Math.max(Math.round(base.vocab * mult.vocab * f), 8),
      phrasal: Math.max(Math.round(base.phrasal * (d.phrasal_focus ? rules.phrasal_focus_multiplier : mult.phrasal) * f), 2),
    };
    if (d.merged && (!Array.isArray(d.merged_topics) || d.merged_topics.length < 2)) err(id, 'merged: true necesita merged_topics con los dos temas');
    if (d.vocab_count !== expected.vocab) err(id, `vocab_count ${d.vocab_count}, la regla da ${expected.vocab}`);
    if (d.phrasal_count !== expected.phrasal) err(id, `phrasal_count ${d.phrasal_count}, la regla da ${expected.phrasal}`);
  }

  // Fuente
  const s = d.source || {};
  if (!SOURCE_TYPES.includes(s.type)) err(id, `source.type inválido: ${s.type}`);
  for (const k of ['title', 'year', 'author_or_director', 'justification']) {
    if (!s[k]) err(id, `falta source.${k}`);
  }
  if (s.title) {
    const key = s.title.trim().toLowerCase();
    if (titles.has(key)) err(id, `la fuente "${s.title}" ya se usa en el delivery ${titles.get(key)}`);
    else titles.set(key, id);
  }
});

// Rangos de nivel contiguos y completos
let next = 1;
for (const [code, lv] of Object.entries(levels)) {
  if (lv.first_id !== next) errors.push(`${code} empieza en ${lv.first_id}; se esperaba ${next}`);
  if (lv.deliveries !== lv.last_id - lv.first_id + 1) errors.push(`${code}: el conteo de deliveries no coincide con su rango`);
  next = lv.last_id + 1;
}
if (next - 1 !== deliveries.length) errors.push(`Los rangos de nivel terminan en ${next - 1}, pero hay ${deliveries.length} deliveries`);

if (errors.length) {
  console.error(`❌ Roadmap con ${errors.length} problema(s):`);
  errors.forEach(e => console.error('  - ' + e));
  process.exit(1);
}
const byLevel = Object.entries(levels).map(([k, v]) => `${k}: ${v.deliveries}`).join(', ');
console.log(`✅ Roadmap válido: ${deliveries.length} deliveries (${byLevel}), ${titles.size} fuentes únicas.`);
