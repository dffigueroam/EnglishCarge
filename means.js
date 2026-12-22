// means.js
// Búsqueda de significados del vocabulario usando los datos ya cargados por vocabulario.js

// Índice palabra → primera entrada con esa palabra (igual que el find() anterior).
// Se arma una sola vez por cada vocabulario cargado.
let meaningIndex = null;
let meaningIndexSource = null;

function getMeaningIndex() {
  const base = window.vocabularyBase;
  if (!base || !Array.isArray(base.vocabulary)) return null;
  if (meaningIndexSource !== base) {
    meaningIndex = new Map();
    base.vocabulary.forEach(v => {
      const key = ((v && v.word) || '').toLowerCase();
      if (key && !meaningIndex.has(key)) meaningIndex.set(key, v);
    });
    meaningIndexSource = base;
  }
  return meaningIndex;
}

// Posibles formas base de una palabra conjugada: rented → rent, babysitting → babysit,
// canceled → cancel, worries → worry, baked → bake, kids → kid.
function baseFormCandidates(word) {
  const out = [];
  const add = w => { if (w && w.length > 1 && !out.includes(w)) out.push(w); };
  const undouble = w => (/([b-df-hj-np-tv-z])\1$/.test(w) ? w.slice(0, -1) : null);
  if (word.endsWith('ies')) add(word.slice(0, -3) + 'y');
  if (word.endsWith('es')) add(word.slice(0, -2));
  if (word.endsWith('s') && !word.endsWith('ss')) add(word.slice(0, -1));
  if (word.endsWith('ied')) add(word.slice(0, -3) + 'y');
  if (word.endsWith('ed')) {
    const stem = word.slice(0, -2);
    add(stem); add(stem + 'e'); add(undouble(stem));
  }
  if (word.endsWith('ing')) {
    const stem = word.slice(0, -3);
    add(stem); add(stem + 'e'); add(undouble(stem));
    if (stem.endsWith('y')) add(stem.slice(0, -1) + 'ie');
  }
  return out;
}

function meaningOf(entry) {
  if (entry && entry.meanings && entry.meanings.length > 0) {
    // Devuelve el primer significado español
    return entry.meanings[0].definition_es || entry.meanings[0].definition_en || '';
  }
  return null;
}

function getMeaning(word) {
  word = (word || '').toLowerCase().trim();

  // Usar el vocabulario que ya está cargado por nivel desde vocabulario.js
  const index = getMeaningIndex();
  if (!index) return null;

  // 1) La palabra tal cual (mismo resultado que antes)
  const exact = meaningOf(index.get(word));
  if (exact !== null) return exact;

  // 2) Si no está, se prueba su forma base (solo verbos y sustantivos regulares)
  for (const candidate of baseFormCandidates(word)) {
    const found = meaningOf(index.get(candidate));
    if (found !== null) return found;
  }

  return null;
}

// Exponer globalmente
window.getMeaning = getMeaning;
