// means.js
// Carga y búsqueda de significados del vocabulario

let meansVocabMap = new Map();

async function loadVocabulary() {
  try {
    const response = await fetch('vocabulary-data.json');
    const data = await response.json();
    if (data && data.vocabulary) {
      data.vocabulary.forEach(entry => {
        meansVocabMap.set(entry.word.toLowerCase(), entry.meanings);
      });
    }
    console.log('Vocabulario cargado:', meansVocabMap.size, 'palabras');
  } catch (error) {
    console.error('Error cargando vocabulary-data.json', error);
  }
}

function getMeaning(word) {
  word = (word || '').toLowerCase();
  if (meansVocabMap.has(word)) {
    // Devuelve el primer significado en español, si existe
    const meanings = meansVocabMap.get(word);
    if (meanings && meanings.length > 0) {
      return meanings[0].definition_es || '';
    }
  }
  return null;
}

// Llamar a loadVocabulary al cargar la página
if (typeof window !== 'undefined') {
  document.addEventListener('DOMContentLoaded', loadVocabulary);
}
