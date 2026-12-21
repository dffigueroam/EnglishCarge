/**
 * GRAMMAR CHECKER MODULE
 * Funcionalidad de práctica de escritura con validación local + LanguageTool API
 * CON SISTEMA DE LIMITACIONES PARA PROTEGER SERVIDOR
 */

(function() {
  'use strict';

  // ============================================================
  // Inicializa el validador de gramática y ortografía en la sección de práctica
  window.initGrammarChecker = function() {
    // Obtiene los elementos principales del DOM
    const practiceInput = document.getElementById('practiceInput');
    const practiceBtn = document.getElementById('practiceBtn');
    const practiceResults = document.getElementById('practiceResults');

    // Si falta algún elemento, no se puede inicializar
    if (!practiceBtn || !practiceInput || !practiceResults) {
      console.warn('⚠️ Grammar checker: elementos no encontrados en el DOM');
      return;
    }

    // Inserta el panel de límites de uso antes del input de práctica
    const limitsPanel = createLimitsPanel();
    practiceInput.parentNode.insertBefore(limitsPanel, practiceInput);

    // Configura el evento para guardar la API Key de LanguageTool
    const saveApiKeyBtn = document.getElementById('saveApiKey');
    const apiKeyInput = document.getElementById('languageToolApiKey');
    const apiKeyStatus = document.getElementById('apiKeyStatus');

    if (saveApiKeyBtn) {
      saveApiKeyBtn.addEventListener('click', function() {
        const key = apiKeyInput.value.trim();
        if (!key) {
          apiKeyStatus.style.display = 'block';
          apiKeyStatus.style.color = '#d9534f';
          apiKeyStatus.textContent = '❌ Ingresa una API Key válida';
          return;
        }
        // Guarda la API Key en el limitador de uso
        const limiter = initRateLimiter();
        limiter.userApiKey = key;
        saveRateLimiter(limiter);
        // Feedback visual de éxito
        apiKeyStatus.style.display = 'block';
        apiKeyStatus.style.color = '#5cb85c';
        apiKeyStatus.textContent = '✅ API Key guardada. Ahora tendrás límites más altos';
        apiKeyInput.value = '';
      });
    }

    // Permite mostrar/ocultar información de limitaciones
    const toggleBtn = document.getElementById('toggleLimitsInfo');
    const limitsInfo = document.getElementById('limitsInfo');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function() {
        limitsInfo.style.display = limitsInfo.style.display === 'none' ? 'block' : 'none';
      });
    }

    // Evento principal: al hacer click en el botón de validar
    practiceBtn.addEventListener('click', async function() {
      const text = practiceInput.value.trim();

      // Si el campo está vacío, muestra error
      if (!text) {
        practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ Por favor escribe una frase primero</strong></div>';
        practiceResults.classList.add('show');
        return;
      }

      // Verifica que la longitud no exceda el máximo permitido
      if (text.length > LIMITS.maxTextLength) {
        practiceResults.innerHTML = '<div class="practice-results error show"><strong>❌ El texto es demasiado largo</strong><br>Máximo: ' + LIMITS.maxTextLength + ' caracteres. Actual: ' + text.length + '</div>';
        practiceResults.classList.add('show');
        return;
      }

      // Verifica los límites de uso (rate limit)
      const limiter = initRateLimiter();
      const remaining = getRemainingChecks();
      // Actualiza el display de checks restantes
      document.getElementById('checksRemaining').textContent = remaining;
      if (remaining === 0 && !limiter.userApiKey) {
        practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ Has alcanzado el límite de validaciones</strong><br>Se permiten 5 validaciones cada 24 horas en modo gratuito (IP compartida).<br><strong>Solución:</strong> Proporciona tu propia API Key de LanguageTool (es gratis)</div>';
        practiceResults.classList.add('show');
        return;
      }

      // Deshabilita el botón y muestra estado de validación
      practiceBtn.disabled = true;
      practiceBtn.textContent = '⏳ Validando...';
      practiceResults.classList.remove('show');

      try {
        // Validación local rápida (errores comunes)
        const localErrors = performLocalGrammarCheck(text);

        // Llama a la API de LanguageTool para validación avanzada
        const apiErrors = await checkWithLanguageTool(text);

        // Cuenta esta validación para el rate limit
        if (apiErrors.length > 0 || apiErrors.length === 0) {
          incrementCheckCount();
          document.getElementById('checksRemaining').textContent = getRemainingChecks();
        }

        // Combina errores locales y de API
        const allErrors = [...localErrors, ...apiErrors];

        // Muestra resultados al usuario
        if (allErrors.length === 0) {
          practiceResults.innerHTML = '<div class="practice-results success show">✅ <strong>¡Excelente!</strong> No se encontraron errores de gramática u ortografía.</div>';
        } else {
          let errorHTML = '<div class="practice-results error show"><strong>🔴 Se encontraron ' + allErrors.length + ' error(es):</strong><br>';
          allErrors.forEach((err, idx) => {
            errorHTML += '<div class="practice-error-item">';
            errorHTML += '<div class="practice-error-text">' + (idx + 1) + '. ' + (err.message || err.rule) + '</div>';
            if (err.suggestions && err.suggestions.length > 0) {
              errorHTML += '<div class="practice-suggestion">💡 Sugerencias: ' + err.suggestions.join(', ') + '</div>';
            }
            errorHTML += '</div>';
          });
          errorHTML += '</div>';
          practiceResults.innerHTML = errorHTML;
        }

        practiceResults.classList.add('show');
      } catch (error) {
        // Manejo de errores de red o API
        console.error('Error en validación:', error);
        practiceResults.innerHTML = '<div class="practice-results error show">❌ Error al validar: ' + error.message + '</div>';
        practiceResults.classList.add('show');
      } finally {
        // Restaura el estado del botón
        practiceBtn.disabled = false;
        practiceBtn.textContent = '🔍 Verificar Gramática';
      }
    });

    // Si existe una API Key guardada, muestra el estado expandido
    const limiter = initRateLimiter();
    if (limiter.userApiKey) {
      const status = document.getElementById('apiKeyStatus');
      status.style.display = 'block';
      status.style.color = '#5cb85c';
      status.textContent = '✅ API Key personal detectada. Límites expandidos.';
    }

    // Mensaje de éxito en consola
    console.log('✅ Grammar checker inicializado');
  };
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function() {
        limitsInfo.style.display = limitsInfo.style.display === 'none' ? 'block' : 'none';
      });
    }

    // Evento principal de validación
    practiceBtn.addEventListener('click', async function() {
      const text = practiceInput.value.trim();

      if (!text) {
        practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ Por favor escribe una frase primero</strong></div>';
        practiceResults.classList.add('show');
        return;
      }

      // Verificar longitud
      if (text.length > LIMITS.maxTextLength) {
        practiceResults.innerHTML = '<div class="practice-results error show"><strong>❌ El texto es demasiado largo</strong><br>Máximo: ' + LIMITS.maxTextLength + ' caracteres. Actual: ' + text.length + '</div>';
        practiceResults.classList.add('show');
        return;
      }

      // Verificar límites
      const limiter = initRateLimiter();
      const remaining = getRemainingChecks();
      
      // Actualizar display de checks restantes
      document.getElementById('checksRemaining').textContent = remaining;

      if (remaining === 0 && !limiter.userApiKey) {
        practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ Has alcanzado el límite de validaciones</strong><br>Se permiten 5 validaciones cada 24 horas en modo gratuito (IP compartida).<br><strong>Solución:</strong> Proporciona tu propia API Key de LanguageTool (es gratis)</div>';
        practiceResults.classList.add('show');
        return;
      }

      practiceBtn.disabled = true;
      practiceBtn.textContent = '⏳ Validando...';
      practiceResults.classList.remove('show');

      try {
        // Validación local rápida
        const localErrors = performLocalGrammarCheck(text);

        // Solicitar LanguageTool API
        const apiErrors = await checkWithLanguageTool(text);

        // Contar esta solicitud
        if (apiErrors.length > 0 || apiErrors.length === 0) {
          incrementCheckCount();
          document.getElementById('checksRemaining').textContent = getRemainingChecks();
        }

        // Combinar y mostrar resultados
        const allErrors = [...localErrors, ...apiErrors];

        if (allErrors.length === 0) {
          practiceResults.innerHTML = '<div class="practice-results success show">✅ <strong>¡Excelente!</strong> No se encontraron errores de gramática u ortografía.</div>';
        } else {
          let errorHTML = '<div class="practice-results error show"><strong>🔴 Se encontraron ' + allErrors.length + ' error(es):</strong><br>';
          allErrors.forEach((err, idx) => {
            errorHTML += '<div class="practice-error-item">';
            errorHTML += '<div class="practice-error-text">' + (idx + 1) + '. ' + (err.message || err.rule) + '</div>';
            if (err.suggestions && err.suggestions.length > 0) {
              errorHTML += '<div class="practice-suggestion">💡 Sugerencias: ' + err.suggestions.join(', ') + '</div>';
            }
            errorHTML += '</div>';
          });
          errorHTML += '</div>';
          practiceResults.innerHTML = errorHTML;
        }

        practiceResults.classList.add('show');
      } catch (error) {
        console.error('Error en validación:', error);
        practiceResults.innerHTML = '<div class="practice-results error show">❌ Error al validar: ' + error.message + '</div>';
        practiceResults.classList.add('show');
      } finally {
        practiceBtn.disabled = false;
        practiceBtn.textContent = '🔍 Verificar Gramática';
      }
    });

    // Restaurar API key si existe
    const limiter = initRateLimiter();
    if (limiter.userApiKey) {
      const status = document.getElementById('apiKeyStatus');
      status.style.display = 'block';
      status.style.color = '#5cb85c';
      status.textContent = '✅ API Key personal detectada. Límites expandidos.';
    }

    console.log('✅ Grammar checker inicializado');
  };

  // ============================================================
  // VALIDACIÓN LOCAL BÁSICA (sin API)
  // ============================================================
  function performLocalGrammarCheck(text) {
    const errors = [];

    // Patrón 1: Contracciones comunes mal escritas
    const contractionPattern = /\b(dont|didnt|cant|wont|isnt|arent|havent|hasnt|shouldnt|wouldnt|couldnt)\b/gi;
    let match;
    const contractionMap = {
      'dont': "don't", 'didnt': "didn't", 'cant': "can't", 'wont': "won't",
      'isnt': "isn't", 'arent': "aren't", 'havent': "haven't", 'hasnt': "hasn't",
      'shouldnt': "shouldn't", 'wouldnt': "wouldn't", 'couldnt': "couldn't"
    };
    
    while ((match = contractionPattern.exec(text)) !== null) {
      const wrongForm = match[0].toLowerCase();
      errors.push({
        message: `Contracción mal escrita: "${match[0]}" debería ser "${contractionMap[wrongForm]}"`,
        rule: 'CONTRACTION_MISSING_APOSTROPHE',
        suggestions: [contractionMap[wrongForm]]
      });
    }

    // Patrón 2: Mayúscula inicial
    if (text.length > 0 && !/^[A-Z]|^['"\u201C]/.test(text)) {
      errors.push({
        message: 'La frase debe comenzar con mayúscula',
        rule: 'CAPITALIZATION_START',
        suggestions: [text.charAt(0).toUpperCase() + text.slice(1)]
      });
    }

    // Patrón 3: Puntuación final
    if (!/[.!?\\n]$/.test(text)) {
      errors.push({
        message: 'La frase debe terminar con puntuación (. ! ?)',
        rule: 'PUNCTUATION_END',
        suggestions: [text + '.']
      });
    }

    // Patrón 4: Doble espacio
    if (/  +/.test(text)) {
      errors.push({
        message: 'Se detectaron espacios dobles',
        rule: 'DOUBLE_SPACE',
        suggestions: [text.replace(/  +/g, ' ')]
      });
    }

    return errors;
  }

  // ============================================================
  // LANGUAGETOOL API INTEGRATION
  // ============================================================
  
  // Traducir categorías de errores al español
  function translateErrorCategory(ruleId) {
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
  }
  
  
  async function checkWithLanguageTool(text) {
    try {
      const limiter = initRateLimiter();
      const apiKeyConfig = limiter.userApiKey || '';
      
      const body = new URLSearchParams({
        text: text,
        language: 'en-US'
      });

      // Agregar credenciales si están disponibles
      // Formato esperado: username:apikey
      if (apiKeyConfig && apiKeyConfig.includes(':')) {
        const [username, apiKey] = apiKeyConfig.split(':');
        if (username && apiKey) {
          body.append('username', username.trim());
          body.append('apiKey', apiKey.trim());
          console.log('✅ Using custom API credentials (username:', username + ')');
        }
      }

      const response = await fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        body: body
      });

      if (!response.ok) {
        throw new Error('API no disponible');
      }

      const data = await response.json();
      const matches = data.matches || [];

      return matches.map(match => {
        const category = translateErrorCategory(match.rule.id);
        return {
          message: category + ': ' + match.message,
          rule: match.rule.description || match.rule.id,
          suggestions: match.replacements.slice(0, 3).map(r => r.value)
        };
      });
    } catch (error) {
      console.warn('Error de LanguageTool API:', error);
      return [];
    }
  }

})();
