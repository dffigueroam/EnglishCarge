// certificates.js
// 🎓 Certificados: el autor carga el pasaporte que le envía el estudiante,
// emite un certificado firmado con su clave privada y verifica códigos.
//
// La clave vive solo en settings/survey-config.js (archivo local, fuera de
// Git): window.CHARGELEARN_CERT_SECRET = '...';
// La firma es HMAC-SHA256 en JavaScript puro, para que funcione también
// cuando index.html se abre desde una IP de la red (sin crypto.subtle).

(function () {
  'use strict';

  const REGISTRY_KEY = 'chargelearn_cert_registry_v1';
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let roadmap = null;
  let passport = null;

  // ------------------------------------------------------------
  // SHA-256 y HMAC (puro JS)
  // ------------------------------------------------------------
  function utf8(str) { return new TextEncoder().encode(str); }
  function sha256(bytes) {
    const K = new Uint32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
      0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
      0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
      0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const len = bytes.length;
    const padded = new Uint8Array(((len + 9 + 63) >> 6) << 6);
    padded.set(bytes);
    padded[len] = 0x80;
    const bits = len * 8;
    const dv = new DataView(padded.buffer);
    dv.setUint32(padded.length - 8, Math.floor(bits / 0x100000000));
    dv.setUint32(padded.length - 4, bits >>> 0);
    const W = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < padded.length; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    const out = new Uint8Array(32);
    const odv = new DataView(out.buffer);
    for (let i = 0; i < 8; i++) odv.setUint32(i * 4, H[i]);
    return out;
  }
  function hmacSha256(keyStr, msgStr) {
    let key = utf8(keyStr);
    if (key.length > 64) key = sha256(key);
    const k = new Uint8Array(64); k.set(key);
    const ipad = new Uint8Array(64 + 0), opad = new Uint8Array(64);
    for (let i = 0; i < 64; i++) { ipad[i] = k[i] ^ 0x36; opad[i] = k[i] ^ 0x5c; }
    const msg = utf8(msgStr);
    const inner = new Uint8Array(64 + msg.length); inner.set(ipad); inner.set(msg, 64);
    const ih = sha256(inner);
    const outer = new Uint8Array(96); outer.set(opad); outer.set(ih, 64);
    return sha256(outer);
  }
  const hex = (u8) => Array.from(u8).map((b) => b.toString(16).padStart(2, '0')).join('');

  // Código del certificado: 16 caracteres de la firma, en 4 grupos
  function norm(v) { return String(v || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase(); }
  function certCode(secret, c) {
    const payload = ['chargelearn-cert-v1', norm(c.name), norm(c.email), c.level, c.date].join('|');
    return hex(hmacSha256(secret, payload)).slice(0, 16).toUpperCase().match(/.{4}/g).join('-');
  }
  function secret() { return String(window.CHARGELEARN_CERT_SECRET || '').trim(); }

  // ------------------------------------------------------------
  // Registro local de certificados emitidos
  // ------------------------------------------------------------
  function registry() { try { return JSON.parse(localStorage.getItem(REGISTRY_KEY) || '[]') || []; } catch (e) { return []; } }
  function addToRegistry(c) {
    const list = registry().filter((x) => x.code !== c.code);
    list.unshift(c);
    try { localStorage.setItem(REGISTRY_KEY, JSON.stringify(list)); } catch (e) {}
  }

  // ------------------------------------------------------------
  // Interfaz
  // ------------------------------------------------------------
  function html() {
    return '' +
      '<details class="section ca-panel cert-panel" id="certificatesPanel">' +
      '<summary><h2>🎓 Certificados</h2><span class="ca-sub">carga el pasaporte del estudiante, emite su certificado y verifica códigos</span></summary>' +
      '<div class="ca-step"><div class="ca-step-title">Clave de firma</div><div id="certKeyStatus"></div></div>' +
      '<div class="ca-step"><div class="ca-step-title">1. Carga el pasaporte que te envió el estudiante</div>' +
      '<div class="ca-row"><button type="button" id="certLoad">📂 Cargar pasaporte (.json)</button>' +
      '<input type="file" id="certFile" accept=".json,application/json" style="display:none"></div>' +
      '<div id="certSummary" class="ca-info"></div></div>' +
      '<div class="ca-step"><div class="ca-step-title">2. Emite el certificado</div>' +
      '<div class="ca-row"><input id="certName" placeholder="Nombre completo del estudiante" class="ca-grow">' +
      '<select id="certLevel"></select><input id="certDate" type="date"></div>' +
      '<div class="ca-row"><button type="button" id="certIssue" disabled>🎓 Emitir certificado</button><span id="certIssueMsg" class="ca-hint"></span></div></div>' +
      '<div class="ca-step"><div class="ca-step-title">3. Verifica un certificado</div>' +
      '<div class="ca-row"><input id="verName" placeholder="Nombre" class="ca-grow"><input id="verEmail" placeholder="Correo" class="ca-grow"></div>' +
      '<div class="ca-row"><select id="verLevel"></select><input id="verDate" type="date"><input id="verCode" placeholder="XXXX-XXXX-XXXX-XXXX">' +
      '<button type="button" id="verBtn">🔍 Verificar</button></div><div id="verResult" class="ca-hint"></div></div>' +
      '<div class="ca-row ca-backup"><span id="certRegistryCount" class="ca-hint"></span>' +
      '<button type="button" id="certRegistryDl" class="ca-secondary">💾 Descargar registro de certificados</button></div>' +
      '</details>';
  }

  function renderKeyStatus() {
    const box = $('certKeyStatus');
    if (secret().length >= 32) {
      box.innerHTML = '<span class="ca-ok">✅ Clave configurada en settings/survey-config.js.</span> <span class="ca-hint">Guárdala también en un lugar seguro: sin ella no podrás verificar los certificados ya emitidos.</span>';
      return;
    }
    box.innerHTML = '<span class="ca-warn">⚠️ Falta tu clave de firma.</span> ' +
      '<button type="button" id="certGenKey" class="ca-secondary">🔑 Generar clave</button>' +
      '<div id="certKeyLine" style="display:none"><p class="ca-hint">Copia esta línea al final de <b>settings/survey-config.js</b>, guarda y recarga la página. No la compartas: con ella se firman tus certificados.</p>' +
      '<textarea id="certKeyText" class="ca-prompt" readonly style="min-height:60px"></textarea>' +
      '<button type="button" id="certKeyCopy" class="ca-secondary">📋 Copiar línea</button></div>';
    $('certGenKey').addEventListener('click', () => {
      const bytes = new Uint8Array(32);
      crypto.getRandomValues(bytes);
      $('certKeyText').value = "window.CHARGELEARN_CERT_SECRET = '" + hex(bytes) + "';";
      $('certKeyLine').style.display = '';
    });
    $('certKeyCopy').addEventListener('click', (ev) => {
      const ta = $('certKeyText'); ta.select();
      try { navigator.clipboard.writeText(ta.value); } catch (e) { document.execCommand('copy'); }
      ev.currentTarget.textContent = '✔ Copiada';
    });
  }

  function levelOptions(sel, selected) {
    sel.innerHTML = Object.entries(roadmap ? roadmap.levels : {}).map(([k, v]) =>
      '<option value="' + k + '"' + (k === selected ? ' selected' : '') + '>' + esc(v.label) + '</option>').join('');
  }

  function summarize(p) {
    const stamps = Object.values(p.stamps || {});
    const rows = Object.entries(roadmap.levels).map(([k, v]) => {
      const ids = new Set(stamps.filter((s) => s.level === k && s.id).map((s) => s.id));
      const valid = roadmap.deliveries.filter((d) => d.level === k && ids.has(d.delivery_id)).length;
      return { level: k, label: v.label, count: valid, total: v.deliveries };
    }).filter((r) => r.count > 0);
    return rows;
  }

  function renderSummary() {
    const box = $('certSummary');
    if (!passport) { box.innerHTML = ''; $('certIssue').disabled = true; return; }
    const rows = summarize(passport);
    const req = passport.certificateRequest;
    box.innerHTML = '<div><b>' + esc(passport.student && passport.student.name || '(sin nombre)') + '</b> · ' + esc(passport.student && passport.student.email || '') + '</div>' +
      (req ? '<div>Solicita certificado de <b>' + esc(req.level) + '</b> (' + esc(String(req.requestedAt || '').slice(0, 10)) + ')</div>' : '') +
      (rows.length ? rows.map((r) => '<div>' + (r.count >= r.total ? '✅' : '⏳') + ' ' + esc(r.label) + ': <b>' + r.count + ' de ' + r.total + '</b> sellos</div>').join('')
        : '<div class="ca-warn">⚠️ El pasaporte no tiene sellos de deliveries del roadmap.</div>') +
      '<div class="ca-hint">Los sellos los genera el archivo del estudiante en su navegador. Revisa que sean coherentes con lo que le entregaste antes de emitir.</div>';
    $('certName').value = passport.student && passport.student.name || '';
    const target = (req && req.level) || (rows.find((r) => r.count >= r.total) || rows[0] || {}).level;
    if (target) $('certLevel').value = target;
    $('certIssue').disabled = !(secret().length >= 32);
  }

  function certificateHtml(c) {
    const lvl = roadmap.levels[c.level] || { label: c.level };
    const author = ($('author') && $('author').value) || 'ChargeLearn';
    return '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Certificado ' + esc(c.level) + ' - ' + esc(c.name) + '</title>' +
      '<style>@page{size:A4 landscape;margin:0}body{margin:0;font-family:Georgia,"Times New Roman",serif;background:#f4efe2}' +
      '.c{box-sizing:border-box;width:297mm;height:210mm;margin:0 auto;padding:18mm;background:#fffdf6;border:10px solid #b8860b;outline:2px solid #8a6508;outline-offset:-22px;text-align:center;position:relative}' +
      'h1{font-size:44px;letter-spacing:3px;color:#7a5a00;margin:18mm 0 4mm}h2{font-weight:normal;font-size:20px;color:#555;margin:0 0 10mm}' +
      '.n{font-size:40px;font-style:italic;color:#222;border-bottom:1px solid #b8860b;display:inline-block;padding:0 30px 6px;margin-bottom:8mm}' +
      '.t{font-size:19px;color:#333;line-height:1.6}.l{font-size:26px;font-weight:bold;color:#7a5a00}' +
      '.f{position:absolute;left:18mm;right:18mm;bottom:22mm;display:flex;justify-content:space-between;font-size:14px;color:#555}' +
      '.s{border-top:1px solid #777;padding-top:6px;min-width:70mm}.code{font-family:Consolas,monospace;font-size:16px;color:#222;letter-spacing:1px}' +
      '.p{position:fixed;z-index:10;top:12px;right:12px;padding:10px 16px;background:#b8860b;color:#fff;border:none;border-radius:8px;font-size:15px;cursor:pointer}@media print{.p{display:none}body{background:#fff}}</style></head><body>' +
      '<button class="p" onclick="window.print()">🖨 Imprimir / Guardar PDF</button><div class="c">' +
      '<h1>CERTIFICADO</h1><h2>ChargeLearn English Mastery Roadmap</h2>' +
      '<div class="t">Se certifica que</div><div class="n">' + esc(c.name) + '</div>' +
      '<div class="t">completó satisfactoriamente el nivel</div><div class="l">' + esc(lvl.label) + '</div>' +
      '<div class="t">con ' + c.count + ' de ' + c.total + ' deliveries sellados' + (c.pinta != null ? ' y ' + c.pinta + '% de aciertos en "Pinta la oración"' : '') + '.</div>' +
      '<div class="f"><div class="s">' + esc(author) + '<br>Autor</div>' +
      '<div>Fecha: ' + esc(c.date) + '<br>Código: <span class="code">' + esc(c.code) + '</span><br><small>Verificable con el autor</small></div></div>' +
      '</div></body></html>';
  }

  function download(content, name, type) {
    const blob = new Blob([content], { type: type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function renderRegistry() {
    const n = registry().length;
    $('certRegistryCount').textContent = n ? n + ' certificado(s) emitidos en este navegador.' : 'Aún no has emitido certificados en este navegador.';
  }

  function bind() {
    $('certLoad').addEventListener('click', () => { $('certFile').value = ''; $('certFile').click(); });
    $('certFile').addEventListener('change', async (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      try {
        const p = JSON.parse(await f.text());
        if (!p || p.format !== 'chargelearn-passport' || !p.stamps) throw new Error('no es un pasaporte de ChargeLearn');
        passport = p;
        renderSummary();
      } catch (err) {
        passport = null; renderSummary();
        alert('No se pudo cargar el pasaporte: ' + err.message);
      }
    });
    $('certIssue').addEventListener('click', () => {
      if (!passport || secret().length < 32) return;
      const name = $('certName').value.trim();
      const level = $('certLevel').value;
      const date = $('certDate').value;
      if (!name || !date) { alert('Escribe el nombre completo y la fecha.'); return; }
      const row = summarize(passport).find((r) => r.level === level) || { count: 0, total: roadmap.levels[level].deliveries };
      if (row.count < row.total && !confirm('El pasaporte tiene ' + row.count + ' de ' + row.total + ' sellos en ' + level + '. ¿Emitir el certificado de todas formas?')) return;
      const stamps = Object.values(passport.stamps).filter((s) => s.level === level && s.pinta && s.pinta.total);
      const score = stamps.reduce((a, s) => a + s.pinta.score, 0), total = stamps.reduce((a, s) => a + s.pinta.total, 0);
      const c = { name, email: passport.student && passport.student.email || '', level, date, count: row.count, total: row.total,
        pinta: total ? Math.round(score / total * 100) : null };
      c.code = certCode(secret(), c);
      addToRegistry(Object.assign({ issuedAt: new Date().toISOString() }, c));
      const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
      download(certificateHtml(c), 'certificado_' + level + '_' + slug + '.html', 'text/html');
      $('certIssueMsg').textContent = '✅ Certificado emitido. Código: ' + c.code + '. Ábrelo y usa "Imprimir / Guardar PDF" para enviarlo.';
      renderRegistry();
    });
    $('verBtn').addEventListener('click', () => {
      const r = $('verResult');
      if (secret().length < 32) { r.innerHTML = '<span class="ca-warn">⚠️ Configura primero tu clave de firma.</span>'; return; }
      const c = { name: $('verName').value, email: $('verEmail').value, level: $('verLevel').value, date: $('verDate').value };
      const typed = $('verCode').value.trim().toUpperCase().replace(/[^0-9A-F]/g, '').match(/.{1,4}/g);
      const ok = typed && typed.join('-') === certCode(secret(), c);
      r.innerHTML = ok ? '<span class="ca-ok">✅ Certificado válido: lo firmaste tú con estos datos.</span>'
        : '<span class="ca-err">❌ No coincide. Revisa nombre, correo, nivel, fecha y código tal como aparecen en el certificado.</span>';
    });
    $('certRegistryDl').addEventListener('click', () => download(JSON.stringify(registry(), null, 2), 'registro_certificados.json', 'application/json'));
  }

  async function init() {
    const anchor = $('certificatesTool');
    if (!anchor) return;
    anchor.innerHTML = html();
    try {
      const r = await fetch('Contents/Planning/RoadMapContents.json', { cache: 'no-store' });
      roadmap = await r.json();
    } catch (e) {
      $('certSummary').innerHTML = '<span class="ca-err">❌ No pude leer el roadmap. Abre index.html con npm run dev.</span>';
      return;
    }
    levelOptions($('certLevel'), 'A1');
    levelOptions($('verLevel'), 'A1');
    const today = new Date();
    const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $('certDate').value = iso;
    $('verDate').value = iso;
    renderKeyStatus();
    bind();
    renderRegistry();
  }

  window.ChargeLearnCertificates = { sha256Hex: (s) => hex(sha256(utf8(s))), hmacHex: (k, m) => hex(hmacSha256(k, m)), certCode };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
