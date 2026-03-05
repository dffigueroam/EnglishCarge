/**
 * API GRAMMAR MODULE
 * Maneja la validación gramatical usando LanguageTool API
 * Servicio: api.languagetool.org/v2/check
 */

const grammarAPI = {};

grammarAPI.checkGrammarWithLanguageTool = async function(text) {
  try {
    console.log('🔍 Llamando a LanguageTool API para validar gramática...');
    const response = await fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      body: new URLSearchParams({
        text: text,
        language: 'en-US'
      })
    });

    if (!response.ok) {
      console.error(`   ❌ Error HTTP ${response.status}: ${response.statusText}`);
      throw new Error('API no disponible');
    }

    const data = await response.json();
    const matches = data.matches || [];
    console.log(`   ✅ Validación completada. Errores encontrados: ${matches.length}`);

    return matches.map(match => {
      const category = grammarAPI.translateGrammarErrorCategory(match.rule.id);
      return {
        message: category + ': ' + match.message,
        rule: match.rule.description || match.rule.id,
        suggestions: (match.replacements || []).slice(0, 3).map(r => r.value)
      };
    });
  } catch (error) {
    console.warn('⚠️ Error de LanguageTool API:', error.message);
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

module.exports = grammarAPI;
