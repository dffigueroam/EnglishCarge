// Carga y búsqueda de vocabulario para autocompletar y rellenar campos
let vocabWordEntriesMap = new Map();
let currentLevel = 'A1'; // Nivel actual por defecto

async function loadVocabularyData(level = 'A1') {
  const statusDiv = document.getElementById('vocabStatus');
  try {
    currentLevel = level;
    const filePath = `./data/vocabulary-data-${level}.json`;
    if (statusDiv) statusDiv.textContent = `⏳ Cargando vocabulario para nivel: ${level}...`;
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    vocabWordEntriesMap.clear(); // Limpiar mapa anterior
    if (data && data.vocabulary) {
      data.vocabulary.forEach(entry => {
        vocabWordEntriesMap.set((entry.word || '').toLowerCase(), entry);
      });
      window.vocabularyMap = vocabWordEntriesMap;
      window.vocabularyBase = data;
      if (statusDiv) statusDiv.textContent = `✔ Vocabulario cargado (${vocabWordEntriesMap.size} palabras)`;
      console.log(`Vocabulario cargado para ${level}:`, vocabWordEntriesMap.size, 'palabras');
      enableVocabInputs();
    } else {
      if (statusDiv) statusDiv.textContent = '⚠️ Vocabulario cargado pero sin estructura de vocabulary.';
      console.warn('Vocabulario cargado pero sin estructura de vocabulary.');
      enableVocabInputs();
    }
  } catch (error) {
    console.error(`Error cargando vocabulary-data-${level}.json:`, error);
    vocabWordEntriesMap.clear();
    if (statusDiv) statusDiv.textContent = `✖ Error cargando vocabulario: ${error.message}`;
    enableVocabInputs();
  }
}

function enableVocabInputs() {
  const wordInput = document.getElementById('v_word');
  const addButton = document.getElementById('btnAddVocab');
  const loader = document.getElementById('vocabLoader');
  
  if (wordInput) wordInput.disabled = false;
  if (addButton) addButton.disabled = false;
  if (loader) loader.style.display = 'none';
}

function findVocabularyEntry(word) {
  if (!vocabWordEntriesMap || vocabWordEntriesMap.size === 0) return null;
  const search = (word || '').toLowerCase().trim();
  return vocabWordEntriesMap.get(search) || null;
}

function detectWordType(word, entry) {
  // Si el JSON tiene un campo 'pos' (part of speech), usarlo
  if (entry && entry.pos) {
    return entry.pos;
  }
  
  // Usar heurísticas basadas en patrones de terminación
  const lowerWord = (word || '').toLowerCase();
  if (lowerWord.endsWith('ing')) return 'Verb';
  if (lowerWord.endsWith('ly')) return 'Adverb';
  if (lowerWord.endsWith('able') || lowerWord.endsWith('ible')) return 'Adjective';
  if (lowerWord.endsWith('ed')) return 'Adjective';
  if (lowerWord.endsWith('tion') || lowerWord.endsWith('sion')) return 'Noun';
  if (lowerWord.endsWith('ness')) return 'Noun';
  if (lowerWord.endsWith('ment')) return 'Noun';
  
  return null;
}

// Exponer la función globalmente para evitar problemas de scope
window.findVocabularyEntry = findVocabularyEntry;
window.detectWordType = detectWordType;
window.loadVocabularyData = loadVocabularyData;

// Exposición global de vocabWordEntriesMap mediante property descriptor
// para que siempre apunte al mapa actual, no a una copia
Object.defineProperty(window, 'vocabularyMap', {
  get() {
    return vocabWordEntriesMap;
  },
  enumerable: true,
  configurable: true
});

// No cargar automáticamente aquí - se llama desde index.html
// cuando el nivel está listo