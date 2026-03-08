// generateDeliveryJSON.js
// Función para generar un JSON estructurado para cualquier entrega ChargeLearn

/**
 * Genera el JSON estructurado para una entrega ChargeLearn
 * @param {Object} delivery - Objeto con todos los datos de la entrega
 * @returns {Object} - JSON estructurado listo para guardar
 */
function generateDeliveryJSON(delivery) {
  return {
    metadata: {
      theme: delivery.theme,
      description: delivery.description,
      level: delivery.level,
      author: delivery.author || "ChargeLearn System",
      generatedAt: delivery.generatedAt || new Date().toISOString(),
      format: "json_estruturado"
    },
    color_guide: delivery.color_guide || {},
    vocabulary: delivery.vocabulary || [],
    phrasal_verbs: delivery.phrasal_verbs || [],
    modal_verbs: delivery.modal_verbs || [],
    verb_tenses: delivery.verb_tenses || [],
    grammar: delivery.grammar || [],
    word_family: delivery.word_family || [],
    section_titles: delivery.section_titles || {},
    paragraph: Array.isArray(delivery.paragraph) ? delivery.paragraph : [delivery.paragraph],
    conversation: Array.isArray(delivery.conversation) ? delivery.conversation : [delivery.conversation],
    summary: delivery.summary || ""
  };
}

// Ejemplo de uso:
// const json = generateDeliveryJSON({ theme: "Greetings", ... });
// Guardar con fs.writeFileSync o descargar en navegador

module.exports = { generateDeliveryJSON };
