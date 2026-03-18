/**
 * extractColorGuideAndWordFamily.js
 * Extrae la guía de colores y el HTML de la sección Word Family del index para exportar con los mismos estilos.
 * Uso: Llamar desde exporter.js y pasar el resultado al generador de HTML exportado.
 */

function extractColorGuideAndWordFamily() {
  // Extraer la guía de colores
  const colorGuideBar = document.getElementById('colorGuideBar');
  let colorGuideHTML = '';
  if (colorGuideBar) {
    colorGuideHTML = colorGuideBar.outerHTML;
  }

  // Extraer toda la sección Word Family (ítem 9)
  let wordFamilyHTML = '';
  // Busca el bloque que contiene el h2 con "Word Family" y el wfList
  const sections = document.querySelectorAll('.section');
  for (const section of sections) {
    const h2 = section.querySelector('h2');
    if (h2 && h2.textContent && h2.textContent.toLowerCase().includes('word family')) {
      wordFamilyHTML = section.outerHTML;
      break;
    }
  }

  return {
    colorGuideHTML,
    wordFamilyHTML
  };
}

if (typeof window !== 'undefined') {
  window.extractColorGuideAndWordFamily = extractColorGuideAndWordFamily;
}

module.exports = extractColorGuideAndWordFamily;
