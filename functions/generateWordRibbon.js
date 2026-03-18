/**
 * generateWordRibbon.js
 * Genera la cintilla de palabras, phrasal verbs o expresiones para el nivel seleccionado.
 * Recibe el nivel, tipo de cintilla ("vocabulary", "phrasal", "expressions"), y callback para renderizar.
 * Lee los datos desde la carpeta /data.
 */

async function generateWordRibbon(level, ribbonType = "vocabulary") {
  // Mapear tipo a archivo
  const fileMap = {
    vocabulary: `data/vocabulary-data-${level}.json`,
    phrasal: `data/phrasal-data-${level}.json`,
    expressions: `data/vocabulario-expresiones-${level}.json`
  };
  const filePath = fileMap[ribbonType] || fileMap.vocabulary;

  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error(`No se pudo cargar ${filePath}`);
    const json = await response.json();
    let items = [];
    if (ribbonType === "vocabulary") {
      items = (json.vocabulary || []).map(entry => entry.word).filter(Boolean);
    } else if (ribbonType === "phrasal") {
      items = (json.phrasal_verbs || []).map(entry => entry.base).filter(Boolean);
    } else if (ribbonType === "expressions") {
      items = (json.expressions || []).map(entry => entry.phrase).filter(Boolean);
    }
    return items;
  } catch (error) {
    console.warn("Error generando cintilla:", error);
    return [];
  }
}

// Exportar para uso en exporter.js
if (typeof window !== "undefined") {
  window.generateWordRibbon = generateWordRibbon;
}

module.exports = generateWordRibbon;
