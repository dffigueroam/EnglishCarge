// content-assistant.js
// 🧭 Asistente de contenido: roadmap → prompt → revisión → formulario.
// Flujo supervisado: la IA propone, el panel revisa y el autor aprueba.
// No llama a ninguna API: el autor copia el prompt, lo pega en Claude y
// pega aquí la respuesta.

(function () {
  'use strict';

  const ROADMAP_URL = 'Contents/Planning/RoadMapContents.json';
  const PROMPT_URL = 'Comandos/PROMPT_ChargeLearn.md';
  const STORE_KEY = 'chargelearn_assistant_v1';

  const STATUS = {
    pendiente: { icon: '⬜', label: 'Pendiente' },
    borrador: { icon: '📝', label: 'Borrador' },
    revisado: { icon: '✅', label: 'Revisado por el autor' },
    exportado: { icon: '📦', label: 'Exportado' }
  };
  const VOCAB_TYPES = ['Noun', 'Verb', 'Adjective', 'Adverb', 'Pronoun', 'Preposition', 'Phrasal Verbs', 'Modal',
    'Interrogative', 'Quantifier', 'Demonstrative', 'Article', 'Interjection', 'Expressions', 'Other'];

  // Qué debe traer cada sección del JSON (según PROMPT_ChargeLearn.md)
  const SECTIONS = {
    vocabulary: { label: 'Vocabulario', fields: ['word', 'type', 'meaning', 'origin', 'examples'] },
    phrasal_verbs: { label: 'Phrasal verbs', fields: ['phrase', 'example', 'meaning', 'context'] },
    grammar: { label: 'Gramática', fields: ['title', 'sentence', 'explanation'], min: 6, max: 8 },
    paragraph: { label: 'Fragmento', fields: ['title', 'text'], min: 1, max: 2 },
    modal_verbs: { label: 'Verbos modales', fields: ['modal', 'example', 'meaning', 'context'], min: 5, max: 7 },
    verb_tenses: { label: 'Tiempos verbales', fields: ['present', 'past', 'participle'], min: 8, max: 12 },
    conversation: { label: 'Conversación', fields: ['title', 'text'], min: 1, max: 2 },
    word_family: { label: 'Word family', fields: ['root', 'noun', 'verb', 'adjective', 'adverb', 'example'], min: 3, max: 4 },
    roots: { label: 'Raíces y afijos', fields: ['root', 'meaning_es', 'words'], min: 2, max: 4 }
  };
  // Raíces por nivel: [raíces, palabras por raíz] (functions/roots-section.js)
  const ROOTS_BY_LEVEL = (window.RootsSection && window.RootsSection.LEVEL_COUNTS) ||
    { A1: [2, 3], A2: [2, 4], B1: [3, 4], B2: [3, 5], C1: [4, 5], C2: [4, 6], C3: [4, 6], PV: [2, 4], PE: [2, 4] };

  let roadmap = null;
  let promptTemplate = '';
  const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3'];
  // Palabras y phrasal verbs de cada nivel según data/*.json: nivel → { vocab: Set, phrasal: Map(forma → base) }
  const levelData = {};
  let levelDataPromise = null;
  // Comparaciones del complemento "Palabras exactas" (PE): delivery_id → grupos
  let palabrasExactas = null;
  function loadPalabrasExactas() {
    if (palabrasExactas) return Promise.resolve(palabrasExactas);
    return fetch('data/palabras-exactas.json').then((x) => (x.ok ? x.json() : null)).catch(() => null).then((j) => {
      palabrasExactas = new Map();
      ((j && j.groups) || []).forEach((g) => {
        if (!palabrasExactas.has(g.delivery_id)) palabrasExactas.set(g.delivery_id, []);
        palabrasExactas.get(g.delivery_id).push(g);
      });
      return palabrasExactas;
    });
  }
  let parsedResponse = null;
  let lastReview = null;

  // ------------------------------------------------------------
  // Estado guardado en este navegador
  // ------------------------------------------------------------
  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const data = raw ? JSON.parse(raw) : {};
      return { deliveries: data.deliveries || {}, activeId: data.activeId || null };
    } catch (e) {
      return { deliveries: {}, activeId: null };
    }
  }
  function saveStore(store) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { console.warn('No se pudo guardar el progreso:', e); }
  }
  function getEntry(id) {
    return loadStore().deliveries[id] || { status: 'pendiente' };
  }
  function updateEntry(id, patch) {
    const store = loadStore();
    store.deliveries[id] = Object.assign({ status: 'pendiente' }, store.deliveries[id], patch, { updatedAt: new Date().toISOString() });
    saveStore(store);
  }
  function setActive(id) {
    const store = loadStore();
    store.activeId = id;
    saveStore(store);
  }

  // ------------------------------------------------------------
  // Utilidades
  // ------------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (v) => String(v == null ? '' : v).trim().toLowerCase();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function currentDelivery() {
    const id = Number($('caDelivery') && $('caDelivery').value);
    return roadmap ? roadmap.deliveries.find((d) => d.delivery_id === id) : null;
  }
  async function copyText(text, button) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    if (button) {
      const original = button.textContent;
      button.textContent = '✔ Copiado';
      setTimeout(() => { button.textContent = original; }, 1600);
    }
  }

  // ------------------------------------------------------------
  // Prompt
  // ------------------------------------------------------------
  // Palabras que el roadmap exige en un delivery (campo opcional key_vocabulary)
  function keyVocabulary(d) {
    return Array.isArray(d && d.key_vocabulary) ? d.key_vocabulary.map((w) => String(w || '').trim()).filter(Boolean) : [];
  }

  // Lección fusionada: gramática, modales, tiempos y largo del texto x1.5
  const MERGED_FACTOR = 1.5;
  function scaled(min, max, f) { return [Math.round(min * f), Math.round(max * f)]; }
  function mergedRanges() {
    const g = scaled(SECTIONS.grammar.min, SECTIONS.grammar.max, MERGED_FACTOR);
    const m = scaled(SECTIONS.modal_verbs.min, SECTIONS.modal_verbs.max, MERGED_FACTOR);
    const t = scaled(SECTIONS.verb_tenses.min, SECTIONS.verb_tenses.max, MERGED_FACTOR);
    const l = scaled(8, 12, MERGED_FACTOR);
    return { grammar: g.join('–'), modal_verbs: m.join('–'), verb_tenses: t.join('–'), lines: l.join('–'), g, m, t, l };
  }

  function buildPrompt(d) {
    const data = [
      'delivery_id          : ' + d.delivery_id,
      'level                : ' + d.level + (d.level === 'C3' ? ' (ruta profesional de especialización, requiere C1+)' : '') +
        (d.level === 'PV' ? ' (complemento Phrasal Verbs Mastery, requiere B1+; puede usar phrasal verbs de cualquier nivel si enseña usos, matices o contextos nuevos)' : '') +
        (d.level === 'PE' ? ' (complemento Palabras exactas, requiere A2+: una palabra en español y las palabras inglesas que la traducen según el uso)' : ''),
      'thematic_scope       : ' + d.thematic_scope,
      'thematic_scope_es    : ' + (d.thematic_scope_es || ''),
      'delivery_type        : ' + d.delivery_type,
      'vocab_count          : ' + d.vocab_count,
      'phrasal_count        : ' + d.phrasal_count,
      'source_type          : ' + d.source.type,
      'source_title         : ' + d.source.title,
      'source_year          : ' + d.source.year,
      'source_author        : ' + d.source.author_or_director,
      'source_justification : ' + d.source.justification,
      'price_cop            : ' + d.price_cop
    ].concat(d.merged ? [
      'merged               : true (lección fusionada: dos temas en una)',
      'merged_topics        : ' + (d.merged_topics || []).join(' | '),
      'merged_topics_es     : ' + (d.merged_topics_es || []).join(' | ')
    ] : []).join('\n');

    let text = promptTemplate.replace(/\r\n/g, '\n');
    // Quitar el encabezado para humanos (antes de la instrucción base)
    const baseIdx = text.indexOf('## ════════════════════════════════════════════════\n## 🔷');
    if (baseIdx > 0) text = text.slice(baseIdx);
    // Quitar secciones que son documentación, no instrucciones para la IA
    text = removeSection(text, 'CANTIDADES POR NIVEL');
    text = removeSection(text, '🗂️ ROADMAP');
    // Reemplazar el bloque de datos por los valores del delivery
    text = text.replace(/```\ndelivery_id[\s\S]*?```/, '```\n' + data + '\n```');
    // Quitar la línea de pie de página
    text = text.replace(/\n\*ChargeLearn English Mastery Roadmap[^\n]*\*\s*$/, '\n');

    const used = usedWordsForLevel(d.level, d.delivery_id);
    if (used.vocab.length) {
      text += '\n\n## Palabras ya usadas en otros deliveries de ' + d.level + ' (no las repitas)\n' + used.vocab.slice(0, 400).join(', ') + '\n';
    }
    if (used.phrasal.length) {
      text += '\n## Phrasal verbs ya usados en otros deliveries de ' + d.level + ' (no los repitas)\n' + used.phrasal.join(', ') + '\n';
    }
    if (d.merged) {
      const r = mergedRanges();
      text += '\n\n## Lección fusionada (dos temas en una)\n' +
        'Cubre los dos temas por igual y conéctalos entre sí, sin saturar: ' + (d.merged_topics || []).join(' + ') + '.\n' +
        'Usa estas cantidades en lugar de las normales: gramática ' + r.grammar + ' estructuras (la mitad de cada tema), modales ' + r.modal_verbs +
        ', tiempos verbales ' + r.verb_tenses + ', fragmento de ' + r.lines + ' oraciones y conversación de ' + r.lines + ' líneas. ' +
        'vocab_count y phrasal_count ya vienen aumentados.\n';
    }
    const key = keyVocabulary(d);
    if (key.length) {
      text += '\n\n## Palabras obligatorias de esta lección (inclúyelas en vocabulary, o en phrasal_verbs si son phrasal verbs, y úsalas en el fragmento o la conversación)\n' + key.join(', ') + '\n';
    }
    const comparaciones = d.level === 'PE' && palabrasExactas ? (palabrasExactas.get(d.delivery_id) || []) : [];
    if (comparaciones.length) {
      text += '\n\n## Comparaciones de esta lección (úsalas todas)\n' +
        'Cada línea es una palabra en español y las palabras inglesas que la traducen según el uso. ' +
        'Pon cada palabra inglesa en vocabulary (con su uso en meanings) y usa los ejemplos como base de grammar y conversation, cambiándolos si hace falta.\n';
      comparaciones.forEach((g) => {
        text += '- ' + g.es + ': ' + g.options.map((o) => o.en + ' = ' + o.use_es + ' («' + o.example_en + '»)').join(' | ') + '\n';
      });
    }
    const before = taughtBefore(d.level);
    if (before.phrasalBases.length) {
      text += '\n## Phrasal verbs que el estudiante ya aprendió en ' + before.levels.join(', ') +
        ' (no los uses como phrasal verbs nuevos; elige otros propios de ' + d.level + ')\n' + before.phrasalBases.join(', ') + '\n';
    }
    if (before.levels.length) {
      text += '\nEl vocabulario nuevo debe ser propio de ' + d.level + ': no enseñes como palabra nueva vocabulario básico de ' + before.levels.join(', ') + '.\n';
    }
    text += '\nResponde únicamente con el JSON, sin texto antes ni después.\n';
    return text;
  }
  function removeSection(text, titlePart) {
    const sep = '## ════════════════════════════════════════════════';
    const lines = text.split('\n');
    const out = [];
    let skipping = false;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i] === sep && lines[i + 1] && lines[i + 1].startsWith('## ') && lines[i + 2] === sep) {
        skipping = lines[i + 1].includes(titlePart);
        if (skipping) { i += 2; continue; }
      }
      if (!skipping) out.push(lines[i]);
    }
    return out.join('\n');
  }

  // ------------------------------------------------------------
  // Revisión de la respuesta
  // ------------------------------------------------------------
  function extractJson(raw) {
    let text = String(raw || '').replace(/^\uFEFF/, '').trim();
    const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) text = fence[1].trim();
    const first = text.indexOf('{');
    const last = text.lastIndexOf('}');
    if (first === -1 || last === -1) throw new Error('No encontré un objeto JSON en la respuesta.');
    return JSON.parse(text.slice(first, last + 1));
  }

  // Carga en segundo plano el vocabulario y los phrasal verbs de todos los niveles
  function loadLevelData() {
    if (levelDataPromise) return levelDataPromise;
    const get = (url) => fetch(url).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    levelDataPromise = Promise.all(LEVEL_ORDER.map((lv) => Promise.all([
      get('data/vocabulary-data-' + lv + '.json'),
      get('data/phrasal-data-' + lv + '.json')
    ]).then(([v, p]) => {
      const vocab = new Set();
      ((v && v.vocabulary) || []).forEach((e) => { const w = norm(e && e.word); if (w) vocab.add(w); });
      const phrasal = new Map();
      ((p && p.phrasal_verbs) || []).forEach((e) => {
        const base = norm(e && e.base);
        if (!base) return;
        [base, ...((e && e.variants) || [])].forEach((f) => { const k = norm(f); if (k && !phrasal.has(k)) phrasal.set(k, base); });
      });
      levelData[lv] = { vocab, phrasal };
    })));
    return levelDataPromise;
  }

  // Lo que ya se enseñó en los niveles anteriores: archivos de datos + deliveries hechos.
  // A C3 (ruta profesional) se llega desde C1, así que no se compara con C2.
  function taughtBefore(level) {
    const idx = LEVEL_ORDER.indexOf(level);
    const lower = LEVEL_ORDER.slice(0, Math.max(idx, 0)).filter((lv) => !(level === 'C3' && lv === 'C2'));
    const vocab = new Map();   // palabra → "A1" o "#12"
    const phrasal = new Map(); // forma → { base, where }
    lower.forEach((lv) => {
      const ld = levelData[lv];
      if (!ld) return;
      ld.vocab.forEach((w) => { if (!vocab.has(w)) vocab.set(w, lv); });
      ld.phrasal.forEach((base, f) => { if (!phrasal.has(f)) phrasal.set(f, { base, where: lv }); });
    });
    if (roadmap) {
      const store = loadStore();
      roadmap.deliveries.forEach((d) => {
        if (!lower.includes(d.level)) return;
        const e = store.deliveries[d.delivery_id];
        if (!e || e.status === 'pendiente') return;
        (e.vocab || []).forEach((w) => { const k = norm(w); if (k && !vocab.has(k)) vocab.set(k, '#' + d.delivery_id); });
        (e.phrasal || []).forEach((w) => { const k = norm(w); if (k && !phrasal.has(k)) phrasal.set(k, { base: k, where: '#' + d.delivery_id }); });
      });
    }
    const phrasalBases = [...new Set([...phrasal.values()].map((x) => x.base))];
    return { vocab, phrasal, phrasalBases, levels: lower };
  }

  function usedWordsForLevel(level, exceptId) {
    const store = loadStore();
    const vocab = new Map();
    const phrasal = new Map();
    if (!roadmap) return { vocab: [], phrasal: [], vocabMap: vocab, phrasalMap: phrasal };
    roadmap.deliveries.forEach((d) => {
      if (d.level !== level || d.delivery_id === exceptId) return;
      const e = store.deliveries[d.delivery_id];
      if (!e || e.status === 'pendiente') return;
      (e.vocab || []).forEach((w) => vocab.set(w, d.delivery_id));
      (e.phrasal || []).forEach((w) => phrasal.set(w, d.delivery_id));
    });
    return { vocab: [...vocab.keys()], phrasal: [...phrasal.keys()], vocabMap: vocab, phrasalMap: phrasal };
  }

  function review(json, d) {
    const errors = [];   // impiden cargar
    const warnings = []; // se pueden cargar, pero hay que mirarlas
    const oks = [];
    const fixes = [];    // frases para el mensaje de corrección

    if (!json.metadata || !json.metadata.theme) {
      warnings.push('No trae metadata.theme; se usará el tema del roadmap.');
    }
    if (json.metadata && json.metadata.level && json.metadata.level !== d.level) {
      warnings.push('metadata.level dice ' + esc(json.metadata.level) + ', pero el roadmap dice ' + d.level + '.');
      fixes.push('metadata.level debe ser "' + d.level + '".');
    }

    Object.entries(SECTIONS).forEach(([key, spec]) => {
      const list = json[key];
      if (!Array.isArray(list)) {
        if (key === 'roots') {
          // Sección nueva (dic 2026): las respuestas anteriores no la traen
          warnings.push('Falta la sección <b>' + spec.label + '</b> (<code>roots</code>).');
          fixes.push('Falta la sección "roots" (raíces y afijos).');
          return;
        }
        errors.push('Falta la sección <b>' + spec.label + '</b> (<code>' + key + '</code>).');
        fixes.push('Falta la sección "' + key + '".');
        return;
      }
      let min = spec.min, max = spec.max;
      if (key === 'vocabulary') { min = d.vocab_count - 1; max = d.vocab_count + 1; }
      if (key === 'phrasal_verbs') { min = Math.max(d.phrasal_count - 1, 0); max = d.phrasal_count + 1; }
      if (key === 'roots') { const rc = ROOTS_BY_LEVEL[d.level] || [3, 4]; min = rc[0]; max = rc[0] + 1; }
      if (d.merged && (key === 'grammar' || key === 'modal_verbs' || key === 'verb_tenses')) {
        const mr = mergedRanges(); [min, max] = key === 'grammar' ? mr.g : key === 'modal_verbs' ? mr.m : mr.t;
      }
      const n = list.length;
      const target = key === 'vocabulary' ? d.vocab_count : key === 'phrasal_verbs' ? d.phrasal_count : (min + '–' + max);
      if (n < min || n > max) {
        const msg = spec.label + ': trae ' + n + ', se esperan ' + target + '.';
        (n === 0 ? errors : warnings).push(msg);
        fixes.push('"' + key + '" debe tener ' + target + ' elementos y tiene ' + n + '.');
      } else {
        oks.push(spec.label + ': ' + n + (typeof target === 'number' ? ' de ' + target : ''));
      }
      // Campos vacíos
      list.forEach((item, i) => {
        const missing = spec.fields.filter((f) => {
          const v = item && item[f];
          return Array.isArray(v) ? v.filter((x) => String(x).trim()).length === 0 : !String(v == null ? '' : v).trim();
        });
        if (missing.length) {
          const name = item && (item.word || item.phrase || item.modal || item.present || item.root || item.title) || ('#' + (i + 1));
          warnings.push(spec.label + ' «' + esc(name) + '»: falta ' + missing.join(', ') + '.');
          fixes.push('En "' + key + '", el elemento "' + name + '" no tiene: ' + missing.join(', ') + '.');
        }
      });
    });

    // Palabras por raíz
    (Array.isArray(json.roots) ? json.roots : []).forEach((r) => {
      const need = (ROOTS_BY_LEVEL[d.level] || [3, 4])[1];
      const n = Array.isArray(r && r.words) ? r.words.length : 0;
      if (n < need - 1) {
        warnings.push('Raíz «' + esc(r && r.root) + '»: trae ' + n + ' palabras, se piden ' + need + '.');
        fixes.push('La raíz "' + (r && r.root) + '" debe tener ' + need + ' palabras y tiene ' + n + '.');
      }
      (Array.isArray(r && r.words) ? r.words : []).forEach((w) => {
        const miss = ['word', 'parts', 'meaning_es', 'example'].filter((f) => !String((w && w[f]) || '').trim());
        if (miss.length) {
          warnings.push('Raíz «' + esc(r.root) + '», palabra «' + esc(w && w.word) + '»: falta ' + miss.join(', ') + '.');
          fixes.push('En "roots", la palabra "' + ((w && w.word) || '') + '" de la raíz "' + r.root + '" no tiene: ' + miss.join(', ') + '.');
        }
      });
    });

    // Largo del fragmento y de la conversación: 8–12 (x1.5 en lecciones fusionadas)
    const [lmin, lmax] = d.merged ? mergedRanges().l : [8, 12];
    (Array.isArray(json.paragraph) ? json.paragraph : []).forEach((p) => {
      const text = String((p && p.text) || '').trim();
      if (!text) return;
      const sentences = (text.match(/[^.!?]+[.!?]+/g) || [text]).filter((s) => s.trim().length > 1).length;
      if (sentences < lmin || sentences > lmax) {
        warnings.push('Fragmento «' + esc(p.title || '') + '»: tiene ' + sentences + ' oraciones, se piden ' + lmin + ' a ' + lmax + '.');
        fixes.push('El fragmento "' + (p.title || '') + '" debe tener ' + lmin + ' a ' + lmax + ' oraciones y tiene ' + sentences + '.');
      }
    });
    (Array.isArray(json.conversation) ? json.conversation : []).forEach((c) => {
      const text = String((c && c.text) || '').trim();
      if (!text) return;
      const lines = text.split(/\n+/).filter((l) => l.trim()).length;
      if (lines < lmin || lines > lmax) {
        warnings.push('Conversación «' + esc(c.title || '') + '»: tiene ' + lines + ' líneas, se piden ' + lmin + ' a ' + lmax + ' (una por turno).');
        fixes.push('La conversación "' + (c.title || '') + '" debe tener ' + lmin + ' a ' + lmax + ' líneas, una por turno, y tiene ' + lines + '.');
      }
    });

    // Tipos de vocabulario y ejemplos
    (json.vocabulary || []).forEach((v) => {
      if (v && v.type && !VOCAB_TYPES.includes(v.type)) {
        warnings.push('Vocabulario «' + esc(v.word) + '»: el tipo «' + esc(v.type) + '» no existe en el formulario; se cargará como Other.');
        fixes.push('El tipo de "' + v.word + '" debe ser uno de: ' + VOCAB_TYPES.join(', ') + '.');
      }
      if (v && Array.isArray(v.examples) && v.examples.length < 2) {
        warnings.push('Vocabulario «' + esc(v.word) + '»: trae ' + v.examples.length + ' ejemplo(s), se piden 2.');
        fixes.push('"' + v.word + '" debe tener 2 ejemplos.');
      }
    });

    // Repetidas dentro del mismo JSON
    const dupInside = (arr, field) => {
      const seen = new Set(), dups = new Set();
      (arr || []).forEach((x) => { const k = norm(x && x[field]); if (!k) return; if (seen.has(k)) dups.add(k); seen.add(k); });
      return [...dups];
    };
    const vd = dupInside(json.vocabulary, 'word');
    if (vd.length) { warnings.push('Palabras repetidas en este delivery: ' + vd.map(esc).join(', ') + '.'); fixes.push('No repitas estas palabras: ' + vd.join(', ') + '.'); }
    const pd = dupInside(json.phrasal_verbs, 'phrase');
    if (pd.length) { warnings.push('Phrasal verbs repetidos: ' + pd.map(esc).join(', ') + '.'); fixes.push('No repitas estos phrasal verbs: ' + pd.join(', ') + '.'); }

    // Ya usadas en otros deliveries del nivel
    const used = usedWordsForLevel(d.level, d.delivery_id);
    const repV = (json.vocabulary || []).map((v) => norm(v && v.word)).filter((w) => w && used.vocabMap.has(w));
    if (repV.length) {
      warnings.push('Ya usadas en otros deliveries de ' + d.level + ': ' + repV.map((w) => esc(w) + ' (#' + used.vocabMap.get(w) + ')').join(', ') + '.');
      fixes.push('Cambia estas palabras porque ya se usaron en otros deliveries del nivel: ' + repV.join(', ') + '.');
    }
    const repP = (json.phrasal_verbs || []).map((v) => norm(v && v.phrase)).filter((w) => w && used.phrasalMap.has(w));
    if (repP.length) {
      warnings.push('Phrasal verbs ya usados en ' + d.level + ': ' + repP.map((w) => esc(w) + ' (#' + used.phrasalMap.get(w) + ')').join(', ') + '.');
      fixes.push('Cambia estos phrasal verbs porque ya se usaron: ' + repP.join(', ') + '.');
    }
    if (!repV.length && !repP.length) oks.push('Sin palabras repetidas de otros deliveries de ' + d.level);

    // Palabras obligatorias del roadmap
    const key = keyVocabulary(d);
    if (key.length) {
      const have = new Set((json.vocabulary || []).map((v) => norm(v && v.word))
        .concat((json.phrasal_verbs || []).map((v) => norm(v && (v.phrase || v.phrasal || v.word || v.base)))));
      const missingKey = key.filter((w) => !have.has(norm(w)));
      if (missingKey.length) {
        warnings.push('Faltan palabras obligatorias de este delivery: ' + missingKey.map(esc).join(', ') + '.');
        fixes.push('Agrega estas palabras obligatorias (en vocabulary, o en phrasal_verbs si son phrasal verbs) y úsalas en el fragmento o la conversación: ' + missingKey.join(', ') + '.');
      } else oks.push('Incluye las palabras obligatorias: ' + key.map(esc).join(', '));
    }

    // Ya enseñadas en niveles anteriores (aviso: se puede cargar igual)
    const before = taughtBefore(d.level);
    if (before.levels.length) {
      const lowV = (json.vocabulary || []).map((v) => norm(v && v.word)).filter((w) => w && before.vocab.has(w) && !repV.includes(w));
      if (lowV.length) {
        warnings.push('Ya se enseñan en niveles anteriores: ' + lowV.map((w) => esc(w) + ' (' + before.vocab.get(w) + ')').join(', ') + '.');
        fixes.push('Cambia estas palabras porque ya se enseñan en niveles anteriores; usa vocabulario propio de ' + d.level + ': ' + lowV.join(', ') + '.');
      }
      const lowP = (json.phrasal_verbs || []).map((v) => norm(v && v.phrase)).filter((w) => w && before.phrasal.has(w) && !repP.includes(w));
      if (lowP.length) {
        warnings.push('Phrasal verbs de niveles anteriores: ' + lowP.map((w) => esc(w) + ' (' + before.phrasal.get(w).where + ')').join(', ') + '.');
        fixes.push('Cambia estos phrasal verbs porque ya se enseñan en niveles anteriores; usa otros propios de ' + d.level + ': ' + lowP.join(', ') + '.');
      }
      if (!lowV.length && !lowP.length) oks.push('Nada repetido de ' + before.levels.join(', '));
    }

    const correction = fixes.length
      ? 'Revisé el JSON y hay que corregir lo siguiente:\n- ' + fixes.join('\n- ') +
        '\n\nRecuerda: el diálogo y el fragmento deben ser originales, sin copiar texto de "' + d.source.title + '".' +
        '\nDevuelve el JSON completo corregido, sin texto antes ni después.'
      : '';
    return { errors, warnings, oks, correction };
  }

  function renderReview(result) {
    const box = $('caReview');
    const li = (cls, icon, html) => '<li class="' + cls + '">' + icon + ' ' + html + '</li>';
    box.innerHTML = '<ul class="ca-review-list">' +
      result.errors.map((m) => li('ca-err', '❌', m)).join('') +
      result.warnings.map((m) => li('ca-warn', '⚠️', m)).join('') +
      result.oks.map((m) => li('ca-ok', '✅', esc(m))).join('') +
      '</ul>' +
      '<p class="ca-hint">El panel revisa estructura, cantidades y repeticiones. Que el diálogo sea original y que los significados sean correctos lo confirmas tú en el paso 4.</p>';
    box.style.display = '';
    $('caCopyFix').style.display = result.correction ? '' : 'none';
    $('caLoad').disabled = result.errors.length > 0;
    $('caLoad').title = result.errors.length ? 'Corrige primero los errores marcados con ❌' : '';
  }

  // ------------------------------------------------------------
  // Cargar al formulario (usa los mismos botones "Agregar" del index)
  // ------------------------------------------------------------
  function setVal(id, value) {
    const el = $(id);
    if (el) el.value = value == null ? '' : String(value);
  }
  function press(id) {
    const btn = $(id);
    if (!btn) return;
    const wasDisabled = btn.disabled;
    btn.disabled = false;
    try { btn.click(); } finally { btn.disabled = wasDisabled; }
  }
  async function waitForVocabReady(timeoutMs) {
    const start = Date.now();
    await sleep(50);
    while (Date.now() - start < timeoutMs) {
      const btn = $('btnAddVocab');
      if (btn && !btn.disabled) return true;
      await sleep(100);
    }
    return false;
  }
  function formHasContent() {
    return ['vocabList', 'phraseList', 'grammarList', 'paragraphList', 'modalList', 'tenseList', 'conversationList', 'wfList', 'rootsList']
      .some((id) => $(id) && $(id).querySelector('.item'));
  }
  const asText = (v) => Array.isArray(v) ? v.join('\n') : (v == null ? '' : String(v));

  async function loadIntoForm(json, d) {
    // 1. Información general
    const levelSel = $('level');
    if (levelSel && levelSel.value !== d.level) {
      levelSel.value = d.level;
      levelSel.dispatchEvent(new Event('change'));
    }
    const meta = json.metadata || {};
    setVal('themeTitle', meta.theme || d.thematic_scope);
    if ($('themeTitle')) $('themeTitle').dispatchEvent(new Event('input'));
    setVal('themeDescription', meta.description || '');
    setVal('deliveryNumber', d.delivery_id);

    // Vaciar las listas del formulario
    ['vocabList', 'phraseList', 'grammarList', 'paragraphList', 'modalList', 'tenseList', 'conversationList', 'wfList', 'rootsList']
      .forEach((id) => { if ($(id)) $(id).innerHTML = ''; });
    window.vocabItems = [];
    window.phrases = [];

    await waitForVocabReady(8000);
    const titles = json.section_titles || {};

    // 2. Vocabulario
    (json.vocabulary || []).forEach((v) => {
      setVal('v_word', v.word);
      setVal('v_type', VOCAB_TYPES.includes(v.type) ? v.type : 'Other');
      setVal('v_meaning', v.meaning);
      setVal('v_origin', v.origin);
      setVal('v_examples', asText(v.examples));
      press('btnAddVocab');
    });
    // 3. Phrasal verbs
    (json.phrasal_verbs || []).forEach((p) => {
      setVal('p_phrase', p.phrase); setVal('p_example', asText(p.example));
      setVal('p_meaning', p.meaning); setVal('p_context', p.context);
      press('btnAddPhrase');
    });
    // 4. Gramática (cada estructura con su subtítulo)
    (json.grammar || []).forEach((g) => {
      setVal('g_title', g.title || titles.grammar || '');
      setVal('g_sentence', g.sentence); setVal('g_explanation', g.explanation); setVal('g_elements', '');
      press('btnTokenGrammar'); press('btnAddGrammar');
    });
    setVal('g_title', titles.grammar || '');
    // 5. Fragmento
    (json.paragraph || []).forEach((p) => {
      setVal('paragraph_title', p.title || titles.paragraph || '');
      setVal('paragraphInput', asText(p.text));
      press('btnTokenParagraph'); press('btnAddParagraph');
    });
    // 6. Modales
    (json.modal_verbs || []).forEach((m) => {
      setVal('m_modal', m.modal); setVal('m_example', asText(m.example));
      setVal('m_meaning', m.meaning); setVal('m_context', m.context);
      press('btnAddModal');
    });
    // 7. Tiempos verbales
    (json.verb_tenses || []).forEach((t) => {
      setVal('t_present', t.present); setVal('t_past', t.past); setVal('t_participle', t.participle);
      press('btnAddTense');
    });
    // 8. Conversación
    (json.conversation || []).forEach((c) => {
      setVal('conversation_title', c.title || titles.conversation || '');
      setVal('conversationInput', asText(c.text));
      press('btnTokenConversation'); press('btnAddConversation');
    });
    // 9. Word family
    (json.word_family || []).forEach((w) => {
      setVal('wf_root', w.root);
      setVal('wf_noun', w.noun); setVal('wf_noun_ctx', w.noun_context); setVal('wf_noun_mean', w.noun_meaning);
      setVal('wf_verb', w.verb); setVal('wf_verb_ctx', w.verb_context); setVal('wf_verb_mean', w.verb_meaning);
      setVal('wf_adj', w.adjective); setVal('wf_adj_ctx', w.adj_context); setVal('wf_adj_mean', w.adj_meaning);
      setVal('wf_adv', w.adverb); setVal('wf_adv_ctx', w.adv_context); setVal('wf_adv_mean', w.adv_meaning);
      setVal('wf_example', w.example);
      press('btnAddWF');
    });
    // 9b. Raíces y afijos
    if (window.RootsSection) window.RootsSection.setItems(json.roots || []);

    const count = (id) => ($(id) ? $(id).querySelectorAll('.item').length : 0);
    return {
      vocab: count('vocabList'), phrasal: count('phraseList'), grammar: count('grammarList'),
      paragraph: count('paragraphList'), modal: count('modalList'), tenses: count('tenseList'),
      conversation: count('conversationList'), wf: count('wfList'), roots: count('rootsList')
    };
  }

  // ------------------------------------------------------------
  // Interfaz
  // ------------------------------------------------------------
  function panelHtml() {
    return '' +
      '<details class="section ca-panel" id="contentAssistantPanel" open>' +
      '<summary><h2>🧭 Asistente de contenido</h2><span class="ca-sub">roadmap → prompt → revisión → formulario · tú apruebas cada delivery</span></summary>' +
      '<div id="caProgress" class="ca-progress"></div>' +

      '<div class="ca-step"><div class="ca-step-title">1. Elige el delivery</div>' +
      '<div class="ca-row">' +
      '<select id="caLevel" title="Filtrar por nivel"></select>' +
      '<select id="caStatusFilter" title="Filtrar por estado"><option value="">Todos los estados</option>' +
      Object.entries(STATUS).map(([k, s]) => '<option value="' + k + '">' + s.icon + ' ' + s.label + '</option>').join('') + '</select>' +
      '<select id="caDelivery" class="ca-grow"></select>' +
      '</div><div id="caInfo" class="ca-info"></div></div>' +

      '<div class="ca-step"><div class="ca-step-title">2. Copia el prompt y pégalo en Claude</div>' +
      '<div class="ca-row"><button type="button" id="caCopyPrompt">📋 Copiar prompt</button>' +
      '<button type="button" id="caTogglePrompt" class="ca-secondary">👁 Ver prompt</button></div>' +
      '<textarea id="caPrompt" class="ca-prompt" readonly style="display:none"></textarea></div>' +

      '<div class="ca-step"><div class="ca-step-title">3. Pega la respuesta de Claude y revísala</div>' +
      '<textarea id="caResponse" class="ca-response" placeholder="Pega aquí el JSON que te devolvió Claude…"></textarea>' +
      '<div class="ca-row"><button type="button" id="caReviewBtn">🔍 Revisar respuesta</button>' +
      '<button type="button" id="caCopyFix" class="ca-secondary" style="display:none">📋 Copiar mensaje de corrección</button>' +
      '<button type="button" id="caLoad" disabled>⬇ Cargar al formulario</button></div>' +
      '<div id="caReview" class="ca-review" style="display:none"></div></div>' +

      '<div class="ca-step"><div class="ca-step-title">4. Revisa en el formulario y aprueba</div>' +
      '<p class="ca-hint">Corrige lo que quieras en las secciones de abajo, guarda con <b>📁 Guardar Archivo</b> y marca lo que revisaste:</p>' +
      '<label class="ca-check"><input type="checkbox" class="ca-approve"> Revisé el vocabulario, los significados y los orígenes</label>' +
      '<label class="ca-check"><input type="checkbox" class="ca-approve"> Revisé la gramática, los ejemplos y los demás ítems</label>' +
      '<label class="ca-check"><input type="checkbox" class="ca-approve"> El fragmento y el diálogo son originales (no copiados de la obra)</label>' +
      '<div class="ca-row"><button type="button" id="caApprove" disabled>✅ Marcar como revisado</button>' +
      '<button type="button" id="caReset" class="ca-secondary">↩ Volver a pendiente</button>' +
      '<span id="caStatusNow" class="ca-status-now"></span></div>' +
      '<p class="ca-hint">Mientras este delivery esté activo, <b>Generar y Guardar</b> solo exporta si está marcado como revisado.</p></div>' +

      '<div class="ca-row ca-backup"><button type="button" id="caBackup" class="ca-secondary">💾 Respaldar progreso</button>' +
      '<button type="button" id="caRestore" class="ca-secondary">📂 Restaurar progreso</button>' +
      '<input type="file" id="caRestoreFile" accept=".json,application/json" style="display:none">' +
      '<span class="ca-hint">El progreso se guarda en este navegador; respáldalo de vez en cuando.</span></div>' +
      '</details>';
  }

  function renderProgress() {
    if (!roadmap) return;
    const store = loadStore();
    const counts = { pendiente: 0, borrador: 0, revisado: 0, exportado: 0 };
    roadmap.deliveries.forEach((d) => { counts[(store.deliveries[d.delivery_id] || {}).status || 'pendiente']++; });
    const total = roadmap.deliveries.length;
    const pct = (k) => (counts[k] / total * 100).toFixed(2) + '%';
    $('caProgress').innerHTML =
      '<div class="ca-bar"><span class="ca-bar-exp" style="width:' + pct('exportado') + '"></span>' +
      '<span class="ca-bar-rev" style="width:' + pct('revisado') + '"></span>' +
      '<span class="ca-bar-draft" style="width:' + pct('borrador') + '"></span></div>' +
      '<div class="ca-legend">' + Object.entries(STATUS).map(([k, s]) => s.icon + ' ' + s.label + ': <b>' + counts[k] + '</b>').join(' · ') +
      ' · Total: <b>' + total + '</b></div>';
  }

  function renderDeliveryOptions(keepId) {
    const level = $('caLevel').value;
    const status = $('caStatusFilter').value;
    const store = loadStore();
    const sel = $('caDelivery');
    const list = roadmap.deliveries.filter((d) => (!level || d.level === level) &&
      (!status || ((store.deliveries[d.delivery_id] || {}).status || 'pendiente') === status));
    sel.innerHTML = list.map((d) => {
      const st = STATUS[(store.deliveries[d.delivery_id] || {}).status || 'pendiente'];
      return '<option value="' + d.delivery_id + '">' + st.icon + ' ' + d.delivery_id + ' · ' + d.level + ' · ' + esc(d.thematic_scope) + '</option>';
    }).join('') || '<option value="">(ningún delivery con este filtro)</option>';
    if (keepId && list.some((d) => d.delivery_id === Number(keepId))) sel.value = String(keepId);
    onDeliveryChange();
  }

  let shownId = null;
  function onDeliveryChange() {
    const d = currentDelivery();
    // Si sigue el mismo delivery (por ejemplo, al refrescar la lista), solo
    // se actualiza el estado: no se borra la revisión ni la respuesta.
    if (d && d.delivery_id === shownId) {
      renderStatusNow(getEntry(d.delivery_id).status);
      return;
    }
    shownId = d ? d.delivery_id : null;
    parsedResponse = null;
    lastReview = null;
    $('caReview').style.display = 'none';
    $('caCopyFix').style.display = 'none';
    $('caLoad').disabled = true;
    document.querySelectorAll('.ca-approve').forEach((c) => { c.checked = false; });
    $('caApprove').disabled = true;
    if (!d) { $('caInfo').innerHTML = ''; $('caPrompt').value = ''; return; }
    setActive(d.delivery_id);
    const e = getEntry(d.delivery_id);
    const s = d.source;
    $('caInfo').innerHTML =
      '<div><b>#' + d.delivery_id + ' · ' + esc(d.thematic_scope) + '</b>' + (d.thematic_scope_es ? ' <span class="ca-sub">(' + esc(d.thematic_scope_es) + ')</span>' : '') + '</div>' +
      '<div>Nivel <b>' + d.level + '</b>' + (d.track === 'specialization' ? ' (ruta profesional)' : '') +
      ' · Tipo <b>' + d.delivery_type + '</b> · Vocabulario <b>' + d.vocab_count + '</b> · Phrasal verbs <b>' + d.phrasal_count + '</b>' +
      ' · Precio <b>$' + Number(d.price_cop).toLocaleString('es-CO') + '</b></div>' +
      '<div>Inspirado en: <i>' + esc(s.title) + '</i> (' + (s.type === 'movie' ? 'película' : 'libro') + ', ' + s.year + ', ' + esc(s.author_or_director) + ') — ' + esc(s.justification) + '</div>';
    $('caPrompt').value = buildPrompt(d);
    renderStatusNow(e.status);
  }

  function renderStatusNow(status) {
    const s = STATUS[status || 'pendiente'];
    $('caStatusNow').textContent = 'Estado: ' + s.icon + ' ' + s.label;
  }

  function refreshAll() {
    const keep = $('caDelivery').value;
    renderProgress();
    renderDeliveryOptions(keep);
  }

  function bindEvents() {
    $('caLevel').addEventListener('change', () => renderDeliveryOptions());
    $('caStatusFilter').addEventListener('change', () => renderDeliveryOptions());
    $('caDelivery').addEventListener('change', onDeliveryChange);
    $('caCopyPrompt').addEventListener('click', (ev) => { const d = currentDelivery(); if (d) copyText(buildPrompt(d), ev.currentTarget); });
    $('caTogglePrompt').addEventListener('click', () => {
      const ta = $('caPrompt');
      ta.style.display = ta.style.display === 'none' ? '' : 'none';
    });
    $('caReviewBtn').addEventListener('click', () => {
      const d = currentDelivery();
      if (!d) return;
      try {
        parsedResponse = extractJson($('caResponse').value);
      } catch (err) {
        parsedResponse = null;
        lastReview = { errors: ['La respuesta no es un JSON válido: ' + esc(err.message)], warnings: [], oks: [],
          correction: 'Tu respuesta no es un JSON válido (' + err.message + '). Devuelve solo el JSON completo, sin texto antes ni después.' };
        renderReview(lastReview);
        return;
      }
      lastReview = review(parsedResponse, d);
      renderReview(lastReview);
    });
    $('caCopyFix').addEventListener('click', (ev) => { if (lastReview && lastReview.correction) copyText(lastReview.correction, ev.currentTarget); });
    $('caLoad').addEventListener('click', async () => {
      const d = currentDelivery();
      if (!d || !parsedResponse) return;
      if (formHasContent() && !confirm('El formulario ya tiene contenido. Cargar este delivery lo reemplaza. ¿Continuar?\n\nSi quieres conservar lo actual, cancela y usa primero "📁 Guardar Archivo".')) return;
      $('caLoad').disabled = true;
      $('caLoad').textContent = '⏳ Cargando…';
      try {
        const c = await loadIntoForm(parsedResponse, d);
        updateEntry(d.delivery_id, {
          status: 'borrador',
          vocab: (parsedResponse.vocabulary || []).map((v) => norm(v && v.word)).filter(Boolean),
          phrasal: (parsedResponse.phrasal_verbs || []).map((p) => norm(p && p.phrase)).filter(Boolean)
        });
        refreshAll();
        $('caReview').insertAdjacentHTML('beforeend', '<p class="ca-loaded">⬇ Cargado al formulario: ' + c.vocab + ' palabras, ' + c.phrasal +
          ' phrasal verbs, ' + c.grammar + ' de gramática, ' + c.paragraph + ' fragmento(s), ' + c.modal + ' modales, ' + c.tenses +
          ' tiempos verbales, ' + c.conversation + ' conversación(es), ' + c.wf + ' word families, ' + c.roots + ' raíces. Revisa las secciones de abajo.</p>');
      } catch (err) {
        console.error(err);
        alert('No se pudo cargar al formulario: ' + err.message);
      } finally {
        $('caLoad').textContent = '⬇ Cargar al formulario';
        $('caLoad').disabled = !parsedResponse || (lastReview && lastReview.errors.length > 0);
      }
    });
    document.querySelectorAll('.ca-approve').forEach((c) => c.addEventListener('change', () => {
      $('caApprove').disabled = ![...document.querySelectorAll('.ca-approve')].every((x) => x.checked);
    }));
    $('caApprove').addEventListener('click', () => {
      const d = currentDelivery();
      if (!d) return;
      const e = getEntry(d.delivery_id);
      if (e.status === 'pendiente' && !formHasContent()) {
        alert('Carga primero el contenido de este delivery al formulario.');
        return;
      }
      updateEntry(d.delivery_id, { status: 'revisado', approvedAt: new Date().toISOString() });
      refreshAll();
      // Revalidar el botón "Generar y Guardar" (depende del campo Tema)
      if ($('themeTitle')) $('themeTitle').dispatchEvent(new Event('input'));
    });
    $('caReset').addEventListener('click', () => {
      const d = currentDelivery();
      if (!d || !confirm('¿Volver el delivery #' + d.delivery_id + ' a Pendiente? Sus palabras dejan de contar como usadas.')) return;
      updateEntry(d.delivery_id, { status: 'pendiente', vocab: [], phrasal: [] });
      refreshAll();
    });
    $('caBackup').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(loadStore(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'progreso_asistente_' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $('caRestore').addEventListener('click', () => { $('caRestoreFile').value = ''; $('caRestoreFile').click(); });
    $('caRestoreFile').addEventListener('change', async (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!data || typeof data.deliveries !== 'object') throw new Error('no es un respaldo del asistente');
        if (!confirm('Esto reemplaza el progreso guardado en este navegador. ¿Continuar?')) return;
        saveStore({ deliveries: data.deliveries, activeId: data.activeId || null });
        refreshAll();
      } catch (err) {
        alert('No se pudo restaurar: ' + err.message);
      }
    });
  }

  // Exportar solo si el delivery activo está revisado
  function guardExport() {
    const original = window.exportContent;
    if (typeof original !== 'function' || original.__caWrapped) return;
    const wrapped = async function (options) {
      const d = currentDelivery();
      const theme = ($('themeTitle') && $('themeTitle').value.trim()) || '';
      const active = d && getEntry(d.delivery_id);
      const assistantInUse = active && active.status !== 'pendiente';
      if (assistantInUse && !['revisado', 'exportado'].includes(active.status)) {
        alert('⚠ El delivery #' + d.delivery_id + ' todavía no está marcado como revisado.\n\nRevísalo en el formulario y márcalo en el paso 4 del Asistente de contenido antes de exportar.');
        return false;
      }
      const result = await original.call(this, options);
      const ready = theme && $('recipientName') && $('recipientName').value.trim() && $('recipientEmail') && $('recipientEmail').value.trim();
      if (assistantInUse && ready && result !== false) {
        updateEntry(d.delivery_id, { status: 'exportado', exportedAt: new Date().toISOString() });
        refreshAll();
      }
      return result;
    };
    wrapped.__caWrapped = true;
    window.exportContent = wrapped;
  }

  async function init() {
    const anchor = $('contentAssistant');
    if (!anchor) return;
    anchor.innerHTML = panelHtml();
    // Chrome solo permite cifrar en localhost/https. Desde una IP de la red
    // (http://192.168.x.x) los archivos se exportarían sin cifrar.
    if (!window.isSecureContext || !(window.crypto && window.crypto.subtle)) {
      const warn = document.createElement('div');
      warn.className = 'ca-insecure';
      const local = 'http://localhost:' + (location.port || '8081') + location.pathname;
      warn.innerHTML = '⚠️ Estás abriendo esta página desde <b>' + esc(location.host) + '</b>. Así Chrome no permite cifrar y los archivos se exportan <b>sin cifrar</b>. Ábrela como <a href="' + esc(local) + '">' + esc(local) + '</a>.';
      anchor.insertBefore(warn, anchor.firstChild);
    }
    try {
      const [r, p] = await Promise.all([
        fetch(ROADMAP_URL, { cache: 'no-store' }).then((x) => { if (!x.ok) throw new Error(ROADMAP_URL + ' (' + x.status + ')'); return x.json(); }),
        fetch(PROMPT_URL, { cache: 'no-store' }).then((x) => { if (!x.ok) throw new Error(PROMPT_URL + ' (' + x.status + ')'); return x.text(); })
      ]);
      roadmap = r;
      promptTemplate = p;
      // Cuando termine de cargar, el prompt del delivery abierto incluye lo de niveles anteriores
      Promise.all([loadLevelData(), loadPalabrasExactas()]).then(() => { const d = currentDelivery(); if (d) $('caPrompt').value = buildPrompt(d); });
    } catch (err) {
      $('caInfo').innerHTML = '<span class="ca-err">❌ No pude leer ' + esc(err.message) + '. Abre index.html desde el servidor local (npm run dev).</span>';
      return;
    }
    $('caLevel').innerHTML = '<option value="">Todos los niveles</option>' +
      Object.entries(roadmap.levels).map(([k, v]) => '<option value="' + k + '">' + esc(v.label) + ' (' + v.first_id + '–' + v.last_id + ')</option>').join('');
    bindEvents();
    const store = loadStore();
    const active = store.activeId && roadmap.deliveries.find((d) => d.delivery_id === store.activeId);
    if (active) $('caLevel').value = active.level;
    renderProgress();
    renderDeliveryOptions(active ? active.delivery_id : null);
    guardExport();
  }

  window.ContentAssistant = { buildPrompt: (id) => buildPrompt(roadmap.deliveries.find((d) => d.delivery_id === id)), review, extractJson };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
