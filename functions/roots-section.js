// roots-section.js
// Sección "🌱 Raíces y afijos": una raíz (latina, griega o inglesa) y las palabras que
// se forman con prefijos y sufijos. Ej.: port (llevar) → transport, import, export, portable.
//
// Formulario: panel con lista #rootsList; cada .item guarda su raíz en data-json.
// Asistente: RootsSection.setItems(json.roots).
// Borradores: RootsSection.getItems() / setItems().
// Exportación: RootsSection.buildExportHtml(items) devuelve la sección con su script.
(function () {
  'use strict';

  // Cantidades por nivel: [raíces, palabras por raíz]
  const LEVEL_COUNTS = {
    A1: [2, 3], A2: [2, 4], B1: [3, 4], B2: [3, 5], C1: [4, 5], C2: [4, 6], C3: [4, 6], PV: [2, 4], PE: [2, 4]
  };

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const str = (v) => String(v == null ? '' : v).trim();

  function normalize(item) {
    const it = item || {};
    const words = (Array.isArray(it.words) ? it.words : []).map((w) => ({
      word: str(w && w.word),
      parts: str(w && w.parts),
      meaning_es: str(w && (w.meaning_es || w.meaning)),
      example: str(w && w.example)
    })).filter((w) => w.word);
    return {
      root: str(it.root),
      origin: str(it.origin),
      meaning_es: str(it.meaning_es || it.meaning),
      words
    };
  }

  // "transport | trans + port | transportar | Trucks transport food." (una palabra por línea)
  function parseWordsText(text) {
    return String(text || '').split(/\n+/).map((line) => {
      const [word, parts, meaning_es, example] = line.split('|').map((s) => (s || '').trim());
      return { word, parts, meaning_es, example };
    }).filter((w) => w.word);
  }

  function partsHtml(parts, root) {
    const list = str(parts).split('+').map((p) => p.trim()).filter(Boolean);
    if (!list.length) return '';
    const r = str(root).toLowerCase().replace(/[^a-z]/g, '');
    return list.map((p) => {
      const isRoot = r && p.toLowerCase().replace(/[^a-z]/g, '').indexOf(r) !== -1;
      return '<span class="rt-part' + (isRoot ? ' rt-part-root' : '') + '">' + esc(p) + '</span>';
    }).join('<span class="rt-plus">+</span>');
  }

  // ── Formulario ────────────────────────────────────────────────
  function list() { return document.getElementById('rootsList'); }

  function formItemHtml(it) {
    return '<button type="button" class="rt-remove" title="Quitar">✕</button>' +
      '<div style="font-weight:700;font-size:1.05em;">🌱 ' + esc(it.root) +
      (it.meaning_es ? ' <span style="font-weight:400;">= ' + esc(it.meaning_es) + '</span>' : '') +
      (it.origin ? ' <span style="font-weight:400;opacity:.7;">(' + esc(it.origin) + ')</span>' : '') + '</div>' +
      '<ul style="margin:6px 0 0 18px;padding:0;">' + it.words.map((w) =>
        '<li><b>' + esc(w.word) + '</b>' + (w.parts ? ' · ' + esc(w.parts) : '') +
        (w.meaning_es ? ' · ' + esc(w.meaning_es) : '') +
        (w.example ? ' · <i>' + esc(w.example) + '</i>' : '') + '</li>').join('') + '</ul>';
  }

  function add(item) {
    const it = normalize(item);
    const box = list();
    if (!box || !it.root || !it.words.length) return false;
    const div = document.createElement('div');
    div.className = 'item rt-form-item';
    div.style.position = 'relative';
    div.dataset.json = JSON.stringify(it);
    div.innerHTML = formItemHtml(it);
    div.querySelector('.rt-remove').addEventListener('click', () => div.remove());
    box.appendChild(div);
    return true;
  }

  function getItems() {
    const box = list();
    if (!box) return [];
    return Array.from(box.querySelectorAll('.item')).map((el) => {
      try { return normalize(JSON.parse(el.dataset.json || '{}')); } catch (e) { return null; }
    }).filter((it) => it && it.root);
  }

  function clear() { const box = list(); if (box) box.innerHTML = ''; }

  function setItems(items) {
    clear();
    (Array.isArray(items) ? items : []).forEach(add);
  }

  function initForm() {
    const btn = document.getElementById('btnAddRoot');
    if (!btn || btn.dataset.ready) return;
    btn.dataset.ready = '1';
    btn.addEventListener('click', () => {
      const val = (id) => (document.getElementById(id) || {}).value || '';
      const ok = add({
        root: val('rt_root'), origin: val('rt_origin'), meaning_es: val('rt_meaning'),
        words: parseWordsText(val('rt_words'))
      });
      const status = document.getElementById('rtStatus');
      if (!ok) { if (status) status.textContent = 'Escribe la raíz y al menos una palabra.'; return; }
      if (status) status.textContent = '';
      ['rt_root', 'rt_origin', 'rt_meaning', 'rt_words'].forEach((id) => { const el = document.getElementById(id); if (el) el.value = ''; });
    });
  }

  // ── Archivo exportado ─────────────────────────────────────────
  // Va como función para copiarla con toString() dentro del archivo exportado.
  function rootsRuntime() {
    document.addEventListener('click', function (ev) {
      var card = ev.target.closest && ev.target.closest('.rt-word');
      if (!card) return;
      card.classList.toggle('rt-open');
      var word = card.getAttribute('data-say') || '';
      if (card.classList.contains('rt-open') && word) {
        if (typeof window.speakText === 'function') { try { window.speakText(word, card); return; } catch (e) { /* sigue */ } }
        if (window.speechSynthesis) {
          var u = new SpeechSynthesisUtterance(word);
          u.lang = 'en-US';
          if (window.ChargeLearnVoice && window.ChargeLearnVoice.pick) { try { var v = window.ChargeLearnVoice.pick(); if (v) u.voice = v; } catch (e) { /* voz por defecto */ } }
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(u);
        }
      }
    });
  }

  function buildExportHtml(items) {
    const roots = (Array.isArray(items) ? items : []).map(normalize).filter((it) => it.root && it.words.length);
    if (!roots.length) return '';
    const css = '<style>' +
      '.rt-root{border:1px solid rgba(11,95,255,.25);border-radius:14px;padding:16px;margin:12px 0;}' +
      '.rt-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:10px;margin-bottom:10px;}' +
      '.rt-head b{font-size:1.35em;color:#0b5fff;}' +
      '.rt-origin{opacity:.75;font-size:.95em;}' +
      '.rt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;}' +
      '.rt-word{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:rgba(11,95,255,.06);border:1px solid rgba(11,95,255,.2);border-radius:12px;padding:12px;cursor:pointer;min-height:44px;}' +
      '.rt-word:focus-visible{outline:3px solid #0b5fff;outline-offset:2px;}' +
      '.rt-w{font-weight:700;font-size:1.1em;}' +
      '.rt-parts{margin-top:6px;display:flex;flex-wrap:wrap;align-items:center;gap:4px;}' +
      '.rt-part{padding:2px 8px;border-radius:999px;background:rgba(0,0,0,.07);font-size:.92em;}' +
      '.rt-part-root{background:#0b5fff;color:#fff;font-weight:700;}' +
      '.rt-plus{opacity:.6;}' +
      '.rt-more{display:none;margin-top:8px;font-size:.95em;line-height:1.4;}' +
      '.rt-open .rt-more{display:block;}' +
      '.rt-hint{font-size:.85em;opacity:.7;margin-top:6px;}' +
      '.rt-open .rt-hint{display:none;}' +
      'body.dark-mode .rt-word{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.18);}' +
      'body.dark-mode .rt-part{background:rgba(255,255,255,.12);}' +
      'body.dark-mode .rt-head b{color:#7fb0ff;}' +
      '</style>';
    const body = roots.map((it) =>
      '<div class="rt-root">' +
        '<div class="rt-head"><b>' + esc(it.root) + '</b>' +
          (it.meaning_es ? '<span>= ' + esc(it.meaning_es) + '</span>' : '') +
          (it.origin ? '<span class="rt-origin">' + esc(it.origin) + '</span>' : '') + '</div>' +
        '<div class="rt-grid">' + it.words.map((w) =>
          '<button type="button" class="rt-word" data-say="' + esc(w.word) + '" aria-label="' + esc(w.word) + ': ver significado y escuchar">' +
            '<div class="rt-w">' + esc(w.word) + '</div>' +
            (w.parts ? '<div class="rt-parts">' + partsHtml(w.parts, it.root) + '</div>' : '') +
            '<div class="rt-hint">Toca para ver el significado y escucharla</div>' +
            '<div class="rt-more">' + (w.meaning_es ? '<div>💡 ' + esc(w.meaning_es) + '</div>' : '') +
              (w.example ? '<div style="margin-top:4px;"><i>' + esc(w.example) + '</i></div>' : '') + '</div>' +
          '</button>').join('') +
        '</div>' +
      '</div>').join('');
    return css +
      '<div class="section rt-section" id="rootsSection">' +
        '<h2>🌱 Raíces y afijos</h2>' +
        '<p style="margin:0 0 6px;">Con una raíz y algunos prefijos o sufijos se forman muchas palabras. Toca cada palabra para ver qué significa y escucharla.</p>' +
        body +
      '</div>' +
      '<script>(' + rootsRuntime.toString() + ')();<\/script>';
  }

  window.RootsSection = {
    LEVEL_COUNTS, normalize, parseWordsText, add, getItems, setItems, clear, initForm, buildExportHtml
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initForm);
  else initForm();
})();
