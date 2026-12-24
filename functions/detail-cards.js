// detail-cards.js
// Fichas detalladas para Vocabulario y Phrasal verbs del archivo exportado.
//
// Al exportar, cada ítem se completa con lo que traen los archivos de datos
// (data/vocabulary-data-*.json y data/phrasal-data-*.json): todos los significados,
// ejemplos con traducción, origen, colocaciones, formas, separable o no, notas y
// errores comunes, equivalente británico. Si la palabra no está en los datos, la
// ficha se arma con lo que se escribió en el formulario.
//
// Exportación:
//   await DetailCards.prepare(level)       → carga los datos (una sola vez)
//   DetailCards.enrich(items, 'v' | 'p')   → agrega item.card a cada ítem
//   DetailCards.attr(card)                 → valor para data-card="..."
//   DetailCards.buildExportHtml()          → estilos + ventana + script (una vez por archivo)
(function () {
  'use strict';

  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'C3', 'PV', 'PE'];
  const vocabIndex = new Map();   // palabra → entrada
  const phrasalIndex = new Map(); // forma (base o variante) → entrada
  let preparePromise = null;

  const str = (v) => String(v == null ? '' : v).trim();
  const norm = (s) => str(s).toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ');
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // ── Carga de datos ────────────────────────────────────────────
  function prepare(level) {
    if (preparePromise) return preparePromise;
    const get = (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    // El nivel de la entrega va primero: si una palabra está en varios niveles, gana el suyo.
    const order = [level].concat(LEVELS.filter((l) => l !== level)).filter((l) => LEVELS.indexOf(l) !== -1);
    preparePromise = Promise.all(order.map((lv) => Promise.all([
      get('data/vocabulary-data-' + lv + '.json'),
      get('data/phrasal-data-' + lv + '.json')
    ]))).then((all) => {
      all.forEach(([v, p]) => {
        ((v && v.vocabulary) || []).forEach((e) => {
          const k = norm(e && e.word);
          if (k && !vocabIndex.has(k)) vocabIndex.set(k, e);
        });
        ((p && p.phrasal_verbs) || []).forEach((e) => {
          [e && e.base].concat((e && e.variants) || []).forEach((f) => {
            const k = norm(f);
            if (k && !phrasalIndex.has(k)) phrasalIndex.set(k, e);
          });
        });
      });
      return { vocab: vocabIndex.size, phrasal: phrasalIndex.size };
    });
    return preparePromise;
  }

  // ── Lo escrito en el formulario ───────────────────────────────
  // Vocabulario: "<b>word</b> (type) | meaning | Origen: x | ej1 | ej2"
  // Phrasal:     "<b>phrase</b> | meaning | Contexto: x | ej1 | ej2"
  function fromItem(item) {
    const out = { word: '', pos: '', meaning: '', origin: '', context: '', examples: [] };
    const div = document.createElement('div');
    div.innerHTML = (item && item.html) || esc((item && item.text) || '');
    div.querySelectorAll('.delete-btn, .item-close-btn').forEach((b) => b.remove());
    const b = div.querySelector('b');
    const text = str(div.textContent).replace(/^×\s*/, '');
    const parts = text.split(/\s+\|\s+/).map(str).filter(Boolean);
    let head = parts.shift() || '';
    const posMatch = head.match(/\(([^)]+)\)\s*$/);
    if (posMatch) { out.pos = str(posMatch[1]); head = str(head.slice(0, posMatch.index)); }
    out.word = str(b ? b.textContent : head) || head;
    parts.forEach((p) => {
      if (/^origen:/i.test(p)) out.origin = str(p.replace(/^origen:/i, ''));
      else if (/^contexto:/i.test(p)) out.context = str(p.replace(/^contexto:/i, ''));
      else if (!out.meaning) {
        // El autocompletado trae "Definición. Ejemplo: '...'" (en español): se deja solo la definición
        out.meaning = splitExample(p, 'Ej(?:emplo)?').text;
      }
      else out.examples.push(p);
    });
    return out;
  }

  // "Texto. Example: 'She did it.'" → { text, example }
  function splitExample(s, label) {
    const re = new RegExp('\\s*' + label + ':\\s*', 'i');
    const raw = str(s);
    const m = raw.split(re);
    if (m.length < 2) return { text: raw, example: '' };
    return { text: str(m[0]), example: str(m.slice(1).join(' ')).replace(/^['"‘“]|['"’”]$/g, '') };
  }

  function lookup(word, kind) {
    const k = norm(word);
    if (!k) return null;
    if (kind === 'p') return phrasalIndex.get(k) || null;
    return vocabIndex.get(k) || vocabIndex.get(k.replace(/^(to|a|an|the) /, '')) || null;
  }

  function vocabCard(own, e) {
    const card = { k: 'v', w: own.word, own: { m: own.meaning, o: own.origin, ex: own.examples } };
    if (!e) { card.pos = own.pos; return card; }
    card.w = str(e.word) || own.word;
    card.pos = str(e.pos) || own.pos;
    card.lv = str(e.source_level || e.level);
    card.reg = str(e.register);
    card.ori = str(e.origin);
    if (str(e.variety)) card.var = str(e.variety);
    if (str(e.uk_equivalent)) card.uk = str(e.uk_equivalent);
    const ex = [];
    card.m = (e.meanings || []).map((m) => {
      const en = splitExample(m.definition_en, 'Example');
      const es = splitExample(m.definition_es, 'Ejemplo');
      if (en.example) ex.push({ en: en.example, es: es.example });
      return { c: str(m.context), en: en.text, es: es.text };
    }).filter((m) => m.en || m.es);
    (e.examples || []).forEach((x, i) => ex.push({ en: str(x), es: str((e.examples_es || [])[i]) }));
    card.ex = ex.filter((x) => x.en);
    if ((e.collocations || []).length) card.col = e.collocations.map(str).filter(Boolean);
    if ((e.variants || []).length) card.forms = e.variants.map(str).filter(Boolean);
    if ((e.categories || []).length) card.cat = e.categories.map(str).filter(Boolean);
    if (str(e.usage_note)) card.note = str(e.usage_note);
    if (str(e.common_error)) card.err = str(e.common_error);
    return card;
  }

  function phrasalCard(own, e) {
    const card = { k: 'p', w: own.word, own: { m: own.meaning, c: own.context, ex: own.examples } };
    if (!e) return card;
    card.w = str(e.base) || own.word;
    card.lv = str(e.source_level || e.level);
    card.reg = str(e.register);
    card.ori = str(e.origin);
    if (str(e.variety)) card.var = str(e.variety);
    const en = splitExample(e.definition, 'Example');
    const es = splitExample(e.definition_es, 'Ej(?:emplo)?');
    card.m = [{ c: '', en: en.text, es: es.text }].filter((m) => m.en || m.es);
    const ex = [];
    if (en.example) ex.push({ en: en.example, es: es.example });
    (e.examples || []).forEach((x) => { if (!ex.some((y) => y.en === str(x))) ex.push({ en: str(x), es: '' }); });
    card.ex = ex.filter((x) => x.en);
    if ((e.variants || []).length) card.forms = e.variants.map(str).filter(Boolean);
    if (typeof e.separable === 'boolean') card.sep = e.separable;
    if (str(e.transitivity)) card.tr = str(e.transitivity);
    const cat = e.category || {};
    const cats = [cat.primary].concat(cat.secondary || []).map(str).filter(Boolean);
    if (cats.length) card.cat = cats;
    if (str(e.grammar_note)) card.gram = str(e.grammar_note);
    if (str(e.usage_note)) card.note = str(e.usage_note);
    if (str(e.pragmatic_function)) card.prag = str(e.pragmatic_function);
    if (str(e.common_error)) card.err = str(e.common_error);
    return card;
  }

  function enrich(items, kind) {
    if (!Array.isArray(items)) return items;
    items.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const own = fromItem(item);
      if (!own.word) return;
      const e = lookup(own.word, kind);
      item.card = kind === 'p' ? phrasalCard(own, e) : vocabCard(own, e);
    });
    return items;
  }

  function attr(card) { return esc(JSON.stringify(card || {})); }

  // ── Archivo exportado ────────────────────────────────────────
  function detailRuntime() {
    const esc = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const overlay = document.getElementById('dcOverlay');
    const box = document.getElementById('dcBox');
    if (!overlay || !box) return;
    let group = [];
    let pos = 0;
    let lastFocus = null;

    function say(text, el) {
      if (!text) return;
      if (typeof window.speakText === 'function') { window.speakText(text, el || box); return; }
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = window.ChargeLearnVoice ? window.ChargeLearnVoice.pick() : null;
      if (v) u.voice = v;
      u.lang = (v && v.lang) || 'en-US';
      let rate = NaN;
      try { rate = parseFloat(localStorage.getItem('chargelearn_pronunciation_rate')); } catch (e) { /* sin almacenamiento */ }
      u.rate = Number.isFinite(rate) ? rate : 0.85;
      window.speechSynthesis.speak(u);
    }
    const sayBtn = (t) => '<button type="button" class="dc-say" data-say="' + esc(t) + '" title="Escuchar" aria-label="Escuchar">🔊</button>';
    const block = (title, html) => html ? '<div class="dc-block"><h4>' + title + '</h4>' + html + '</div>' : '';
    const chips = (list) => (list || []).map((x) => '<span class="dc-chip">' + esc(x) + '</span>').join('');
    const TR = { transitive: 'transitivo (lleva objeto)', intransitive: 'intransitivo (sin objeto)', both: 'transitivo e intransitivo' };

    function render(card) {
      const own = card.own || {};
      const isP = card.k === 'p';
      let h = '<div class="dc-top"><span class="dc-kind">' + (isP ? '🔗 Phrasal verb' : '📚 Vocabulario') + '</span>' +
        (group.length > 1 ? '<span class="dc-count">' + (pos + 1) + ' / ' + group.length + '</span>' : '') +
        '<button type="button" class="dc-close" title="Cerrar (Esc)" aria-label="Cerrar">✕</button></div>';
      h += '<div class="dc-title"><h3 id="dcTitle">' + esc(card.w) + '</h3>' + sayBtn(card.w) + '</div>';
      const tags = [];
      if (card.pos) tags.push(esc(card.pos));
      if (card.lv) tags.push('Nivel ' + esc(card.lv));
      if (card.reg) tags.push(esc(card.reg));
      if (card.var === 'US') tags.push('🇺🇸 Uso americano');
      if (isP && typeof card.sep === 'boolean') tags.push(card.sep ? '✂️ Separable' : '🔒 No separable');
      if (isP && card.tr) tags.push(esc(TR[card.tr] || card.tr));
      if (tags.length) h += '<div class="dc-tags">' + tags.map((t) => '<span class="dc-tag">' + t + '</span>').join('') + '</div>';

      // Significados
      const low = (x) => String(x || '').toLowerCase().replace(/[\s.]+$/, '');
      const ownM = low(own.m);
      // Si lo del formulario ya es uno de los significados de los datos, no se repite
      const ownIsData = ownM && (card.m || []).some((m) => m.es && ownM.indexOf(low(m.es)) === 0);
      let mean = '';
      if (own.m && !ownIsData) mean += '<div class="dc-mean"><div class="dc-es">💡 ' + esc(own.m) + '</div>' + (own.c ? '<div class="dc-ctx">Contexto: ' + esc(own.c) + '</div>' : '') + '</div>';
      (card.m || []).forEach((m) => {
        mean += '<div class="dc-mean">' + (m.c ? '<span class="dc-ctxtag">' + esc(m.c) + '</span>' : '') +
          (m.es ? '<div class="dc-es">' + esc(m.es) + '</div>' : '') +
          (m.en ? '<div class="dc-en">' + esc(m.en) + '</div>' : '') + '</div>';
      });
      h += block('Significado' + ((card.m || []).length > 1 ? 's' : ''), mean);

      // Ejemplos
      const seen = new Set();
      const ex = [];
      (own.ex || []).concat((card.ex || []).map((x) => x)).forEach((x) => {
        const o = typeof x === 'string' ? { en: x, es: '' } : x;
        const k = (o.en || '').toLowerCase();
        if (!o.en || seen.has(k)) return;
        seen.add(k); ex.push(o);
      });
      h += block('Ejemplos', ex.slice(0, 6).map((x) =>
        '<div class="dc-ex"><div class="dc-ex-en">' + sayBtn(x.en) + '<span>' + esc(x.en) + '</span></div>' +
        (x.es ? '<div class="dc-ex-es">' + esc(x.es) + '</div>' : '') + '</div>').join(''));

      if (card.forms && card.forms.length > 1) h += block(isP ? 'Formas del verbo' : 'Otras formas', '<div class="dc-chips">' + chips(card.forms) + '</div>');
      if (isP && typeof card.sep === 'boolean') {
        h += block('¿Dónde va el objeto?', card.sep
          ? '<div>Se puede separar: el objeto puede ir en medio o al final. Si el objeto es un pronombre (it, him, them), va en medio.</div>'
          : '<div>No se separa: el objeto siempre va después de la partícula.</div>');
      }
      if (card.gram) h += block('Gramática', '<div>' + esc(card.gram) + '</div>');
      if (card.col && card.col.length) h += block('Combinaciones frecuentes', '<div class="dc-chips">' + chips(card.col) + '</div>');
      if (card.uk) h += block('En Reino Unido', '<div>🇬🇧 ' + esc(card.uk) + '</div>');
      if (card.note) h += block('Cómo se usa', '<div>' + esc(card.note) + '</div>');
      if (card.prag) h += block('Para qué sirve', '<div>' + esc(card.prag) + '</div>');
      if (card.err) h += block('⚠️ Error común', '<div class="dc-err">' + esc(card.err) + '</div>');
      const ori = card.ori || own.o;
      if (ori) h += block('Origen', '<div>🏛️ ' + esc(ori) + '</div>');
      if (card.cat && card.cat.length) h += block('Temas', '<div class="dc-chips">' + chips(card.cat) + '</div>');

      if (group.length > 1) {
        h += '<div class="dc-nav"><button type="button" class="dc-prev"' + (pos === 0 ? ' disabled' : '') + '>‹ Anterior</button>' +
          '<button type="button" class="dc-next"' + (pos >= group.length - 1 ? ' disabled' : '') + '>Siguiente ›</button></div>';
      }
      box.innerHTML = h;
      box.scrollTop = 0;
    }

    function readCard(el) {
      try { return JSON.parse(el.getAttribute('data-card') || '{}'); } catch (e) { return null; }
    }

    function open(item) {
      const section = item.closest('.section') || document;
      group = Array.from(section.querySelectorAll('.item[data-card]'));
      pos = Math.max(0, group.indexOf(item));
      const card = readCard(item);
      if (!card || !card.w) return;
      lastFocus = document.activeElement;
      render(card);
      overlay.classList.add('dc-open');
      document.body.classList.add('dc-noscroll');
      const c = box.querySelector('.dc-close');
      if (c) c.focus();
    }
    function go(delta) {
      const next = pos + delta;
      if (next < 0 || next >= group.length) return;
      pos = next;
      const card = readCard(group[pos]);
      if (card) render(card);
    }
    function close() {
      overlay.classList.remove('dc-open');
      document.body.classList.remove('dc-noscroll');
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.addEventListener('click', (ev) => {
      const t = ev.target;
      const openBtn = t.closest && t.closest('.dc-open-btn');
      if (openBtn) { ev.stopPropagation(); open(openBtn.closest('.item[data-card]')); return; }
      if (!overlay.classList.contains('dc-open')) {
        const item = t.closest && t.closest('.item[data-card]');
        // Clic en la tarjeta (no en sus botones ni en el texto que se escucha) → ficha
        if (item && !t.closest('button, a, .pronounce-text, .token, input, select, textarea')) open(item);
        return;
      }
      if (t === overlay || t.closest('.dc-close')) { close(); return; }
      const s = t.closest('.dc-say');
      if (s) { say(s.getAttribute('data-say'), s); return; }
      if (t.closest('.dc-prev')) go(-1);
      else if (t.closest('.dc-next')) go(1);
    }, true);

    document.addEventListener('keydown', (ev) => {
      if (!overlay.classList.contains('dc-open')) return;
      if (ev.key === 'Escape') close();
      else if (ev.key === 'ArrowRight') go(1);
      else if (ev.key === 'ArrowLeft') go(-1);
    });
  }

  function buildExportHtml() {
    // Mismos colores del archivo exportado: azul #0b5fff, texto #333, tarjetas #f5f5f5,
    // verde #16A085; en modo oscuro #0e1116 / #16191e, texto #f0f6fc y acento #79c0ff.
    const css = '<style>' +
      '.item[data-card]{cursor:pointer;}' +
      '.dc-open-btn{display:inline-block;margin-top:8px;padding:4px 12px;border:1px solid #0b5fff;border-radius:999px;background:#fff;color:#0b5fff;font-size:.85em;font-weight:600;cursor:pointer;}' +
      '.dc-open-btn:hover{background:#0b5fff;color:#fff;}' +
      '#dcOverlay{position:fixed;inset:0;background:rgba(10,20,40,.6);display:none;align-items:center;justify-content:center;z-index:10050;padding:16px;}' +
      '#dcOverlay.dc-open{display:flex;}' +
      'body.dc-noscroll{overflow:hidden;}' +
      '#dcBox{background:#fff;color:#333;width:min(620px,100%);max-height:88vh;overflow:auto;border-radius:12px;border-top:5px solid #0b5fff;padding:18px 20px 16px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-size:15px;line-height:1.6;}' +
      '.dc-top{display:flex;align-items:center;gap:10px;margin-bottom:6px;}' +
      '.dc-kind{font-size:.8em;font-weight:700;color:#0b5fff;text-transform:uppercase;letter-spacing:.04em;}' +
      '.dc-count{font-size:.8em;color:#555;}' +
      '.dc-close{margin-left:auto;border:0;background:#ff4444;color:#fff;border-radius:50%;width:32px;height:32px;font-size:15px;font-weight:700;cursor:pointer;}' +
      '.dc-title{display:flex;align-items:center;gap:10px;}' +
      '.dc-title h3{margin:0;font-size:1.9em;line-height:1.15;color:#222;}' +
      '.dc-say{border:1px solid #0b5fff;background:#fff;color:#0b5fff;border-radius:50%;width:32px;height:32px;cursor:pointer;flex:none;font-size:15px;}' +
      '.dc-tags{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px;}' +
      '.dc-tag{background:#e8efff;color:#0b4ad1;border-radius:999px;padding:2px 10px;font-size:.82em;font-weight:600;}' +
      '.dc-block{margin-top:14px;}' +
      '.dc-block h4{margin:0 0 6px;font-size:.8em;text-transform:uppercase;letter-spacing:.05em;color:#0f7a64;}' +
      '.dc-mean{padding:8px 12px;border-left:4px solid #0b5fff;background:#f5f5f5;border-radius:4px;margin-bottom:6px;}' +
      '.dc-ctxtag{font-size:.75em;font-weight:700;color:#0b5fff;text-transform:uppercase;}' +
      '.dc-es{font-weight:600;color:#222;}' +
      '.dc-en,.dc-ctx{color:#555;font-size:.93em;}' +
      '.dc-ex{padding:6px 0;border-bottom:1px dashed #d5d9e0;}' +
      '.dc-ex:last-child{border-bottom:0;}' +
      '.dc-ex-en{display:flex;gap:8px;align-items:flex-start;font-style:italic;color:#222;}' +
      '.dc-ex-en .dc-say{width:26px;height:26px;font-size:12px;}' +
      '.dc-ex-es{color:#555;font-size:.9em;margin-left:34px;}' +
      '.dc-chips{display:flex;flex-wrap:wrap;gap:6px;}' +
      '.dc-chip{background:#f5f5f5;border:1px solid #d5d9e0;border-radius:4px;padding:2px 8px;font-size:.88em;color:#333;}' +
      '.dc-err{background:#fff4e5;border-left:4px solid #e67e22;border-radius:4px;padding:8px 12px;color:#333;}' +
      '.dc-nav{display:flex;justify-content:space-between;margin-top:16px;gap:8px;}' +
      '.dc-nav button{flex:1;border:1px solid #0b5fff;background:#fff;color:#0b5fff;border-radius:8px;padding:8px;cursor:pointer;font-weight:600;}' +
      '.dc-nav button:hover:not(:disabled){background:#0b5fff;color:#fff;}' +
      '.dc-nav button:disabled{opacity:.35;cursor:default;}' +
      'body.dark-mode #dcOverlay{background:rgba(0,0,0,.7);}' +
      'body.dark-mode #dcBox{background:#0e1116;color:#c9d1d9;border-top-color:#79c0ff;box-shadow:0 20px 60px rgba(0,0,0,.7);}' +
      'body.dark-mode .dc-kind,body.dark-mode .dc-ctxtag{color:#79c0ff;}' +
      'body.dark-mode .dc-title h3,body.dark-mode .dc-es,body.dark-mode .dc-ex-en{color:#f0f6fc;}' +
      'body.dark-mode .dc-count,body.dark-mode .dc-en,body.dark-mode .dc-ctx,body.dark-mode .dc-ex-es{color:#a9b4c2;}' +
      'body.dark-mode .dc-mean{background:#16191e;border-left-color:#79c0ff;}' +
      'body.dark-mode .dc-tag{background:rgba(121,192,255,.15);color:#79c0ff;}' +
      'body.dark-mode .dc-block h4{color:#3fd0a8;}' +
      'body.dark-mode .dc-chip{background:#16191e;border-color:#30363d;color:#f0f6fc;}' +
      'body.dark-mode .dc-ex{border-bottom-color:#30363d;}' +
      'body.dark-mode .dc-err{background:#2a1f12;color:#f0f6fc;}' +
      'body.dark-mode .dc-say,body.dark-mode .dc-nav button,body.dark-mode .dc-open-btn{background:#16191e;color:#79c0ff;border-color:#79c0ff;}' +
      'body.dark-mode .dc-nav button:hover:not(:disabled),body.dark-mode .dc-open-btn:hover{background:#79c0ff;color:#0e1116;}' +
      '</style>';
    return css +
      '<div id="dcOverlay" role="dialog" aria-modal="true" aria-labelledby="dcTitle"><div id="dcBox"></div></div>' +
      '<script>(' + detailRuntime.toString() + ')();<\/script>';
  }

  window.DetailCards = { prepare, enrich, attr, buildExportHtml, fromItem, lookup };
})();
