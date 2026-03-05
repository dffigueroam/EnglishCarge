/**
 * API TRANSLATION MODULE
 * Maneja la traducción de contenido usando MyMemory API
 * Servicio: api.mymemory.translated.net
 */

const translationAPI = {};

translationAPI.translateText = async function(text, langFrom, langTo) {
  if (!text || !text.trim()) {
    console.warn('⚠️ translateText: Texto vacío recibido');
    return '';
  }
  
  console.log(`🌍 Iniciando traducción: ${langFrom} → ${langTo}`);
  console.log(`   Texto original longitud: ${text.length} caracteres`);
  
  try {
    const chunks = splitTextForTranslation(text, 450);
    console.log(`   Dividido en ${chunks.length} chunks`);
    
    const translatedChunks = [];

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      console.log(`   📦 Traduciendo chunk ${i + 1}/${chunks.length} (${chunk.length} chars)...`);
      
      const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(chunk) + '&langpair=' + langFrom + '|' + langTo;
      const response = await fetch(url);

      if (!response.ok) {
        console.error(`   ❌ Error HTTP ${response.status}: ${response.statusText}`);
        throw new Error('Translation service unavailable (HTTP ' + response.status + ')');
      }

      const data = await response.json();
      const translated = (data && data.responseData && data.responseData.translatedText) || '';

      if (!translated.trim()) {
        console.error('   ❌ API devolvió traducción vacía');
        console.error('   Respuesta completa:', JSON.stringify(data));
        throw new Error('Translation failed - empty response');
      }

      console.log(`   ✅ Chunk ${i + 1} traducido: ${translated.substring(0, 50)}...`);
      translatedChunks.push(translated.trim());
      
      // Pequeño delay para evitar rate limiting (100ms es prudente)
      if (i < chunks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    const fullTranslation = translatedChunks.join(' ');
    console.log(`   ✅ Traducción completa: ${fullTranslation.length} caracteres`);
    return fullTranslation;
  } catch (error) {
    console.error('❌ Translation error:', error.message);
    console.error('   Stack:', error.stack);
    throw error;
  }
}

translationAPI.splitTextForTranslation = function(text, maxLength = 450) {
  const chunks = [];
  let remaining = (text || '').replace(/\s+/g, ' ').trim();

  while (remaining.length > maxLength) {
    let cutIndex = remaining.lastIndexOf('. ', maxLength);
    if (cutIndex < Math.floor(maxLength * 0.5)) {
      cutIndex = remaining.lastIndexOf(' ', maxLength);
    }
    if (cutIndex < 1) {
      cutIndex = maxLength;
    }

    chunks.push(remaining.slice(0, cutIndex + 1).trim());
    remaining = remaining.slice(cutIndex + 1).trim();
  }

  if (remaining) {
    chunks.push(remaining);
  }

  return chunks;
};

module.exports = translationAPI;
