// Carga y búsqueda de vocabulario para autocompletar y rellenar campos
let vocabWordEntriesMap = new Map();

async function loadVocabularyData() {
  try {
    const response = await fetch('./vocabulary-data.json');
    const data = await response.json();
    if (data && data.vocabulary) {
      data.vocabulary.forEach(entry => {
        vocabWordEntriesMap.set((entry.word || '').toLowerCase(), entry);
      });
      window.vocabularyMap = vocabWordEntriesMap;
      window.vocabularyBase = data; // Exponer el objeto completo
      console.log('Vocabulary data cargado (Map):', vocabWordEntriesMap.size, 'palabras');
      // Habilitar input y botón, ocultar loader
      document.getElementById('v_word').disabled = false;
      document.getElementById('btnAddVocab').disabled = false;
      const loader = document.getElementById('vocabLoader');
      if (loader) loader.style.display = 'none';
    } else {
      console.warn('Vocabulary data cargado pero sin vocabulario.');
    }
  } catch (error) {
    console.error('Error cargando vocabulary-data.json', error);
    vocabWordEntriesMap = new Map();
  }
}

function findVocabularyEntry(word) {
  if (!vocabWordEntriesMap || vocabWordEntriesMap.size === 0) return null;
  const search = (word || '').toLowerCase().trim();
  return vocabWordEntriesMap.get(search) || null;
}

// Exponer la función globalmente para evitar problemas de scope
window.findVocabularyEntry = findVocabularyEntry;
window.vocabularyMap = vocabularyMap;

// Llama esto en DOMContentLoaded
document.addEventListener('DOMContentLoaded', loadVocabularyData);