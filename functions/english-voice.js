// english-voice.js
// 🔊 Elige una voz en inglés para la pronunciación del archivo exportado.
// Sin esto el navegador usa su voz por defecto: en un Windows en español
// lee el texto inglés con pronunciación española.
// exporter.js lo copia al archivo exportado con toString().

function englishVoiceRuntime(root) {
  'use strict';
  var KEY = 'chargelearn_voice';
  var synth = root && root.speechSynthesis;
  var listeners = [];

  function english() {
    if (!synth) return [];
    var all = synth.getVoices() || [];
    return all.filter(function (v) { return /^en([-_]|$)/i.test(v.lang || ''); });
  }
  // Mejor voz primero: Natural (Edge) > en-US del equipo > en-US en línea > en-GB > otras en-*
  function score(v) {
    var lang = String(v.lang || '').toLowerCase().replace('_', '-');
    var name = String(v.name || '');
    var s = 0;
    if (lang === 'en-us') s += 40; else if (lang === 'en-gb') s += 25; else s += 10;
    if (/natural/i.test(name)) s += 30;
    if (v.localService) s += 8;
    if (/google/i.test(name)) s += 5;
    return s;
  }
  function list() {
    return english().slice().sort(function (a, b) { return score(b) - score(a); });
  }
  function saved() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function pick() {
    var voices = list();
    if (!voices.length) return null;
    var want = saved();
    if (want) {
      for (var i = 0; i < voices.length; i++) if (voices[i].voiceURI === want || voices[i].name === want) return voices[i];
    }
    return voices[0];
  }
  function choose(uri) {
    try { if (uri) localStorage.setItem(KEY, uri); else localStorage.removeItem(KEY); } catch (e) {}
  }
  function onReady(cb) {
    listeners.push(cb);
    cb();
  }
  if (synth) {
    var notify = function () { listeners.forEach(function (cb) { try { cb(); } catch (e) {} }); };
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', notify);
    else synth.onvoiceschanged = notify;
    // Algunos navegadores cargan las voces tarde y no avisan
    setTimeout(notify, 800);
    setTimeout(notify, 2500);
  }

  // Llena el selector de voz y muestra el aviso si no hay voces en inglés
  function bindUi() {
    var sel = root.document.getElementById('pronunciationVoice');
    var warn = root.document.getElementById('voiceWarning');
    var test = root.document.getElementById('pronunciationVoiceTest');
    if (!sel) return;
    var render = function () {
      var voices = list();
      var current = pick();
      sel.innerHTML = '';
      voices.forEach(function (v) {
        var o = root.document.createElement('option');
        o.value = v.voiceURI || v.name;
        o.textContent = v.name.replace(/^Microsoft /, '').replace(/ - English.*$/, '') + ' (' + v.lang + ')';
        if (current && (v.voiceURI || v.name) === (current.voiceURI || current.name)) o.selected = true;
        sel.appendChild(o);
      });
      sel.disabled = !voices.length;
      if (!voices.length) {
        var o = root.document.createElement('option');
        o.textContent = synth ? 'Sin voz en inglés' : 'Audio no disponible';
        sel.appendChild(o);
      }
      if (warn) warn.style.display = synth && !voices.length ? '' : 'none';
    };
    sel.addEventListener('change', function () { choose(sel.value); });
    if (test) test.addEventListener('click', function () {
      if (!synth) return;
      try { synth.cancel(); } catch (e) {}
      var u = new root.SpeechSynthesisUtterance('Hello! This is the English voice for your lessons.');
      var v = pick();
      u.lang = v ? v.lang : 'en-US';
      if (v) u.voice = v;
      synth.speak(u);
    });
    onReady(render);
  }
  if (root && root.document) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', bindUi);
    else bindUi();
  }

  var api = { list: list, pick: pick, choose: choose, onReady: onReady };
  if (root) root.ChargeLearnVoice = api;
  return api;
}
