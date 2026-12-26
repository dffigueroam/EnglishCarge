#!/usr/bin/env node
// Busca palabras en todo el contenido de ChargeLearn y dice dónde están.
//
// Uso:   npm run buscar-palabra -- blurry bond "bring up"
//
// Revisa, por nivel: vocabulario (palabra y sus formas), phrasal verbs (base y formas),
// familias de palabras, Palabras exactas y las palabras obligatorias del roadmap
// (key_vocabulary) y los tiempos verbales (data/verb-tenses.json). Si la palabra no es una entrada pero aparece dentro de un
// ejemplo o definición en inglés, también lo avisa.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'PV', 'PE'];
const read = (rel) => {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/^\uFEFF/, '')); } catch (e) { return null; }
};
const norm = (s) => String(s == null ? '' : s).trim().toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ');

const words = process.argv.slice(2).map(norm).filter(Boolean);
if (!words.length) {
  console.log('Uso: npm run buscar-palabra -- palabra1 palabra2 "phrasal verb"');
  process.exit(1);
}

const roadmap = read('Contents/Planning/RoadMapContents.json') || { deliveries: [] };
const exactas = read('data/palabras-exactas.json');
const verbTenses = ((read('data/verb-tenses.json') || {}).verbs) || [];
const data = LEVELS.map((lv) => ({
  lv,
  vocab: ((read('data/vocabulary-data-' + lv + '.json') || {}).vocabulary) || [],
  phrasal: ((read('data/phrasal-data-' + lv + '.json') || {}).phrasal_verbs) || [],
  families: read('data/wordfamily/wordfamily-' + lv.toLowerCase() + '.json') || []
}));

let missing = 0;
words.forEach((w) => {
  const hits = [];
  const inText = new Set();
  const re = new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');

  data.forEach(({ lv, vocab, phrasal, families }) => {
    vocab.forEach((e) => {
      const forms = [e.word].concat(e.variants || []).map(norm);
      if (forms.includes(w)) {
        const ctx = (e.meanings || []).map((m) => m.context).filter(Boolean).join(', ');
        hits.push('📚 Vocabulario ' + lv + ': «' + e.word + '»' + (norm(e.word) !== w ? ' (forma de la palabra)' : '') + (ctx ? ' — usos: ' + ctx : ''));
      } else if (re.test(JSON.stringify([e.examples, (e.meanings || []).map((m) => m.definition_en)]))) inText.add('vocabulario ' + lv + ' («' + e.word + '»)');
    });
    phrasal.forEach((e) => {
      const forms = [e.base].concat(e.variants || []).map(norm);
      if (forms.includes(w)) hits.push('🔗 Phrasal verbs ' + lv + ': «' + e.base + '»');
    });
    (Array.isArray(families) ? families : []).forEach((f) => {
      const vals = ['root', 'noun', 'verb', 'adj', 'adv'].map((k) => norm(f[k]));
      if (vals.includes(w)) hits.push('🌳 Word family ' + lv + ': raíz «' + f.root + '»');
    });
  });

  ((exactas && exactas.groups) || []).forEach((g) => {
    if ((g.options || []).some((o) => norm(o.en) === w)) hits.push('🎯 Palabras exactas: «' + g.es + '» (lección ' + g.lesson + ')');
  });

  verbTenses.forEach((v) => {
    const forms = [v.present].concat(String(v.past || '').split('/'), String(v.participle || '').split('/')).map(norm);
    if (forms.includes(w)) hits.push('⏱️ Tiempos verbales: ' + v.present + ' – ' + v.past + ' – ' + v.participle + ' (' + (v.type === 'irregular' ? 'irregular' : 'regular') + ', ' + (v.levels || []).join(' ') + ')');
  });

  (roadmap.deliveries || []).forEach((d) => {
    if ((d.key_vocabulary || []).map(norm).includes(w)) hits.push('⭐ Obligatoria en el delivery #' + d.delivery_id + ' (' + d.level + '): ' + d.thematic_scope);
  });

  console.log('\n' + w);
  if (hits.length) hits.forEach((h) => console.log('  ' + h));
  else {
    missing++;
    console.log('  ❌ No está como entrada en ningún nivel.');
  }
  if (inText.size) console.log('  ℹ️  Aparece dentro de ejemplos o definiciones de: ' + Array.from(inText).slice(0, 5).join(', ') + (inText.size > 5 ? '…' : ''));
});

console.log('\n' + (words.length - missing) + ' de ' + words.length + ' encontradas.');
