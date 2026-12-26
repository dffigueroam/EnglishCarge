// spanish-speaker-check.js
// 🇨🇴 Detector de errores típicos de hispanohablantes en inglés.
// Funciona sin internet. exporter.js lo inyecta en el archivo exportado con
// toString(), así que todo debe vivir dentro de la función.
// En Node se puede probar con: require('./functions/spanish-speaker-check.js')

function spanishSpeakerCheckRuntime(root) {
  'use strict';
  var NUM = '(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ]\\w+)?';
  var SUBJ = '(?:I|you|we|they|he|she|my \\w+|your \\w+|his \\w+|her \\w+|our \\w+|their \\w+)';
  var BASE_VERBS = 'have|do|go|want|like|need|live|work|play|study|watch|eat|drink|read|write|speak|know|think|love|make|get|say|see|come|take|look|feel|try|use|teach|run|walk|sleep|cook|drive|swim|travel|listen|visit|call|help|start|finish|open|close|buy|pay|wear|leave|meet|understand|prefer';

  // Verbos irregulares: forma inventada con -ed → pasado y participio correctos
  var IRREG = {
    payed: ['paid', 'paid'], leaved: ['left', 'left'], keeped: ['kept', 'kept'], bringed: ['brought', 'brought'], brough: ['brought', 'brought'],
    thinked: ['thought', 'thought'], buyed: ['bought', 'bought'], teached: ['taught', 'taught'], catched: ['caught', 'caught'],
    drinked: ['drank', 'drunk'], eated: ['ate', 'eaten'], feeled: ['felt', 'felt'], finded: ['found', 'found'], gived: ['gave', 'given'],
    goed: ['went', 'gone'], holded: ['held', 'held'], hurted: ['hurt', 'hurt'], knowed: ['knew', 'known'], losed: ['lost', 'lost'],
    maked: ['made', 'made'], meeted: ['met', 'met'], runned: ['ran', 'run'], sayed: ['said', 'said'], selled: ['sold', 'sold'],
    sleeped: ['slept', 'slept'], speaked: ['spoke', 'spoken'], stealed: ['stole', 'stolen'], taked: ['took', 'taken'], telled: ['told', 'told'],
    weared: ['wore', 'worn'], winned: ['won', 'won'], writed: ['wrote', 'written'], cutted: ['cut', 'cut'], hitted: ['hit', 'hit'],
    letted: ['let', 'let'], comed: ['came', 'come'], becomed: ['became', 'become'], beginned: ['began', 'begun'], breaked: ['broke', 'broken'],
    drived: ['drove', 'driven'], falled: ['fell', 'fallen'], flinged: ['flung', 'flung'], choosed: ['chose', 'chosen'], forgetted: ['forgot', 'forgotten'],
    understanded: ['understood', 'understood'], standed: ['stood', 'stood'], sended: ['sent', 'sent'], spended: ['spent', 'spent'], builded: ['built', 'built']
  };
  // Pasado usado como participio después de have/has/had
  var PART = {
    came: 'come', drank: 'drunk', knew: 'known', wore: 'worn', ate: 'eaten', went: 'gone', saw: 'seen', took: 'taken', spoke: 'spoken',
    stole: 'stolen', wrote: 'written', gave: 'given', drove: 'driven', broke: 'broken', began: 'begun', became: 'become', ran: 'run',
    did: 'done', forgot: 'forgotten', chose: 'chosen', fell: 'fallen', flew: 'flown', grew: 'grown', swam: 'swum', sang: 'sung', rode: 'ridden'
  };
  var PART_RE = Object.keys(PART).join('|');
  var SUBJ_ALL = '(?:I|you|we|they|he|she|it)';

  // Cada regla: patrón, explicación en español y cómo corregir.
  var RULES = [
    { id: 'irregular-ed', re: new RegExp('\\b(?:' + Object.keys(IRREG).join('|') + ')\\b', 'gi'),
      msg: 'Es un verbo irregular y esta forma no existe (no lleva -ed). Revisa su pasado y su participio.',
      fix: function (m) { var f = IRREG[m.toLowerCase()]; return f ? f[0] : m; },
      example: 'I paid the bill. She left early. We kept the change.' },
    { id: 'have-past', re: new RegExp("(?:\\b(?:have|has|had|'ve|'d)(?: (?:already|just|never|ever|not|n't|always))?|'s (?:already|just|never|ever)) (?:" + PART_RE + ')\\b', 'gi'),
      msg: 'Después de have/has/had va el participio (3.ª columna), no el pasado.',
      fix: function (m) { return m.replace(/(\w+)$/, function (v) { return PART[v.toLowerCase()] || v; }); },
      example: 'I have known her for years. She has worn that dress before.' },
    { id: 'though-thought', re: new RegExp('\\b(?:' + SUBJ_ALL + "|have|has|had|'ve) though(?=\\s+(?:that|about|of|it|so|you|he|she|they|we|I|the|this|my|your|his|her|our|their)\\b)", 'gi'),
      msg: '"Though" es "aunque". El pasado de "think" es "thought" (con t al final).',
      fix: function (m) { return m.replace(/though$/i, 'thought'); }, example: 'I thought that it was easy.' },
    { id: 'heart-heard', re: new RegExp('\\b(?:' + SUBJ_ALL + "|have|has|had|'ve) heart(?=\\s+(?:that|about|a|an|the|it|you|him|her|them|of|from|nothing|something|anything|some|music|noise)\\b)", 'gi'),
      msg: '"Heart" es "corazón". El pasado de "hear" es "heard".',
      fix: function (m) { return m.replace(/heart$/i, 'heard'); }, example: 'I heard a noise.' },
    { id: 'loss-lost', re: new RegExp('\\b(?:' + SUBJ_ALL + "|have|has|had|'ve) loss\\b", 'gi'),
      msg: '"Loss" es el sustantivo "pérdida". El verbo en pasado es "lost".',
      fix: function (m) { return m.replace(/loss$/i, 'lost'); }, example: 'I lost my keys.' },
    { id: 'age-have', re: new RegExp('\\b' + SUBJ + ' (?:have|has|had) ' + NUM + ' years?(?! (?:of|ago|experience|old))\\b', 'gi'),
      msg: 'La edad se dice con "to be", no con "have".', fix: function (m) {
        var subj = m.split(/ (?:have|has|had) /i)[0];
        var low = subj.toLowerCase(), past = / had /i.test(m);
        var be = low === 'i' ? (past ? 'was' : 'am') : /^(you|we|they)$/.test(low) ? (past ? 'were' : 'are') : (past ? 'was' : 'is');
        return m.replace(/\b(have|has|had)\b/i, be) + ' old';
      },
      example: 'I am 20 years old.' },
    { id: 'causative', re: /\b(?:I|we|you|they|he|she) (?:cut|cuts|fixed|fixes|repaired|repairs|painted|paints|cleaned|cleans|dyed|dyes) (?:my|our|your|their|his|her) (?:hair|car|nails|teeth|house|computer|phone|laptop|bike|lawn|grass|roof) (?:at|in) the (?:barber(?:shop|'s)?|(?:hair |beauty )?salon|hairdresser(?:'s)?|mechanic(?:'s)?|garage|repair shop|shop|dentist(?:'s)?)\b/gi,
      msg: 'Si otra persona lo hizo por ti (el peluquero, el mecánico), se usa el causativo: have / get + objeto + participio.',
      fix: function (m) {
        var PART = { cut: 'cut', cuts: 'cut', fixed: 'fixed', fixes: 'fixed', repaired: 'repaired', repairs: 'repaired', painted: 'painted', paints: 'painted', cleaned: 'cleaned', cleans: 'cleaned', dyed: 'dyed', dyes: 'dyed' };
        return m.replace(/\b(cut|cuts|fixed|fixes|repaired|repairs|painted|paints|cleaned|cleans|dyed|dyes) (my|our|your|their|his|her) (\w+)/i, function (all, v, pos, obj) {
          var lv = v.toLowerCase();
          var aux = /s$/.test(lv) && lv !== 'cut' ? 'gets' : (lv === 'cut' ? 'had' : 'had');
          return aux + ' ' + pos + ' ' + obj + ' ' + PART[lv];
        });
      },
      example: 'I had my hair cut at the barbershop. / She gets her nails done at the salon.' },
    { id: 'although-end', re: /,\s*although(?=\s*[.!?]|\s*$)/gi,
      msg: 'Al final de la frase se usa "though", no "although".',
      fix: function (m) { return m.replace(/although/i, 'though'); },
      example: 'The movie was long. I liked it, though.' },
    { id: 'am-agree', re: /\b(?:am|is|are|was|were|'m|'re|'s) (?:agree|disagree)\b/gi,
      msg: '"Agree" ya es un verbo: no lleva "to be".', fix: function (m) { return m.replace(/^(?:am|is|are|was|were|'m|'re|'s) /i, ''); }, example: 'I agree with you.' },
    { id: 'people-is', re: /\b(?:the )?people (?:is|was|has|does)\b/gi,
      msg: '"People" es plural: va con "are", "were", "have" o "do".', fix: function (m) { return m.replace(/\b(is|was|has|does)\b/i, function (v) { return { is: 'are', was: 'were', has: 'have', does: 'do' }[v.toLowerCase()]; }); },
      example: 'People are friendly here.' },
    { id: 'third-person', re: new RegExp('(?<!\\b(?:does|did|will|would|can|could|should|shall|may|might|must|to|let|make|makes|made|help|helps|watch|saw|see|heard|hear|why|not)\\s)\\b(?:he|she|it) (?:' + BASE_VERBS + ')\\b(?!\\s+(?:to)\\b(?=\\s+(?:be)\\b))', 'gi'),
      msg: 'Con "he", "she" o "it" el verbo en presente lleva -s.', fix: function (m) {
        return m.replace(/(\w+)$/, function (v) {
          var w = v.toLowerCase();
          if (w === 'have') return 'has'; if (w === 'do') return 'does'; if (w === 'go') return 'goes';
          if (/(s|sh|ch|x|o)$/.test(w)) return v + 'es';
          if (/[^aeiou]y$/.test(w)) return v.slice(0, -1) + 'ies';
          return v + 's';
        });
      }, example: 'She works in a bank.' },
    { id: 'he-dont', re: /\b(?:he|she|it) don'?t\b/gi,
      msg: 'Con "he", "she" o "it" la negación es "doesn\'t".', fix: function (m) { return m.replace(/don'?t/i, "doesn't"); }, example: "He doesn't like coffee." },
    { id: 'explain-me', re: /\bexplain(?:s|ed|ing)? (?:me|him|her|us|them)\b/gi,
      msg: '"Explain" necesita "to" antes de la persona.', fix: function (m) { return m.replace(/ (me|him|her|us|them)$/i, ' to $1'); }, example: 'Can you explain to me the rule?' },
    { id: 'say-me', re: /\bsa(?:y|ys|id|ying) (?:me|him|her|us|them)\b/gi,
      msg: 'Para decirle algo a alguien se usa "tell", no "say".', fix: function (m) { return m.replace(/^sa(y|ys|id|ying)/i, function (v) { return { say: 'tell', says: 'tells', said: 'told', saying: 'telling' }[v.toLowerCase()]; }); },
      example: 'Tell me your name.' },
    { id: 'make-question', re: /\bmak(?:e|es|ing|ed|e a|es a) (?:a |an )?(?:question|photo|picture)s?\b/gi,
      msg: 'En inglés se dice "ask a question" y "take a photo".', fix: function (m) { return /question/i.test(m) ? m.replace(/mak\w*/i, 'ask') : m.replace(/mak\w*/i, 'take'); }, example: 'Can I ask a question? Let\'s take a photo.' },
    { id: 'make-party', re: /\bmak(?:e|es|ing|ed) (?:a )?party\b/gi,
      msg: 'Una fiesta se "has" o se "throws", no se "makes".', fix: function (m) { return m.replace(/mak\w*/i, 'have'); }, example: 'We are having a party.' },
    { id: 'depend-of', re: /\bdepend(?:s|ed|ing)? of\b/gi,
      msg: '"Depend" va con "on", no con "of".', fix: function (m) { return m.replace(/of$/i, 'on'); }, example: 'It depends on the weather.' },
    { id: 'married-with', re: /\bmarried with\b/gi,
      msg: 'Se dice "married to" (casado con).', fix: function () { return 'married to'; }, example: 'She is married to Carlos.' },
    { id: 'think-in', re: /\bthink(?:s|ing)? in (?!english|spanish|french|german|italian|portuguese|terms|advance|general)(?:you|him|her|it|them|my|your|his|our|their|the|that|this)\b/gi,
      msg: 'Pensar en alguien o algo es "think about" o "think of".', fix: function (m) { return m.replace(/ in /i, ' about '); }, example: 'I think about you every day.' },
    { id: 'more-better', re: /\bmore (?:better|worse|bigger|smaller|easier|happier|cheaper|faster|older|younger|taller|richer)\b/gi,
      msg: 'El comparativo ya está en la palabra: no lleva "more".', fix: function (m) { return m.replace(/^more /i, ''); }, example: 'This one is better.' },
    { id: 'since-years', re: new RegExp('\\bsince ' + NUM + ' (?:years?|months?|weeks?|days?|hours?)\\b', 'gi'),
      msg: '"Desde hace" + tiempo se dice "for", no "since".', fix: function (m) { return m.replace(/^since/i, 'for'); }, example: 'I have lived here for three years.' },
    { id: 'discuss-about', re: /\bdiscuss(?:es|ed|ing)? about\b/gi,
      msg: '"Discuss" no lleva "about".', fix: function (m) { return m.replace(/ about$/i, ''); }, example: 'We discussed the plan.' },
    { id: 'arrive-to', re: /\barriv(?:e|es|ed|ing) to\b/gi,
      msg: 'Se llega "in" (ciudad o país) o "at" (lugar), no "to".', fix: function (m) { return m.replace(/to$/i, 'in/at'); }, example: 'We arrived in Bogotá. I arrived at the airport.' },
    { id: 'according-with', re: /\baccording with\b/gi,
      msg: 'Se dice "according to".', fix: function () { return 'according to'; }, example: 'According to the news...' },
    { id: 'go-to-home', re: /\b(?:go|goes|went|going|come|comes|came|coming|get|got|arrive|arrived) to home\b/gi,
      msg: 'Con "home" no se usa "to".', fix: function (m) { return m.replace(/ to home$/i, ' home'); }, example: 'I go home at six.' },
    { id: 'in-the-night', re: /\bin the night\b/gi,
      msg: '"En la noche" se dice "at night".', fix: function () { return 'at night'; }, example: 'I study at night.' },
    { id: 'uncountable-plural', re: /\b(?:informations|advices|furnitures|homeworks|equipments|knowledges|feedbacks|luggages|researches)\b/gi,
      msg: 'Esta palabra es incontable en inglés: no lleva -s.', fix: function (m) { return m.replace(/s$/i, ''); }, example: 'I need some information.' },
    { id: 'plural-adjective', re: /\b(?:differents|importants|interestings|beautifuls|expensives|bigs|smalls|goods|reds|blues|greens|news? colors)\b/gi,
      msg: 'Los adjetivos en inglés no tienen plural.', fix: function (m) { return m.replace(/s$/i, ''); }, example: 'They are different books.', filter: function (m) { return !/^news?/i.test(m) && !/^goods$/i.test(m); } },
    { id: 'missing-it', re: /(?:^|[.!?]\s+)(?:Is|Was) (?:very|so|too|really|important|necessary|possible|impossible|good|bad|nice|cold|hot|easy|difficult|hard|late|early|fun|interesting|true|raining)\b/g,
      msg: 'En inglés la oración necesita sujeto: "It is…".', fix: function (m) { return m.replace(/(Is|Was)/, function (v) { return 'It ' + v.toLowerCase(); }); }, example: 'It is very cold today.' },
    { id: 'double-negative', re: /\b(?:don't|doesn't|didn't|can't|won't|isn't|aren't|wasn't|never) (?:\w+ ){0,2}(?:nothing|nobody|nowhere|none)\b/gi,
      msg: 'En inglés no se usa doble negación.', fix: function (m) { return m.replace(/\b(nothing|nobody|nowhere|none)$/i, function (v) { return { nothing: 'anything', nobody: 'anybody', nowhere: 'anywhere', none: 'any' }[v.toLowerCase()]; }); },
      example: "I don't have anything." },
    { id: 'actually', re: /\bactually,? (?:I|we|they|he|she) (?:am|'m|are|'re|is|'s|work|works|live|lives|study|studies)\b/gi,
      msg: 'Ojo: "actually" significa "en realidad". Si quieres decir "actualmente", usa "currently" o "now".', fix: function (m) { return m.replace(/^actually,?/i, 'currently'); }, example: 'I am currently working in Medellín.', hint: true },
    { id: 'assist', re: /\bassist(?:s|ed|ing)? (?:to|at) (?:the |a |my |your |our |his |her )?(?:[A-Za-z]+ )?(?:class|classes|meeting|school|university|party|wedding|course|event|concert|church)\b/gi,
      msg: '"Asistir a" se dice "attend" ("assist" es ayudar).', fix: function (m) { return m.replace(/assist(\w*) (to|at) /i, 'attend$1 '); }, example: 'I attend English classes.' },
    { id: 'bored', re: /\bI(?:'m| am) boring\b/gi,
      msg: '"I am boring" es "soy aburrido". Si estás aburrido, di "I am bored".', fix: function (m) { return m.replace(/boring$/i, 'bored'); }, example: 'I am bored.', hint: true },
    { id: 'sensible', re: /\bsensible\b/gi,
      msg: 'Falso amigo: "sensible" significa "sensato". "Sensible" en español es "sensitive".', fix: function () { return 'sensitive'; }, example: 'She is very sensitive.', hint: true },
    { id: 'embarrassed', re: /\b(?:I'm|I am|she is|she's) embarrassed\b(?=[^.]*\b(?:baby|months?|pregnan))/gi,
      msg: 'Falso amigo: "embarrassed" es "avergonzada". "Embarazada" es "pregnant".', fix: function (m) { return m.replace(/embarrassed/i, 'pregnant'); }, example: 'She is pregnant.', hint: true }
  ];

  function check(text) {
    var found = [];
    var src = String(text || '');
    RULES.forEach(function (rule) {
      rule.re.lastIndex = 0;
      var m;
      while ((m = rule.re.exec(src)) !== null) {
        var raw = m[0];
        var lead = raw.match(/^(?:[.!?]\s+)/);
        var start = m.index + (lead ? lead[0].length : 0);
        var piece = lead ? raw.slice(lead[0].length) : raw;
        if (!piece) { rule.re.lastIndex++; continue; }
        if (rule.filter && !rule.filter(piece)) continue;
        var overlap = found.some(function (f) { return start < f.end && start + piece.length > f.start; });
        if (!overlap) {
          var fixed = rule.fix ? rule.fix(piece) : '';
          found.push({ id: rule.id, start: start, end: start + piece.length, text: piece, fix: fixed, message: rule.msg, example: rule.example, hint: !!rule.hint });
        }
        if (m[0].length === 0) rule.re.lastIndex++;
      }
    });
    return found.sort(function (a, b) { return a.start - b.start; });
  }

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // Texto del estudiante con los errores resaltados
  function highlight(text, found) {
    var out = '', pos = 0;
    found.forEach(function (f, i) {
      out += esc(text.slice(pos, f.start)) + '<mark class="es-mark' + (f.hint ? ' es-hint' : '') + '" title="' + esc(f.message) + '">' + esc(f.text) + '<sup>' + (i + 1) + '</sup></mark>';
      pos = f.end;
    });
    return out + esc(text.slice(pos));
  }

  // Bloque HTML listo para mostrar en la práctica de escritura
  function render(text, found) {
    if (!found.length) return '';
    var html = '<div class="practice-es-block"><div class="practice-es-title">🇨🇴 Errores típicos de hispanohablantes (' + found.length + ')</div>' +
      '<div class="practice-es-text">' + highlight(text, found) + '</div>';
    found.forEach(function (f, i) {
      html += '<div class="practice-es-item"><b>' + (i + 1) + '. «' + esc(f.text) + '»</b>' + (f.fix ? ' → <span class="practice-es-fix">' + esc(f.fix) + '</span>' : '') +
        '<div class="practice-es-why">' + (f.hint ? '💡 ' : '') + esc(f.message) + ' Ejemplo: <i>' + esc(f.example) + '</i></div></div>';
    });
    return html + '</div>';
  }

  var api = { check: check, highlight: highlight, render: render, rules: RULES.map(function (r) { return r.id; }) };
  if (root) root.ChargeLearnSpanishCheck = api;
  return api;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = spanishSpeakerCheckRuntime(null);
}
