/**
 * API TRANSLATION MODULE
 * Maneja la traducción de contenido usando MyMemory API
 * Servicio: api.mymemory.translated.net
 * 
 * IMPORTANTE: Cada usuario debe estar registrado con sus propias credenciales
 */

const apiConfig = require('./api-config.js');

const translationAPI = {};
const MYMEMORY_ENABLED = false;

/**
 * Traducir texto usando credenciales del usuario
 * @param {string} username - Usuario autenticado
 * @param {string} text - Texto a traducir
 * @param {string} langFrom - Idioma origen (ej: 'es')
 * @param {string} langTo - Idioma destino (ej: 'en')
 * @returns {Promise<string>} Texto traducido
 */
translationAPI.translateText = async function(username, text, langFrom, langTo) {
  // Validar usuario existe
  if (!username || username.trim() === '') {
    throw new Error('❌ Username es requerido');
  }

  const user = apiConfig.getUser(username);
  
  if (!text || !text.trim()) {
    console.warn('⚠️ translateText: Texto vacío recibido');
    return '';
  }

  if (!MYMEMORY_ENABLED) {
    console.warn('[MyMemory] Desactivado: translateText devolvera vacio sin consumir API.');
    return '';
  }
  
  console.log(`\n🌍 [${username}] Iniciando traducción: ${langFrom} → ${langTo}`);
  console.log(`   📝 Texto original longitud: ${text.length} caracteres`);
  
  try {
    const config = apiConfig.getTimeoutConfig(username);
    const chunks = translationAPI.splitTextForTranslation(text, config.maxChunkSize);
    console.log(`   ✂️ Dividido en ${chunks.length} chunks (máx ${config.maxChunkSize} chars)`);
    
    const translatedChunks = [];
    const endpoint = user.apiKeys.myMemory.endpoint;

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      console.log(`   📦 [${i + 1}/${chunks.length}] Traduciendo chunk (${chunk.length} chars)...`);
      
      const url = endpoint + '?q=' + encodeURIComponent(chunk) + '&langpair=' + langFrom + '|' + langTo;
      
      // Agregar API key si está disponible
      const urlWithAuth = user.apiKeys.myMemory.apiKey 
        ? url + '&api_key=' + user.apiKeys.myMemory.apiKey
        : url;
      
      const response = await fetch(urlWithAuth);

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
      
      // Delay configurado por usuario para evitar rate limiting
      if (i < chunks.length - 1) {
        const delay = config.delayBetweenRequests;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    const fullTranslation = translatedChunks.join(' ');
    console.log(`   ✅ [${username}] Traducción completada: ${fullTranslation.length} caracteres`);
    
    // Actualizar estadísticas de usuario
    apiConfig.updateUserStats(username, 'translation', 1);
    apiConfig.updateUserStats(username, 'totalCharacters', text.length);
    
    return fullTranslation;
  } catch (error) {
    console.error('❌ [' + username + '] Translation error:', error.message);
    console.error('   Stack:', error.stack);
    throw error;
  }
}

translationAPI.splitTextForTranslation = function(text, maxLength = 450) {
  /**
   * Divide texto en chunks respetando límite de caracteres
   * @param {string} text - Texto a dividir
   * @param {number} maxLength - Longitud máxima por chunk
   * @returns {Array<string>} Array de chunks
   */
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

// ============================================================
// EXPORT
// ============================================================
module.exports = translationAPI;
