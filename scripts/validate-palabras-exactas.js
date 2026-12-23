// validate-palabras-exactas.js
// Revisa data/palabras-exactas.json: "una palabra en español, varias en inglés".
// Uso: node scripts/validate-palabras-exactas.js   (o: npm run validar-palabras)
//
// Errores: menos de 100 grupos, palabra en español repetida, grupo con menos de 2
// opciones, campos vacíos, palabra inglesa repetida en un grupo, lección sin delivery PE.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^\uFEFF/, ''));
const data = read('data/palabras-exactas.json');
const roadmap = read('Contents/Planning/RoadMapContents.json');

const errors = [];
const peIds = new Set(roadmap.deliveries.filter((d) => d.level === 'PE').map((d) => d.delivery_id));
const groups = Array.isArray(data.groups) ? data.groups : [];
const seenEs = new Set();
const byLesson = {};

if (groups.length < 100) errors.push(`hay ${groups.length} grupos; se esperan al menos 100`);
if (data.metadata && data.metadata.total_groups !== groups.length) {
  errors.push(`metadata.total_groups dice ${data.metadata.total_groups}, hay ${groups.length}`);
}

groups.forEach((g, i) => {
  const where = `grupo ${i + 1}${g && g.es ? ' «' + g.es + '»' : ''}`;
  const es = String((g && g.es) || '').toLowerCase().trim();
  if (!es) errors.push(`${where}: falta "es"`);
  else if (seenEs.has(es)) errors.push(`${where}: la palabra en español está repetida`);
  seenEs.add(es);
  if (!peIds.has(g.delivery_id)) errors.push(`${where}: delivery_id ${g.delivery_id} no es un delivery PE del roadmap`);
  if (!(g.tip_es || '').trim()) errors.push(`${where}: falta "tip_es"`);
  const opts = Array.isArray(g.options) ? g.options : [];
  if (opts.length < 2) errors.push(`${where}: tiene ${opts.length} opción(es); se esperan al menos 2`);
  const seenEn = new Set();
  opts.forEach((o, j) => {
    ['en', 'use_es', 'example_en', 'example_es'].forEach((k) => {
      if (!String((o && o[k]) || '').trim()) errors.push(`${where}, opción ${j + 1}: falta "${k}"`);
    });
    const key = String((o && o.en) || '').toLowerCase().trim() + '|' + String((o && o.use_es) || '').trim();
    if (seenEn.has(key)) errors.push(`${where}: «${o.en}» está repetida con el mismo uso`);
    seenEn.add(key);
  });
  byLesson[g.delivery_id] = (byLesson[g.delivery_id] || 0) + 1;
});

peIds.forEach((id) => { if (!byLesson[id]) errors.push(`el delivery ${id} no tiene comparaciones`); });

if (errors.length) {
  errors.forEach((e) => console.error('❌ ' + e));
  console.error(`\n${errors.length} problema(s) en palabras-exactas.json.`);
  process.exit(1);
}
const words = groups.reduce((n, g) => n + g.options.length, 0);
console.log(`✅ Palabras exactas válidas: ${groups.length} palabras en español, ${words} usos en inglés, ${peIds.size} lecciones.`);
