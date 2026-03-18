// means.js
// Búsqueda de significados del vocabulario usando los datos ya cargados por vocabulario.js

function getMeaning(word) {
  word = (word || '').toLowerCase().trim();
  
  // Usar el vocabulario que ya está cargado por nivel desde vocabulario.js
  if (window.vocabularyBase && window.vocabularyBase.vocabulary) {
    const entry = window.vocabularyBase.vocabulary.find(v => 
      (v.word || '').toLowerCase() === word
    );
    
    if (entry && entry.meanings && entry.meanings.length > 0) {
      // Devuelve el primer significado español
      return entry.meanings[0].definition_es || entry.meanings[0].definition_en || '';
    }
  }
  
  return null;
}

// Exponer globalmente
window.getMeaning = getMeaning;
