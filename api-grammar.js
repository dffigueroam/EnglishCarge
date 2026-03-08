/**
 * API GRAMMAR MODULE
 * Maneja la validación gramatical usando LanguageTool API
 * Servicio: api.languagetool.org/v2/check
 * 
 * IMPORTANTE: Cada usuario debe estar registrado con sus propias credenciales
 */

const apiConfig = require('./api-config.js');

const grammarAPI = {};

/**
 * Validar gramática usando credenciales del usuario
 * @param {string} username - Usuario autenticado
 * @param {string} text - Texto a validar
 * @returns {Promise<Array>} Array de errores gramaticales encontrados
 */
grammarAPI.checkGrammarWithLanguageTool = async function(username, text) {
  // Validar usuario existe
  if (!username || username.trim() === '') {
    throw new Error('❌ Username es requerido');
  }

  const user = apiConfig.getUser(username);
  
  try {
    console.log(`\n🔍 [${username}] Validando gramática...`);
    
    const endpoint = user.apiKeys.languageTool.endpoint;
    const params = new URLSearchParams({
      text: text,
      language: user.preferences.language
    });

    // Agregar API key si está disponible
    if (user.apiKeys.languageTool.apiKey) {
      params.append('api_key', user.apiKeys.languageTool.apiKey);
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      body: params
    });

    if (!response.ok) {
      console.error(`   ❌ Error HTTP ${response.status}: ${response.statusText}`);
      throw new Error('API no disponible');
    }

    const data = await response.json();
    const matches = data.matches || [];
    console.log(`   ✅ [${username}] Validación completada. Errores encontrados: ${matches.length}`);

    // Actualizar estadísticas de usuario
    apiConfig.updateUserStats(username, 'grammar', 1);

    return matches.map(match => {
      const category = grammarAPI.translateGrammarErrorCategory(match.rule.id);
      return {
        message: category + ': ' + match.message,
        rule: match.rule.description || match.rule.id,
        suggestions: (match.replacements || []).slice(0, 3).map(r => r.value),
        username: username,
        timestamp: new Date().toISOString()
      };
    });
  } catch (error) {
    console.warn('⚠️ [' + username + '] Error de LanguageTool API:', error.message);
    return [];
  }
};

grammarAPI.translateGrammarErrorCategory = function(ruleId) {
  const categories = {
    'UPPERCASE_SENTENCE_START': '🔤 Mayúsculas',
    'MORFOLOGIK_RULE': '📖 Ortografía',
    'EN_A_VS_AN': '📝 Artículo',
    'ARTICLE_MISSING': '📝 Artículo faltante',
    'EN_UNPAIRED_BRACKETS': '⚠️ Paréntesis sin cerrar',
    'WHITESPACE_RULE': '⚠️ Espaciado',
    'DOUBLE_PUNCTUATION': '📝 Puntuación doble',
    'COMMA_PARENTHESIS_WHITESPACE': '⚠️ Espaciado',
    'ENGLISH_WORD_REPEAT': '⚠️ Palabra repetida',
    'HE_VERB_AGR': '⚖️ Concordancia sujeto-verbo',
    'AGREEMENT_SENT_START': '⚖️ Concordancia',
    'BEEN_PART_AGREEMENT': '⚖️ Concordancia verbal',
    'DT_PRP': '📝 Error de determinante',
    'IT_VBZ': '⚖️ Concordancia',
    'THIS_NNS': '⚖️ Concordancia singular/plural'
  };
  
  for (const key in categories) {
    if (ruleId.includes(key)) return categories[key];
  }
  return '📋 Gramática';
};

// ============================================================
// EXPORT
// ============================================================
module.exports = grammarAPI;
