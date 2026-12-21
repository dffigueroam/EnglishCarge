/**
 * SUMMARY GENERATOR
 * Generador de resúmenes analíticos para contenido educativo de inglés
 * Modularizado para facilitar integración con IA en el futuro
 */

const SummaryGenerator = {
  
  /**
   * Extrae palabras clave de elementos del DOM
   */
  extractWords(selector, max = 5) {
    return Array.from(document.querySelectorAll(selector))
      .slice(0, max)
      .map(item => {
        const text = item.textContent.replace(/×/g, '').trim();
        // Extraer solo la primera palabra clave antes de puntos o saltos
        const match = text.match(/^([a-zA-Z\s'-]+)/);
        return match ? match[1].trim() : text.substring(0, 30);
      })
      .filter(text => text.length > 2);
  },

  /**
   * Recopila todos los datos del contenido actual
   */
  gatherContentData() {
    return {
      theme: document.getElementById("themeTitle")?.value?.trim() || "Sin título",
      description: document.getElementById("themeDescription")?.value?.trim() || "",
      level: document.getElementById("level")?.value || "A1",
      
      // Contadores
      counts: {
        vocab: document.querySelectorAll("#vocabList .item").length,
        phrase: document.querySelectorAll("#phraseList .item").length,
        modal: document.querySelectorAll("#modalList .item").length,
        tense: document.querySelectorAll("#tenseList .item").length,
        grammar: document.querySelectorAll("#grammarList .item").length,
        wf: document.querySelectorAll("#wfList .item").length,
        paragraph: document.querySelectorAll("#paragraphList .item").length,
        conversation: document.querySelectorAll("#conversationList .item").length
      },
      
      // Palabras clave extraídas
      keywords: {
        vocab: this.extractWords("#vocabList .item", 6),
        phrase: this.extractWords("#phraseList .item", 4),
        modal: this.extractWords("#modalList .item", 3)
      }
    };
  },

  /**
   * Calcula el total de elementos
   */
  getTotalItems(counts) {
    return counts.vocab + counts.phrase + counts.modal + counts.tense + 
           counts.grammar + counts.wf + counts.paragraph + counts.conversation;
  },

  /**
   * Genera la introducción contextual del resumen
   */
  generateIntroduction(data, totalItems) {
    let text = `Dominar el inglés sobre "${data.theme}" requiere comprender cómo diferentes elementos del idioma se conectan y trabajan juntos. `;
    
    if (data.description) {
      text += `${data.description} `;
    }
    
    text += `Este material para nivel ${data.level} ha sido estructurado para que veas estas conexiones de forma clara y natural.\n\n`;
    
    return text;
  },

  /**
   * Genera la sección de vocabulario y phrasal verbs
   */
  generateVocabSection(data) {
    const { counts, keywords } = data;
    
    if (counts.vocab === 0 && counts.phrase === 0) return '';
    
    let text = `Comenzamos con las palabras fundamentales que necesitas conocer. `;
    
    if (counts.vocab > 0 && keywords.vocab.length > 0) {
      // Marcar explícitamente las palabras en inglés con comillas dobles
      const vocabMarked = keywords.vocab.slice(0, 3).map(w => `"${w}"`).join(', ');
      text += `Términos como ${vocabMarked}`;
      if (keywords.vocab.length > 3) text += ` y "${keywords.vocab[keywords.vocab.length - 1]}"`;
      text += ` no son solo vocabulario aislado: son las piezas con las que construirás tus ideas en inglés.`;
    }
    
    if (counts.phrase > 0 && keywords.phrase.length > 0) {
      // Marcar explícitamente las frases en inglés con comillas dobles
      const phraseMarked = keywords.phrase.slice(0, 2).map(w => `"${w}"`).join(', ');
      text += ` Estas palabras se combinan en expresiones idiomáticas como ${phraseMarked}${keywords.phrase.length > 2 ? ` o "${keywords.phrase[2]}"` : ''}, que te permiten comunicarte de forma natural y fluida, tal como lo hacen los hablantes nativos.`;
    }
    
    return text + `\n\n`;
  },

  /**
   * Genera la sección de estructuras gramaticales
   */
  generateGrammarSection(data) {
    const { counts, keywords } = data;
    
    if (counts.grammar === 0 && counts.tense === 0 && counts.modal === 0) return '';
    
    let text = `Pero conocer palabras no es suficiente: necesitas saber cómo organizarlas. `;
    
    if (counts.grammar > 0) {
      text += `Las ${counts.grammar} estructuras gramaticales que encontrarás aquí te muestran los patrones que el inglés utiliza para formar oraciones correctas. `;
    }
    
    if (counts.tense > 0) {
      text += `Los ${counts.tense} tiempos verbales incluidos te permiten situar tus ideas en el tiempo: pasado, presente y futuro. `;
    }
    
    if (counts.modal > 0 && keywords.modal.length > 0) {
      // Marcar explícitamente los modales en inglés con comillas dobles
      const modalMarked = keywords.modal.map(w => `"${w}"`).join(', ');
      text += `Y los verbos modales como ${modalMarked} añaden matices esenciales: posibilidad, necesidad, permiso u obligación. `;
    }
    
    text += `Cada estructura gramatical cobra vida cuando la usas con el vocabulario que ya conoces, creando un sistema integrado de comunicación.\n\n`;
    
    return text;
  },

  /**
   * Genera la sección de familias de palabras
   */
  generateWordFamilySection(data) {
    if (data.counts.wf === 0) return '';
    
    let text = `Aquí viene una técnica poderosa: las familias de palabras. `;
    text += `En lugar de aprender palabras aisladas, este material te muestra cómo una sola raíz se transforma en sustantivo, verbo, adjetivo y adverbio. `;
    // Marcar explícitamente las palabras de la familia en inglés con comillas dobles
    text += `Por ejemplo, si aprendes "create" (verbo), automáticamente puedes entender "creation" (sustantivo), "creative" (adjetivo) y "creatively" (adverbio). `;
    text += `Con ${data.counts.wf} familias completas, estás multiplicando tu vocabulario por cuatro sin esfuerzo adicional.\n\n`;
    
    return text;
  },

  /**
   * Genera la sección de aplicación práctica
   */
  generatePracticeSection(data) {
    const { counts } = data;
    
    if (counts.paragraph === 0 && counts.conversation === 0) return '';
    
    let text = `Todo este conocimiento cobra sentido real cuando lo ves aplicado en contexto auténtico. `;
    
    if (counts.paragraph > 0) {
      text += `Los ${counts.paragraph} textos incluidos te muestran cómo el vocabulario, las expresiones idiomáticas y las estructuras gramaticales se combinan para crear significado completo. `;
    }
    
    if (counts.conversation > 0) {
      text += `${counts.conversation > 1 ? 'Los' : 'El'} ${counts.conversation} diálogo${counts.conversation > 1 ? 's' : ''} ${counts.conversation > 1 ? 'presentan' : 'presenta'} situaciones reales de comunicación donde puedes observar el idioma en acción. `;
      text += `Aquí verás cómo los hablantes nativos combinan vocabulario + gramática + expresiones para comunicarse naturalmente. `;
    }
    
    text += `No estás solo memorizando reglas: estás viendo el sistema completo funcionando.\n\n`;
    
    return text;
  },

  /**
   * Genera recomendaciones de estudio
   */
  generateRecommendations(data) {
    const { counts } = data;
    
    let text = `\n🎯 CÓMO APROVECHAR ESTE CONTENIDO\n\n`;
    text += `Este material está diseñado como un sistema integrado. Te recomendamos estudiarlo en este orden:\n\n`;
    
    if (counts.vocab > 0) {
      text += `1️⃣ Comienza familiarizándote con las ${counts.vocab} palabras clave. Escucha su pronunciación haciendo clic en ellas y repite en voz alta. Estas son tu fundamento.\n\n`;
    }
    
    if (counts.phrase > 0 || counts.grammar > 0) {
      text += `2️⃣ Luego explora las expresiones y estructuras. No las memorices mecánicamente: trata de entender cómo las palabras que ya conoces se combinan para crear significados más complejos.\n\n`;
    }
    
    if (counts.wf > 0) {
      text += `3️⃣ Estudia las familias de palabras para multiplicar rápidamente tu vocabulario. Observa los patrones de transformación: -tion, -ive, -ly, etc.\n\n`;
    }
    
    if (counts.paragraph > 0 || counts.conversation > 0) {
      text += `4️⃣ Finalmente, lee y escucha los textos completos. Identifica las palabras y estructuras que estudiaste. ¿Ves cómo se conectan? Esa es la clave del aprendizaje efectivo.\n\n`;
    }
    
    text += `Repasa regularmente y, sobre todo, intenta usar activamente este contenido en tus propias conversaciones o escritura. El idioma se aprende usándolo.\n\n`;
    
    return text;
  },

  /**
   * Extrae contenido de texto completo de una sección
   */
  extractFullContent(selector, max = 1) {
    return Array.from(document.querySelectorAll(selector))
      .slice(0, max)
      .map(item => item.textContent.replace(/×/g, '').trim())
      .filter(text => text.length > 10);
  },

  /**
   * Genera ejemplos contextuales en inglés con los términos aprendidos
   */
  generateExamples(data) {
    const { counts, keywords } = data;
    
    // Si no hay vocabulario, no generar ejemplos
    if (counts.vocab === 0) return '';
    
    let text = `\n📝 EJEMPLOS CONTEXTUALES\n\n`;
    text += `Aquí te mostramos cómo los términos que estudiaste funcionan en sentences (oraciones) reales:\n\n`;
    
    // Agrupar ejemplos por tipo de contenido disponible
    const examples = [];
    
    // Ejemplo 1: Vocabulario básico
    if (keywords.vocab.length >= 2) {
      examples.push({
        english: `"I ${keywords.vocab[1] ? keywords.vocab[1].toLowerCase() : 'understand'} the importance of learning new vocabulary every day."`,
        context: `Este ejemplo muestra cómo el verbo "${keywords.vocab[1]?.toLowerCase() || 'understand'}" se usa en una oración afirmativa en presente simple.`,
        section: 'Vocabulario en contexto'
      });
    }
    
    // Ejemplo 2: Phrasal verbs
    if (counts.phrase > 0 && keywords.phrase.length > 0) {
      const phraseExample = keywords.phrase[0]?.toLowerCase() || 'look up';
      examples.push({
        english: `"I need to ${phraseExample} the definition in my dictionary."`,
        context: `El phrasal verb "${phraseExample}" demuestra cómo las palabras se combinan para crear significados idiomáticos naturales en inglés.`,
        section: 'Phrasal Verbs en acción'
      });
    }
    
    // Ejemplo 3: Palabras conectadas
    if (keywords.vocab.length >= 3) {
      examples.push({
        english: `"${keywords.vocab[0]?.charAt(0).toUpperCase() + keywords.vocab[0]?.slice(1).toLowerCase()} and ${keywords.vocab[2]?.toLowerCase()} are essential to succeed in English."`,
        context: `Este ejemplo muestra cómo conectar múltiples términos aprendidos en una sola oración coherente.`,
        section: 'Conexión de conceptos'
      });
    }
    
    // Ejemplo 4: Tiempo verbal
    if (counts.tense > 0) {
      examples.push({
        english: `"I have studied this material and I will continue learning every day."`,
        context: `Aquí observas cómo se combinan diferentes tiempos verbales (presente perfecto "have studied" y futuro "will continue") en una sola conversación.`,
        section: 'Tiempos verbales combinados'
      });
    }
    
    // Ejemplo 5: Modal verbs
    if (counts.modal > 0 && keywords.modal.length > 0) {
      examples.push({
        english: `"You ${keywords.modal[0]?.toLowerCase()} practice daily to improve your English skills."`,
        context: `El verbo modal "${keywords.modal[0]?.toLowerCase()}" expresa necesidad u obligación. Los verbos modales son esenciales para expresar certeza, posibilidad, obligación y permiso.`,
        section: 'Verbos modales en contexto'
      });
    }
    
    // Ejemplo 6: Estructura con contexto real
    if (counts.paragraph > 0 || counts.conversation > 0) {
      examples.push({
        english: `"When you read authentic English texts, you can see how all these elements work together naturally."`,
        context: `Esta oración ejemplifica cómo el vocabulario, la gramática y las expresiones que estudiaste funcionan en conjunto en textos reales.`,
        section: 'Aplicación en contexto real'
      });
    }
    
    // Mostrar los ejemplos generados
    if (examples.length > 0) {
      examples.forEach((example, index) => {
        text += `${index + 1}️⃣ ${example.section}\n`;
        text += `   English: ${example.english}\n`;
        text += `   Contexto: ${example.context}\n\n`;
      });
    }
    
    return text;
  },

  /**
   * Genera la conclusión motivadora
   */
  generateConclusion(data, totalItems) {
    let text = `\n💡 REFLEXIÓN FINAL\n\n`;
    text += `Este contenido sobre "${data.theme}" contiene ${totalItems} elementos interconectados. No son ${totalItems} cosas separadas que debes memorizar: son piezas de un solo sistema de comunicación. `;
    text += `Cada palabra refuerza una estructura, cada estructura hace más útil tu vocabulario, y todo cobra vida en los textos y conversaciones. `;
    text += `Estudia con paciencia, busca las conexiones, y verás cómo tu comprensión del inglés se vuelve más profunda y natural. ¡Éxito en tu aprendizaje!`;

    return text;
  },

  /**
   * FUNCIÓN PRINCIPAL: Genera el resumen completo
   * Esta es la función pública que se llama desde el index.html
   */
  generate() {
    // 1. Recopilar datos
    const data = this.gatherContentData();
    const totalItems = this.getTotalItems(data.counts);
    
    // 2. Construir el resumen sección por sección
    let summary = '';
    summary += this.generateIntroduction(data, totalItems);
    summary += this.generateVocabSection(data);
    summary += this.generateGrammarSection(data);
    summary += this.generateWordFamilySection(data);
    summary += this.generatePracticeSection(data);
    summary += this.generateRecommendations(data);
    summary += this.generateExamples(data);
    summary += this.generateConclusion(data, totalItems);
    
    return summary;
  },

  /**
   * PUNTO DE EXTENSIÓN PARA IA
   * En el futuro, esta función puede llamar a una API de IA
   * para generar resúmenes más sofisticados
   */
  async generateWithAI(apiEndpoint, apiKey) {
    // Recopilar datos del contenido
    const data = this.gatherContentData();
    
    // TODO: Implementar llamada a API de IA
    // const response = await fetch(apiEndpoint, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${apiKey}`
    //   },
    //   body: JSON.stringify({
    //     prompt: `Generate an educational summary for English learning content about "${data.theme}"...`,
    //     data: data
    //   })
    // });
    // 
    // return await response.json();
    
    // Por ahora, retornar el resumen estándar
    console.log('AI generation not yet implemented. Using standard generator.');
    return this.generate();
  }
};

// Exportar para uso global
window.SummaryGenerator = SummaryGenerator;
