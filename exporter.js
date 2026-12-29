// Función global para listeners de cards de práctica con reintentos y logs robustos
function setupPracticeCardsListeners(attempt = 1) {
  const MAX_ATTEMPTS = 12;
  const DELAY = 180;
  const practiceSection = document.querySelector('.practice-section');
  const exportAllBtn = document.getElementById('exportAllPracticeCardsBtn');
  if (exportAllBtn) exportAllBtn.disabled = false;
  const importBtn = document.getElementById('importPracticeCardsBtn');
  const importInput = document.getElementById('importPracticeCardsInput');
  // Tooltips aclaratorios en español
  if (exportAllBtn) exportAllBtn.title = 'Exporta solo las cards de práctica en formato JSON plano. No incluye el resto del contenido.';
  if (importBtn) importBtn.title = 'Importa un archivo JSON plano de cards de práctica. No uses archivos de borrador general.';
  if (importInput) importInput.title = 'Selecciona un archivo JSON plano exportado desde este mismo botón.';
  if (practiceSection && (!exportAllBtn || !importBtn || !importInput)) {
    if (attempt === 1) {
      console.warn('[DEPURACIÓN] Esperando que los botones de práctica estén en el DOM...');
    }
    if (attempt < MAX_ATTEMPTS) {
      setTimeout(() => setupPracticeCardsListeners(attempt + 1), DELAY);
    } else {
      let msg = '[DEPURACIÓN] No se asignaron listeners tras varios intentos:';
      if (!exportAllBtn) msg += '\n- No se encontró el botón Guardar todas las cards';
      if (!importBtn) msg += '\n- No se encontró el botón Importar cards';
      if (!importInput) msg += '\n- No se encontró el input de archivo para importar cards';
      showDebugMessage(msg);
      console.error(msg);
    }
    return;
  } else if (!practiceSection) {
    return;
  }
  console.log('[DEPURACIÓN] Listeners de práctica asignados correctamente.');
  try {
    const stored = localStorage.getItem('practiceCardsData');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        window.practiceCards = parsed;
      }
    }
  } catch (e) {
    console.warn('No se pudo cargar cards de práctica persistentes:', e);
  }
  if (!Array.isArray(window.practiceCards)) window.practiceCards = [];
  renderPracticeCards();
  exportAllBtn.addEventListener('click', function() {
      // alert('Exporter actualizado: parentFile forzado');
    // --- EXPORTACIÓN DE CARDS DE PRÁCTICA (PLANO, SIN ENCRIPTAR, SIN CLAVES) ---
    try {
      // Declarar archivoJSON al inicio para evitar errores de hoisting
      let archivoJSON = '';
      // Obtener nombre base del contenido generado (tema/título), eliminando "contenido" y limpiando
      let nombreBase = '';
      const themeTitleInput = document.getElementById('themeTitle');
      if (themeTitleInput && themeTitleInput.value.trim()) {
        nombreBase = themeTitleInput.value.trim();
      }
      if (!nombreBase) {
        const mainTitle = document.querySelector('h1, .main-title, #mainTitle');
        if (mainTitle && mainTitle.textContent) {
          nombreBase = mainTitle.textContent.trim();
        }
      }
      if (!nombreBase) {
        nombreBase = document.getElementById('practiceTitle')?.value.trim() || 'practica';
      }
      // Si hay window.location.pathname, usar el nombre del archivo HTML actual para el parentFile
      let ubicacionBase = '';
      if (window.location && window.location.pathname) {
        const pathParts = window.location.pathname.split('/');
        ubicacionBase = pathParts[pathParts.length - 1] || '';
        // Quitar extensión
        ubicacionBase = ubicacionBase.replace(/\.html?$/i, '');
        // Quitar la palabra 'contenido' al inicio (mayúsculas/minúsculas)
        ubicacionBase = ubicacionBase.replace(/^contenido[_\-]*/i, '').replace(/^Contenido[_\-]*/i, '').replace(/^CONTENIDO[_\-]*/i, '');
        // Quitar fecha y hora final (busca _YYYY_MM_DD_HHMM o _YYYYMMDD_HHMMSS al final)
        ubicacionBase = ubicacionBase.replace(/_\d{2}_\d{2}_\d{4}_\d{4}$/i, '');
        ubicacionBase = ubicacionBase.replace(/_\d{8}_\d{4,6}$/i, '');
        // Limpiar espacios y caracteres
        ubicacionBase = ubicacionBase.replace(/\s+/g, '_').replace(/[^\w\-]/g, '');
        // Forzar minúsculas
        ubicacionBase = ubicacionBase.toLowerCase();
      }
      nombreBase = nombreBase.replace(/^contenido[_\-]*/i, '').replace(/^Contenido[_\-]*/i, '').replace(/^CONTENIDO[_\-]*/i, '').replace(/\s+/g, '_').replace(/[^\w\-]/g, '');
      // Obtener nivel
      let nivel = '';
      const levelInput = document.getElementById('level');
      if (levelInput && levelInput.value.trim()) {
        nivel = levelInput.value.trim().toUpperCase();
      } else {
        // Buscar en el título si está incluido
        const match = nombreBase.match(/A[1-3]|B[1-2]|C[1-3]/i);
        nivel = match ? match[0].toUpperCase() : '';
      }
      // Fecha y hora
      const now = new Date();
      const fecha = now.toISOString().slice(0,10).replace(/-/g, '');
      const hora = now.toTimeString().slice(0,6).replace(/:/g, ''); // Solo HHMMSS
      // El nombre para parentFile: nombreBase + '__' + hora
      // parentFile y archivo exportado: card_<nombre>.json (forzado y sincronizado)
      let parentFileName = 'card_';
      if (ubicacionBase) {
        parentFileName += ubicacionBase;
      } else {
        parentFileName += nombreBase.toLowerCase();
      }
      parentFileName += '.json';
      archivoJSON = parentFileName;
      const cards = (window.practiceCards || []).map(card => {
        return {
          title: card.title || '',
          desc: card.desc || '',
          imgSrc: card.imgSrc || '',
          createdAt: card.createdAt || '',
          parentFile: archivoJSON, // SIEMPRE igual al nombre del archivo exportado
          savedAt: card.savedAt || (new Date().toISOString().replace('T', ' ').slice(0, 19))
        };
      });
      if (!cards.length) {
        alert('No hay cards de práctica para exportar.');
        return;
      }
      // Nombre de archivo interactivo y JSON
      let archivoInteractivo = `${nombreBase}${nivel ? '_' + nivel : ''}_${fecha}_${hora}.html`;
      // archivoJSON ya fue declarado y asignado arriba
      // Solicitar correo para protección
      let userEmail = '';
      while (!userEmail || !/^\S+@\S+\.\S+$/.test(userEmail)) {
        userEmail = prompt('Correo electrónico para certificar y proteger el archivo:', '');
        if (userEmail === null) return; // Cancelar
      }
      // Guardar ubicación (directorio actual)
      let fileLocation = '';
      if (window.location && window.location.pathname) {
        fileLocation = window.location.pathname;
      }
      const exportData = {
        archivoInteractivo,
        fechaExport: `${fecha}_${hora}`,
        cards,
        certificado: {
          email: userEmail,
          ubicacion: fileLocation
        }
      };
      // Validación de tamaño antes de exportar
      try {
        const jsonStr = JSON.stringify(exportData);
        const maxSize = 5 * 1024 * 1024; // 5 MB
        if (jsonStr.length > maxSize) {
          alert('El archivo a exportar es demasiado grande. Reduce la cantidad o el tamaño de las imágenes asociadas a las cards.');
          showDebugMessage('Exportación cancelada: archivo demasiado grande (' + (jsonStr.length/1024/1024).toFixed(2) + ' MB)');
          return;
        }
        showDebugMessage('Se exportarán ' + cards.length + ' cards en formato JSON plano.');
        downloadJSON(exportData, archivoJSON);
      } catch (err) {
        alert('Error de memoria al exportar: ' + err.message);
        showDebugMessage('Error de memoria al exportar: ' + err.message);
        console.error('[DEBUG] Error de memoria al exportar:', err);
      }
    } catch (err) {
      alert('Error al exportar cards: ' + err.message);
      showDebugMessage('Error al exportar cards: ' + err.message);
      console.error('[DEBUG] Error al exportar cards:', err);
    }
  });
  importBtn.addEventListener('click', function() {
      // --- VERIFICAR GRAMÁTICA EN INGLÉS DE LA DESCRIPCIÓN DE LA CARD SELECCIONADA ---
      const checkGrammarBtn = document.getElementById('checkPracticeGrammarBtn');
      const grammarResultDiv = document.getElementById('practiceGrammarResult');
      if (checkGrammarBtn && grammarResultDiv) {
        checkGrammarBtn.addEventListener('click', async function() {
          grammarResultDiv.textContent = '';
          // Buscar la primera card seleccionada
          const selectedIdx = (window.practiceCards || []).findIndex(card => card.selected);
          if (selectedIdx === -1 || !window.practiceCards[selectedIdx]) {
            grammarResultDiv.textContent = 'Selecciona una card de práctica (checkbox) para verificar.';
            return;
          }
          const desc = window.practiceCards[selectedIdx].desc || '';
          if (!desc.trim()) {
            grammarResultDiv.textContent = 'La descripción de la card seleccionada está vacía.';
            return;
          }
          grammarResultDiv.textContent = 'Verificando gramática en inglés...';
          try {
            // Llamada directa a LanguageTool API pública
            const response = await fetch('https://api.languagetool.org/v2/check', {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body: new URLSearchParams({
                text: desc,
                language: 'en-US'
              })
            });
            if (!response.ok) {
              grammarResultDiv.textContent = 'Error al conectar con LanguageTool.';
              return;
            }
            const data = await response.json();
            if (!data.matches || data.matches.length === 0) {
              grammarResultDiv.textContent = '✅ Sin errores gramaticales detectados.';
            } else {
              grammarResultDiv.innerHTML = '<b>Errores encontrados:</b><ul style="margin-top:6px;">' +
                data.matches.map(match => `<li>${match.message} <br><i style='color:#0b5fff;'>Sugerencia:</i> <b>${(match.replacements && match.replacements[0] && match.replacements[0].value) || 'N/A'}</b></li>`).join('') + '</ul>';
            }
          } catch (err) {
            grammarResultDiv.textContent = 'Error al verificar gramática: ' + err.message;
          }
        });
      }
    try {
      // console.log('[DEBUG] Click en Importar cards (abre selector)');
      importInput.click();
    } catch (err) {
      const errorMsg = '[ERROR] al hacer click en Importar cards: ' + (err && err.message ? err.message : err);
      alert(errorMsg);
      showDebugMessage(errorMsg);
      console.error(errorMsg, err);
    }
  });
  importInput.addEventListener('change', function(e) {
    // --- IMPORTACIÓN DE CARDS DE PRÁCTICA (PLANO, SIN ENCRIPTAR, SIN CLAVES) ---
    try {
      const file = e.target.files[0];
      if (!file) {
        showDebugMessage('No se seleccionó archivo para importar.');
        return;
      }
      const reader = new FileReader();
      reader.onload = function(ev) {
        try {
          let imported = JSON.parse(ev.target.result);
          // Validar protección/certificación
          if (!imported.certificado || !imported.certificado.email || !imported.certificado.ubicacion) {
            alert('Este archivo no tiene certificación de protección. No se puede abrir.');
            showDebugMessage('Archivo sin certificación.');
            return;
          }
          // Validar correo
          let correo = prompt('Introduce el correo certificado para abrir este archivo:', '');
          if (correo !== imported.certificado.email) {
            alert('Correo incorrecto. No se puede abrir el archivo.');
            showDebugMessage('Correo incorrecto.');
            return;
          }
          // Validar ubicación
          let ubicacionActual = '';
          if (window.location && window.location.pathname) {
            ubicacionActual = window.location.pathname;
          }
          if (ubicacionActual !== imported.certificado.ubicacion) {
            alert('Este archivo solo puede abrirse en la ubicación original donde fue generado.');
            showDebugMessage('Ubicación inválida.');
            return;
          }
          // Validar que sea un array plano de objetos
          if (!Array.isArray(imported.cards)) {
            alert('El archivo debe contener un arreglo plano de cards.');
            showDebugMessage('El archivo debe contener un arreglo plano de cards.');
            return;
          }
          let importedCards = imported.cards;
          // Validar campos mínimos
          importedCards = importedCards.filter(card => typeof card === 'object' && card && ('title' in card || 'desc' in card));
          if (!importedCards.length) {
            alert('No se encontraron cards válidas en el archivo.');
            showDebugMessage('No se encontraron cards válidas en el archivo.');
            return;
          }
          // Limpiar campos extraños y normalizar
          importedCards = importedCards.map(card => ({
            title: card.title || '',
            desc: card.desc || '',
            imgSrc: card.imgSrc || '',
            createdAt: card.createdAt || ''
          }));
          // Asegura que window.practiceCards es un array
          if (!Array.isArray(window.practiceCards)) {
            window.practiceCards = [];
          }
          const prevCount = window.practiceCards.length;
          window.practiceCards = window.practiceCards.concat(importedCards);
          practiceCards = window.practiceCards;
          renderPracticeCards();
          const added = window.practiceCards.length - prevCount;
          alert('Se importaron ' + added + ' cards correctamente.');
          showDebugMessage('Se importaron ' + added + ' cards correctamente.');
        } catch (err) {
          alert('Error al importar: ' + err.message);
          showDebugMessage('Error al importar: ' + err.message);
        }
      };
      reader.readAsText(file);
    } catch (err) {
      alert('Error al leer el archivo: ' + err.message);
      showDebugMessage('Error al leer archivo de importación: ' + err.message);
    }
  });
}
// Función global para mostrar mensajes de depuración en la UI
function showDebugMessage(msg) {
  let dbgContainer = document.getElementById('debugMessageContainer');
  if (!dbgContainer) {
    dbgContainer = document.createElement('div');
    dbgContainer.id = 'debugMessageContainer';
    dbgContainer.style.position = 'fixed';
    dbgContainer.style.top = '50%';
    dbgContainer.style.left = '50%';
    dbgContainer.style.transform = 'translate(-50%, -50%)';
    dbgContainer.style.zIndex = 99999;
    dbgContainer.style.pointerEvents = 'none';
    document.body.appendChild(dbgContainer);
  }
  const dbg = document.createElement('div');
  dbg.className = 'debugMessageBox';
  dbg.style.background = 'linear-gradient(90deg,#ff9800,#f44336)';
  dbg.style.color = '#fff';
  dbg.style.padding = '22px 32px';
  dbg.style.borderRadius = '16px';
  dbg.style.margin = '12px auto';
  dbg.style.fontSize = '1.5em';
  dbg.style.boxShadow = '0 8px 32px rgba(0,0,0,0.25)';
  dbg.style.maxWidth = '90vw';
  dbg.style.wordBreak = 'break-word';
  dbg.style.textAlign = 'center';
  dbg.style.pointerEvents = 'auto';
  dbg.style.opacity = '0.98';
  // Si el mensaje contiene 'DEBUG', mostrarlo tal cual. Si no, eliminar el prefijo 'DEBUG:' si existe.
  if (msg.includes('DEBUG')) {
    dbg.textContent = msg;
  } else {
    dbg.textContent = msg.replace(/^DEBUG:\s*/i, '');
  }
  dbgContainer.appendChild(dbg);
  setTimeout(() => {
    dbg.style.transition = 'opacity 0.7s';
    dbg.style.opacity = '0';
    setTimeout(() => {
      dbg.remove();
    }, 700);
  }, 5000);
}
// Función global para sanitizar HTML en las cards de práctica
function escapeHtmlPractice(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// NOTA: Los botones y la lógica de exportar/importar cards de práctica deben generarse y gestionarse SIEMPRE desde este archivo (exporter.js),
// nunca desde el HTML. Así, la UI es portable y funciona igual en archivos exportados o en la app principal.

// --- UTILIDAD: Descargar archivo JSON ---
function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}


// --- Selección de cards (checkbox en render) ---
function renderPracticeCards() {
    // Limpieza de datos: asegurar solo strings simples y evitar referencias circulares
    practiceCards = practiceCards.map(card => {
      let safeCard = {};
      safeCard.title = typeof card.title === 'string' ? card.title : String(card.title ?? '');
      safeCard.desc = typeof card.desc === 'string' ? card.desc : String(card.desc ?? '');
      safeCard.imgSrc = typeof card.imgSrc === 'string' ? card.imgSrc : '';
      safeCard.createdAt = typeof card.createdAt === 'string' ? card.createdAt : String(card.createdAt ?? '');
      safeCard.selected = !!card.selected;
      // Eliminar propiedades inesperadas
      return safeCard;
    });
  const cardsContainer = document.getElementById('practiceCards');
  if (!Array.isArray(practiceCards)) practiceCards = [];
  if (!cardsContainer) return;
  if (practiceCards.length === 0) {
    cardsContainer.innerHTML = '<div class="practice-empty">No hay textos guardados.</div>';
    return;
  }
  cardsContainer.innerHTML = practiceCards.map(function(card, idx) {
    return (
      '<div class="practice-card">' +
        '<input type="checkbox" class="practice-card-select" data-idx="' + idx + '"' + (card.selected ? ' checked' : '') + ' />' +
        (card.title ? '<div class="practice-card-title">' + escapeHtmlPractice(card.title) + '</div>' : '') +
        (card.desc ? '<div class="practice-card-body">' + escapeHtmlPractice(card.desc) + '</div>' : '') +
        (card.imgSrc ? '<img class="practice-card-image" src="' + card.imgSrc + '" alt="Imagen asociada" />' : '') +
        '<div class="practice-card-meta">Guardado: ' + new Date().toLocaleString() + '</div>' +
      '</div>'
    );
  }).join('');
  // Listeners para checkboxes
  document.querySelectorAll('.practice-card-select').forEach(cb => {
    cb.addEventListener('change', function() {
      const idx = parseInt(this.getAttribute('data-idx'), 10);
      practiceCards[idx].selected = this.checked;
    });
  });
  // Sincroniza window.practiceCards con practiceCards
  if (typeof window !== 'undefined') {
    window.practiceCards = practiceCards;
  }
  // Guardar siempre el estado actualizado al renderizar
  try {
    localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(practiceCards));
  } catch (e) {
    alert('No se pudo guardar la card de práctica. Puede que el almacenamiento esté lleno o haya datos inválidos.');
    console.warn('No se pudo guardar la card de práctica:', e);
  }

  // (Eliminado: evitar recursión infinita llamando a setupPracticeCardsListeners desde renderPracticeCards)
}
/**
 * EXPORTER.JS
 * Módulo de exportación para ChargeLearn
 * Genera HTML interactivo con colores funcionales, JSON estructurado, y anti-copia
 */

// API IMPORTS (Node opcional, navegador seguro)
if (typeof apiConfig === 'undefined') {
// Exportar todas las cards de práctica como JSON
function exportarTodasLasCards() {
  // Asegura que la función esté disponible globalmente (para HTML exportados)
  if (typeof window !== 'undefined') {
    window.exportarTodasLasCards = exportarTodasLasCards;
  }
  let cards = (typeof window !== 'undefined' && window.practiceCards) ? window.practiceCards : (typeof practiceCards !== 'undefined' ? practiceCards : []);
  // Limpieza de datos antes de exportar
  cards = Array.isArray(cards) ? cards.map(card => {
    let safeCard = {};
    safeCard.title = typeof card.title === 'string' ? card.title : String(card.title ?? '');
    safeCard.desc = typeof card.desc === 'string' ? card.desc : String(card.desc ?? '');
    safeCard.imgSrc = typeof card.imgSrc === 'string' ? card.imgSrc : '';
    safeCard.createdAt = typeof card.createdAt === 'string' ? card.createdAt : String(card.createdAt ?? '');
    return safeCard;
  }) : [];
  if (!Array.isArray(cards) || !cards.length) {
    alert('No hay cards de práctica para exportar.');
    return;
  }
  downloadJSON(cards, 'practice-cards-export.json');
}
  var apiConfig = null;
}
if (typeof translationAPI === 'undefined') {
  var translationAPI = null;
}

if (typeof require === 'function') {
  try {
    apiConfig = require('./api-config.js');
  } catch (error) {
    console.warn('⚠️ api-config.js no disponible en este entorno');
  }

  try {
    translationAPI = require('./api-translation.js');
  } catch (error) {
    console.warn('⚠️ api-translation.js no disponible en este entorno');
  }
}

if (typeof xlsx === 'undefined') {
  var xlsx, fs, path;
}
if (typeof require !== 'undefined') {
  xlsx = require('xlsx'); // Asegúrate de que este módulo esté instalado
  fs = require('fs');
  path = require('path');
} else {
  console.warn('⚠️ Módulos Node.js no disponibles en este entorno');
}

(function() {
  'use strict';

  console.log('🔵 exporter.js cargando...');

  const MYMEMORY_ENABLED = false;

  async function fallbackTranslateText(text, langFrom, langTo) {
    if (!text || !text.trim()) {
      return '';
    }

    if (!MYMEMORY_ENABLED) {
      console.warn('[MyMemory] Desactivado: no se realizara traduccion remota.');
      return '';
    }

    try {
      const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + langFrom + '|' + langTo;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Translation service unavailable (HTTP ' + response.status + ')');
      }
      const data = await response.json();
      return (data && data.responseData && data.responseData.translatedText) || '';
    } catch (error) {
      console.warn('⚠️ Fallback de traducción falló:', error.message);
      return '';
    }
  }

  // ============================================================
  // 0. FUNCIONES DE API (IMPORTADAS DE MÓDULOS EXTERNOS)
  // ============================================================
  // translateText: importado de api-translation.js
  // checkGrammarWithLanguageTool: importado de api-grammar.js

  // ============================================================
  // 1. FUNCIÓN PRINCIPAL DE EXPORTACIÓN
  // ============================================================
  window.exportContent = async function(options = {}) {
    console.log("✅ exportContent llamado", options);
    
    const theme = (document.getElementById("themeTitle")?.value || "").trim();
    const description = (document.getElementById("themeDescription")?.value || "").trim();
    const author = (document.getElementById("author")?.value || "").trim();
    const level = (document.getElementById("level")?.value || "A1").trim();
    const deliveryNumber = (document.getElementById("deliveryNumber")?.value || "").trim();
    const recipientName = (document.getElementById("recipientName")?.value || "").trim();
    const recipientEmail = (document.getElementById("recipientEmail")?.value || "").trim();

    console.log("Datos:", { theme, description, author, level, deliveryNumber });
    console.log("Datos del destinatario:", { recipientName, recipientEmail });

    if (!theme) {
      alert("⚠ Debes completar el campo Tema (item 1) antes de exportar.");
      document.getElementById("themeTitle")?.focus();
      return false;
    }

    if (!recipientName || !recipientEmail) {
      alert("⚠ Debes completar el nombre y correo del destinatario antes de exportar.");
      document.getElementById("recipientName")?.focus();
      return false;
    }

    const formatType = options.formatType || document.getElementById("exportFormat")?.value || "html";

    console.log("Formato seleccionado:", formatType);

    // Devuelve true si se generó el archivo y false si no (validación o error),
    // para que el botón no muestre "Descargado" cuando no hubo descarga.
    if (formatType === "html") {
      return (await exportAsHTML({ theme, description, author, level, deliveryNumber, recipientName, recipientEmail })) !== false;
    } else if (formatType === "json") {
      exportAsJSON({ theme, description, author, level, deliveryNumber, recipientName, recipientEmail });
      return true;
    }
    return false;

    // Generar entregables después de exportar
    // console.log("Generando entregables para clientes...");
    // generateDeliverablesFromExcel(); // Función no implementada - comentada temporalmente
  };

  // ============================================================
  // 2. EXPORTAR COMO HTML INTERACTIVO
  // ============================================================
  async function exportAsHTML({ theme, description, author, level, deliveryNumber, recipientName, recipientEmail }) {
    console.log("========== INICIO EXPORTACIÓN ==========");

    // Limpia solo la Cache API al abrir el archivo exportado.
    // No se toca localStorage: ahí viven la activación, las tarjetas de
    // práctica, la velocidad de pronunciación y el modo oscuro.
    const clearCacheScript = `<script>
      try {
        if ('caches' in window) { caches.keys().then(keys => keys.forEach(k => caches.delete(k))); }
      } catch (e) { console.warn('No se pudo limpiar cache:', e); }
    </script>`;
    
    const now = new Date();
    const ddMmYyyy = `${String(now.getDate()).padStart(2, '0')}_${String(now.getMonth() + 1).padStart(2, '0')}_${now.getFullYear()}`;
    const hour = String(now.getHours()).padStart(2, '0');
    const minute = String(now.getMinutes()).padStart(2, '0');
    const fileName = `contenido_${slugify(theme)}_${ddMmYyyy}_${hour}${minute}.html`;

    console.log("📄 Nombre de archivo:", fileName);

    // Recopilar contenido desde index
    let content = getContentFromIndex();

    // Fichas detalladas de Vocabulario y Phrasal verbs (functions/detail-cards.js)
    if (window.DetailCards) {
      try {
        await window.DetailCards.prepare(level);
        window.DetailCards.enrich(content.vocabulary, 'v');
        window.DetailCards.enrich(content.phrasal_verbs, 'p');
      } catch (e) { console.warn('No se pudieron preparar las fichas detalladas:', e); }
    }
    console.log("📋 Contenido recopilado. Resumen longitud:", content.summary ? content.summary.length : 0);

    // Eliminar traducción del resumen
    if (content.summary && content.summary.trim()) {
      console.log("🌍 Traducción del resumen deshabilitada.");
    }

    // Mostrar estado antes de generar HTML
    console.log("📊 ESTADO ANTES DE GENERAR HTML:");
    console.log("   summary_en:", content.summary_en ? `${content.summary_en.length} chars` : "(no existe)");
    console.log("   summary_en_interactive:", content.summary_en_interactive ? `${content.summary_en_interactive.length} chars` : "(no existe)");

    // Generar HTML
    try {
      console.log("🔧 Generando HTML interactivo...");
      // Mapa del nivel para el pasaporte del estudiante (desde el roadmap)
      passportLevelInfo = await loadPassportLevelInfo(level);
      let html = generateInteractiveHTML({
        theme,
        description,
        author,
        level,
        deliveryNumber,
        content,
        recipientName,
        recipientEmail,
        generatedAt: now.toISOString()
      });

      // Inyectar el correo del destinatario como atributo y el script de limpieza de cache en <body> en un solo reemplazo
      html = html.replace('<body>', `<body data-recipient-email="${recipientEmail}">`);
      html = html.replace(/<body[^>]*>/, match => match + clearCacheScript + '<!-- cache clear injected -->');

      // --- Encuesta: sección y botón flotante ---
      const surveySectionHtml = '\n<section id="surveySection" class="survey-section" style="display:none; position:relative; z-index:1000; background:#fff; border:2px solid #0b5fff; border-radius:10px; margin:30px auto 20px auto; max-width:600px; box-shadow:0 4px 24px rgba(11,95,255,0.08); padding:24px;">' +
        '<h2 style="margin-bottom: 0.5em;">Encuesta de Satisfacción</h2>' +
        '<div style="margin-bottom:1em;font-size:1.05em;color:#0b5fff;max-width:520px;">La encuesta servirá para mejorar los contenidos e identificar cuándo es el momento para avisarte sobre contenido nuevo.</div>' +
        `<style>
        #surveySection .survey-btn {
          font-size: 1.3em !important;
          padding: 0.7em 2.2em !important;
          border-radius: 8px !important;
          margin-top: 1.2em !important;
          background: linear-gradient(90deg,#0b5fff 60%,#3a7cff 100%) !important;
          color: #fff !important;
          box-shadow: 0 2px 8px rgba(11,95,255,0.10);
          border: none !important;
          font-weight: 600;
          letter-spacing: 0.03em;
          transition: background 0.2s, transform 0.2s;
        }
        #surveySection .survey-btn:active {
          transform: scale(0.97);
        }
        @media (prefers-color-scheme: dark) {
          #surveySection.survey-section {
            background: #181c24 !important;
            color: #f3f3f3 !important;
            border-color: #3a7cff !important;
            box-shadow: 0 4px 24px rgba(58,124,255,0.18);
          }
          #surveySection.survey-section input,
          #surveySection.survey-section button {
            background: #23283a !important;
            color: #f3f3f3 !important;
            border-color: #3a7cff !important;
          }
        }
        #surveySection .stars span {
          font-size: 2.2em !important;
          cursor: pointer;
          transition: color 0.2s;
        }
        #surveySection .stars span.active {
          color: #ffb300 !important;
          text-shadow: 0 0 6px #ffb30055;
        }
        #surveySection .stars span:hover {
          color: #ffd966 !important;
        }
        #showSurveyBtn {
          right: -12px !important;
          bottom: -12px !important;
          opacity: 0.7;
        }
        #showSurveyBtn:hover {
          opacity: 1;
        }
        </style>` +
        '<div style="margin-bottom: 1em;">' +
        '<strong>Destinatario:</strong> <span id="surveyRecipient">' +
        (recipientName ? String(recipientName).replace(/</g, '&lt;').replace(/"/g, '&quot;') : 'Sin destinatario') +
        '</span><br>' +
        '<strong>Correo de origen:</strong> <span id="surveySender">' +
        (recipientEmail ? String(recipientEmail).replace(/</g, '&lt;').replace(/"/g, '&quot;') : 'Sin correo') +
        '</span>' +
        '</div>' +
        '<div style="margin-bottom: 1em;">' +
        '<div data-id="q1" class="stars" style="margin-bottom: 0.5em;">Como funcionó la activación del archivo:' +
        '<span data-v="1">☆</span><span data-v="2">☆</span><span data-v="3">☆</span><span data-v="4">☆</span><span data-v="5">☆</span>' +
        '</div>' +
        '<div data-id="q2" class="stars" style="margin-bottom: 0.5em;">Fue útil el contenido textual?' +
        '<span data-v="1">☆</span><span data-v="2">☆</span><span data-v="3">☆</span><span data-v="4">☆</span><span data-v="5">☆</span>' +
        '</div>' +
        '<div data-id="q3" class="stars" style="margin-bottom: 0.5em;">las Interacciones ayudaron a tu aprendizaje?' +
        '<span data-v="1">☆</span><span data-v="2">☆</span><span data-v="3">☆</span><span data-v="4">☆</span><span data-v="5">☆</span>' +
        '</div>' +
        '<div data-id="q4" class="stars" style="margin-bottom: 0.5em;">¿Califica el rendimiento del contenido?' +
        '<span data-v="1">☆</span><span data-v="2">☆</span><span data-v="3">☆</span><span data-v="4">☆</span><span data-v="5">☆</span>' +
        '</div>' +
        '</div>' +
        '<div style="margin-bottom: 1em;">' +
        '<strong>Puntuación total:</strong> <span id="totalScore">0.00</span> / 5.00' +
        '</div>' +
        '<div class="survey-auth-row">' +
        '<input type="checkbox" id="authCheck" style="margin:0;" />' +
        '<label for="authCheck" style="margin-left:0.4em; cursor:pointer;">Autorizo</label>' +
        '</div>' +
        '<button id="gmailBtn" disabled class="survey-btn">Se envia encuesta</button>' +
        '</section>\n';

      // Floating button HTML
      const floatingBtnHtml = `<button id="showSurveyBtn" style="position:fixed;right:-12px;bottom:-12px;z-index:2000;background:#0b5fff;color:#fff;border:none;border-radius:50%;width:60px;height:60px;box-shadow:0 4px 16px rgba(11,95,255,0.18);font-size:2.1em;cursor:pointer;display:block;transition:background 0.2s;opacity:0.7;">📝</button>`;

      // Survey JS (init, show/hide, ratings, Gmail, error feedback)
        // Escapar valores para JS seguro
        // Escapar valores para JS seguro (reforzado)
        function escapeForJs(str) {
          return String(str || '')
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'")
            .replace(/\n/g, ' ')
            .replace(/\r/g, ' ');
        }
        const safeAuthor = escapeForJs(author || 'ChargeLearn');
        const safeTheme = escapeForJs(theme || '');
        const safeRefIndex = JSON.stringify(content.refIndex || []);
        // La encuesta llega al correo del proveedor, que se configura en
        // settings/survey-config.js (archivo local, fuera de Git; ver
        // settings/survey-config.example.js). Los datos del delivery se fijan
        // al exportar: el archivo exportado no tiene los campos de index.html.
        const SURVEY_TO = String(window.CHARGELEARN_SURVEY_EMAIL || '').trim();
        if (!SURVEY_TO) {
          console.warn('⚠️ Falta el correo de encuestas: copia settings/survey-config.example.js como settings/survey-config.js y escribe tu correo.');
          alert('⚠ La encuesta no tiene correo de destino.\nCopia settings/survey-config.example.js como settings/survey-config.js y escribe ahí tu correo. El archivo se exporta igual.');
        }
        const surveyDataJson = JSON.stringify({
          to: SURVEY_TO,
          theme: theme || '',
          level: level || '',
          author: author || '',
          studentName: recipientName || '',
          studentEmail: recipientEmail || ''
        }).replace(/</g, '\\u003c');
        const surveyScript = `<script>\nwindow.addEventListener('DOMContentLoaded',function(){\n  var surveySection=document.getElementById('surveySection');\n  var showBtn=document.getElementById('showSurveyBtn');\n  if(showBtn&&surveySection){\n    showBtn.addEventListener('click',function(){\n      surveySection.style.display=surveySection.style.display==='none'?'block':'none';\n      if(surveySection.style.display==='block'){window.scrollTo({top:surveySection.offsetTop-40,behavior:'smooth'});}\n    });\n  }\n  var ratings={q1:0,q2:0,q3:0,q4:0};var weights={q1:0.2,q2:0.35,q3:0.25,q4:0.2};\n  var SURVEY=${surveyDataJson};\n  Array.prototype.forEach.call(document.querySelectorAll('#surveySection .stars span'),function(star){\n    star.addEventListener('click',function(){\n      var container=this.parentElement;\n      var qId=container.getAttribute('data-id');\n      var value=parseInt(this.getAttribute('data-v'));\n      ratings[qId]=value;\n      Array.prototype.forEach.call(container.children,function(s){\n        s.textContent=parseInt(s.getAttribute('data-v'))<=value?'★':'☆';\n        s.classList.toggle('active',parseInt(s.getAttribute('data-v'))<=value);\n      });\n      calculateTotal();\n    });\n  });\n  function calculateTotal(){\n    var total=0;\n    for(var key in ratings){total+=ratings[key]*weights[key];}\n    var totalScore=document.getElementById('totalScore');\n    if(totalScore)totalScore.textContent=total.toFixed(2);\n  }\n  var check=document.getElementById('authCheck');\n  var btn=document.getElementById('gmailBtn');\n  if(check&&btn){\n    check.addEventListener('change',function(){\n      btn.disabled=!check.checked;\n      btn.style.cursor=check.checked?'pointer':'not-allowed';\n      btn.style.opacity=check.checked?'1':'0.6';\n    });\n    btn.addEventListener('click',function(){\n      var tema=SURVEY.theme||'Sin_Titulo';\n      var nivel=SURVEY.level||'Sin_Nivel';\n      var total=document.getElementById('totalScore')?document.getElementById('totalScore').textContent:'0.00';\n      var author=SURVEY.author||'Anonimo';\n      var email=SURVEY.studentEmail||'Sin correo';\n      var subject='Calificación: '+tema;\n      var body='RESUMEN DE EVALUACIÓN\\n'+'Tema: '+tema+'\\n\\n'+'Nivel: '+nivel+'\\n\\n'+'★ 1. Activación (20%): '+ratings.q1+' estrellas\\n'+'★ 2. Contenido (35%): '+ratings.q2+' estrellas\\n'+'★ 3. Interacciones (25%): '+ratings.q3+' estrellas\\n'+'★ 4. Rendimiento (20%): '+ratings.q4+' estrellas\\n'+'\\nPUNTUACIÓN TOTAL: '+total+' / 5.0\\n'+'Autor: '+author+'\\n'+'Correo de origen: '+email+'\\n'+'Estudiante: '+(SURVEY.studentName||'Sin nombre')+'\\n';\n      body=encodeURIComponent(body);\n      var emaildestino=SURVEY.to;\n      var gmailUrl='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(emaildestino)+'&su='+encodeURIComponent(subject)+'&body='+body;\n      window.open(gmailUrl,'_blank');\n    });\n  }\n  // refIndex seguro\n  window.refIndex = ${safeRefIndex};\n});\n<\/script>`;

      // Insert survey section and floating button after shortcuts-section, then footer below shortcuts-section
      let shortcutsIdx = html.indexOf('<div class="section shortcuts-section"');
      let shortcutsEnd = shortcutsIdx !== -1 ? html.indexOf('</div>', shortcutsIdx) + 6 : -1;
      let footerIdx = html.indexOf('<footer');
      let htmlWithSurvey = html;
      const copyrightFooter = '\n<footer style="width:100%;text-align:center;padding:1em 0;background:#f4f4f4;font-size:0.85em;color:#888;">Archivo generado por ChargeLearn &copy; 2026</footer>\n';
      if(shortcutsIdx!==-1 && shortcutsEnd!==-1){
        // Insert survey after shortcuts-section, then footer, then floating button
        htmlWithSurvey = html.slice(0,shortcutsEnd)
          + '\n<!-- 🔓 INICIO BLOQUE NO ENCRIPTADO: ENCUESTA -->' + surveySectionHtml + '\n<!-- 🔓 FIN BLOQUE NO ENCRIPTADO: ENCUESTA -->'
          + copyrightFooter
          + '\n<!-- 🔓 INICIO BLOQUE NO ENCRIPTADO: BOTÓN ENCUESTA -->' + floatingBtnHtml + '\n<!-- 🔓 FIN BLOQUE NO ENCRIPTADO: BOTÓN ENCUESTA -->'
          + html.slice(shortcutsEnd);
        // Remove any previous footer if present
        htmlWithSurvey = htmlWithSurvey.replace(/<footer[^>]*>.*?<\/footer>/s, '');
      } else {
        // Fallback: append at end
        htmlWithSurvey = html + '\n<!-- 🔓 INICIO BLOQUE NO ENCRIPTADO: ENCUESTA -->' + surveySectionHtml + '\n<!-- 🔓 FIN BLOQUE NO ENCRIPTADO: ENCUESTA -->' + copyrightFooter + floatingBtnHtml;
      }

      // --- Incrustar función exportarTodasLasCards para archivos hijos ---
      const practiceCardsScript = `\n<script>\n${downloadJSON.toString()}\n${escapeHtmlPractice ? escapeHtmlPractice.toString() : ''}\n${showDebugMessage.toString()}\n${renderPracticeCards.toString()}\n${setupPracticeCardsListeners.toString()}\nfunction exportarTodasLasCards() {\n  try {\n    var cards = (typeof window !== 'undefined' && window.practiceCards) ? window.practiceCards : (typeof practiceCards !== 'undefined' ? practiceCards : []);\n    if (!cards || !cards.length) {\n      alert('No hay cards de práctica para exportar.');\n      return;\n    }\n    downloadJSON(cards, 'practice-cards-export.json');\n  } catch (err) {\n    alert('Error al exportar las cards: ' + err.message);\n  }\n}\nwindow.exportarTodasLasCards = exportarTodasLasCards;\nwindow.renderPracticeCards = renderPracticeCards;\nwindow.showDebugMessage = showDebugMessage;\nwindow.setupPracticeCardsListeners = setupPracticeCardsListeners;\n// Inicializar listeners tras DOM listo\ndocument.addEventListener('DOMContentLoaded', function() {\n  if (typeof setupPracticeCardsListeners === 'function') {\n    setupPracticeCardsListeners(1);\n  }\n});\n<\/script>\n`;
      // Insert surveyScript and exportarTodasLasCardsFn before </body>
      const bodyCloseTag = '</body>';
      const bodyCloseIndex = htmlWithSurvey.toLowerCase().lastIndexOf('</body>');
      let htmlFinal = htmlWithSurvey;
      if(bodyCloseIndex!==-1){
        htmlFinal = htmlWithSurvey.slice(0,bodyCloseIndex) + surveyScript + practiceCardsScript + bodyCloseTag + htmlWithSurvey.slice(bodyCloseIndex+bodyCloseTag.length);
      } else {
        htmlFinal = htmlWithSurvey + surveyScript + practiceCardsScript;
      }

      // --- Encriptar solo el resto del contenido (como antes) ---
      const hasWebCrypto = window.crypto && window.crypto.subtle;
      let finalHtml;
      // Se cifra el documento completo, incluidas la práctica y la encuesta.
      // Al descifrar, document.write reemplaza toda la página: cualquier
      // sección que quedara fuera del contenido cifrado se perdía.
      if (hasWebCrypto) {
        finalHtml = await buildEncryptedExportShell(htmlFinal, recipientEmail);
        console.log("✅ HTML generado. Longitud:", htmlFinal.length);
        console.log("🔐 HTML encriptado. Longitud:", finalHtml.length);
      } else {
        console.warn("⚠️ WebCrypto no disponible. Generando HTML sin cifrar.");
        const localUrl = 'http://localhost:' + (location.port || '8081') + location.pathname;
        if (!confirm('⚠️ Este navegador no permite cifrar desde ' + location.host + ', así que el archivo saldría SIN CIFRAR.\n\nPara cifrarlo, abre ' + localUrl + ' y exporta desde ahí.\n\n¿Exportar sin cifrar de todas formas?')) {
          return false;
        }
        finalHtml = htmlFinal;
        console.log("✅ HTML generado sin cifrar. Longitud:", htmlFinal.length);
      }

      // Descargar
      downloadFile(finalHtml, fileName, "text/html");
      console.log("📥 Descarga iniciada");
      console.log("========== FIN EXPORTACIÓN ==========\n");
      return true;
    } catch (error) {
      console.error("❌ Error al generar HTML:", error);
      alert("Error al generar el archivo: " + error.message);
      return false;
    }
  }

  // ============================================================
  // 3. EXPORTAR COMO JSON ESTRUCTURADO
  // ============================================================
  function exportAsJSON({ theme, description, author, level, deliveryNumber, recipientName, recipientEmail }) {
    const now = new Date();
    const ddMmYyyy = `${String(now.getDate()).padStart(2, '0')}_${String(now.getMonth() + 1).padStart(2, '0')}_${now.getFullYear()}`;
    const fileName = `contenido_${slugify(theme)}_${ddMmYyyy}.json`;

    const content = getContentFromIndex();

    const payload = {
      metadata: {
        theme,
        description,
        author,
        level,
        deliveryNumber,
        generatedAt: now.toISOString(),
        format: "json_estruturado"
      },
      color_guide: getColorGuideState(),
      grammar: content.grammar,
      word_family: content.word_family,
      roots: content.roots || [],
      section_titles: content.section_titles || {},
      paragraph: content.paragraph,
      conversation: content.conversation,
      summary: content.summary || ""
    };

    const jsonString = JSON.stringify(payload, null, 2);
    downloadFile(jsonString, fileName, "application/json");
  }

  // ============================================================
  // 3. LIMPIAR ELEMENTOS DE EDICIÓN (BOTONES DE ELIMINAR)
  // ============================================================
  function cleanItemHTML(html) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    // Remover botones de eliminación
    const deleteButtons = tempDiv.querySelectorAll('.delete-btn');
    deleteButtons.forEach(btn => btn.remove());
    
    return tempDiv.innerHTML;
  }

  // ============================================================
  // 4. RECOPILAR CONTENIDO DEL INDEX (DIRECTAMENTE DEL DOM)
  // ============================================================
  function getContentFromIndex() {
    const extractListItems = (listId) => {
      const container = document.getElementById(listId);
      if (!container) return [];
      return Array.from(container.querySelectorAll(".item"))
        .map(el => ({
          text: el.textContent.trim(),
          html: cleanItemHTML(el.innerHTML)
        }))
        .filter(item => item.text);
    };

    const extractWordFamilyItems = () => {
      const container = document.getElementById("wfList");
      if (!container) return [];
      return Array.from(container.querySelectorAll(".item"))
        .map(el => ({
          text: el.textContent.trim(),
          html: cleanItemHTML(el.outerHTML),
          preserveLayout: true
        }))
        .filter(item => item.text);
    };

    const extractSingleFromList = (listId) => {
      const container = document.getElementById(listId);
      if (!container) return { html: "", text: "" };

      const items = Array.from(container.querySelectorAll(".item"));
      if (items.length === 0) return { html: "", text: "" };

      const lastItem = items[items.length - 1];
      return {
        html: cleanItemHTML(lastItem.innerHTML),
        text: lastItem.textContent.trim()
      };
    };

    return {
      vocabulary: extractListItems("vocabList"),      // Leer del DOM, no del array
      phrasal_verbs: extractListItems("phraseList"),  // Leer del DOM, no del array
      modal_verbs: extractListItems("modalList"),
      verb_tenses: extractListItems("tenseList"),
      grammar: extractListItems("grammarList"),
      word_family: extractWordFamilyItems(),
      roots: window.RootsSection ? window.RootsSection.getItems() : [],
      section_titles: {
        grammar: (document.getElementById("g_title")?.value || "").trim(),
        paragraph: (document.getElementById("paragraph_title")?.value || "").trim(),
        conversation: (document.getElementById("conversation_title")?.value || "").trim()
      },
      paragraph: extractListItems("paragraphList"),
      conversation: extractListItems("conversationList"),
      summary: (document.getElementById("summaryPreview")?.textContent || "").trim()
    };
  }

  // ============================================================
  // 5. CREAR ÍNDICE DE REFERENCIAS CON DATA ATTRIBUTES
  // ============================================================
  function createRefIndex(content) {
    const refIndex = [];
    let refId = 0;

    // Procesar Vocabulario
    if (content.vocabulary && Array.isArray(content.vocabulary)) {
      content.vocabulary.forEach(item => {
        const text = (item.text || item || '').toString().trim();
        if (text) {
          refIndex.push({
            id: `ref-${refId++}`,
            term: text.split(/[\s,;]+/)[0],
            text: text,
            definition: item.definition || item.description || '',
            example: item.example || item.example_sentence || '',
            type: 'vocab'
          });
        }
      });
    }

    // Procesar Phrasal Verbs
    if (content.phrasal_verbs && Array.isArray(content.phrasal_verbs)) {
      content.phrasal_verbs.forEach(item => {
        const text = (item.text || item || '').toString().trim();
        if (text) {
          refIndex.push({
            id: `ref-${refId++}`,
            term: text.split(/[\s,;]+/)[0],
            text: text,
            definition: item.definition || item.description || '',
            example: item.example || item.example_sentence || '',
            type: 'phrasal'
          });
        }
      });
    }

    // Procesar Gramática
    if (content.grammar && Array.isArray(content.grammar)) {
      content.grammar.forEach(item => {
        const text = (item.text || item || '').toString().trim();
        if (text) {
          refIndex.push({
            id: `ref-${refId++}`,
            term: text.split(/[\s,;]+/)[0],
            text: text,
            definition: item.definition || item.description || '',
            example: item.example || item.example_sentence || '',
            type: 'grammar'
          });
        }
      });
    }

    return refIndex;
  }

  // ============================================================
  // 6. PROCESAR CONTENIDO PARA AGREGAR REFERENCIAS
  // ============================================================
  function processContentWithReferences(content, refIndex) {
    if (!refIndex || refIndex.length === 0) {
      return content;
    }

    // Procesar párrafo
    if (content.paragraph && content.paragraph.html) {
      content.paragraph.html = wrapTermsWithReferences(content.paragraph.html, refIndex);
    }

    // Procesar conversación
    if (content.conversation && content.conversation.html) {
      content.conversation.html = wrapTermsWithReferences(content.conversation.html, refIndex);
    }

    return content;
  }

  // ============================================================
  // 7. ENVOLVER TÉRMINOS CON SPANS DE REFERENCIA
  // ============================================================
  function wrapTermsWithReferences(html, refIndex) {
    if (!refIndex || refIndex.length === 0 || !html) {
      return html;
    }

    let result = html;

    // Función para contar palabras
    const countWords = (text) => {
      return text.trim().split(/\s+/).filter(w => w.length > 0).length;
    };

    // Crear mapa de referencias ordenadas por longitud (más largas primero)
    const sortedRefs = refIndex
      .filter(ref => ref.term && ref.term.trim())
      .sort((a, b) => b.term.length - a.term.length);

    sortedRefs.forEach(ref => {
      // Solo crear referencias para términos cortos (1-3 palabras)
      if (countWords(ref.term) > 3) {
        return; // Saltar términos largos, dejarlos para pronunciación
      }

      // Crear regex para buscar palabras completas (case insensitive)
      const escapedTerm = ref.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(
        `\\b${escapedTerm}\\b`,
        'gi'
      );

      // Solo reemplazar si el término no está ya dentro de un span de referencia
      result = result.replace(regex, (match) => {
        // Verificar que no esté ya dentro de un ref-link o pronounce-text
        const beforeMatch = result.substring(0, result.indexOf(match));
        if (beforeMatch.lastIndexOf('<span class="ref-link"') > beforeMatch.lastIndexOf('</span>')) {
          return match; // Ya está wrapped en ref-link, no hacer nada
        }
        if (beforeMatch.lastIndexOf('<span class="pronounce-text"') > beforeMatch.lastIndexOf('</span>')) {
          return match; // Ya está wrapped en pronounce-text, no hacer nada
        }
        return `<span class="ref-link" data-ref-id="${ref.id}" title="${escapeHtml(ref.text)}">${match}</span>`;
      });
    });

    return result;
  }

  // ============================================================
  // 7B. ENVOLVER CONTENIDO EN INGLÉS PARA PRONUNCIACIÓN
  // ============================================================
  // ¿El texto parece español aunque no tenga tildes? (2+ palabras típicas)
  const SPANISH_HINT_WORDS = new Set(['el', 'la', 'los', 'las', 'del', 'que', 'y', 'es', 'son', 'con', 'para', 'por', 'una', 'uno', 'muy', 'pero',
    'como', 'ejemplo', 'se', 'su', 'sus', 'lo', 'al', 'esta', 'este', 'ella', 'ellos', 'tiene', 'hay', 'cuando', 'donde', 'tambien', 'persona',
    'forma', 'buena', 'bueno', 'usar', 'usa', 'significa', 'frase', 'palabra', 'verbo', 'nombre', 'pregunta', 'respuesta', 'mi', 'tu', 'te', 'le', 'les', 'nos']);
  const SPANISH_FALSE_HITS = new Set(['a', 'me', 'no', 'he', 'i', 'son', 'mi', 'tu', 'te', 'le', 'lo', 'se']);
  function looksSpanish(text) {
    if (/[áéíóúñü¿¡]/i.test(text)) return true;
    const words = String(text || '').toLowerCase().match(/[a-z]+/g) || [];
    let strong = 0, weak = 0;
    words.forEach(w => {
      if (!SPANISH_HINT_WORDS.has(w)) return;
      if (SPANISH_FALSE_HITS.has(w)) weak++; else strong++;
    });
    return strong >= 2 || (strong >= 1 && weak >= 2);
  }

  function wrapContentWithPronunciation(html) {
    if (!html || typeof html !== 'string') {
      return html;
    }

    // Crear un div temporal para parsear el HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    // Función recursiva para procesar nodos de texto
    function processNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        let text = node.textContent;
        // Solo marcar para pronunciación si es inglés (sin acentos ni caracteres no-ASCII)
        // Además, marcar la letra 'I' (yo en inglés) solo si está sola o rodeada de espacios/puntuación
        if (text && text.length > 0) {
          // Marcar frases/palabras en inglés
          if (/^[a-zA-Z0-9 ,.'"!?;:()\-]+$/.test(text) && text.trim().length > 1 && !looksSpanish(text)) {
            const span = document.createElement('span');
            span.className = 'pronounce-text';
            span.setAttribute('data-speak', text);
            span.textContent = text;
            span.title = '🔊';
            node.parentNode.replaceChild(span, node);
            return;
          }
          // Marcar la letra 'I' como pronuncible solo si es la palabra sola (no parte de otra palabra)
          // Usar regex para encontrar ' I ' o al inicio/fin de frase
          const iRegex = /(^|[\s"'\(\[\{\-])I([\s\.,!?:;\)\]\}\-]|$)/g;
          let replaced = false;
          if (iRegex.test(text)) {
            // Fragmentar el texto y envolver solo la 'I' válida
            const parts = text.split(/(\bI\b)/);
            const frag = document.createDocumentFragment();
            parts.forEach(part => {
              if (part === 'I') {
                const span = document.createElement('span');
                span.className = 'pronounce-text';
                span.setAttribute('data-speak', 'I');
                span.textContent = 'I';
                span.title = '🔊';
                frag.appendChild(span);
                replaced = true;
              } else if (part) {
                frag.appendChild(document.createTextNode(part));
              }
            });
            if (replaced) node.parentNode.replaceChild(frag, node);
          }
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        // No procesar spans que ya son ref-link o pronounce-text
        if (!node.classList.contains('ref-link') && 
            !node.classList.contains('pronounce-text') &&
            !node.classList.contains('token')) {
          Array.from(node.childNodes).forEach(processNode);
        }
      }
    }

    // Procesar todos los nodos hijos
    Array.from(tempDiv.childNodes).forEach(processNode);

    return tempDiv.innerHTML;
  }

  // ============================================================
  // 7C. PROCESAR ITEMS INDIVIDUALES PARA PRONUNCIACIÓN
  // ============================================================
  function wrapItemsWithPronunciation(items) {
    if (!items || !Array.isArray(items)) {
      return items;
    }

    // Función para detectar si un texto es principalmente en español
    const isSpanishText = (text) => {
      const spanishChars = /[áéíóúñüàèìòùâêîôûãõç]/i;
      return spanishChars.test(text);
    };

    // Función para contar palabras
    const countWords = (text) => {
      return text.trim().split(/\s+/).filter(w => w.length > 0).length;
    };

    return items.map(item => {
      if (item.html) {
        // Para items con html, envolver el contenido completo
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = item.html;
        
        // Buscar texto en inglés que no esté ya en tokens o spans especiales
        const textNodes = [];
        function collectTextNodes(node) {
          if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent.trim();
            if (text && /[a-zA-Z]/.test(text)) {
              textNodes.push(node);
            }
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            // Solo procesar si no es un elemento especial
            if (!node.classList.contains('token') && 
                !node.classList.contains('ref-link') &&
                !node.classList.contains('pronounce-text')) {
              Array.from(node.childNodes).forEach(collectTextNodes);
            }
          }
        }
        
        Array.from(tempDiv.childNodes).forEach(collectTextNodes);
        
        // Envolver cada nodo de texto encontrado (solo si es largo y no es español)
        textNodes.forEach(textNode => {
          const text = textNode.textContent.trim();
          const wordCount = countWords(text);
          // Solo envolver para pronunciación si tiene 4+ palabras (frases largas)
          if (text && !isSpanishText(text) && !looksSpanish(text) && wordCount >= 4) {
            const span = document.createElement('span');
            span.className = 'pronounce-text';
            span.setAttribute('data-speak', text);
            span.textContent = text;
            span.title = '🔊';
            textNode.parentNode.replaceChild(span, textNode);
          }
        });
        
        item.html = tempDiv.innerHTML;
      }
      return item;
    });
  }

  // ============================================================
  // 7C. PROCESAR RESUMEN PARA HACERLO INTERACTIVO
  // ============================================================
  function processInteractiveSummary(summaryText, refIndex) {
    if (!summaryText || !summaryText.trim()) {
      return '';
    }



    // Escapar HTML primero y procesar con DOM temporal para evitar marcas erróneas
    let processedSummary = escapeHtml(summaryText).replace(/&quot;/g, '"');
    // Usar un div temporal para procesar solo nodos de texto
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = processedSummary;

    // Utilidades para idioma
    // Lista de palabras comunes en español para excluir
    const spanishWords = new Set([
      'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
      'de', 'del', 'al', 'por', 'para', 'con', 'sin', 'en', 'sobre',
      'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas',
      'que', 'como', 'cuando', 'donde', 'cual', 'cuales',
      'nivel', 'tema', 'autor', 'contenido', 'elementos', 'palabras',
      'frase', 'frases', 'verbo', 'verbos', 'tiempo', 'tiempos',
      'ejemplo', 'ejemplos', 'material', 'sección', 'vocabulario',
      'gramática', 'entre', 'otras', 'clave', 'total', 'completo',
      'diseñado', 'relacionados', 'incluye', 'grupos', 'formas',
      'expresar', 'eventos', 'pasado', 'presente', 'futuro', 'texto'
    ]);

    const isEnglish = (text) => {
      // No debe tener caracteres españoles
      if (/[áéíóúñüàèìòùâêîôûãõç]/i.test(text)) return false;
      // No debe ser palabra común en español
      if (spanishWords.has(text.trim().toLowerCase())) return false;
      // Solo letras y signos válidos
      return /^[a-zA-Z0-9 ,.'"!?;:()\-]+$/.test(text);
    };
    const isSpanish = (text) => {
      return /[áéíóúñüàèìòùâêîôûãõç]/i.test(text) || spanishWords.has(text.trim().toLowerCase());
    };

    // Marcar SOLO palabras o frases entre comillas dobles, en inglés, con span pronunciable
    processedSummary = processedSummary.replace(/"([^"]{2,})"/g, (match, phrase) => {
      return '<span class="pronounce-text" data-speak="' + phrase + '" title="🔊 ' + phrase + '">"' + phrase + '"</span>';
    });
    return processedSummary;
  }

  // ============================================================
  // 8. ESTADO DE LA GUÍA DE COLORES
  // ============================================================
  function getColorGuideState() {
    const guide = {};
    const colorGuideBar = document.getElementById("colorGuideBar");
    if (!colorGuideBar) return guide;

    colorGuideBar.querySelectorAll("input[type='checkbox']").forEach(checkbox => {
      const type = checkbox.dataset.type;
      guide[type] = checkbox.checked;
    });

    return guide;
  }

  // ============================================================
  // 5b. 🎨 PINTA LA ORACIÓN (juego del archivo exportado)
  // ============================================================
  // Categorías que el estudiante puede pintar, en el orden de la guía de
  // colores del index. "other", "contraction" y "unknown" no se pintan.
  const PINTA_CATEGORIES = [
    { type: 'interrogative', label: 'Interrogativo', bg: '#7B68EE', text: '#ffffff' },
    { type: 'modal', label: 'Modal', bg: '#b34e0b', text: '#ffffff' },
    { type: 'pronoun', label: 'Pronombre', bg: '#34495E', text: '#ffffff' },
    { type: 'noun', label: 'Nombre', bg: '#2E86DE', text: '#ffffff' },
    { type: 'verb', label: 'Verbo', bg: '#e03e2c', text: '#ffffff' },
    { type: 'phrasal', label: 'Phrasal', bg: '#39FF14', text: '#000000' },
    { type: 'adjective', label: 'Adjetivo', bg: '#a35768', text: '#ffffff' },
    { type: 'adverb', label: 'Adverbio', bg: '#16A085', text: '#ffffff' },
    { type: 'quantifier', label: 'Cuantificador', bg: '#FF6B9D', text: '#ffffff' },
    { type: 'demonstrative', label: 'Demostrativo', bg: '#00CED1', text: '#000000' },
    { type: 'article', label: 'Artículo', bg: '#DA70D6', text: '#ffffff' },
    { type: 'interjection', label: 'Interjección', bg: '#FFD700', text: '#000000' },
    { type: 'conjunction', label: 'Conjunción', bg: '#8E44AD', text: '#ffffff' },
    { type: 'preposition', label: 'Preposición', bg: '#6fa8dc', text: '#0b1f33' }
  ];
  const PINTA_MAX_SENTENCES = 12;

  // Saca oraciones tokenizadas de gramática, fragmento y conversación.
  // Cada oración es una lista de piezas: { t: texto, y: tipo } para las
  // palabras pintables y { t: texto } para el resto (espacios, signos,
  // palabras sin token).
  function buildPaintSentences(content) {
    const paintable = new Set(PINTA_CATEGORIES.map(c => c.type));
    const sentences = [];
    const seen = new Set();
    const sources = [].concat(content.grammar || [], content.paragraph || [], content.conversation || []);

    sources.forEach(item => {
      const html = item && item.html ? item.html : '';
      if (!html || html.indexOf('token') === -1) return;
      const doc = new DOMParser().parseFromString('<div id="r">' + html + '</div>', 'text/html');
      let current = [];

      const close = () => {
        // Quitar espacios sueltos al inicio y al final
        while (current.length && !current[0].y && !current[0].t.trim()) current.shift();
        while (current.length && !current[current.length - 1].y && !current[current.length - 1].t.trim()) current.pop();
        const words = current.filter(p => p.y);
        const text = current.map(p => p.t).join('').replace(/\s+/g, ' ').trim();
        if (words.length >= 3 && words.length <= 14 && !seen.has(text.toLowerCase())) {
          seen.add(text.toLowerCase());
          sentences.push(current);
        }
        current = [];
      };

      const walk = (node) => {
        node.childNodes.forEach(child => {
          if (child.nodeType === 3) {
            let txt = child.textContent;
            // " | " separa la frase de la explicación en español
            const bar = txt.indexOf('|');
            if (bar !== -1) {
              const before = txt.slice(0, bar);
              if (before) current.push({ t: before });
              close();
              return;
            }
            // Partir en los signos de fin de oración
            const parts = txt.split(/([.!?]+)/);
            parts.forEach(part => {
              if (!part) return;
              current.push({ t: part });
              if (/^[.!?]+$/.test(part)) close();
            });
            return;
          }
          if (child.nodeType !== 1) return;
          const el = child;
          const tag = el.tagName.toLowerCase();
          if (tag === 'button' || /^h[1-6]$/.test(tag) || tag === 'i') { close(); return; }
          if (tag === 'br') { close(); return; }
          if (el.classList.contains('token')) {
            const type = Array.from(el.classList).find(c => c !== 'token' && c !== 'hidden');
            // compromise deja la puntuación pegada ("Colombia.", "name,"):
            // se separa para que no quede dentro del botón y para cortar la oración.
            const m = el.textContent.match(/^([\s\S]*?)([.,;:!?"”)]*)$/);
            const word = m ? m[1] : el.textContent;
            const tail = m ? m[2] : '';
            if (word) {
              if (type && paintable.has(type)) current.push({ t: word, y: type });
              else current.push({ t: word });
            }
            if (tail) {
              current.push({ t: tail });
              if (/[.!?]/.test(tail)) close();
            }
            return;
          }
          if (tag === 'div' || tag === 'p') { close(); walk(el); close(); return; }
          walk(el);
        });
      };
      walk(doc.getElementById('r'));
      close();
    });

    return sentences.slice(0, PINTA_MAX_SENTENCES);
  }

  // Script del juego. Corre dentro del archivo exportado; se inyecta con
  // toString(), así que no puede usar nada de exporter.js.
  function pintaRuntime(DATA) {
    var root = document.getElementById('pintaSection');
    if (!root || !DATA || !DATA.sentences || !DATA.sentences.length) return;
    var cats = {};
    DATA.categories.forEach(function (c) { cats[c.type] = c; });
    var DISTRACTORS = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition'];
    var storeKey = 'chargelearn_pinta_' + DATA.key;
    var best = {};
    try { best = JSON.parse(localStorage.getItem(storeKey) || '{}') || {}; } catch (e) { best = {}; }

    var idx = 0, selected = null, checked = false, finished = false;
    var el = function (id) { return document.getElementById(id); };

    function saveBest(i, score, total) {
      var prev = best[i];
      if (!prev || score > prev.score) best[i] = { score: score, total: total };
      try { localStorage.setItem(storeKey, JSON.stringify(best)); } catch (e) {}
    }

    function paletteFor(sentence) {
      var present = [];
      sentence.forEach(function (p) { if (p.y && present.indexOf(p.y) === -1) present.push(p.y); });
      var list = present.slice();
      DISTRACTORS.forEach(function (t) { if (list.length < Math.max(4, present.length + 1) && list.indexOf(t) === -1) list.push(t); });
      return DATA.categories.filter(function (c) { return list.indexOf(c.type) !== -1; });
    }

    function paint(btn, type) {
      if (type) {
        var c = cats[type];
        btn.dataset.guess = type;
        btn.style.background = c.bg;
        btn.style.color = c.text;
        btn.title = c.label;
      } else {
        delete btn.dataset.guess;
        btn.style.background = '';
        btn.style.color = '';
        btn.title = 'Sin pintar';
      }
    }

    function render() {
      var s = DATA.sentences[idx];
      checked = false;
      selected = null;
      el('pintaCounter').textContent = 'Oración ' + (idx + 1) + ' de ' + DATA.sentences.length;
      var sentenceBox = el('pintaSentence');
      sentenceBox.innerHTML = '';
      s.forEach(function (p, i) {
        if (p.y) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'pinta-word';
          b.textContent = p.t;
          b.dataset.i = i;
          b.title = 'Sin pintar';
          b.addEventListener('click', function () {
            if (checked) return;
            if (!selected) { flash('Primero elige un color de la paleta.'); return; }
            paint(b, b.dataset.guess === selected ? null : selected);
          });
          sentenceBox.appendChild(b);
        } else {
          sentenceBox.appendChild(document.createTextNode(p.t));
        }
      });
      var pal = el('pintaPalette');
      pal.innerHTML = '';
      paletteFor(s).forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pinta-color';
        b.dataset.type = c.type;
        b.textContent = c.label;
        b.style.background = c.bg;
        b.style.color = c.text;
        b.addEventListener('click', function () {
          selected = c.type;
          Array.prototype.forEach.call(pal.children, function (x) { x.classList.toggle('active', x === b); });
        });
        pal.appendChild(b);
      });
      el('pintaResult').textContent = '';
      el('pintaResult').className = 'pinta-result';
      el('pintaCheck').disabled = false;
      el('pintaSolution').disabled = false;
      el('pintaNext').textContent = idx < DATA.sentences.length - 1 ? 'Siguiente oración →' : 'Ver resultado final';
      renderBest();
    }

    function flash(msg) {
      var r = el('pintaResult');
      r.textContent = msg;
      r.className = 'pinta-result pinta-info';
    }

    function words() { return Array.prototype.slice.call(el('pintaSentence').querySelectorAll('.pinta-word')); }

    function check(showSolution) {
      var s = DATA.sentences[idx];
      var ok = 0, all = words();
      all.forEach(function (b) {
        var answer = s[Number(b.dataset.i)].y;
        b.classList.remove('pinta-right', 'pinta-wrong');
        if (showSolution) paint(b, answer);
        if (b.dataset.guess === answer) { ok++; b.classList.add('pinta-right'); }
        else {
          b.classList.add('pinta-wrong');
          b.title = (b.dataset.guess ? 'Pintaste ' + cats[b.dataset.guess].label + '. ' : 'Sin pintar. ') + 'Es ' + cats[answer].label + '.';
        }
      });
      checked = true;
      if (!showSolution) {
        saveBest(idx, ok, all.length);
        try { window.dispatchEvent(new CustomEvent('chargelearn:progress', { detail: { kind: 'pinta', index: idx, score: ok, total: all.length } })); } catch (e) {}
      }
      var r = el('pintaResult');
      if (showSolution) {
        r.textContent = '👀 Esta es la solución. Pasa a la siguiente oración.';
        r.className = 'pinta-result pinta-info';
      } else if (ok === all.length) {
        r.textContent = '🎉 ¡Perfecto! ' + ok + ' de ' + all.length + ' palabras.';
        r.className = 'pinta-result pinta-good';
      } else {
        r.textContent = '✏️ ' + ok + ' de ' + all.length + ' correctas. Las marcadas en rojo están mal: pasa el mouse sobre ellas para ver la respuesta.';
        r.className = 'pinta-result pinta-bad';
      }
      el('pintaCheck').disabled = true;
      el('pintaSolution').disabled = true;
      renderBest();
    }

    function renderBest() {
      var done = 0, score = 0, total = 0;
      Object.keys(best).forEach(function (k) { done++; score += best[k].score; total += best[k].total; });
      el('pintaBest').textContent = done
        ? 'Tu mejor puntaje: ' + score + ' de ' + total + ' palabras en ' + done + ' de ' + DATA.sentences.length + ' oraciones.'
        : '';
    }

    el('pintaCheck').addEventListener('click', function () { check(false); });
    el('pintaSolution').addEventListener('click', function () { check(true); });
    el('pintaRetry').addEventListener('click', render);
    el('pintaNext').addEventListener('click', function () {
      if (finished) { finished = false; idx = 0; render(); return; }
      if (idx < DATA.sentences.length - 1) { idx++; render(); return; }
      var score = 0, total = 0, done = 0;
      Object.keys(best).forEach(function (k) { done++; score += best[k].score; total += best[k].total; });
      var pct = total ? Math.round(score / total * 100) : 0;
      var n = DATA.sentences.length;
      el('pintaResult').textContent = done < n
        ? '🏁 Llegaste al final. Revisaste ' + done + ' de ' + n + ' oraciones (' + score + ' de ' + total + ' palabras bien). Vuelve a empezar para completar las que faltan.'
        : '🏁 ¡Completaste las ' + n + ' oraciones! Puntaje: ' + score + ' de ' + total + ' palabras (' + pct + '%). Puedes repetir para mejorarlo.';
      el('pintaResult').className = 'pinta-result ' + (done === n && pct >= 80 ? 'pinta-good' : 'pinta-info');
      finished = true;
      el('pintaNext').textContent = 'Empezar de nuevo';
    });
    render();
  }

  function buildPaintSectionHtml(content, theme) {
    let sentences = [];
    try {
      sentences = buildPaintSentences(content);
    } catch (e) {
      console.warn('Pinta la oración: no se pudieron extraer oraciones', e);
    }
    if (!sentences.length) {
      console.log('🎨 Pinta la oración: no hay oraciones tokenizadas; la sección no se incluye.');
      return '';
    }
    console.log('🎨 Pinta la oración:', sentences.length, 'oraciones');
    const key = slugify(theme || 'contenido');
    const data = JSON.stringify({ key: key, categories: PINTA_CATEGORIES, sentences: sentences })
      .replace(/</g, '\\u003c');
    return `
      <!-- 🎨 PINTA LA ORACIÓN -->
      <div class="section pinta-section" id="pintaSection">
        <h2 class="pinta-title">🎨 Pinta la oración</h2>
        <p class="pinta-help">Elige un color de la paleta y toca las palabras de esa categoría. Cuando termines, dale <b>Revisar</b>.</p>
        <div class="pinta-top"><span id="pintaCounter"></span><span id="pintaBest" class="pinta-best"></span></div>
        <div id="pintaSentence" class="pinta-sentence"></div>
        <div id="pintaPalette" class="pinta-palette"></div>
        <div class="pinta-actions">
          <button type="button" id="pintaCheck" class="pinta-btn">✔ Revisar</button>
          <button type="button" id="pintaRetry" class="pinta-btn secondary">↺ Reintentar</button>
          <button type="button" id="pintaSolution" class="pinta-btn secondary">👀 Ver solución</button>
          <button type="button" id="pintaNext" class="pinta-btn">Siguiente oración →</button>
        </div>
        <div id="pintaResult" class="pinta-result" aria-live="polite"></div>
      </div>
      <style>
        .pinta-section { border: 2px solid #7B68EE; }
        .pinta-title { margin-top: 0; }
        .pinta-help { color: #555; margin: 4px 0 10px; }
        .pinta-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; font-weight: 600; color: #444; margin-bottom: 8px; }
        .pinta-best { font-weight: 500; color: #6b5bd6; }
        .pinta-sentence { font-size: 1.35rem; line-height: 2.4; padding: 12px 14px; border-radius: 10px; background: #f6f6fb; margin-bottom: 12px; }
        .pinta-word { font: inherit; font-size: 1.15rem; border: 2px dashed #b9b9c9; background: #e9e9ef; color: #333; border-radius: 6px; padding: 0 8px; margin: 0 2px; cursor: pointer; }
        .pinta-word:hover { border-color: #7B68EE; }
        .pinta-word.pinta-right { border: 2px solid #1a7f37; }
        .pinta-word.pinta-wrong { border: 2px solid #d1242f; box-shadow: 0 0 0 2px rgba(209,36,47,.25); }
        .pinta-palette { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
        .pinta-color { border: 3px solid transparent; border-radius: 20px; padding: 6px 14px; font-weight: 600; cursor: pointer; }
        .pinta-color.active { border-color: #111; box-shadow: 0 0 0 2px #fff inset; transform: scale(1.06); }
        .pinta-actions { display: flex; flex-wrap: wrap; gap: 8px; }
        .pinta-btn { background: #7B68EE; color: #fff; border: none; border-radius: 8px; padding: 8px 14px; font-weight: 600; cursor: pointer; }
        .pinta-btn.secondary { background: #fff; color: #6b5bd6; border: 1px solid #7B68EE; }
        .pinta-btn:disabled { opacity: .5; cursor: not-allowed; }
        .pinta-result { margin-top: 10px; font-weight: 600; min-height: 1.4em; }
        .pinta-good { color: #1a7f37; }
        .pinta-bad { color: #b30000; }
        .pinta-info { color: #6b5bd6; }
        body.dark-mode .pinta-sentence { background: #1d2230; }
        body.dark-mode .pinta-word { background: #2a3142; color: #e6e6ef; border-color: #4a5370; }
        body.dark-mode .pinta-help, body.dark-mode .pinta-top { color: #c9cfdd; }
        body.dark-mode .pinta-btn.secondary { background: transparent; color: #b3a8ff; }
      </style>
      <script>
        document.addEventListener('DOMContentLoaded', function () {
          (${pintaRuntime.toString()})(${data});
        });
      </script>
`;
  }

  // ============================================================
  // 5c. 🎭 INTERPRETA LA ESCENA (rol + voz + grabación)
  // ============================================================
  // Saca los diálogos de la sección Conversación con el formato
  // "Personaje: texto". Cada escena necesita al menos 2 personajes y 3 líneas.
  function buildSceneData(content) {
    const scenes = [];
    (content.conversation || []).forEach((item, n) => {
      const html = item && item.html ? item.html : '';
      if (!html) return;
      const withBreaks = html
        .replace(/<button[\s\S]*?<\/button>/gi, '')
        .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(div|p|li)>/gi, '\n');
      const doc = new DOMParser().parseFromString('<div id="r">' + withBreaks + '</div>', 'text/html');
      const titleMatch = html.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i);
      const title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, '').trim() : '';
      const lines = [];
      (doc.getElementById('r').textContent || '').split('\n').forEach(raw => {
        const line = raw.replace(/\s+/g, ' ').trim();
        const m = line.match(/^([A-Z][A-Za-z0-9 .'’-]{0,28}?)\s*:\s*(.+)$/);
        if (m && m[2].trim()) lines.push({ who: m[1].trim(), text: m[2].trim() });
      });
      const speakers = [];
      lines.forEach(l => { if (speakers.indexOf(l.who) === -1) speakers.push(l.who); });
      if (lines.length >= 3 && speakers.length >= 2) {
        scenes.push({ title: title || ('Escena ' + (n + 1)), speakers: speakers.slice(0, 6), lines: lines.slice(0, 30) });
      }
    });
    return scenes;
  }

  // Script de la escena. Corre dentro del archivo exportado (toString).
  function sceneRuntime(DATA) {
    var root = document.getElementById('escenaSection');
    if (!root || !DATA || !DATA.scenes || !DATA.scenes.length) return;
    var el = function (id) { return document.getElementById(id); };
    var synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
    var canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    var sceneIdx = 0, role = null, pos = -1, recordings = {}, recorder = null, stream = null, playingAll = false;

    function rate() {
      var r = Number(localStorage.getItem('chargelearn_pronunciation_rate'));
      return r >= 0.6 && r <= 1.1 ? r : 0.9;
    }
    function voiceFor(who) {
      var s = DATA.scenes[sceneIdx];
      var i = Math.max(0, s.speakers.indexOf(who));
      var voices = window.ChargeLearnVoice ? window.ChargeLearnVoice.list() : (synth ? synth.getVoices().filter(function (v) { return /^en/i.test(v.lang); }) : []);
      var chosen = window.ChargeLearnVoice ? window.ChargeLearnVoice.pick() : null;
      if (chosen) voices = [chosen].concat(voices.filter(function (v) { return v !== chosen; }));
      return { voice: voices.length ? voices[i % voices.length] : null, pitch: [1, 0.8, 1.2, 0.9, 1.1, 0.7][i % 6] };
    }
    // Habla y resuelve al terminar. Si el navegador no avisa el final, sigue
    // después de un tiempo estimado para no quedarse esperando.
    function speak(text, who) {
      return new Promise(function (resolve) {
        if (!synth) { setTimeout(resolve, 400); return; }
        var done = false;
        var finish = function () { if (!done) { done = true; resolve(); } };
        try { synth.cancel(); } catch (e) {}
        var u = new SpeechSynthesisUtterance(text);
        var v = voiceFor(who);
        u.lang = v.voice ? v.voice.lang : 'en-US'; u.rate = rate(); u.pitch = v.pitch;
        if (v.voice) u.voice = v.voice;
        u.onend = finish; u.onerror = finish;
        synth.speak(u);
        setTimeout(finish, 1500 + text.split(/\s+/).length * 520 / rate());
      });
    }
    function playBlob(blob) {
      return new Promise(function (resolve) {
        var a = new Audio(URL.createObjectURL(blob));
        var done = false;
        var finish = function () { if (!done) { done = true; resolve(); } };
        a.onended = finish; a.onerror = finish;
        a.play().catch(finish);
        setTimeout(finish, 60000);
      });
    }

    function renderSceneTabs() {
      var tabs = el('escenaTabs');
      tabs.innerHTML = '';
      if (DATA.scenes.length < 2) { tabs.style.display = 'none'; return; }
      DATA.scenes.forEach(function (s, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'escena-tab' + (i === sceneIdx ? ' active' : '');
        b.textContent = s.title;
        b.addEventListener('click', function () { stopAll(); sceneIdx = i; role = null; pos = -1; recordings = {}; renderAll(); });
        tabs.appendChild(b);
      });
    }
    function renderRoles() {
      var s = DATA.scenes[sceneIdx];
      var box = el('escenaRoles');
      box.innerHTML = '';
      s.speakers.forEach(function (who) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'escena-role' + (who === role ? ' active' : '');
        b.textContent = '🎭 ' + who;
        b.addEventListener('click', function () { stopAll(); role = who; pos = -1; recordings = {}; renderAll(); });
        box.appendChild(b);
      });
    }
    function renderLines() {
      var s = DATA.scenes[sceneIdx];
      var box = el('escenaLines');
      box.innerHTML = '';
      s.lines.forEach(function (l, i) {
        var row = document.createElement('div');
        var mine = role && l.who === role;
        row.className = 'escena-line' + (mine ? ' mine' : '') + (i === pos ? ' current' : '') + (i < pos ? ' done' : '');
        row.id = 'escenaLine' + i;
        var who = document.createElement('span'); who.className = 'escena-who'; who.textContent = l.who + ':';
        var txt = document.createElement('span'); txt.className = 'escena-text'; txt.textContent = ' ' + l.text;
        row.appendChild(who); row.appendChild(txt);
        if (mine && recordings[i]) {
          var badge = document.createElement('span'); badge.className = 'escena-badge'; badge.textContent = '🎙 grabada';
          row.appendChild(badge);
        }
        box.appendChild(row);
      });
    }
    function setStatus(msg, cls) {
      var r = el('escenaStatus');
      r.textContent = msg; r.className = 'escena-status' + (cls ? ' ' + cls : '');
    }
    function renderControls() {
      var s = DATA.scenes[sceneIdx];
      var started = pos >= 0 && pos < s.lines.length;
      var myTurn = started && s.lines[pos].who === role;
      el('escenaStart').style.display = role && !started ? '' : 'none';
      el('escenaStart').textContent = pos >= s.lines.length ? '↺ Repetir la escena' : '▶ Empezar la escena';
      el('escenaTurn').style.display = myTurn ? '' : 'none';
      el('escenaRecord').style.display = myTurn && canRecord && !recorder ? '' : 'none';
      el('escenaStop').style.display = myTurn && recorder ? '' : 'none';
      el('escenaMine').style.display = myTurn && recordings[pos] && !recorder ? '' : 'none';
      el('escenaNext').disabled = !!recorder;
      var anyRec = Object.keys(recordings).length > 0;
      el('escenaPlayAll').style.display = pos >= s.lines.length && anyRec ? '' : 'none';
      if (!role) setStatus('Elige tu personaje para empezar.');
    }
    function renderAll() { renderSceneTabs(); renderRoles(); renderLines(); renderControls(); }

    function stopAll() {
      playingAll = false;
      if (synth) { try { synth.cancel(); } catch (e) {} }
      if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (e) {} }
      recorder = null;
      if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    }

    // Avanza: lee las líneas de los otros personajes hasta llegar a una del
    // estudiante (o al final de la escena).
    function advance() {
      var s = DATA.scenes[sceneIdx];
      pos++;
      if (pos >= s.lines.length) {
        renderAll();
        var n = Object.keys(recordings).length;
        setStatus('🎬 ¡Fin de la escena! ' + (n ? 'Escúchala completa con tu voz.' : 'Repítela y graba tus líneas.'), 'good');
        try { window.dispatchEvent(new CustomEvent('chargelearn:progress', { detail: { kind: 'escena', scene: sceneIdx, recorded: n } })); } catch (e) {}
        return;
      }
      renderAll();
      var line = s.lines[pos];
      var row = el('escenaLine' + pos);
      if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (line.who === role) {
        setStatus(canRecord ? 'Tu turno: lee la línea en voz alta y grábala.' : 'Tu turno: lee la línea en voz alta. (Este navegador no permite grabar.)', 'turn');
        return;
      }
      setStatus('🔊 ' + line.who + ' está hablando…');
      speak(line.text, line.who).then(function () { if (!playingAll && pos >= 0) advance(); });
    }

    el('escenaStart').addEventListener('click', function () {
      if (!role) return;
      stopAll(); pos = -1; advance();
    });
    el('escenaModel').addEventListener('click', function () {
      var line = DATA.scenes[sceneIdx].lines[pos];
      if (line) speak(line.text, line.who);
    });
    el('escenaRecord').addEventListener('click', function () {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        stream = st;
        var chunks = [];
        recorder = new MediaRecorder(st);
        var linePos = pos;
        recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        recorder.onstop = function () {
          recordings[linePos] = new Blob(chunks, { type: recorder && recorder.mimeType || 'audio/webm' });
          if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
          recorder = null;
          renderAll();
          setStatus('✔ Grabada. Escúchate, compárala con el modelo o sigue.', 'turn');
        };
        recorder.start();
        renderControls();
        setStatus('🔴 Grabando… dale Detener cuando termines.', 'rec');
      }).catch(function () {
        canRecord = false;
        renderControls();
        setStatus('No se pudo usar el micrófono. Puedes leer en voz alta y seguir sin grabar.', 'turn');
      });
    });
    el('escenaStop').addEventListener('click', function () {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
    });
    el('escenaMine').addEventListener('click', function () { if (recordings[pos]) playBlob(recordings[pos]); });
    el('escenaNext').addEventListener('click', function () { if (!recorder) advance(); });
    el('escenaPlayAll').addEventListener('click', function () {
      var s = DATA.scenes[sceneIdx];
      playingAll = true;
      var i = 0;
      var step = function () {
        if (!playingAll || i >= s.lines.length) { playingAll = false; pos = s.lines.length; renderAll(); setStatus('🎬 Así sonó tu escena.', 'good'); return; }
        pos = i; renderLines();
        var l = s.lines[i];
        var p = (l.who === role && recordings[i]) ? playBlob(recordings[i]) : speak(l.text, l.who);
        i++;
        p.then(step);
      };
      setStatus('🎧 Reproduciendo la escena con tu voz…');
      step();
    });
    if (synth && synth.onvoiceschanged !== undefined) synth.onvoiceschanged = function () {};
    renderAll();
  }

  function buildSceneSectionHtml(content) {
    let scenes = [];
    try {
      scenes = buildSceneData(content);
    } catch (e) {
      console.warn('Interpreta la escena: no se pudo leer la conversación', e);
    }
    if (!scenes.length) {
      console.log('🎭 Interpreta la escena: la conversación no tiene el formato "Personaje: texto"; la sección no se incluye.');
      return '';
    }
    console.log('🎭 Interpreta la escena:', scenes.length, 'escena(s)');
    const data = JSON.stringify({ scenes: scenes }).replace(/</g, '\\u003c');
    return `
      <!-- 🎭 INTERPRETA LA ESCENA -->
      <div class="section escena-section" id="escenaSection">
        <h2 class="escena-title">🎭 Interpreta la escena</h2>
        <p class="escena-help">Elige tu personaje. La voz del navegador lee a los demás y, en tu turno, tú lees en voz alta y grabas tu línea. Al final escuchas la escena completa con tu voz. Las grabaciones no se guardan ni se envían: se borran al cerrar el archivo.</p>
        <div id="escenaTabs" class="escena-tabs"></div>
        <div id="escenaRoles" class="escena-roles"></div>
        <div id="escenaLines" class="escena-lines"></div>
        <div class="escena-actions">
          <button type="button" id="escenaStart" class="escena-btn">▶ Empezar la escena</button>
          <span id="escenaTurn" class="escena-turn" style="display:none">
            <button type="button" id="escenaModel" class="escena-btn secondary">🔊 Escuchar modelo</button>
            <button type="button" id="escenaRecord" class="escena-btn rec">🎙 Grabar</button>
            <button type="button" id="escenaStop" class="escena-btn rec" style="display:none">⏹ Detener</button>
            <button type="button" id="escenaMine" class="escena-btn secondary" style="display:none">▶ Escucharme</button>
            <button type="button" id="escenaNext" class="escena-btn">Siguiente ➜</button>
          </span>
          <button type="button" id="escenaPlayAll" class="escena-btn" style="display:none">🎧 Escuchar mi escena</button>
        </div>
        <div id="escenaStatus" class="escena-status" aria-live="polite"></div>
      </div>
      <style>
        .escena-section { border: 2px solid #16A085; }
        .escena-title { margin-top: 0; }
        .escena-help { color: #555; margin: 4px 0 10px; }
        .escena-tabs, .escena-roles { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
        .escena-tab, .escena-role { border: 2px solid #16A085; background: #fff; color: #0e6b59; border-radius: 20px; padding: 6px 14px; font-weight: 600; cursor: pointer; }
        .escena-tab.active, .escena-role.active { background: #16A085; color: #fff; }
        .escena-lines { background: #f3faf8; border-radius: 10px; padding: 10px 14px; margin-bottom: 10px; max-height: 360px; overflow-y: auto; }
        .escena-line { padding: 6px 8px; border-radius: 6px; margin: 2px 0; font-size: 1.08rem; line-height: 1.5; transition: background .2s; }
        .escena-line.mine { border-left: 4px solid #16A085; }
        .escena-line.current { background: #fff3c4; }
        .escena-line.done { opacity: .65; }
        .escena-who { font-weight: 700; color: #0e6b59; }
        .escena-badge { margin-left: 8px; font-size: .8rem; color: #0e6b59; background: #d6f2ea; border-radius: 10px; padding: 1px 8px; }
        .escena-actions, .escena-turn { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .escena-btn { background: #16A085; color: #fff; border: none; border-radius: 8px; padding: 8px 14px; font-weight: 600; cursor: pointer; }
        .escena-btn.secondary { background: #fff; color: #0e6b59; border: 1px solid #16A085; }
        .escena-btn.rec { background: #d1242f; }
        .escena-btn:disabled { opacity: .5; cursor: not-allowed; }
        .escena-status { margin-top: 10px; font-weight: 600; min-height: 1.4em; color: #0e6b59; }
        .escena-status.turn { color: #8a5a00; }
        .escena-status.rec { color: #d1242f; }
        .escena-status.good { color: #1a7f37; }
        body.dark-mode .escena-lines { background: #16231f; }
        body.dark-mode .escena-line.current { background: #4a3f12; }
        body.dark-mode .escena-help { color: #c9cfdd; }
        body.dark-mode .escena-tab, body.dark-mode .escena-role, body.dark-mode .escena-btn.secondary { background: transparent; color: #7fe0c8; }
        body.dark-mode .escena-tab.active, body.dark-mode .escena-role.active { background: #16A085; color: #fff; }
        body.dark-mode .escena-who, body.dark-mode .escena-status { color: #7fe0c8; }
      </style>
      <script>
        document.addEventListener('DOMContentLoaded', function () {
          (${sceneRuntime.toString()})(${data});
        });
      </script>
`;
  }

  // ============================================================
  // 5d. 🛂 PASAPORTE DEL ESTUDIANTE
  // ============================================================
  // Datos del nivel tomados del roadmap al exportar (para el mapa de sellos).
  let passportLevelInfo = null;
  async function loadPassportLevelInfo(level) {
    try {
      const r = await fetch('Contents/Planning/RoadMapContents.json', { cache: 'no-store' });
      if (!r.ok) return null;
      const rm = await r.json();
      const lv = rm.levels && rm.levels[level];
      if (!lv) return null;
      return {
        level: level,
        label: lv.label,
        deliveries: rm.deliveries.filter(d => d.level === level).map(d => ({ id: d.delivery_id, title: d.thematic_scope, title_es: d.thematic_scope_es || '' }))
      };
    } catch (e) {
      return null;
    }
  }

  // Script del pasaporte. Corre dentro del archivo exportado (toString).
  function passportRuntime(DATA) {
    var root = document.getElementById('passportSection');
    if (!root) return;
    var el = function (id) { return document.getElementById(id); };
    var email = (document.body.dataset.recipientEmail || DATA.studentEmail || 'estudiante').trim().toLowerCase();
    var KEY = 'chargelearn_passport_v1_' + email;
    var me = DATA.deliveryId ? 'd' + DATA.deliveryId : 't:' + DATA.themeKey;
    var progKey = 'chargelearn_passport_progress_' + me + '_' + email;

    function load() {
      try {
        var p = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (p && p.stamps) return p;
      } catch (e) {}
      return { format: 'chargelearn-passport', version: 1, student: { name: DATA.studentName || '', email: email }, stamps: {} };
    }
    function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
    function loadProg() { try { return JSON.parse(localStorage.getItem(progKey) || '{}') || {}; } catch (e) { return {}; } }
    function saveProg(g) { try { localStorage.setItem(progKey, JSON.stringify(g)); } catch (e) {} }

    var hasPinta = !!document.getElementById('pintaSection') && DATA.pintaCount > 0;
    var hasEscena = !!document.getElementById('escenaSection') && DATA.escenaCount > 0;
    var hasPractice = !!document.querySelector('.practice-section');

    function pintaStatus() {
      var best = {};
      try { best = JSON.parse(localStorage.getItem('chargelearn_pinta_' + DATA.pintaKey) || '{}') || {}; } catch (e) {}
      var done = 0, score = 0, total = 0;
      Object.keys(best).forEach(function (k) { done++; score += best[k].score; total += best[k].total; });
      return { done: Math.min(done, DATA.pintaCount), count: DATA.pintaCount, score: score, total: total };
    }
    function practiceDone() {
      var g = loadProg();
      if (g.practica) return true;
      try {
        if (Array.isArray(window.practiceCards) && window.practiceCards.length) return true;
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k === 'practiceCardsData' || k.indexOf('writingPracticeCards_v1_') === 0) {
            var v = JSON.parse(localStorage.getItem(k) || '[]');
            if (Array.isArray(v) && v.length) return true;
          }
        }
      } catch (e) {}
      return false;
    }
    function requirements() {
      var g = loadProg(), list = [];
      if (hasPinta) {
        var ps = pintaStatus();
        list.push({ icon: '🎨', label: 'Pinta la oración: revisa las ' + ps.count + ' oraciones', done: ps.done >= ps.count, detail: ps.done + ' de ' + ps.count });
      }
      if (hasEscena) list.push({ icon: '🎭', label: 'Interpreta la escena: llega al final de la escena', done: !!g.escena, detail: g.escena ? 'hecho' : 'pendiente' });
      if (hasPractice) list.push({ icon: '✍️', label: 'Practica tu escritura: guarda al menos un texto', done: practiceDone(), detail: '' });
      return list;
    }

    function stampIfReady(manual) {
      var p = load();
      if (p.stamps[me]) return false;
      var reqs = requirements();
      if (!manual && (!reqs.length || reqs.some(function (r) { return !r.done; }))) return false;
      var ps = hasPinta ? pintaStatus() : null;
      p.student.name = p.student.name || DATA.studentName || '';
      p.stamps[me] = {
        id: DATA.deliveryId || null, level: DATA.level, theme: DATA.theme,
        stampedAt: new Date().toISOString().slice(0, 10),
        pinta: ps ? { score: ps.score, total: ps.total } : null,
        escena: hasEscena ? !!loadProg().escena : null,
        practica: hasPractice ? practiceDone() : null
      };
      save(p);
      return true;
    }

    function levelStamps(p) {
      return Object.keys(p.stamps).map(function (k) { return p.stamps[k]; }).filter(function (s) { return s.level === DATA.level; });
    }

    function toast() {
      var t = document.createElement('div');
      t.className = 'passport-toast';
      t.textContent = '🛂 ¡Sello obtenido! Revisa tu pasaporte.';
      t.addEventListener('click', function () { root.scrollIntoView({ behavior: 'smooth' }); });
      document.body.appendChild(t);
      setTimeout(function () { t.remove(); }, 6000);
    }

    function render(justStamped) {
      if (justStamped) toast();
      var p = load();
      var stamped = !!p.stamps[me];
      el('passportWho').textContent = (p.student.name || DATA.studentName || email) + ' · ' + (DATA.levelLabel || DATA.level);

      var reqBox = el('passportReqs');
      var reqs = requirements();
      if (stamped) {
        var s = p.stamps[me];
        reqBox.innerHTML = '';
        var d = document.createElement('div');
        d.className = 'passport-stamped' + (justStamped ? ' pop' : '');
        d.textContent = '🛂 Delivery sellado el ' + s.stampedAt + (s.pinta && s.pinta.total ? ' · Pinta la oración: ' + Math.round(s.pinta.score / s.pinta.total * 100) + '%' : '');
        reqBox.appendChild(d);
      } else {
        reqBox.innerHTML = '';
        var h = document.createElement('div');
        h.className = 'passport-sub';
        h.textContent = reqs.length ? 'Para sellar este delivery:' : 'Cuando termines de estudiar este delivery, séllalo:';
        reqBox.appendChild(h);
        reqs.forEach(function (r) {
          var row = document.createElement('div');
          row.className = 'passport-req' + (r.done ? ' done' : '');
          row.textContent = (r.done ? '✅ ' : '⬜ ') + r.icon + ' ' + r.label + (r.detail && !r.done ? ' (' + r.detail + ')' : '');
          reqBox.appendChild(row);
        });
        if (!reqs.length) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'passport-btn'; b.textContent = '🛂 Sellar este delivery';
          b.addEventListener('click', function () { stampIfReady(true); render(true); });
          reqBox.appendChild(b);
        }
      }

      // Mapa del nivel
      var grid = el('passportGrid');
      grid.innerHTML = '';
      var mine = levelStamps(p);
      var ids = {};
      mine.forEach(function (s) { if (s.id) ids[s.id] = s; });
      var total = DATA.levelDeliveries ? DATA.levelDeliveries.length : 0;
      if (total) {
        DATA.levelDeliveries.forEach(function (d) {
          var c = document.createElement('span');
          c.className = 'passport-cell' + (ids[d.id] ? ' on' : '') + (d.id === DATA.deliveryId ? ' here' : '');
          c.textContent = ids[d.id] ? '✓' : d.id;
          c.title = '#' + d.id + ' · ' + d.title + (d.title_es ? ' (' + d.title_es + ')' : '') + (ids[d.id] ? ' · sellado ' + ids[d.id].stampedAt : '');
          grid.appendChild(c);
        });
      }
      var count = total ? mine.filter(function (s) { return s.id && DATA.levelDeliveries.some(function (d) { return d.id === s.id; }); }).length : mine.length;
      el('passportCount').textContent = total
        ? count + ' de ' + total + ' sellos en ' + (DATA.levelLabel || DATA.level)
        : count + ' delivery(s) sellados en ' + DATA.level;
      var complete = total && count >= total;
      el('passportCert').style.display = complete ? '' : 'none';
      el('passportCertNote').style.display = complete ? 'none' : '';
      el('passportCertNote').textContent = total
        ? 'Completa los ' + total + ' deliveries de ' + DATA.level + ' para solicitar tu certificado (te faltan ' + Math.max(total - count, 0) + ').'
        : '';
    }

    function download(obj, name) {
      var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }
    function fileName() { return 'pasaporte_chargelearn_' + email.replace(/[^a-z0-9]+/g, '_') + '.json'; }

    el('passportSave').addEventListener('click', function () {
      var p = load(); p.exportedAt = new Date().toISOString(); download(p, fileName());
    });
    el('passportLoad').addEventListener('click', function () { el('passportFile').value = ''; el('passportFile').click(); });
    el('passportFile').addEventListener('change', function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      f.text().then(function (txt) {
        var inc = JSON.parse(txt);
        if (!inc || inc.format !== 'chargelearn-passport' || !inc.stamps) throw new Error('no es un pasaporte de ChargeLearn');
        if (inc.student && inc.student.email && inc.student.email.toLowerCase() !== email) throw new Error('es de otro estudiante (' + inc.student.email + ')');
        var p = load(), added = 0;
        Object.keys(inc.stamps).forEach(function (k) { if (!p.stamps[k]) { p.stamps[k] = inc.stamps[k]; added++; } });
        if (!p.student.name && inc.student && inc.student.name) p.student.name = inc.student.name;
        save(p); render();
        alert('✅ Pasaporte cargado: ' + added + ' sello(s) nuevo(s).');
      }).catch(function (err) { alert('No se pudo cargar el pasaporte: ' + err.message); });
    });
    el('passportCert').addEventListener('click', function () {
      var p = load(); p.exportedAt = new Date().toISOString(); p.certificateRequest = { level: DATA.level, requestedAt: p.exportedAt };
      download(p, fileName());
      var msg = '🎓 Se descargó tu pasaporte (' + fileName() + '). Envíalo por correo a ' + (DATA.authorEmail || 'tu profesor') + ' para recibir tu certificado de ' + DATA.level + '.';
      el('passportCertMsg').textContent = msg;
      if (DATA.authorEmail) {
        var url = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(DATA.authorEmail) +
          '&su=' + encodeURIComponent('Solicitud de certificado ' + DATA.level + ' - ' + (p.student.name || email)) +
          '&body=' + encodeURIComponent('Hola,\n\nTerminé el nivel ' + DATA.level + ' y adjunto mi pasaporte (' + fileName() + ').\n\nNombre completo para el certificado: \nCorreo: ' + email + '\n');
        var a = el('passportCertMail'); a.href = url; a.style.display = '';
      }
    });

    // Eventos de las otras secciones
    window.addEventListener('chargelearn:progress', function (e) {
      var d = e.detail || {};
      var g = loadProg();
      if (d.kind === 'escena') { g.escena = true; saveProg(g); }
      var was = !!load().stamps[me];
      var now = stampIfReady(false);
      render(now && !was);
    });
    document.addEventListener('click', function (e) {
      if (e.target && e.target.id === 'practiceSaveBtn') {
        setTimeout(function () {
          if (practiceDone()) { var g = loadProg(); g.practica = true; saveProg(g); }
          var now = stampIfReady(false); render(now);
        }, 400);
      }
    });
    render(stampIfReady(false));
  }

  function buildPassportSectionHtml(content, { theme, level, deliveryNumber, recipientName, recipientEmail }) {
    let pintaCount = 0, escenaCount = 0;
    try { pintaCount = buildPaintSentences(content).length; } catch (e) {}
    try { escenaCount = buildSceneData(content).length; } catch (e) {}
    const info = passportLevelInfo && passportLevelInfo.level === level ? passportLevelInfo : null;
    const id = parseInt(deliveryNumber, 10);
    const data = JSON.stringify({
      deliveryId: id > 0 ? id : null,
      theme: theme || '',
      themeKey: slugify(theme || 'contenido'),
      level: level || '',
      levelLabel: info ? info.label : '',
      levelDeliveries: info ? info.deliveries : null,
      pintaKey: slugify(theme || 'contenido'),
      pintaCount: pintaCount,
      escenaCount: escenaCount,
      studentName: recipientName || '',
      studentEmail: recipientEmail || '',
      authorEmail: String(window.CHARGELEARN_SURVEY_EMAIL || '').trim()
    }).replace(/</g, '\\u003c');
    return `
      <!-- 🛂 PASAPORTE -->
      <div class="section passport-section" id="passportSection">
        <h2 class="passport-title">🛂 Mi pasaporte ChargeLearn</h2>
        <div id="passportWho" class="passport-who"></div>
        <div id="passportReqs" class="passport-reqs"></div>
        <div class="passport-sub">Tu mapa del nivel: <b id="passportCount"></b></div>
        <div id="passportGrid" class="passport-grid"></div>
        <div class="passport-actions">
          <button type="button" id="passportSave" class="passport-btn secondary">💾 Guardar mi pasaporte</button>
          <button type="button" id="passportLoad" class="passport-btn secondary">📂 Cargar pasaporte</button>
          <input type="file" id="passportFile" accept=".json,application/json" style="display:none">
          <button type="button" id="passportCert" class="passport-btn" style="display:none">🎓 Solicitar certificado</button>
          <a id="passportCertMail" class="passport-btn" target="_blank" rel="noopener" style="display:none">✉️ Abrir correo</a>
        </div>
        <div id="passportCertNote" class="passport-note"></div>
        <div id="passportCertMsg" class="passport-note"></div>
        <p class="passport-note">Los sellos se guardan en este navegador y se comparten entre todos tus archivos de ChargeLearn. Si cambias de computador, usa <b>Guardar</b> y <b>Cargar pasaporte</b>.</p>
      </div>
      <style>
        .passport-section { border: 2px solid #b8860b; background: linear-gradient(180deg, #fffaf0, #fff); }
        .passport-title { margin-top: 0; }
        .passport-who { font-weight: 700; color: #7a5a00; margin-bottom: 8px; }
        .passport-sub { margin: 8px 0 4px; font-weight: 600; color: #555; }
        .passport-req { margin: 3px 0; color: #444; }
        .passport-req.done { color: #1a7f37; }
        .passport-stamped { display: inline-block; font-weight: 700; color: #7a1f1f; border: 3px double #b03030; border-radius: 10px; padding: 8px 14px; transform: rotate(-2deg); background: #fff5f5; }
        .passport-stamped.pop { animation: passportPop .6s ease-out; }
        @keyframes passportPop { 0% { transform: scale(2) rotate(-12deg); opacity: 0; } 100% { transform: scale(1) rotate(-2deg); opacity: 1; } }
        .passport-grid { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 10px; }
        .passport-cell { width: 34px; height: 34px; border-radius: 50%; border: 2px dashed #d4b46a; display: inline-flex; align-items: center; justify-content: center; font-size: .8rem; color: #a08a5a; cursor: default; }
        .passport-cell.on { background: #b8860b; border: 2px solid #8a6508; color: #fff; font-weight: 700; }
        .passport-cell.here { box-shadow: 0 0 0 3px #7B68EE; }
        .passport-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .passport-btn { background: #b8860b; color: #fff; border: none; border-radius: 8px; padding: 8px 14px; font-weight: 600; cursor: pointer; text-decoration: none; }
        .passport-btn.secondary { background: #fff; color: #8a6508; border: 1px solid #b8860b; }
        .passport-note { color: #6b6b6b; font-size: .9rem; margin: 6px 0; }
        .passport-note:empty { display: none; }
        .passport-toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); background: #b8860b; color: #fff; font-weight: 700; padding: 12px 20px; border-radius: 24px; box-shadow: 0 6px 24px rgba(0,0,0,.25); z-index: 3000; cursor: pointer; animation: passportPop .5s ease-out; }
        body.dark-mode .passport-section { background: #1f1a10; }
        body.dark-mode .passport-who { color: #e7c66b; }
        body.dark-mode .passport-sub, body.dark-mode .passport-req, body.dark-mode .passport-note { color: #d7cfbf; }
        body.dark-mode .passport-req.done { color: #56d364; }
        body.dark-mode .passport-btn.secondary { background: transparent; color: #e7c66b; }
        body.dark-mode .passport-stamped { background: #2a1616; color: #ff9b9b; }
      </style>
      <script>
        document.addEventListener('DOMContentLoaded', function () {
          setTimeout(function () { (${passportRuntime.toString()})(${data}); }, 0);
        });
      </script>
`;
  }

  // ============================================================
  // 5f. 🔊 VOZ EN INGLÉS (functions/english-voice.js)
  // ============================================================
  function buildVoiceScript() {
    if (typeof englishVoiceRuntime !== 'function') {
      console.warn('🔊 Selector de voz no cargado: falta functions/english-voice.js en index.html');
      return '';
    }
    return `
      <style>
        .pronunciation-voice-select { max-width: 220px; font-size: .85rem; padding: 2px 4px; }
        .pronunciation-voice-test { font-size: .8rem; padding: 2px 8px; border-radius: 6px; border: 1px solid #0b5fff; background: #fff; color: #0b5fff; cursor: pointer; }
        .voice-warning { background: #fff7e6; border: 1.5px solid #f0a020; color: #7a4b00; border-radius: 8px; padding: 10px 12px; margin: 8px 0 12px; font-size: .92rem; line-height: 1.5; }
        body.dark-mode .voice-warning { background: #3a2a0d; color: #ffd89b; }
        body.dark-mode .pronunciation-voice-test { background: transparent; color: #7fb0ff; border-color: #7fb0ff; }
      </style>
      <script>(${englishVoiceRuntime.toString()})(window);</script>
`;
  }

  // ============================================================
  // 5e. 🇨🇴 DETECTOR DE ERRORES DE HISPANOHABLANTES (práctica de escritura)
  // ============================================================
  // El detector vive en functions/spanish-speaker-check.js (cargado en
  // index.html) y se copia al archivo exportado para que funcione sin internet.
  function buildSpanishCheckScript() {
    if (typeof spanishSpeakerCheckRuntime !== 'function') {
      console.warn('🇨🇴 Detector de hispanohablantes no cargado: falta functions/spanish-speaker-check.js en index.html');
      return '';
    }
    return `
      <style>
        .practice-es-block { margin-bottom: 10px; }
        .practice-es-title { font-weight: 700; margin-bottom: 6px; }
        .practice-es-text { background: #fff; color: #222; border: 1px solid #f0c36d; border-radius: 8px; padding: 8px 10px; margin-bottom: 8px; line-height: 1.7; }
        .es-mark { background: #ffe1e1; border-bottom: 2px solid #d1242f; padding: 0 2px; border-radius: 3px; }
        .es-mark.es-hint { background: #fff3c4; border-bottom-color: #b8860b; }
        .es-mark sup { font-size: .7em; color: #d1242f; margin-left: 1px; }
        .practice-es-item { margin: 6px 0; }
        .practice-es-fix { color: #1a7f37; font-weight: 700; }
        .practice-es-why { font-size: .92em; opacity: .9; }
        body.dark-mode .practice-es-text { background: #1d2230; color: #e6e6ef; }
      </style>
      <script>(${spanishSpeakerCheckRuntime.toString()})(window);</script>
`;
  }

  // ============================================================
  // 6. GENERAR HTML INTERACTIVO
  // ============================================================
  function generateInteractiveHTML({ theme, description, author, level, deliveryNumber, content, recipientName, recipientEmail, generatedAt }) {
        // --- UTILIDAD: Descargar archivo JSON ---
        function downloadJSON(data, filename) {
          const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }, 100);
        }

        // --- Cards de práctica: sistema clásico ---
        window.practiceCards = window.practiceCards || [];
        function renderPracticeCards() {
          const cardsContainer = document.getElementById('practiceCards');
          if (!Array.isArray(practiceCards)) practiceCards = [];
          if (!cardsContainer) return;
          if (practiceCards.length === 0) {
            cardsContainer.innerHTML = '<div class="practice-empty">No hay textos guardados.</div>';
            return;
          }
          cardsContainer.innerHTML = practiceCards.map(function(card, idx) {
            return (
              '<div class="practice-card">' +
                (card.title ? '<div class="practice-card-title">' + escapeHtmlPractice(card.title) + '</div>' : '') +
                (card.desc ? '<div class="practice-card-body">' + escapeHtmlPractice(card.desc) + '</div>' : '') +
                (card.imgSrc ? '<img class="practice-card-image" src="' + card.imgSrc + '" alt="Imagen asociada" />' : '') +
                '<div class="practice-card-meta">Guardado: ' + new Date().toLocaleString() + '</div>' +
              '</div>'
            );
          }).join('');
          try {
            localStorage.setItem('practiceCardsData', JSON.stringify(window.practiceCards));
          } catch (e) {
            console.warn('No se pudo guardar la card de práctica:', e);
          }
        }

        // --- Función para mostrar mensajes de debug en pantalla ---
        function showDebugMessage(msg) {
          // Crea un contenedor general si no existe
          let dbgContainer = document.getElementById('debugMessageContainer');
          if (!dbgContainer) {
            dbgContainer = document.createElement('div');
            dbgContainer.id = 'debugMessageContainer';
            dbgContainer.style.position = 'fixed';
            dbgContainer.style.top = '50%';
            dbgContainer.style.left = '50%';
            dbgContainer.style.transform = 'translate(-50%, -50%)';
            dbgContainer.style.zIndex = 99999;
            dbgContainer.style.pointerEvents = 'none';
            document.body.appendChild(dbgContainer);
          }
          // Crea el mensaje individual
          const dbg = document.createElement('div');
          dbg.className = 'debugMessageBox';
          dbg.style.background = 'linear-gradient(90deg,#ff9800,#f44336)';
          dbg.style.color = '#fff';
          dbg.style.padding = '22px 32px';
          dbg.style.borderRadius = '16px';
          dbg.style.margin = '12px auto';
          dbg.style.fontSize = '1.5em';
          dbg.style.boxShadow = '0 8px 32px rgba(0,0,0,0.25)';
          dbg.style.maxWidth = '90vw';
          dbg.style.wordBreak = 'break-word';
          dbg.style.textAlign = 'center';
          dbg.style.pointerEvents = 'auto';
          dbg.style.opacity = '0.98';
          dbg.textContent = msg;
          dbgContainer.appendChild(dbg);
          setTimeout(() => {
            dbg.style.transition = 'opacity 0.7s';
            dbg.style.opacity = '0';
            setTimeout(() => {
              dbg.remove();
            }, 700);
          }, 5000);
        }

        // Nueva función para listeners de cards con reintentos y logs robustos
        function setupPracticeCardsListeners(attempt = 1) {
          const MAX_ATTEMPTS = 12;
          const DELAY = 180;
          const practiceSection = document.querySelector('.practice-section');
          const exportAllBtn = document.getElementById('exportAllPracticeCardsBtn');
          const importBtn = document.getElementById('importPracticeCardsBtn');
          const importInput = document.getElementById('importPracticeCardsInput');

          // Solo mostrar error si la sección de práctica existe en el DOM
          if (practiceSection && (!exportAllBtn || !importBtn || !importInput)) {
            if (attempt === 1) {
              console.warn('[DEPURACIÓN] Esperando que los botones de práctica estén en el DOM...');
            }
            if (attempt < MAX_ATTEMPTS) {
              setTimeout(() => setupPracticeCardsListeners(attempt + 1), DELAY);
            } else {
              let msg = '[DEPURACIÓN] No se asignaron listeners tras varios intentos:';
              if (!exportAllBtn) msg += '\n- No se encontró el botón Guardar todas las cards';
              if (!importBtn) msg += '\n- No se encontró el botón Importar cards';
              if (!importInput) msg += '\n- No se encontró el input de archivo para importar cards';
              showDebugMessage(msg);
              console.error(msg);
            }
            return;
          } else if (!practiceSection) {
            // No mostrar error si la sección no existe
            return;
          }

          console.log('[DEPURACIÓN] Listeners de práctica asignados correctamente.');

          // Cargar cards persistentes al iniciar
          try {
            const stored = localStorage.getItem('practiceCardsData');
            if (stored) {
              const parsed = JSON.parse(stored);
              if (Array.isArray(parsed)) {
                window.practiceCards = parsed;
              }
            }
          } catch (e) {
            console.warn('No se pudo cargar cards de práctica persistentes:', e);
          }
          renderPracticeCards();

          exportAllBtn.addEventListener('click', function() {
            console.log('[DEBUG] Click en Guardar todas las cards');
            showDebugMessage('DEBUG: Click en Guardar todas las cards');
            try {
              const tema = document.getElementById('practiceTitle')?.value.trim() || 'practica';
              console.log('[DEBUG] Cards a exportar:', window.practiceCards);
              showDebugMessage('DEBUG: Cards a exportar: ' + JSON.stringify(window.practiceCards));
              downloadJSON(window.practiceCards, `cards_practica_${tema}.json`);
            } catch (err) {
              alert('Error al exportar cards: ' + err.message);
              showDebugMessage('DEBUG: Error al exportar cards: ' + err.message);
              console.error('[DEBUG] Error al exportar cards:', err);
            }
          });
          importBtn.addEventListener('click', function() {
            try {
              console.log('[DEBUG] Click en Importar cards (abre selector)');
              showDebugMessage('DEBUG: Click en Importar cards (abre selector)');
              importInput.click();
            } catch (err) {
              const errorMsg = '[ERROR] al hacer click en Importar cards: ' + (err && err.message ? err.message : err);
              alert(errorMsg);
              showDebugMessage(errorMsg);
              console.error(errorMsg, err);
            }
          });
          importInput.addEventListener('change', function(e) {
            console.log('[DEBUG] Cambio en input de archivo para importar cards');
            showDebugMessage('DEBUG: Cambio en input de archivo para importar cards');
            try {
              const file = e.target.files[0];
              if (!file) {
                console.warn('[DEBUG] No se seleccionó archivo para importar');
                showDebugMessage('DEBUG: No se seleccionó archivo para importar');
                return;
              }
              const reader = new FileReader();
              reader.onload = function(ev) {
                try {
                  const imported = JSON.parse(ev.target.result);
                  console.log('[DEBUG] Cards importadas desde archivo:', imported);
                  showDebugMessage('DEBUG: Cards importadas desde archivo: ' + JSON.stringify(imported));
                  if (Array.isArray(imported)) {
                    const prevCount = window.practiceCards.length;
                    window.practiceCards = window.practiceCards.concat(imported);
                    renderPracticeCards();
                    const added = window.practiceCards.length - prevCount;
                    if (added > 0) {
                      alert('Cards importadas correctamente. Se agregaron ' + added + ' cards.');
                      showDebugMessage('DEBUG: Cards importadas correctamente. Se agregaron ' + added + ' cards.');
                    } else {
                      alert('No se agregaron nuevas cards.');
                      showDebugMessage('DEBUG: No se agregaron nuevas cards.');
                    }
                  } else {
                    alert('El archivo no contiene un arreglo de cards.');
                    showDebugMessage('DEBUG: El archivo no contiene un arreglo de cards.');
                    console.warn('[DEBUG] El archivo no contiene un arreglo de cards:', imported);
                  }
                } catch (err) {
                  alert('Error al importar: ' + err.message);
                  showDebugMessage('DEBUG: Error al importar: ' + err.message);
                  console.error('[DEBUG] Error al importar cards:', err);
                }
              };
              reader.readAsText(file);
            } catch (err) {
              alert('Error al leer el archivo: ' + err.message);
              showDebugMessage('DEBUG: Error al leer archivo de importación: ' + err.message);
              console.error('[DEBUG] Error al leer archivo de importación:', err);
            }
          });
        }

        // Asegurar inicialización tras DOMContentLoaded
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => setupPracticeCardsListeners(1));
        } else {
          setupPracticeCardsListeners(1);
        }
    console.log('🔧 GENERANDO HTML INTERACTIVO');
    console.log('   summary_en_interactive recibido:', content.summary_en_interactive ? `${content.summary_en_interactive.length} chars` : '(no existe)');
    console.log('   summary_en recibido:', content.summary_en ? `${content.summary_en.length} chars` : '(no existe)');
    console.log('   recipientEmail:', recipientEmail);

    const generatedDate = new Date(generatedAt || Date.now());
    const generatedDay = String(generatedDate.getDate()).padStart(2, '0');
    const generatedMonth = new Intl.DateTimeFormat('es-ES', { month: 'short' })
      .format(generatedDate)
      .replace('.', '')
      .toLowerCase();
    const generatedYear = String(generatedDate.getFullYear());
    const generatedDateHeader = `${generatedDay} ${generatedMonth} ${generatedYear}`;
    
    const colorGuide = getColorGuideState();
    const resolvedDescription = (description || document.getElementById("themeDescription")?.value || "").toString().trim();
    const safeDeliveryNumber = String(deliveryNumber || "").trim();
    
    // Crear índice de referencias
    const refIndex = createRefIndex(content);
    
    // Primero: Agregar sistema de pronunciación a los items
    let processedContent = {
      ...content,  // Esto copia TODAS las propiedades incluyendo summary_en, summary_en_interactive
      vocabulary: wrapItemsWithPronunciation(content.vocabulary),
      phrasal_verbs: wrapItemsWithPronunciation(content.phrasal_verbs),
      modal_verbs: wrapItemsWithPronunciation(content.modal_verbs),
      verb_tenses: wrapItemsWithPronunciation(content.verb_tenses),
      grammar: wrapItemsWithPronunciation(content.grammar),
      word_family: wrapItemsWithPronunciation(content.word_family),
      summary: content.summary // Mantener el resumen original 
    };

    console.log('   ✅ processedContent.summary_en_interactive:', processedContent.summary_en_interactive ? `${processedContent.summary_en_interactive.length} chars` : '(no existe)');
    
    // Agregar pronunciación a párrafo y conversación
    if (processedContent.paragraph && Array.isArray(processedContent.paragraph)) {
      processedContent.paragraph = processedContent.paragraph.map(item => ({
        ...item,
        html: wrapContentWithPronunciation(item.html)
      }));
    }
    if (processedContent.conversation && Array.isArray(processedContent.conversation)) {
      processedContent.conversation = processedContent.conversation.map(item => ({
        ...item,
        html: wrapContentWithPronunciation(item.html)
      }));
    }

    // Procesar el resumen para hacerlo interactivo
    if (processedContent.summary && processedContent.summary.trim()) {
      console.log('Procesando resumen interactivo...', processedContent.summary.substring(0, 100));
      processedContent.interactiveSummary = processInteractiveSummary(processedContent.summary, refIndex);
      console.log('Resumen interactivo generado:', processedContent.interactiveSummary ? 'SI' : 'NO');
    } else {
      console.log('No hay resumen para procesar');
    }

    // Segundo: Procesar referencias (después de pronunciación para evitar conflictos)
    // Convertir arrays de paragraph y conversation a objetos
    if (Array.isArray(processedContent.paragraph)) {
      if (processedContent.paragraph.length > 0) {
        const paragraphItems = processedContent.paragraph.map(item => item.html).join('<br>\n');
        processedContent.paragraph = { html: paragraphItems, text: processedContent.paragraph.map(item => item.text).join(' ') };
      } else {
        processedContent.paragraph = { html: "", text: "" };
      }
    }
    if (Array.isArray(processedContent.conversation)) {
      if (processedContent.conversation.length > 0) {
        const conversationItems = processedContent.conversation.map(item => item.html).join('<br>\n');
        processedContent.conversation = { html: conversationItems, text: processedContent.conversation.map(item => item.text).join(' ') };
      } else {
        processedContent.conversation = { html: "", text: "" };
      }
    }
    
    processedContent = processContentWithReferences(processedContent, refIndex);

    const colorMap = {
      noun: { bg: "#2E86DE", text: "#ffffff" },
      verb: { bg: "#e03e2c", text: "#ffffff" },
      adjective: { bg: "#a35768", text: "#ffffff" },
      adverb: { bg: "#16A085", text: "#ffffff" },
      pronoun: { bg: "#34495E", text: "#ffffff" },
      preposition: { bg: "#6fa8dc", text: "#0b1f33" },
      phrasal: { bg: "#39FF14", text: "#000000" },
      modal: { bg: "#b34e0b", text: "#ffffff" },
      interrogative: { bg: "#7B68EE", text: "#ffffff" },
      quantifier: { bg: "#FF6B9D", text: "#ffffff" },
      demonstrative: { bg: "#00CED1", text: "#000000" },
      article: { bg: "#DA70D6", text: "#ffffff" },
      interjection: { bg: "#FFD700", text: "#000000" },
      unknown: { bg: "#95a5a6", text: "#ffffff" }
    };

    const cssTokens = Object.entries(colorMap)
      .map(([type, { bg, text }]) => `.token.${type} { background-color: ${bg}; color: ${text}; }`)
      .join("\n");

    const colorGuideCss = `
    .color-check {
      display: inline-flex;
      width: 18px;
      height: 18px;
      position: relative;
      vertical-align: middle;
      cursor: pointer;
      margin-right: 8px;
      flex: 0 0 18px;
    }
    .color-check input[type="checkbox"] {
      width: 18px;
      height: 18px;
      margin: 0;
      position: absolute;
      inset: 0;
      cursor: pointer;
      z-index: 2;
      accent-color: transparent;
      opacity: 1;
      appearance: none;
      -webkit-appearance: none;
      background: #ffffff;
      border: 1.8px solid #9aa4b2;
      border-radius: 4px;
    }
    .color-check .checkmark {
      display: none;
      position: absolute;
      left: 5px;
      top: 2px;
      width: 5px;
      height: 10px;
      border-style: solid;
      border-width: 0 2px 2px 0;
      border-color: #ffffff;
      transform: rotate(45deg);
      z-index: 3;
      pointer-events: none;
    }
    .color-check input[type="checkbox"]:checked + .checkmark {
      display: block;
    }
    .color-check.noun input[type="checkbox"]:checked { background: ${colorMap.noun.bg}; border-color: ${colorMap.noun.bg}; }
    .color-check.noun .checkmark { border-color: ${colorMap.noun.text}; }
    .color-check.verb input[type="checkbox"]:checked { background: ${colorMap.verb.bg}; border-color: ${colorMap.verb.bg}; }
    .color-check.verb .checkmark { border-color: ${colorMap.verb.text}; }
    .color-check.adjective input[type="checkbox"]:checked { background: ${colorMap.adjective.bg}; border-color: ${colorMap.adjective.bg}; }
    .color-check.adjective .checkmark { border-color: ${colorMap.adjective.text}; }
    .color-check.adverb input[type="checkbox"]:checked { background: ${colorMap.adverb.bg}; border-color: ${colorMap.adverb.bg}; }
    .color-check.adverb .checkmark { border-color: ${colorMap.adverb.text}; }
    .color-check.pronoun input[type="checkbox"]:checked { background: ${colorMap.pronoun.bg}; border-color: ${colorMap.pronoun.bg}; }
    .color-check.pronoun .checkmark { border-color: ${colorMap.pronoun.text}; }
    .color-check.preposition input[type="checkbox"]:checked { background: ${colorMap.preposition.bg}; border-color: ${colorMap.preposition.bg}; }
    .color-check.preposition .checkmark { border-color: ${colorMap.preposition.text}; }
    .color-check.phrasal input[type="checkbox"]:checked { background: ${colorMap.phrasal.bg}; border-color: ${colorMap.phrasal.bg}; }
    .color-check.phrasal .checkmark { border-color: ${colorMap.phrasal.text}; }
    .color-check.modal input[type="checkbox"]:checked { background: ${colorMap.modal.bg}; border-color: ${colorMap.modal.bg}; }
    .color-check.modal .checkmark { border-color: ${colorMap.modal.text}; }
    .color-check.interrogative input[type="checkbox"]:checked { background: ${colorMap.interrogative.bg}; border-color: ${colorMap.interrogative.bg}; }
    .color-check.interrogative .checkmark { border-color: ${colorMap.interrogative.text}; }
    .color-check.quantifier input[type="checkbox"]:checked { background: ${colorMap.quantifier.bg}; border-color: ${colorMap.quantifier.bg}; }
    .color-check.quantifier .checkmark { border-color: ${colorMap.quantifier.text}; }
    .color-check.demonstrative input[type="checkbox"]:checked { background: ${colorMap.demonstrative.bg}; border-color: ${colorMap.demonstrative.bg}; }
    .color-check.demonstrative .checkmark { border-color: ${colorMap.demonstrative.text}; }
    .color-check.article input[type="checkbox"]:checked { background: ${colorMap.article.bg}; border-color: ${colorMap.article.bg}; }
    .color-check.article .checkmark { border-color: ${colorMap.article.text}; }
    .color-check.interjection input[type="checkbox"]:checked { background: ${colorMap.interjection.bg}; border-color: ${colorMap.interjection.bg}; }
    .color-check.interjection .checkmark { border-color: ${colorMap.interjection.text}; }
    .color-check.unknown input[type="checkbox"]:checked { background: ${colorMap.unknown.bg}; border-color: ${colorMap.unknown.bg}; }
    .color-check.unknown .checkmark { border-color: ${colorMap.unknown.text}; }

    body.dark-mode .color-check input[type="checkbox"] {
      background: #0d1117;
      border-color: #6e7681;
    }

    .legend-item {
      display: flex;
      align-items: center;
      flex-direction: row;
      margin-bottom: 10px;
      background: transparent;
      border-radius: 4px;
      padding: 2px 2px 2px 0;
      color: #111;
      font-weight: 500;
      box-shadow: none;
      letter-spacing: 0.01em;
      text-shadow: none;
    }
    `;

    const recommendationsText = buildRecommendations(theme, level);

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(theme)} - English Content</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      color: #333;
      line-height: 1.6;
      padding: 20px;
    }

    .container {
      max-width: 1300px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
      overflow: hidden;
      position: relative;
    }

    .theme-description {
      background: #f0f4ff;
      border-left: 4px solid #0b5fff;
      padding: 15px 20px;
      margin: 15px 0;
      border-radius: 6px;
      font-size: 0.95rem;
      color: #333;
      line-height: 1.5;
    }



    .header {
      background: linear-gradient(135deg, #0b5fff 0%, #0046cc 100%);
      color: white;
      padding: 0;
      text-align: center;
      overflow: hidden;
    }

    .header h1 {
      font-size: 2.5rem;
      margin-bottom: 10px;
    }

    .header .meta {
      font-size: 0.95rem;
      opacity: 0.9;
      padding: 0 30px 20px 30px;
      color: #333;
    }

    body.dark-mode .header .meta {
      color: #f0f6fc;
      opacity: 1;
    }

    body.dark-mode .header .meta strong {
      color: #79c0ff;
    }

    .svg-strip {
      position: relative;
      overflow: hidden;
    }

    .ticker-container {
      position: relative;
    }

    #themeModeToggle {
      position: absolute;
      top: 3px;
      right: 15px;
      z-index: 100;
      transform: translateY(calc(35% + 30px));
    }
    /* Celular: el botón deja de tapar el tema y el nivel del encabezado */
    @media (max-width: 640px) {
      #themeModeToggle {
        position: static;
        display: block;
        margin: 8px 10px 8px auto;
        transform: none;
        padding: 6px 12px !important;
        font-size: 0.8rem !important;
      }
    }

    .ticker-wrap {
      background: rgba(255,255,255,0.9);
      border-top: 1px solid rgba(11, 95, 255, 0.2);
      border-bottom: 1px solid rgba(11, 95, 255, 0.2);
      height: 34px;
      display: flex;
      align-items: center;
      overflow: hidden;
      position: relative;
    }

    .ticker-wrap::after {
      content: '';
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 200px;
      height: 100%;
      background: radial-gradient(ellipse at center, rgba(11, 95, 255, 0.15) 0%, transparent 70%);
      pointer-events: none;
      z-index: 1;
    }

    .ticker-track {
      display: inline-flex;
      align-items: center;
      gap: 22px;
      white-space: nowrap;
      will-change: transform;
      animation: tickerMove 2620.8s linear infinite;
      padding-left: 100%;
    }

    .ticker-word {
      font-size: 0.9rem;
      font-weight: 600;
      color: #0b5fff;
      letter-spacing: 0.01em;
      opacity: 0.95;
      transition: all 0.3s ease;
      position: relative;
      z-index: 2;
    }

    .ticker-sep {
      color: #7fa9ff;
      font-weight: 700;
    }

    @keyframes tickerMove {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }

    .content {
      padding: 40px 40px;
      user-select: none;
      -webkit-user-select: none;
      -moz-user-select: none;
      -ms-user-select: none;
    }

    .description-text {
      text-align: left;
      font-size: 1.05rem;
      color: #2c3e50;
      margin: 20px 0 25px 0;
      padding: 16px 20px;
      background: linear-gradient(135deg, rgba(11, 95, 255, 0.04), rgba(11, 95, 255, 0.02));
      border-left: 4px solid #0b5fff;
      line-height: 1.7;
      border-radius: 4px;
      font-weight: 400;
    }

    .description-text .desc-label {
      font-weight: 600;
      color: #0b5fff;
      font-size: 1.1rem;
      display: block;
      margin-bottom: 10px;
    }

    body.dark-mode .description-text {
      color: #f0f6fc;
      background: linear-gradient(135deg, rgba(121, 192, 255, 0.08), rgba(121, 192, 255, 0.04));
      border-left-color: #58a6ff;
    }

    body.dark-mode .description-text .desc-label {
      color: #58a6ff;
    }

    .section {
      margin-bottom: 50px;
    }

    .section h2 {
      color: #0b5fff;
      border-bottom: 3px solid #0b5fff;
      padding-bottom: 12px;
      margin-bottom: 20px;
      font-size: 1.8rem;
    }

    #colorGuideBar {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      align-items: center;
      justify-content: flex-start;
      padding: 10px 20px 6px 20px;
      margin: 0 0 10px 0;
      overflow-x: auto;
      border-bottom: 1.5px solid #e0e6f0;
      position: sticky;
      top: 0;
      background: white;
      z-index: 999;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      white-space: normal;
    }

    #colorGuideBar .legend-item {
      display: inline-flex;
      align-items: center;
      justify-content: flex-start;
      flex-direction: row;
      gap: 6px;
      margin-bottom: 0;
      padding: 0;
      white-space: nowrap;
      font-size: 0.95rem;
      color: #333;
      text-align: left;
    }

    .legend-item input[type="checkbox"] {
      margin-left: 0;
      margin-right: 7px;
      width: 16px;
      height: 16px;
      accent-color: transparent;
      background: transparent;
      border: none;
      border-radius: 0;
      box-shadow: none;
      cursor: pointer;
      appearance: none;
      -webkit-appearance: none;
      outline: none;
      display: inline-block;
      vertical-align: middle;
      position: relative;
    }

    .token {
      display: inline-block;
      padding: 1px 5px;
      border-radius: 2px;
      margin: 0 1px;
      font-weight: 500;
      cursor: help;
      transition: opacity 0.3s;
    }

    .token.hidden {
      opacity: 1 !important;
      background-color: transparent !important;
      color: inherit !important;
    }

    ${cssTokens}
    ${colorGuideCss}

    .item {
      background: #f5f5f5;
      border-left: 4px solid #0b5fff;
      padding: 15px;
      margin: 12px 0;
      border-radius: 4px;
      word-break: break-word;
      position: relative;
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
      cursor: pointer;
    }

    .item:hover {
      transform: translateY(-8px) scale(1.02);
      box-shadow: 0 14px 28px rgba(0,0,0,0.15), 0 10px 10px rgba(0,0,0,0.12);
      z-index: 10;
    }

    .item.item-active {
      transform: translateY(-8px) scale(1.02);
      box-shadow: 0 14px 28px rgba(0,0,0,0.15), 0 10px 10px rgba(0,0,0,0.12);
      z-index: 10;
    }

    .item-close-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 28px;
      height: 28px;
      background: #ff4444;
      color: white;
      border: none;
      border-radius: 50%;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s, transform 0.2s;
      z-index: 20;
    }

    .item:hover .item-close-btn,
    .item.item-active .item-close-btn {
      opacity: 1;
    }

    .item-close-btn:hover {
      transform: scale(1.1);
      background: #cc0000;
    }

    @media (max-width: 768px) {
      .item-close-btn {
        width: 24px;
        height: 24px;
        font-size: 14px;
        top: 6px;
        right: 6px;
      }

      /* Mostrar botón X siempre en móviles (touch devices) */
      .item .item-close-btn {
        opacity: 0.7;
      }

      .item.item-active .item-close-btn {
        opacity: 1;
      }
    }

    .wf-item {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1fr 1fr 1fr;
      gap: 12px;
      align-items: center;
      padding: 15px;
      border-radius: 8px;
      overflow-wrap: anywhere;
    }

    .wf-root-section {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 100%;
      padding: 15px;
      border-radius: 6px;
      gap: 12px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
    }

    .wf-root-value {
      font-size: 1.6em;
      font-weight: bold;
      color: #1f2937;
      text-align: center;
      word-break: break-word;
      line-height: 1.2;
    }

    .wf-arrow {
      font-size: 2.2em;
      color: #0b5fff;
      font-weight: bold;
      margin-right: auto;
    }

    .wf-column {
      border: 2px solid;
      padding: 10px;
      border-radius: 6px;
      background: #ffffff;
    }

    .wf-column-label {
      font-weight: 500;
      margin-bottom: 6px;
      font-size: 0.95em;
    }

    .wf-column-word {
      font-size: 1.2em;
      font-weight: 600;
      color: #111827;
    }

    .wf-column-context,
    .wf-column-meaning {
      font-size: 0.85em;
      color: #4b5563;
      margin-top: 4px;
    }

    .wf-column-meaning {
      font-style: italic;
    }

    .wf-example {
      grid-column: 1 / -1;
      margin-top: 4px;
      padding: 10px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      background: #ffffff;
      white-space: pre-wrap;
      word-break: break-word;
      overflow-wrap: anywhere;
    }

    .wf-example-label {
      font-weight: 600;
      color: #0b5fff;
    }

    @media (max-width: 1280px) {
      .wf-item {
        grid-template-columns: 1fr 1fr 1fr;
      }

      .wf-example {
        grid-column: 1 / -1;
      }
    }

    @media (max-width: 760px) {
      .wf-item {
        grid-template-columns: 1fr;
      }
    }

    .vocab-link {
      text-decoration: underline dotted #0b5fff;
      cursor: pointer;
      color: inherit;
      font-weight: 500;
    }

    .vocab-link:hover {
      background-color: #eff3ff;
    }

    /* Estilos para Práctica de Escritura */
    .practice-section {
      background: linear-gradient(140deg, #eef7ff 0%, #d9ecff 100%);
      border: 1px solid #a7d0fb;
      padding: 24px;
      border-radius: 14px;
      margin: 30px 0;
    }

    .practice-title {
      color: #0d47a1;
      margin-bottom: 14px;
      font-size: 1.4rem;
    }

    .practice-layout {
      display: grid;
      grid-template-columns: 1.45fr 1fr;
      gap: 18px;
      align-items: start;
    }

    .practice-panel {
      background: rgba(255, 255, 255, 0.86);
      border: 1px solid #cbe5ff;
      border-radius: 12px;
      padding: 14px;
    }

    .practice-subtitle {
      color: #2f4b66;
      margin-bottom: 10px;
      font-weight: 500;
      padding: 8px 10px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.8);
      border-left: 3px solid #64b5f6;
    }

    .practice-input,
    .practice-textarea,
    .practice-file {
      width: 100%;
      padding: 11px 12px;
      border: 1px solid #90caf9;
      border-radius: 8px;
      font-family: inherit;
      font-size: 0.95rem;
      margin-bottom: 10px;
      background: #ffffff;
      color: #1f2937;
      transition: border-color 0.2s, box-shadow 0.2s;
      box-sizing: border-box;
    }

    .practice-textarea {
      min-height: 130px;
      resize: vertical;
    }

    .practice-input:focus,
    .practice-textarea:focus,
    .practice-file:focus {
      outline: none;
      border-color: #1976d2;
      box-shadow: 0 0 0 3px rgba(25, 118, 210, 0.15);
    }

    .practice-btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 2px;
    }

    .practice-btn {
      background: linear-gradient(135deg, #1976d2, #1565c0);
      color: white;
      border: none;
      padding: 10px 16px;
      border-radius: 8px;
      font-size: 0.92rem;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
      display: inline-block;
    }

    .practice-btn.secondary {
      background: linear-gradient(135deg, #0f766e, #115e59);
    }

    .practice-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 3px 10px rgba(25, 118, 210, 0.25);
    }

    .practice-btn:active {
      transform: translateY(0);
    }

    .practice-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none;
    }

    .practice-image-preview {
      width: 100%;
      min-height: 180px;
      border: 1px dashed #90caf9;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      background: #f6fbff;
      color: #5f7a94;
      font-size: 0.9rem;
      text-align: center;
      padding: 10px;
      box-sizing: border-box;
    }

    .practice-image-preview img {
      width: 100%;
      max-height: 260px;
      object-fit: contain;
      border-radius: 8px;
      display: block;
    }

    .practice-image-tips {
      margin-top: 8px;
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid #d6e7fb;
      background: #f8fbff;
      color: #365778;
      font-size: 0.86rem;
      line-height: 1.35;
    }

    .practice-results {
      margin-top: 12px;
      padding: 14px;
      border-radius: 8px;
      display: none;
      animation: slideIn 0.25s ease;
      font-size: 0.94rem;
    }

    .practice-results.show {
      display: block;
    }

    .practice-cards-wrap {
      margin-top: 18px;
    }

    .practice-cards-title {
      font-size: 1.05rem;
      color: #0f3e74;
      margin: 0 0 10px 0;
    }

    .practice-cards {
      display: grid;
      gap: 12px;
    }

    .practice-empty {
      border: 1px dashed #9ec8f4;
      border-radius: 10px;
      padding: 14px;
      color: #4d6b86;
      background: #f6fbff;
      font-size: 0.93rem;
    }

    .practice-card {
      background: #ffffff;
      border: 1px solid #d8e6f4;
      border-radius: 12px;
      box-shadow: 0 6px 16px rgba(16, 42, 67, 0.08);
      padding: 14px;
    }

    .practice-card-title {
      margin: 0 0 6px 0;
      font-size: 1rem;
      color: #143b63;
      font-weight: 700;
      line-height: 1.3;
    }

    .practice-card-body {
      margin: 0;
      color: #1f2937;
      white-space: pre-wrap;
      line-height: 1.5;
    }

    .practice-card-image {
      margin-top: 10px;
      width: 100%;
      max-height: 280px;
      object-fit: contain;
      background: #ffffff;
      border-radius: 10px;
      border: 1px solid #dbe9f7;
    }

    .practice-card-meta {
      margin-top: 8px;
      font-size: 0.8rem;
      color: #6b7280;
    }

    .practice-results.success {
      background: linear-gradient(135deg, #c8e6c9, #a5d6a7);
      border-left: 4px solid #4caf50;
      color: #2e7d32;
    }

    .practice-results.error {
      background: linear-gradient(135deg, #ffcccc, #ffb3b3);
      border-left: 4px solid #f44336;
      color: #c62828;
    }

    .practice-error-item {
      margin: 10px 0;
      padding: 8px;
      background: rgba(255, 255, 255, 0.5);
      border-radius: 4px;
    }

    .practice-error-text {
      font-weight: 600;
      margin-bottom: 4px;
    }

    .practice-suggestion {
      font-size: 0.9rem;
      font-style: italic;
      color: #d32f2f;
      margin-left: 12px;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    body.dark-mode .practice-section {
      background: linear-gradient(140deg, #0b2d4d 0%, #0b2a44 100%);
      border-color: #2f5f8a;
    }

    body.dark-mode .practice-title {
      color: #bfe1ff;
    }

    body.dark-mode .practice-panel {
      background: rgba(11, 25, 42, 0.86);
      border-color: #2e4f72;
    }

    body.dark-mode .practice-subtitle {
      color: #d6ebff;
      background: rgba(19, 45, 74, 0.7);
      border-left-color: #7dc3ff;
    }

    body.dark-mode .practice-input,
    body.dark-mode .practice-textarea,
    body.dark-mode .practice-file {
      background: #0c1726;
      color: #e6f2ff;
      border-color: #336792;
    }

    body.dark-mode .practice-image-tips {
      border-color: #31577d;
      background: #12243a;
      color: #c7e3ff;
    }

    body.dark-mode .practice-input:focus,
    body.dark-mode .practice-textarea:focus,
    body.dark-mode .practice-file:focus {
      border-color: #66b3ff;
      box-shadow: 0 0 0 3px rgba(102, 179, 255, 0.22);
    }

    body.dark-mode .practice-btn {
      background: linear-gradient(135deg, #2b7fcc, #266eb0);
    }

    body.dark-mode .practice-btn.secondary {
      background: linear-gradient(135deg, #0f766e, #0b5d57);
    }

    body.dark-mode .practice-image-preview {
      background: #0f1f34;
      border-color: #32638f;
      color: #b7d9fa;
    }

    body.dark-mode .practice-cards-title {
      color: #cde8ff;
    }

    body.dark-mode .practice-empty {
      background: #11253c;
      border-color: #32638f;
      color: #b7d9fa;
    }

    body.dark-mode .practice-card {
      background: #0f1f34;
      border-color: #315a82;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.34);
    }

    body.dark-mode .practice-card-title {
      color: #d8ebff;
    }

    body.dark-mode .practice-card-body {
      color: #d3e8ff;
    }

    body.dark-mode .practice-card-image {
      border-color: #315a82;
    }

    body.dark-mode .practice-card-meta {
      color: #9ec3e6;
    }

    body.dark-mode .practice-results.success {
      background: linear-gradient(135deg, #1b5e20, #2e7d32);
      border-left-color: #4caf50;
      color: #a5d6a7;
    }

    body.dark-mode .practice-results.error {
      background: linear-gradient(135deg, #b71c1c, #c62828);
      border-left-color: #ef5350;
      color: #ffcdd2;
    }

    body.dark-mode .practice-error-item {
      background: rgba(0, 0, 0, 0.3);
    }

    @media (max-width: 920px) {
      .practice-layout {
        grid-template-columns: 1fr;
      }
    }

    .recommendations {
      background: linear-gradient(135deg, #fff9e6 0%, #fffae6 100%);
      border-left: 4px solid #ffc107;
      padding: 20px;
      border-radius: 8px;
      margin: 30px 0;
    }

    .recommendations h3 {
      color: #ff9800;
      margin-bottom: 12px;
    }

    .recommendations ul {
      margin-left: 20px;
    }

    .recommendations li {
      margin: 8px 0;
      line-height: 1.5;
    }

    .shortcuts-section {
      border: 2px solid #0b5fff;
      border-radius: 10px;
      padding: 14px 16px;
      background: #f5f9ff;
      margin: 18px 20px 22px 20px;
    }

    .shortcuts-section h2 {
      margin-top: 0;
      color: #0b5fff;
    }

    .shortcuts-section ul {
      margin: 0;
      padding-left: 18px;
      line-height: 1.7;
      color: #1f2937;
    }

    .footer {
      background: #f9f9f9;
      padding: 20px 30px;
      border-top: 1px solid #ddd;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .footer-left {
      font-size: 0.9rem;
      color: #666;
    }

    .footer-right {
      text-align: right;
      font-size: 0.85rem;
      color: #999;
    }

    .footer-right small {
      display: block;
      font-style: italic;
    }

    mark {
      background-color: #FFD700;
      color: #000;
      font-weight: bold;
      padding: 1px 3px;
      border-radius: 2px;
    }

    .ref-link {
      color: #0b5fff;
      text-decoration: underline dotted #0b5fff;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.2s ease;
    }

    .ref-link:hover {
      background-color: #eff3ff;
      border-radius: 2px;
    }

    /* Estilos para pronunciación */
    .pronounce-text {
      cursor: pointer;
      display: inline;
      position: relative;
      transition: all 0.2s ease;
      border-bottom: 1px dashed rgba(11, 95, 255, 0.3);
    }

    .pronounce-text:hover {
      background-color: rgba(11, 95, 255, 0.08);
      border-bottom-color: rgba(11, 95, 255, 0.6);
    }

    .pronounce-text:active {
      background-color: rgba(11, 95, 255, 0.15);
      transform: scale(0.98);
    }

    .pronounce-text::before {
      content: '🔊';
      position: absolute;
      left: -18px;
      opacity: 0;
      font-size: 12px;
      transition: opacity 0.2s ease;
    }

    .pronounce-text:hover::before {
      opacity: 0.6;
    }

    /* Indicador de pronunciación activa */
    .pronounce-text.speaking {
      background-color: rgba(11, 95, 255, 0.25);
      border-bottom: 3px solid #0b5fff;
      color: #0d47a1 !important;
      font-weight: 600 !important;
      text-shadow: 0 0 1px rgba(255, 255, 255, 0.8);
      padding: 4px 8px;
      border-radius: 4px;
      transform: scale(1.02);
      transition: all 0.2s ease;
    }

    .ref-popup {
      position: fixed;
      background: white;
      border: 1px solid #ddd;
      border-radius: 6px;
      padding: 12px 15px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      max-width: 300px;
      z-index: 10000;
      display: none;
      font-size: 0.95rem;
      line-height: 1.4;
    }

    .ref-popup.show {
      display: block;
    }

    .ref-popup-close {
      position: absolute;
      top: 8px;
      right: 8px;
      background: none;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      color: #999;
    }

    .ref-popup-close:hover {
      color: #333;
    }

    body.dark-mode {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: #c9d1d9;
    }

    body.dark-mode .container {
      background: #0e1116;
      box-shadow: 0 10px 40px rgba(0,0,0,0.5);
    }

    body.dark-mode .ticker-wrap {
      background: rgba(13, 17, 23, 0.92);
      border-top-color: #2f4f73;
      border-bottom-color: #2f4f73;
    }

    body.dark-mode .ticker-wrap::after {
      background: radial-gradient(ellipse at center, rgba(121, 192, 255, 0.45) 0%, rgba(79, 140, 255, 0.15) 40%, transparent 70%);
      box-shadow: 0 0 30px rgba(121, 192, 255, 0.3);
    }

    body.dark-mode .ticker-word {
      color: #79c0ff;
    }

    body.dark-mode .ticker-sep {
      color: #4d78aa;
    }

    body.dark-mode .theme-description {
      background: rgba(121, 192, 255, 0.1);
      border-left-color: #79c0ff;
      color: #c9d1d9;
    }

    body.dark-mode .theme-description strong {
      color: #79c0ff;
    }

    body.dark-mode .content {
      color: #f0f6fc;
    }

    body.dark-mode .section h2 {
      color: #79c0ff;
      border-bottom-color: #79c0ff;
    }

    body.dark-mode #colorGuideBar {
      border-bottom-color: #30363d !important;
      background: #0d1117 !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    }

    body.dark-mode #colorGuideBar .legend-item {
      color: #f0f6fc;
    }

    body.dark-mode .item {
      background: #16191e;
      border-left-color: #79c0ff;
      color: #f0f6fc;
    }

    body.dark-mode .item-close-btn {
      background: #cc0000;
    }

    body.dark-mode .item-close-btn:hover {
      background: #ff4444;
    }

    /* Botón flotante para detener pronunciación */
    .stop-pronunciation-btn {
      position: fixed;
      bottom: 30px;
      right: 30px;
      width: 60px;
      height: 60px;
      background: #ff4444;
      color: white;
      border: none;
      border-radius: 50%;
      cursor: pointer;
      font-size: 24px;
      display: none;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(255, 68, 68, 0.4);
      z-index: 9999;
      transition: transform 0.2s, background 0.2s;
      animation: pulseStop 1.5s ease-in-out infinite;
    }

    .stop-pronunciation-btn.active {
      display: flex;
    }

    .stop-pronunciation-btn:hover {
      background: #cc0000;
      transform: scale(1.1);
    }

    .stop-pronunciation-btn:active {
      transform: scale(0.95);
    }

    .section-header-with-control {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
      gap: 20px;
      flex-wrap: wrap;
    }

    .section-header-with-control h2 {
      margin: 0;
      flex-shrink: 0;
    }

    .pronunciation-speed-control-inline {
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid #d
      min-width: 220px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .pronunciation-speed-control-inline label {
      font-size: 12px;
      font-weight: 600;
      color: #1f2937;
    }

    .pronunciation-speed-control-inline .speed-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .pronunciation-speed-control-inline input[type="range"] {
      width: 100%;
      cursor: pointer;
    }

    .pronunciation-speed-value {
      min-width: 44px;
      text-align: right;
      font-size: 12px;
      font-weight: 700;
      color: #0b5fff;
    }

    @keyframes pulseStop {
      0%, 100% { box-shadow: 0 4px 12px rgba(255, 68, 68, 0.4); }
      50% { box-shadow: 0 4px 20px rgba(255, 68, 68, 0.7); }
    }

    body.dark-mode .stop-pronunciation-btn {
      background: #ff6666;
    }

    body.dark-mode .stop-pronunciation-btn:hover {
      background: #ff4444;
    }

    body.dark-mode .pronunciation-speed-control-inline {
      background: rgba(13, 17, 23, 0.96);
      border-color: #2f3a4b;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
    }

    body.dark-mode .pronunciation-speed-control-inline label {
      color: #c9d1d9;
    }

    body.dark-mode .pronunciation-speed-value {
      color: #79c0ff;
    }

    body.dark-mode .wf-root-section,
    body.dark-mode .wf-column,
    body.dark-mode .wf-example {
      background: #0d1117;
      border-color: #30363d;
    }

    body.dark-mode .wf-root-value,
    body.dark-mode .wf-column-word {
      color: #f0f6fc;
    }

    body.dark-mode .wf-column-context,
    body.dark-mode .wf-column-meaning {
      color: #9ca3af;
    }

    body.dark-mode .wf-example-label,
    body.dark-mode .wf-arrow {
      color: #79c0ff;
    }

    /* Estilos para resumen analítico */
    .summary-section {
      background: linear-gradient(to right, #f8f9ff, #ffffff);
      border: 2px solid #0b5fff;
      border-radius: 8px;
    }

    .summary-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0;
    }

    .summary-title {
      color: #0b5fff !important;
    }

    .summary-card {
      position: relative;
      padding-right: 200px;
    }

    .summary-lang-toggle {
      position: absolute;
      top: 8px;
      right: 45px;
      background: #0b5fff;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 20px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      opacity: 0;
      transition: opacity 0.3s, transform 0.2s, background 0.2s;
      z-index: 15;
      box-shadow: 0 2px 8px rgba(11, 95, 255, 0.3);
    }

    .summary-card:hover .summary-lang-toggle,
    .summary-card.item-active .summary-lang-toggle {
      opacity: 1;
    }

    .summary-lang-toggle:hover {
      background: #0849cc;
      transform: scale(1.05);
      box-shadow: 0 4px 12px rgba(11, 95, 255, 0.5);
    }

    .summary-text {
      white-space: pre-wrap;
      line-height: 1.9;
      font-size: 0.96rem;
      font-family: inherit;
    }

    .summary-content {
      padding: 24px;
      background: rgba(255,255,255,0.9);
      border-radius: 6px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .summary-tip {
      font-size: 0.85rem;
      color: #666;
      margin: 12px 0 0 0;
      padding: 0 24px;
      font-style: italic;
    }

    body.dark-mode .summary-section {
      background: linear-gradient(to right, #0d1117, #161b22);
      border-color: #58a6ff;
    }

    body.dark-mode .summary-title {
      color: #58a6ff !important;
    }

    body.dark-mode .summary-lang-toggle {
      background: #1158c7;
      box-shadow: 0 2px 8px rgba(88, 166, 255, 0.3);
    }

    body.dark-mode .summary-lang-toggle:hover {
      background: #58a6ff;
      box-shadow: 0 4px 12px rgba(88, 166, 255, 0.5);
    }

    body.dark-mode .summary-content {
      background: rgba(22, 27, 34, 0.9);
      color: #c9d1d9;
      border-left-color: #58a6ff;
    }

    body.dark-mode .summary-tip {
      color: #8b949e;
    }

    /* Estilos para Word Family en modo oscuro */
    body.dark-mode .item div[style*="background:white"],
    body.dark-mode .item div[style*="background:#fff"],
    body.dark-mode .item div[style*="background: white"],
    body.dark-mode .item div[style*="background: #fff"] {
      background: #0d1117 !important;
    }

    body.dark-mode .item div[style*="border: 2px solid"] {
      background: #161b22 !important;
      border-color: #30363d !important;
    }

    body.dark-mode .item div[style*="color:#333"],
    body.dark-mode .item div[style*="color: #333"],
    body.dark-mode .item div[style*="color:#444"],
    body.dark-mode .item div[style*="color: #444"] {
      color: #f0f6fc !important;
    }

    body.dark-mode .item div[style*="font-weight:500;color:"],
    body.dark-mode .item div[style*="font-weight: 500;color:"] {
      color: #58a6ff !important;
    }

    body.dark-mode .item div[style*="border:"],
    body.dark-mode .item div[style*="border: "] {
      border-color: #30363d !important;
    }

    body.dark-mode .item div[style*="border:1px"],
    body.dark-mode .item div[style*="border: 1px"] {
      background: #0d1117 !important;
      border-color: #30363d !important;
    }

    body.dark-mode .item div[style*="font-size:1.4em"],
    body.dark-mode .item div[style*="font-size: 1.4em"] {
      color: #e6edf3 !important;
    }

    body.dark-mode .item div[style*="color:#0b5fff"],
    body.dark-mode .item div[style*="color: #0b5fff"] {
      color: #58a6ff !important;
    }

    body.dark-mode .item span[style*="color:#0b5fff"],
    body.dark-mode .item span[style*="color: #0b5fff"] {
      color: #58a6ff !important;
    }

    body.dark-mode .recommendations {
      background: linear-gradient(135deg, #2d2416 0%, #3a2f1a 100%);
      border-left-color: #ffc107;
      color: #f0f6fc;
    }

    body.dark-mode .recommendations h3 {
      color: #ffc107;
    }

    body.dark-mode .shortcuts-section {
      background: #111b2f;
      border-color: #58a6ff;
      box-shadow: inset 0 0 0 1px rgba(88, 166, 255, 0.25);
    }

    body.dark-mode .shortcuts-section h2 {
      color: #79c0ff;
    }

    body.dark-mode .shortcuts-section ul {
      color: #e6edf3;
    }

    body.dark-mode .shortcuts-section strong {
      color: #a5d6ff;
    }

    body.dark-mode .footer {
      background: #16191e;
      border-top-color: #30363d;
      color: #8b949e;
    }

    body.dark-mode .footer-left {
      color: #8b949e;
    }

    body.dark-mode .footer-right {
      color: #6e7681;
    }

    body.dark-mode .ref-popup {
      background: #1e2228;
      border-color: #30363d;
      color: #c9d1d9;
    }

    body.dark-mode .ref-link {
      color: #79c0ff;
      text-decoration-color: #79c0ff;
    }

    body.dark-mode .ref-link:hover {
      background-color: #1e2228;
    }

    body.dark-mode .pronounce-text {
      border-bottom-color: rgba(121, 192, 255, 0.3);
    }

    body.dark-mode .pronounce-text:hover {
      background-color: rgba(121, 192, 255, 0.1);
      border-bottom-color: rgba(121, 192, 255, 0.6);
    }

    body.dark-mode .pronounce-text.speaking {
      background-color: rgba(121, 192, 255, 0.3);
      border-bottom: 3px solid #79c0ff;
      color: #c9e0ff !important;
      font-weight: 600 !important;
      text-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
      padding: 4px 8px;
      border-radius: 4px;
      transform: scale(1.02);
      transition: all 0.2s ease;
    }

    body.dark-mode #themeModeToggle {
      background: #0d1117 !important;
      color: #79c0ff !important;
      border-color: #79c0ff !important;
    }

    @media print {
      body {
        background: white;
      }
      .container {
        box-shadow: none;
        border-radius: 0;
      }
      .token {
        background-color: transparent !important;
        color: black !important;
      }
      .ref-popup {
        display: none !important;
      }
    }

    /* ============================================================ */
    /* SISTEMA DE PROTECCIÓN Y ACTIVACIÓN */
    /* ============================================================ */
    #activationOverlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
      animation: fadeIn 0.5s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .activation-card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      max-width: 450px;
      width: 90%;
      text-align: center;
      animation: slideUp 0.6s ease;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .activation-card h2 {
      color: #667eea;
      margin-bottom: 10px;
      font-size: 1.8rem;
    }

    .activation-card p {
      color: #666;
      margin-bottom: 25px;
      line-height: 1.6;
    }

    .activation-input {
      width: 100%;
      padding: 14px 18px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      margin-bottom: 20px;
      transition: all 0.3s ease;
      box-sizing: border-box;
    }

    .activation-input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .activation-btn {
      width: 100%;
      padding: 14px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .activation-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
    }

    .activation-btn:active {
      transform: translateY(0);
    }

    .activation-btn:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
    }

    .activation-error {
      background: #fee;
      border: 1px solid #fcc;
      color: #c33;
      padding: 12px;
      border-radius: 6px;
      margin-bottom: 15px;
      font-size: 0.95rem;
      display: none;
    }

    .activation-error.show {
      display: block;
      animation: shake 0.5s ease;
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-10px); }
      75% { transform: translateX(10px); }
    }

    .activation-icon {
      font-size: 3.5rem;
      margin-bottom: 20px;
    }

    .blocked-message {
      background: #fff3cd;
      border: 2px solid #ffc107;
      border-radius: 12px;
      padding: 25px;
      margin-top: 20px;
      text-align: left;
    }

    .blocked-message h3 {
      color: #856404;
      margin-bottom: 15px;
    }

    .blocked-message p {
      color: #856404;
      margin-bottom: 10px;
    }

    .content-protected {
      filter: blur(10px);
      pointer-events: none;
      user-select: none;
    }
  </style>
</head>
<body data-recipient-email="${escapeHtml(recipientEmail)}">
  <!-- OVERLAY DE ACTIVACIÓN -->
  <div id="activationOverlay">
    <div class="activation-card">
      <div class="activation-icon">🔐</div>
      <h2>Activar Contenido</h2>
      <p>Este contenido está protegido. Por favor, ingresa tu correo electrónico para activarlo en este dispositivo.</p>
      <div id="activationError" class="activation-error"></div>
      <input 
        type="email" 
        id="emailInput" 
        class="activation-input" 
        placeholder="tu-correo@ejemplo.com"
        autocomplete="email"
      />
      <button id="activateBtn" class="activation-btn">✓ Activar</button>
      <div id="blockedMessage" class="blocked-message" style="display: none;"></div>
    </div>
  </div>

  <div class="container" id="mainContent">
    <!-- HEADER CON SVG DINÁMICO -->
    <div class="header">
      ${generateDynamicSVG(theme, level)}
      <div class="meta" style="margin-top: 15px;">
        <span>Tema: <strong>${escapeHtml(theme)}</strong></span> |
        ${author ? `<span>Autor: <strong>${escapeHtml(author)}</strong></span> |` : ''}
        <span>Nivel: <strong>${escapeHtml(level)}</strong></span> | 
        ${safeDeliveryNumber ? `<span>Entrega: <strong>${escapeHtml(safeDeliveryNumber)}</strong></span> |` : ''}
        <span>Generado: <strong>${generatedDateHeader}</strong></span>
      </div>
    </div>

    <div class="content">
      <!-- COLOR GUIDE INTERACTIVO -->
      <div id="colorGuideBar" style="display:flex; flex-wrap:wrap; gap:18px; align-items:center; justify-content:flex-start; padding:10px 20px 6px 20px; margin:0 0 10px 0; overflow-x:auto; border-bottom:1.5px solid #e0e6f0;">
        <div class="legend-item"><label class="color-check noun"><input type="checkbox" class="color-toggle" data-type="noun" ${colorGuide.noun !== false ? 'checked' : ''}><span class="checkmark"></span></label>Nombre</div>
        <div class="legend-item"><label class="color-check verb"><input type="checkbox" class="color-toggle" data-type="verb" ${colorGuide.verb !== false ? 'checked' : ''}><span class="checkmark"></span></label>Verbo</div>
        <div class="legend-item"><label class="color-check adjective"><input type="checkbox" class="color-toggle" data-type="adjective" ${colorGuide.adjective !== false ? 'checked' : ''}><span class="checkmark"></span></label>Adjetivo</div>
        <div class="legend-item"><label class="color-check adverb"><input type="checkbox" class="color-toggle" data-type="adverb" ${colorGuide.adverb !== false ? 'checked' : ''}><span class="checkmark"></span></label>Adverbio</div>
        <div class="legend-item"><label class="color-check pronoun"><input type="checkbox" class="color-toggle" data-type="pronoun" ${colorGuide.pronoun !== false ? 'checked' : ''}><span class="checkmark"></span></label>Pronombre</div>
        <div class="legend-item"><label class="color-check preposition"><input type="checkbox" class="color-toggle" data-type="preposition" ${colorGuide.preposition !== false ? 'checked' : ''}><span class="checkmark"></span></label>Preposición</div>
        <div class="legend-item"><label class="color-check phrasal"><input type="checkbox" class="color-toggle" data-type="phrasal" ${colorGuide.phrasal !== false ? 'checked' : ''}><span class="checkmark"></span></label>Phrasal</div>
        <div class="legend-item"><label class="color-check modal"><input type="checkbox" class="color-toggle" data-type="modal" ${colorGuide.modal !== false ? 'checked' : ''}><span class="checkmark"></span></label>Modal</div>
        <div class="legend-item"><label class="color-check interrogative"><input type="checkbox" class="color-toggle" data-type="interrogative" ${colorGuide.interrogative !== false ? 'checked' : ''}><span class="checkmark"></span></label>Interrogativo</div>
        <div class="legend-item"><label class="color-check quantifier"><input type="checkbox" class="color-toggle" data-type="quantifier" ${colorGuide.quantifier !== false ? 'checked' : ''}><span class="checkmark"></span></label>Cuantificador</div>
        <div class="legend-item"><label class="color-check demonstrative"><input type="checkbox" class="color-toggle" data-type="demonstrative" ${colorGuide.demonstrative !== false ? 'checked' : ''}><span class="checkmark"></span></label>Demostrativo</div>
        <div class="legend-item"><label class="color-check article"><input type="checkbox" class="color-toggle" data-type="article" ${colorGuide.article !== false ? 'checked' : ''}><span class="checkmark"></span></label>Artículo</div>
        <div class="legend-item"><label class="color-check interjection"><input type="checkbox" class="color-toggle" data-type="interjection" ${colorGuide.interjection !== false ? 'checked' : ''}><span class="checkmark"></span></label>Interjección</div>
        <div class="legend-item"><label class="color-check unknown"><input type="checkbox" class="color-toggle" data-type="unknown" ${colorGuide.unknown !== false ? 'checked' : ''}><span class="checkmark"></span></label>Otro</div>
      </div>

      <div style="margin:0 0 12px 0;padding:10px 12px;border-radius:8px;border:1px solid #f6c96f;background:#fff7e6;color:#8a5a00;font-size:.92rem;">
        Advertencia: al activar un archivo recibido, este solo podra verse en ese mismo equipo.
      </div>

      ${resolvedDescription ? `<div class="description-text"><span class="desc-label">📝 Descripción / Alcance del Contenido:</span>${escapeHtml(resolvedDescription).replace(/\n/g, '<br>')}</div>` : ''}

      <!-- VOCABULARIO -->
      <div class="section">
        <div class="section-header-with-control">
          <h2>📚 Vocabulario</h2>
          <div class="pronunciation-speed-control-inline" title="Ajusta la velocidad de pronunciación en inglés">
            <label for="pronunciationRate">Velocidad audio inglés</label>
            <div class="speed-row">
              <input id="pronunciationRate" type="range" min="0.6" max="1.1" step="0.05" value="0.85" />
              <span id="pronunciationRateValue" class="pronunciation-speed-value">0.85x</span>
            </div>
            <label for="pronunciationVoice">Voz en inglés</label>
            <div class="speed-row">
              <select id="pronunciationVoice" class="pronunciation-voice-select"></select>
              <button type="button" id="pronunciationVoiceTest" class="pronunciation-voice-test" title="Escuchar la voz">🔊 Probar</button>
            </div>
          </div>
        </div>
        <div id="voiceWarning" class="voice-warning" style="display:none">
          ⚠️ <b>Tu equipo no tiene una voz en inglés instalada</b>, así que el audio se escucha con pronunciación en español.
          En Windows: <b>Configuración → Hora e idioma → Voz → Agregar voces → English (United States)</b> y vuelve a abrir el archivo.
          También puedes abrirlo con <b>Microsoft Edge</b>, que trae voces en inglés.
        </div>
        ${content.vocabulary && content.vocabulary.length > 0 ? `
          ${content.vocabulary.map((item, idx) => `
            <div class="item" data-section="vocabulary" data-index="${idx}"${item.card && window.DetailCards ? ` data-card="${window.DetailCards.attr(item.card)}"` : ''}>
              <button class="item-close-btn" onclick="closeItem(this)" title="Cerrar">✕</button>
              ${item.html || escapeHtml(item.text || item)}
              ${item.card && window.DetailCards ? `<div><button type="button" class="dc-open-btn" title="Ver la ficha completa">📖 Ficha completa</button></div>` : ''}
            </div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- PHRASAL VERBS -->
      <div class="section">
        <h2>🔗 Phrasal Verbs</h2>
        ${content.phrasal_verbs && content.phrasal_verbs.length > 0 ? `
          ${content.phrasal_verbs.map((item, idx) => `
            <div class="item" data-section="phrasal_verbs" data-index="${idx}"${item.card && window.DetailCards ? ` data-card="${window.DetailCards.attr(item.card)}"` : ''}>
              <button class="item-close-btn" onclick="closeItem(this)" title="Cerrar">✕</button>
              ${item.html || escapeHtml(item.text || item)}
              ${item.card && window.DetailCards ? `<div><button type="button" class="dc-open-btn" title="Ver la ficha completa">📖 Ficha completa</button></div>` : ''}
            </div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      ${window.DetailCards ? window.DetailCards.buildExportHtml() : ''}

      <!-- VERBOS MODALES -->
      <div class="section">
        <h2>🎯 Verbos Modales</h2>
        ${content.modal_verbs && content.modal_verbs.length > 0 ? `
          ${content.modal_verbs.map((item, idx) => `
            <div class="item" data-section="modal_verbs" data-index="${idx}">
              <button class="item-close-btn" onclick="closeItem(this)" title="Cerrar">✕</button>
              ${item.html || escapeHtml(item.text || item)}
            </div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- TIEMPOS VERBALES -->
      <div class="section">
        <h2>⏰ Tiempos Verbales</h2>
        ${content.verb_tenses && content.verb_tenses.length > 0 ? `
          ${content.verb_tenses.map((item, idx) => `
            <div class="item" data-section="verb_tenses" data-index="${idx}">
              <button class="item-close-btn" onclick="closeItem(this)" title="Cerrar">✕</button>
              ${item.html || escapeHtml(item.text || item)}
            </div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- GRAMÁTICA -->
      <div class="section">
        <h2>✍️ Gramática</h2>
        ${content.grammar && content.grammar.length > 0 ? `
          ${content.grammar.map((item, idx) => `
            <div class="item" data-section="grammar" data-index="${idx}">
              <button class="item-close-btn" onclick="closeItem(this)" title="Cerrar">✕</button>
              ${item.html.replace('<h3 class=\"item-title item-title-blue\">', '<h3 class=\"item-title item-title-blue\" style=\"color:#0b5fff;\">') || escapeHtml(item.text || item)}
            </div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- WORD FAMILY -->
      <div class="section">
        <h2>🌳 Familias de Palabras</h2>
        ${content.word_family && content.word_family.length > 0 ? `
          ${content.word_family.map((item, idx) => `
            ${item.preserveLayout
              ? (item.html || '')
              : (((item.html || '').includes('wf-column') || (item.html || '').includes('wf-root-section'))
                ? `<div class="item wf-item" data-section="word_family" data-index="${idx}">
                    <button class="item-close-btn" onclick="closeItem(this)" title="Cerrar">✕</button>
                    ${item.html || ''}
                  </div>`
                : `<div class="item" data-section="word_family" data-index="${idx}">
                    <button class="item-close-btn" onclick="closeItem(this)" title="Cerrar">✕</button>
                    ${item.html || escapeHtml(item.text || item)}
                  </div>`)}
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- RAÍCES Y AFIJOS (functions/roots-section.js) -->
      ${window.RootsSection ? window.RootsSection.buildExportHtml(content.roots) : ''}

      <!-- PÁRRAFO -->
      <div class="section">
        <h2>${escapeHtml(content.section_titles?.paragraph || '📖 Párrafo')}</h2>
        ${processedContent.paragraph && processedContent.paragraph.html && processedContent.paragraph.html.trim() ? `
          <div class="item">${processedContent.paragraph.html.replace('<h3 class=\"item-title item-title-blue\">', '<h3 class=\"item-title item-title-blue\" style=\"color:#0b5fff;\">')}</div>
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- CONVERSACIÓN -->
      <div class="section">
        <h2>${escapeHtml(content.section_titles?.conversation || '💬 Conversación')}</h2>
        ${processedContent.conversation && processedContent.conversation.html && processedContent.conversation.html.trim() ? `
          <div class="item">${processedContent.conversation.html.replace('<h3 class=\"item-title item-title-blue\">', '<h3 class=\"item-title item-title-blue\" style=\"color:#0b5fff;\">')}</div>
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- RESUMEN ANALÍTICO -->
      ${(() => {
        // Verificar si hay contenido de resumen válido
        const summaryText = content.summary?.trim() || '';
        const hasSummary = summaryText.length > 100 && 
                          processedContent.interactiveSummary && 
                          processedContent.interactiveSummary.trim();
        
        // CORRECCIÓN: Usar processedContent en lugar de content para obtener la traducción
        const englishSummary = processedContent.summary_en_interactive || processedContent.summary_en || content.summary_en_interactive || content.summary_en || '';
        const hasEnglish = englishSummary && englishSummary.trim().length > 0;
        
        console.log('📊 RENDERIZADO FINAL DEL RESUMEN:');
        console.log('   hasSummary:', hasSummary);
        console.log('   hasEnglish:', hasEnglish);
        console.log('   englishLength:', englishSummary.length);
        console.log('   englishPreview:', englishSummary.substring(0, 100));
        console.log('   processedContent.summary_en_interactive existe:', !!processedContent.summary_en_interactive);
        console.log('   content.summary_en_interactive existe:', !!content.summary_en_interactive);
        
        return hasSummary ? `
      <div class="section summary-section">
        <div class="summary-header">
          <h2 class="summary-title">📖 Resumen Analítico del Contenido</h2>
        </div>
        <div class="item summary-content summary-card" data-section="summary" data-lang="es">
          <button class="item-close-btn" onclick="closeItem(this)" title="Cerrar">✕</button>
          <!-- Botón de traducir en inglés eliminado -->
          <div class="summary-text" data-es="${encodeURIComponent(processedContent.interactiveSummary)}" data-en="${encodeURIComponent(englishSummary)}">
            ${wrapContentWithPronunciation(processedContent.interactiveSummary)}
          </div>
        </div>
        <p class="summary-tip">
          💡 Tip: Haz click en las palabras resaltadas para escuchar su pronunciación en inglés
        </p>
      </div>
      ` : '';
      })()}


      ${buildVoiceScript()}

      ${buildSpanishCheckScript()}

      ${buildPassportSectionHtml(content, { theme, level, deliveryNumber, recipientName, recipientEmail })}

      ${buildSceneSectionHtml(content)}

      ${buildPaintSectionHtml(content, theme)}

      <!-- PRÁCTICA DE ESCRITURA -->
      <div class="section practice-section">
        <h2 class="practice-title">✍️ Practica tu Escritura</h2>
        <div class="practice-layout">
          <div class="practice-panel practice-panel-left">
            <p class="practice-subtitle">Redacta una descripción aplicando la gramática aprendida y guarda tus notas.</p>
            <input id="practiceTitle" class="practice-input" type="text" maxlength="120" placeholder="Título de tu descripción" />
            <textarea id="practiceInput" class="practice-textarea" placeholder="Escribe tu descripción en inglés o español aquí..." maxlength="1200"></textarea>
            <div class="practice-btn-row">
              <button id="practiceBtn" class="practice-btn">🔍 Verificar Gramática</button>
              <button id="practiceSaveBtn" class="practice-btn secondary">💾 Guardar</button>
            </div>
            <div id="practiceResults" class="practice-results"></div>
          </div>
          <div class="practice-panel practice-panel-right">
            <p class="practice-subtitle">Seleccione la Imagen que quiera describir</p>
            <input id="simpleImageInput" class="practice-file" type="file" accept="image/*" onchange="cargarImagenSimple(event)" />
            <img id="simpleImagePreview" style="max-width:100%;margin-top:10px;border-radius:8px;display:none;" alt="Vista previa simple" />
            <div id="practiceImagePreview" class="practice-image-preview" style="cursor:pointer;">Selecciona o arrastra una imagen para previsualizarla</div>
            <div class="practice-image-tips">
              Recomendaciones: usa imagen nítida, con buena luz y texto grande. El sistema la ajusta automáticamente para mantenerla legible (encuadre completo, fondo neutro y mejora suave de contraste).
            </div>
          </div>
        </div>
        <!-- Gestión de cards de práctica -->
        <div class="section" id="practiceCardsExportSection" style="margin-top:18px;">
          <h3 style="color:#0b5fff;">📝 Gestión de Cards de Práctica</h3>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
            <button type="button" id="exportAllPracticeCardsBtn" style="background:#0b5fff;color:#fff;">💾 Guardar todas las cards</button>
            <button type="button" id="importPracticeCardsBtn" style="background:#059669;color:#fff;">📂 Importar cards</button>
            <input type="file" id="importPracticeCardsInput" accept="application/json,.json" style="display:none;" />
          </div>
          <div class="mini" style="color:#444;">Puedes guardar todas tus cards, exportar solo las seleccionadas o importar cards desde otro archivo JSON.</div>
        </div>
        <div class="practice-cards-wrap">
          <h3 class="practice-cards-title">🗂️ Descripciones guardadas</h3>
          <div id="practiceCards" class="practice-cards"></div>
        </div>
      </div>

      <!-- RECOMENDACIONES -->
      <div class="recommendations">
        <h3>💡 Cómo aprovechar este contenido</h3>
        <ul>
          ${recommendationsText.split('\n').map(line => line.trim()).filter(Boolean).map(line => `<li>${line}</li>`).join('')}
        </ul>
      </div>
    </div>

    <!-- Botón flotante para detener pronunciación -->
    <button id="stopPronunciationBtn" class="stop-pronunciation-btn" title="Detener pronunciación (Esc)">
      ⏹️
    </button>

    <!-- FOOTER -->
    <footer style="width:100%;text-align:center;padding:1em 0;background:#f4f4f4;font-size:0.85em;color:#888;">Archivo generado por ChargeLearn &copy; 2026</footer>

    <div class="section shortcuts-section">
      <h2>Atajos y Controles</h2>
      <ul>
        <li><strong>Alt+T</strong>: Activa o desactiva todos los colores de la guía.</li>
        <li><strong>Esc</strong>: Detiene la pronunciación en curso.</li>
        <li><strong>Slider "Velocidad audio inglés"</strong>: Ajusta la velocidad de lectura.</li>
        <li><strong>Click</strong> en texto en inglés resaltado: Reproduce pronunciación.</li>
        <li><strong>Click</strong> en el botón flotante "Detener pronunciación": Detiene el audio.</li>
        <li><strong>Click</strong> en "Dark Mode / Light Mode": Cambia entre modo claro y oscuro.</li>
        <li><strong>Click</strong> en "✕" dentro de una tarjeta: Cierra esa tarjeta activa.</li>
      </ul>
    </div>
  </div>

  <script>
    // ================= CARGA SIMPLE DE IMAGEN (file:// compatible) =================
    window.cargarImagenSimple = function(e) {
      const archivo = e.target.files && e.target.files[0];
      if (!archivo) return;
      const url = URL.createObjectURL(archivo);
      const preview = document.getElementById('simpleImagePreview');
      preview.src = url;
      preview.style.display = 'block';
    };
    // ============================================================
    // SISTEMA DE PROTECCIÓN CON DEVICE ID
    // ============================================================
    (function() {
      'use strict';

      // Politica comercial activa: licencia permanente sin vencimiento por tiempo.
      const LICENSE_POLICY = 'no-expiration';
      // Obtener el correo del destinatario desde el atributo data-recipient-email en <body>
      const recipientEmail = document.body.dataset.recipientEmail ? document.body.dataset.recipientEmail.trim().toLowerCase() : '';
      // La activación queda amarrada a la ruta del archivo: si se mueve a
      // otra carpeta, pide activar de nuevo. Cada usuario de Windows tiene su
      // propio perfil de navegador, así que otro usuario también debe activar.
      const FILE_PATH = (function() {
        try { return decodeURIComponent(location.pathname || ''); } catch (e) { return location.pathname || ''; }
      })();
      const STORAGE_PREFIX = 'contentActivation_' + btoa(recipientEmail || 'default');
      const STORAGE_KEY = STORAGE_PREFIX + '_' + hashString(FILE_PATH);

      // Device ID persistente: se genera al azar la primera vez y queda
      // guardado en este navegador. No cambia al actualizar el navegador,
      // conectar otra pantalla o cambiar la zona horaria.
      const DEVICE_ID_KEY = 'chargelearn_device_id';
      function generateDeviceID() {
        try {
          let id = localStorage.getItem(DEVICE_ID_KEY);
          if (!id) {
            id = (window.crypto && crypto.randomUUID)
              ? crypto.randomUUID()
              : 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
            localStorage.setItem(DEVICE_ID_KEY, id);
          }
          return id;
        } catch (e) {
          return 'sin-almacenamiento';
        }
      }

      // ¿Este correo ya activó el archivo en otra carpeta de este equipo?
      function wasActivatedElsewhere() {
        try {
          return Object.keys(localStorage).some(function(k) {
            return k.indexOf(STORAGE_PREFIX + '_') === 0 && k !== STORAGE_KEY;
          });
        } catch (e) {
          return false;
        }
      }

      // Función hash simple
      function hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          const char = str.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash;
        }
        return Math.abs(hash).toString(36);
      }

      // Verificar si ya está activado
      function checkActivation() {
        try {
          const stored = localStorage.getItem(STORAGE_KEY);
          if (!stored) return null;
          const parsed = JSON.parse(stored);

          // Compatibilidad con activaciones antiguas y refuerzo de politica sin vencimiento.
          if (!parsed.licensePolicy) {
            parsed.licensePolicy = LICENSE_POLICY;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          }

          return parsed;
        } catch (e) {
          return null;
        }
      }

      // Guardar activación
      function saveActivation(email, deviceID) {
        const data = {
          email: email,
          deviceID: deviceID,
          filePath: FILE_PATH,
          licensePolicy: LICENSE_POLICY,
          expiresAt: null,
          activatedAt: new Date().toISOString(),
          activatedDate: new Date().toLocaleDateString('es-ES')
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }

      // Exponer contexto de usuario activo para que cualquier consumo remoto
      // quede asociado al email que activo este archivo.
      function setActiveUserContext(email) {
        const normalized = String(email || '').trim().toLowerCase();
        window.__activeUserEmail = normalized;
        window.getActivatedUserEmail = function() {
          return window.__activeUserEmail || '';
        };
      }

      // Manejar activación
      function handleActivation() {
        const emailInput = document.getElementById('emailInput');
        const activateBtn = document.getElementById('activateBtn');
        const errorDiv = document.getElementById('activationError');
        const overlay = document.getElementById('activationOverlay');
        const mainContent = document.getElementById('mainContent');

        activateBtn.addEventListener('click', function() {
          const inputEmail = emailInput.value.trim().toLowerCase();
          const expectedEmail = recipientEmail.toLowerCase();

          // Validar email
          if (!inputEmail) {
            errorDiv.textContent = '[!] Por favor ingresa tu correo electronico';
            errorDiv.classList.add('show');
            return;
          }

          if (inputEmail !== expectedEmail) {
            errorDiv.textContent = '[X] El correo ingresado no coincide con el destinatario de este contenido';
            errorDiv.classList.add('show');
            return;
          }

          // Generar Device ID y activar
          const deviceID = generateDeviceID();
          saveActivation(inputEmail, deviceID);
          setActiveUserContext(inputEmail);

          // Mostrar contenido
          overlay.style.display = 'none';
          mainContent.classList.remove('content-protected');


        });

        // Enter para activar
        emailInput.addEventListener('keypress', function(e) {
          if (e.key === 'Enter') {
            activateBtn.click();
          }
        });
      }

      // Mostrar mensaje de bloqueo
      function showBlockedMessage(reason) {
        const overlay = document.getElementById('activationOverlay');
        const card = overlay.querySelector('.activation-card');
        const errorDiv = document.getElementById('activationError');
        const blockedMsg = document.getElementById('blockedMessage');
        const emailInput = document.getElementById('emailInput');
        const activateBtn = document.getElementById('activateBtn');

        emailInput.style.display = 'none';
        activateBtn.style.display = 'none';
        errorDiv.style.display = 'none';

        const blockHtml = '<h3>[BLOQUEADO] Contenido Bloqueado</h3>' +
          '<p><strong>Razon:</strong> ' + reason + '</p>' +
          '<p>Este contenido fue activado en otro dispositivo y solo puede usarse en ese equipo.</p>' +
          '<p>Si deseas acceder desde este dispositivo, contacta al proveedor del contenido para obtener una licencia adicional.</p>' +
          '<hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">' +
          '<p style="font-size: 0.9rem; margin-top: 15px;">' +
          '<strong>Contacto:</strong> ' + recipientEmail +
          '</p>';
        blockedMsg.innerHTML = blockHtml;
        blockedMsg.style.display = 'block';
      }

      // Inicializar al cargar
      document.addEventListener('DOMContentLoaded', function() {
        const activation = checkActivation();
        const currentDeviceID = generateDeviceID();
        const overlay = document.getElementById('activationOverlay');
        const mainContent = document.getElementById('mainContent');

        if (!activation) {
          // Primera vez en esta ruta - mostrar formulario de activación
          mainContent.classList.add('content-protected');
          handleActivation();
          if (wasActivatedElsewhere()) {
            const errorDiv = document.getElementById('activationError');
            if (errorDiv) {
              errorDiv.textContent = '[i] Este archivo se activó en otra carpeta. Al moverlo hay que activarlo de nuevo con tu correo.';
              errorDiv.classList.add('show');
            }
          }
        } else {
          // Ya está activado en esta ruta. Las activaciones con la huella
          // antigua se migran al ID persistente en lugar de bloquear.
          if (activation.deviceID !== currentDeviceID) {
            saveActivation(activation.email, currentDeviceID);
          }
          overlay.style.display = 'none';
          mainContent.classList.remove('content-protected');
          setActiveUserContext(activation.email);
        }
      });
    })();

    // ============================================================
    // FUNCIONALIDADES ORIGINALES
    // ============================================================
    // Color toggle funcionalidad
    document.querySelectorAll(".color-toggle").forEach(checkbox => {
      checkbox.addEventListener("change", function() {
        const type = this.dataset.type;
        const tokens = document.querySelectorAll(".token." + type);
        if (this.checked) {
          tokens.forEach(t => t.classList.remove("hidden"));
        } else {
          tokens.forEach(t => t.classList.add("hidden"));
        }
      });
    });

    // ============================================================
    // SISTEMA DE ALTERNANCIA DARK/LIGHT MODE
    // ============================================================
    const themeModeToggle = document.getElementById('themeModeToggle');
    if (themeModeToggle) {
      function updateButtonText(isDarkModeEnabled) {
        themeModeToggle.textContent = isDarkModeEnabled ? '☀️ Light Mode' : '🌙 Dark Mode';
      }

      const savedMode = localStorage.getItem('darkMode');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDarkMode = savedMode !== null ? savedMode === 'true' : prefersDark;

      if (isDarkMode) {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }

      updateButtonText(document.body.classList.contains('dark-mode'));

      themeModeToggle.addEventListener('click', function() {
        const isDark = document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', isDark);
        updateButtonText(isDark);
      });
    }

    // ============================================================
    // FUNCIONES INTERACTIVAS DE CARDS Y PRÁCTICA DE ESCRITURA
    // ============================================================
    let currentActiveCard = null;
    const PRACTICE_STORAGE_KEY = 'practiceCardsData';
    let practiceCards = [];

    // Cargar cards persistentes al iniciar
    try {
      const stored = localStorage.getItem(PRACTICE_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          practiceCards = parsed;
        }
      }
    } catch (e) {
      console.warn('No se pudo cargar cards de práctica persistentes:', e);
    }

    // Guardar card de práctica
    const practiceSaveBtn = document.getElementById('practiceSaveBtn');
    if (practiceSaveBtn) {
      practiceSaveBtn.addEventListener('click', function() {
        const title = document.getElementById('practiceTitle')?.value.trim();
        const desc = document.getElementById('practiceInput')?.value.trim();
        const imgInput = document.getElementById('simpleImageInput');
        const imgPreview = document.getElementById('simpleImagePreview');
        const practiceResults = document.getElementById('practiceResults');
        if (!title && !desc) {
          alert('Por favor ingresa título o descripción para guardar.');
          return;
        }
        practiceSaveBtn.disabled = true;
        practiceSaveBtn.textContent = '⏳ Guardando...';
        if (practiceResults) {
          practiceResults.innerHTML = '<div class="practice-results info show">Creando tarjeta con imagen...</div>';
          practiceResults.classList.add('show');
        }
        let finalized = false;
        function finalizeCardSave(imgSrc) {
          finalized = true;
          try {
            // Obtener nombre de archivo HTML actual
            let parentFile = '';
            if (window.location && window.location.pathname) {
              const pathParts = window.location.pathname.split('/');
              parentFile = pathParts[pathParts.length - 1] || '';
            }
            const now = new Date();
            const fechaHora = now.toISOString().replace('T', ' ').slice(0, 19);
            const card = {
              title,
              desc,
              imgSrc,
              parentFile,
              savedAt: fechaHora
            };
            practiceCards.push(card);
            if (typeof window !== 'undefined') {
              window.practiceCards = practiceCards;
            }
            try {
              localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(practiceCards));
            } catch (e) {
              console.warn('No se pudo guardar la card de práctica:', e);
            }
            renderPracticeCards();
            // Limpiar panel de imagen
            if (imgPreview) {
              imgPreview.src = '';
              imgPreview.style.display = 'none';
            }
            if (imgInput) {
              imgInput.value = '';
            }
            document.getElementById('practiceImagePreview').textContent = 'Selecciona o arrastra una imagen para previsualizarla';
          } finally {
            practiceSaveBtn.disabled = false;
            practiceSaveBtn.textContent = '💾 Guardar Card';
          }
        }
        // Si hay imagen seleccionada, convertir a base64
        try {
          if (imgInput && imgInput.files && imgInput.files[0]) {
            const file = imgInput.files[0];
            const reader = new FileReader();
            reader.onload = function(e) {
              finalizeCardSave(e.target.result); // e.target.result es el dataURL
            };
            reader.onerror = function() {
              alert('Error al leer la imagen.');
              finalizeCardSave(null);
            };
            reader.readAsDataURL(file);
          } else {
            // No hay imagen seleccionada
            finalizeCardSave(null);
          }
        } catch (err) {
          // Cualquier error inesperado
          if (!finalized) {
            finalizeCardSave(null);
          }
        }
      });
    }

    // Función exclusiva para sanitizar HTML en las cards de práctica
    function escapeHtmlPractice(value) {
      return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function renderPracticeCards() {
      // Guardar siempre el estado actualizado al renderizar
      try {
        localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(practiceCards));
      } catch (e) {
        console.warn('No se pudo guardar la card de práctica:', e);
      }
      const cardsContainer = document.getElementById('practiceCards');
      if (!Array.isArray(practiceCards)) practiceCards = [];
      if (!cardsContainer) return;
      if (practiceCards.length === 0) {
        cardsContainer.innerHTML = '<div class="practice-empty">No hay textos guardados.</div>';
        return;
      }
      cardsContainer.innerHTML = practiceCards.map(function(card) {
        return (
          '<div class="practice-card">' +
            (card.title ? '<div class="practice-card-title">' + escapeHtmlPractice(card.title) + '</div>' : '') +
            (card.desc ? '<div class="practice-card-body">' + escapeHtmlPractice(card.desc) + '</div>' : '') +
            (card.imgSrc ? '<img class="practice-card-image" src="' + card.imgSrc + '" alt="Imagen asociada" />' : '') +
            '<div class="practice-card-meta">Guardado: ' + new Date().toLocaleString() + '</div>' +
          '</div>'
        );
      }).join('');
    }

    // Mejorar validación gramatical: mostrar sugerencias reales
    window.initGrammarChecker = function() {
      const practiceInput = document.getElementById('practiceInput');
      const practiceBtn = document.getElementById('practiceBtn');
      const practiceResults = document.getElementById('practiceResults');
      if (!practiceBtn || !practiceInput || !practiceResults) {
        console.warn('⚠️ Grammar checker: elementos no encontrados en el DOM');
        return;
      }
      practiceBtn.addEventListener('click', async function() {
        const text = practiceInput.value.trim();
        // Obtener el correo del usuario desde el campo de item 1
        const userEmailInput = document.getElementById('recipientEmail');
        const userEmail = userEmailInput ? userEmailInput.value.trim().toLowerCase() : '';
        if (!text) {
          practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ Por favor escribe una frase primero</strong></div>';
          practiceResults.classList.add('show');
          return;
        }
        if (!userEmail) {
          practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ Debes ingresar el correo del destinatario en el item 1 para usar la revisión de escritura.</strong></div>';
          practiceResults.classList.add('show');
          return;
        }
        practiceBtn.disabled = true;
        practiceBtn.textContent = '⏳ Validando...';
        practiceResults.classList.remove('show');
        try {
          // Validación local rápida
          const localErrors = performLocalGrammarCheck(text);
          // Solicitar LanguageTool API usando el correo del usuario
          const apiErrors = await checkGrammarWithLanguageTool(text, userEmail);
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
      console.log('✅ Grammar checker inicializado');
    };
    
    // Activar card al hacer hover o touch (solo una activa a la vez)
    document.querySelectorAll('.item').forEach(item => {
      // Ignorar cards sin botón de cerrar (como "Sin contenido agregado")
      if (!item.querySelector('.item-close-btn')) return;
      
      item.addEventListener('mouseenter', function() {
        // Si ya hay una card activa diferente, no hacer nada
        if (currentActiveCard && currentActiveCard !== this) {
          return;
        }
        
        this.classList.add('item-active');
        currentActiveCard = this;
      });
      
      // Soporte para touch devices
      item.addEventListener('click', function(e) {
        // Si el click fue en el botón de cerrar, no activar
        if (e.target.closest('.item-close-btn')) {
          return;
        }
        
        // Si hay otra card activa diferente, no permitir abrir esta
        if (currentActiveCard && currentActiveCard !== this) {
          return;
        }
        
        this.classList.add('item-active');
        currentActiveCard = this;
      });
    });
    
    // Cerrar una card (desactivar sin ocultar)
    window.closeItem = function(button) {
      const item = button.closest('.item');
      if (item) {
        item.classList.remove('item-active');
        
        // Resetear el tracking de card activa
        if (currentActiveCard === item) {
          currentActiveCard = null;
        }
      }
    };

    // Alternar idioma en el resumen (único para la card de resumen)
    window.toggleSummaryLanguage = function(button) {
      const summaryCard = button.closest('.summary-card');
      if (!summaryCard) return;
      
      const currentLang = summaryCard.getAttribute('data-lang') || 'es';
      const summaryText = summaryCard.querySelector('.summary-text');
      
      if (!summaryText) return;
      
      // Decodificar contenido de forma segura
      const decodeURI = function(str) {
        if (!str) return '';
        try { return decodeURIComponent(str); } catch (e) { return str; }
      };
      
      const spanishContent = decodeURI(summaryText.getAttribute('data-es'));
      const englishContent = decodeURI(summaryText.getAttribute('data-en'));
      
      if (currentLang === 'es') {
        // Cambiar a inglés
        if (!englishContent || englishContent.trim() === '') {
          alert('⚠️ Traducción al inglés aún no disponible. Próximamente.');
          return;
        }
        summaryCard.setAttribute('data-lang', 'en');
        summaryText.innerHTML = englishContent;
        button.innerHTML = '🌐 Ver en Español';
        button.title = 'Cambiar a español';
      } else {
        // Cambiar a español
        summaryCard.setAttribute('data-lang', 'es');
        summaryText.innerHTML = spanishContent;
        button.innerHTML = '🌐 Ver en Inglés';
        button.title = 'Cambiar a inglés';
      }
      // Asegurar declaración de variables de bucle
      var i = 0;
    };

    // ============================================================
    // SISTEMA ANTI-COPIA AVANZADO
    // ============================================================
    
    // 1. Bloquear selección y copia
    document.addEventListener("copy", function(e) {
      e.preventDefault();
      alert('⚠️ Copia deshabilitada - Contenido protegido');
      return false;
    });

    document.addEventListener("cut", function(e) {
      e.preventDefault();
      return false;
    });

    // 2. Bloquear clic derecho
    document.addEventListener("contextmenu", function(e) {
      e.preventDefault();
      return false;
    });

    // 3. Bloquear combinaciones de teclado peligrosas
    document.addEventListener("keydown", function(e) {
      // Bloquear Ctrl+C, Ctrl+X, Ctrl+A, Ctrl+U, Ctrl+S, Ctrl+P
      if (e.ctrlKey || e.metaKey) {
        if (['c', 'x', 'a', 'u', 's', 'p'].includes(e.key.toLowerCase())) {
          e.preventDefault();
          return false;
        }
      }
      
      // Bloquear F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C (DevTools)
      if (e.key === 'F12' || 
          (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(e.key.toLowerCase()))) {
        e.preventDefault();
        return false;
      }
    });

    // 4. Bloquear drag & drop
    document.addEventListener("dragstart", function(e) {
      e.preventDefault();
      return false;
    });

    // 5. Sin detección de DevTools por tamaño de ventana: con zoom, barras
    //    laterales o pantallas pequeñas daba falsos positivos y borraba la
    //    página del estudiante. Siguen bloqueados F12 y los atajos de DevTools.

    // 6. Nota: evitamos bloquear mouse global para no romper toggles/botones



    // 8. Advertencia al imprimir
    window.addEventListener('beforeprint', function() {
      if (!confirm('⚠️ Este contenido está protegido. ¿Deseas continuar con la impresión?')) {
        // No hay forma estándar de cancelar la impresión, solo advertencia
      }
    });

    // 9. Mensaje de protección al cargar
    console.log('%c⚠️ CONTENIDO PROTEGIDO', 'color: red; font-size: 20px; font-weight: bold;');
    console.log('%cEste contenido está protegido contra copia y distribución no autorizada.', 'font-size: 14px;');
    console.log('%cAutor: ${escapeHtml(author || 'N/A')} | Generado: ${new Date(generatedAt).toLocaleDateString('es-ES')}', 'color: #0b5fff; font-size: 12px;');

    // ============================================================
    // REFERENCES SYSTEM
    // ============================================================
    window.refIndex = ${JSON.stringify(refIndex || [])};

    function displayReference(refId, x, y) {
      const ref = window.refIndex.find(r => r.id === refId);
      if (!ref) return;

      let existingPopup = document.querySelector('.ref-popup');
      if (existingPopup) {
        existingPopup.remove();
      }

      const popup = document.createElement('div');
      popup.className = 'ref-popup show';
      popup.innerHTML = \`
        <button class="ref-popup-close" onclick="this.parentElement.remove()">×</button>
        <div style="padding-right: 20px;">
          <strong style="color: #0b5fff;">\${ref.term || ref.id}</strong>
          <div style="margin-top: 8px; color: #555;">
            \${ref.definition || ref.description || 'No definition available'}
          </div>
          \${ref.example ? '<div style="margin-top: 8px; font-style: italic; color: #777;">Example: ' + ref.example + '</div>' : ''}
        </div>
      \`;

      popup.style.left = x + 'px';
      popup.style.top = y + 'px';
      document.body.appendChild(popup);

      // Auto-cierre al hacer click fuera
      setTimeout(() => {
        document.addEventListener('click', function closePopup(e) {
          if (!popup.contains(e.target) && !e.target.classList.contains('ref-link')) {
            popup.remove();
            document.removeEventListener('click', closePopup);
          }
        });
      }, 0);
    }

    // Event delegation para referencias
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('ref-link')) {
        const refId = e.target.dataset.refId;
        const rect = e.target.getBoundingClientRect();
        const x = rect.left + window.scrollX;
        const y = rect.bottom + window.scrollY + 5;
        displayReference(refId, x, y);
      }
    });

    // ============================================================
    // SISTEMA DE PRONUNCIACIÓN CON WEB SPEECH API
    // ============================================================
    
    // Verificar soporte de Web Speech API
    const speechSupported = 'speechSynthesis' in window;
    
    if (!speechSupported) {
      console.warn('⚠️ Web Speech API no soportada en este navegador');
    }

    // Variable para controlar la pronunciación actual
    let currentSpeaking = null;

    // Referencia al botón de detener
    const stopBtn = document.getElementById('stopPronunciationBtn');
    const pronunciationRateInput = document.getElementById('pronunciationRate');
    const pronunciationRateValue = document.getElementById('pronunciationRateValue');

    const clampRate = (rate) => Math.min(1.1, Math.max(0.6, rate));
    // Sin valor guardado, getItem devuelve null y Number(null) es 0: eso dejaba
    // la velocidad en el mínimo (0.6x) para todo estudiante nuevo.
    const savedRateRaw = localStorage.getItem('chargelearn_pronunciation_rate');
    const savedRate = savedRateRaw === null ? NaN : Number(savedRateRaw);
    let pronunciationRate = clampRate(Number.isFinite(savedRate) ? savedRate : 0.85);

    const renderPronunciationRate = () => {
      if (pronunciationRateInput) pronunciationRateInput.value = String(pronunciationRate);
      if (pronunciationRateValue) pronunciationRateValue.textContent = pronunciationRate.toFixed(2) + 'x';
    };

    if (pronunciationRateInput) {
      pronunciationRateInput.addEventListener('input', function() {
        pronunciationRate = clampRate(Number(this.value));
        localStorage.setItem('chargelearn_pronunciation_rate', String(pronunciationRate));
        renderPronunciationRate();
      });
    }

    renderPronunciationRate();

    // Función para detener pronunciación
    window.stopPronunciation = function() {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        if (currentSpeaking) {
          currentSpeaking.classList.remove('speaking');
          currentSpeaking = null;
        }
        if (stopBtn) {
          stopBtn.classList.remove('active');
        }
      }
    };

    // Función para pronunciar texto
    function speakText(text, element) {
      if (!speechSupported) {
        alert('⚠️ Tu navegador no soporta pronunciación de texto. Prueba con Chrome, Edge o Safari.');
        return;
      }

      // Cancelar cualquier pronunciación en curso
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        if (currentSpeaking) {
          currentSpeaking.classList.remove('speaking');
        }
      }

      // Limpiar el texto (remover etiquetas HTML si las hay)
      const cleanText = text.replace(/<[^>]*>/g, '').trim();
      
      if (!cleanText) {
        return;
      }

      // Crear utterance
      const utterance = new SpeechSynthesisUtterance(cleanText);
      // Voz en inglés explícita: sin ella, un Windows en español lee con voz española
      const englishVoice = window.ChargeLearnVoice ? window.ChargeLearnVoice.pick() : null;
      utterance.lang = englishVoice ? englishVoice.lang : 'en-US';
      if (englishVoice) utterance.voice = englishVoice;
      utterance.rate = pronunciationRate;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      // Agregar clase visual mientras se pronuncia
      element.classList.add('speaking');
      currentSpeaking = element;

      // Mostrar botón de detener
      if (stopBtn) {
        stopBtn.classList.add('active');
      }

      // Eventos del utterance
      utterance.onend = function() {
        element.classList.remove('speaking');
        currentSpeaking = null;
        if (stopBtn) {
          stopBtn.classList.remove('active');
        }
      };

      utterance.onerror = function(event) {
        console.error('Error en pronunciación:', event);
        element.classList.remove('speaking');
        currentSpeaking = null;
        if (stopBtn) {
          stopBtn.classList.remove('active');
        }
      };

      // Pronunciar
      window.speechSynthesis.speak(utterance);
    }
    // Disponible para las fichas detalladas y la sección de raíces
    window.speakText = speakText;

    // Click en botón de detener
    if (stopBtn) {
      stopBtn.addEventListener('click', function() {
        window.stopPronunciation();
      });
    }

    // Event delegation para pronunciación
    document.addEventListener('click', function(e) {
      const pronounceElem = e.target.closest('.pronounce-text');
      if (pronounceElem) {
        e.stopPropagation();
        const textToSpeak = pronounceElem.getAttribute('data-speak') || pronounceElem.textContent;
        speakText(textToSpeak, pronounceElem);
      }
    });

    // Detener pronunciación al salir de la página
    window.addEventListener('beforeunload', function() {
      if (speechSupported && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    });

    // Mensaje de ayuda en consola
    if (speechSupported) {
      console.log('%c🔊 SISTEMA DE PRONUNCIACIÓN ACTIVO', 'color: green; font-size: 14px; font-weight: bold;');
      console.log('%cHaz click en cualquier texto en inglés para escuchar su pronunciación', 'font-size: 12px;');
    }

    // 🎨 Alt+T: Toggle todos los checkboxes de la guía de colores
    // ESC: Detener pronunciación
    document.addEventListener("keydown", function(e) {
      // ESC para detener pronunciación
      if (e.key === 'Escape') {
        window.stopPronunciation();
        return;
      }
      
      // Detectar Alt+T (atajo disponible)
      if (e.altKey && (e.key === 't' || e.key === 'T')) {
        e.preventDefault();
        
        const checkboxes = document.querySelectorAll('#colorGuideBar input[type="checkbox"]');
        
        // Determinar si activa o desactiva todos
        const allChecked = Array.from(checkboxes).every(cb => cb.checked);
        
        checkboxes.forEach(checkbox => {
          checkbox.checked = !allChecked;
          checkbox.dispatchEvent(new Event('change', { bubbles: true }));
        });
        
        console.log(\`✔ Todos los colores \${!allChecked ? 'activados' : 'desactivados'}\`);
      }
    });

  </script>
  <script>
    // ============================================================
    // GRAMMAR CHECKER MODULE - INLINE
    // Versión estable para HTML exportado
    // ============================================================
    window.initGrammarChecker = function() {
      const PRACTICE_STORAGE_KEY = 'writingPracticeCards_v1_' + (document.body.dataset.recipientEmail || 'default') + '_' + (document.body.dataset.recipientName || 'reader');
      const practiceInput = document.getElementById('practiceInput');
      const practiceTitle = document.getElementById('practiceTitle');
      const practiceImage = document.getElementById('practiceImage');
      const practiceImagePreview = document.getElementById('practiceImagePreview');
      const practiceBtn = document.getElementById('practiceBtn');
      const practiceSaveBtn = document.getElementById('practiceSaveBtn');
      const practiceResults = document.getElementById('practiceResults');
      const practiceCards = document.getElementById('practiceCards');
      let selectedImageData = '';
      let selectedImageSource = '';

        // DEBUG: Estado 1 - click al seleccionar foto
        practiceImage?.addEventListener('click', () => {
          console.log('[DEBUG 18-03-2026] Estado 1: click al seleccionar foto');
        });

        // DEBUG: Estado 2 - cargue de la foto
        practiceImage?.addEventListener('change', (e) => {
          console.log('[DEBUG 18-03-2026] Estado 2: cargue de la foto');
          // Estado 3 se activa cuando la imagen se visualiza
          const file = e.target.files && e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = function(evt) {
              console.log('[DEBUG 18-03-2026] Estado 3: visualización de la foto');
            };
            reader.readAsDataURL(file);
          }
        });
      if (!practiceBtn || !practiceInput || !practiceResults || !practiceCards) {
        console.warn('⚠️ Grammar checker: elementos no encontrados en el DOM');
        return;
      }

      function escapeHtml(value) {
        return String(value || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function loadSavedCards() {
        try {
          const raw = localStorage.getItem(PRACTICE_STORAGE_KEY);
          const parsed = raw ? JSON.parse(raw) : [];
          return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
          console.warn('No se pudieron recuperar tarjetas de escritura:', error);
          return [];
        }
      }

      function saveCards(cards) {
        localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(cards));
      }

      function normalizeImageDataUrl(dataUrl, targetWidth = 1280, targetHeight = 720) {
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = function() {
            const isPortrait = img.height > (img.width * 1.12);
            const canvasWidth = isPortrait ? 1080 : targetWidth;
            const canvasHeight = isPortrait ? 1350 : targetHeight;

            const canvas = document.createElement('canvas');
            canvas.width = canvasWidth;
            canvas.height = canvasHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(dataUrl);
              return;
            }

            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);

            let scale = Math.min(canvasWidth / img.width, canvasHeight / img.height);
            let drawWidth = Math.max(1, Math.round(img.width * scale));
            let drawHeight = Math.max(1, Math.round(img.height * scale));
            let offsetX = Math.round((canvasWidth - drawWidth) / 2);
            let offsetY = Math.round((canvasHeight - drawHeight) / 2);

            // Mejora suave para legibilidad sin alterar demasiado la foto.
            ctx.filter = 'contrast(1.06) saturate(1.03)';
            ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
            ctx.filter = 'none';

            resolve(canvas.toDataURL('image/jpeg', 0.9));
          };
          img.onerror = function() {
            resolve(dataUrl);
          };
          img.src = dataUrl;
        });
      }

      function renderCards(cards) {
        if (!cards.length) {
          practiceCards.innerHTML = '<div class="practice-empty">Aun no hay textos guardados. Escribe tu primera descripcion y pulsa Guardar.</div>';
          return;
        }

        practiceCards.innerHTML = cards.slice().reverse().map(function(card) {
          const imageMarkup = card.imageData ? '<img class="practice-card-image" src="' + card.imageData + '" alt="Imagen de apoyo" />' : '';
          const dateLabel = card.createdAt ? new Date(card.createdAt).toLocaleString('es-ES') : '';
          const sourceLabel = card.imageSource ? '<div class="practice-card-meta">Fuente foto: ' + escapeHtml(card.imageSource) + '</div>' : '';
          return '<article class="practice-card">' +
            '<h4 class="practice-card-title">' + escapeHtml(card.title || 'Sin titulo') + '</h4>' +
            '<p class="practice-card-body">' + escapeHtml(card.body || '') + '</p>' +
            imageMarkup +
            sourceLabel +
            '<div class="practice-card-meta">Guardado: ' + escapeHtml(dateLabel) + '</div>' +
          '</article>';
        }).join('');
      // ================= SECURE IMAGE UPLOAD RECOMMENDATIONS =====================
      //
      // 1. Always use <input type="file" accept="image/*"> for user uploads (already implemented).
      // 2. Never upload images to a remote server unless strictly necessary; keep images local (as DataURL) for privacy.
      // 3. Use FileReader and display previews in-memory, never expose file paths.
      // 4. Normalize/resize images in-browser before saving or displaying (already implemented).
      // 5. For extra privacy, do not store images in cloud/localStorage unless user consents.
      // 6. If server upload is needed, use HTTPS and validate file type/size on server.
      // 7. Always inform users how their images are used and stored.
      // ===========================================================================
      }

      function setPreview(dataUrl) {
        if (!practiceImagePreview) return;
        if (dataUrl) {
          practiceImagePreview.innerHTML = '<img src="' + dataUrl + '" alt="Vista previa de imagen" />';
          selectedImageData = dataUrl;
        } else {
          practiceImagePreview.textContent = 'Selecciona una imagen para previsualizarla';
          selectedImageData = '';
          selectedImageSource = '';
        }
      }

      // Soporte input clásico y drag & drop
      function handleImageFile(file) {
        if (!file) {
          setPreview('');
          return;
        }
        if (!/^image\//i.test(file.type || '')) {
          practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ El archivo seleccionado no es una imagen válida.</strong></div>';
          practiceResults.classList.add('show');
          setPreview('');
          return;
        }
        const reader = new FileReader();
        reader.onload = async function(loadEvent) {
          const loadedData = loadEvent.target && loadEvent.target.result ? String(loadEvent.target.result) : '';
          const normalizedData = loadedData ? await normalizeImageDataUrl(loadedData) : '';
          setPreview(normalizedData);
          selectedImageSource = file.name || 'Imagen subida por usuario';
          practiceResults.innerHTML = '<div class="practice-results success show">🖼️ Imagen optimizada para legibilidad y lista para usar en tu descripción.</div>';
          practiceResults.classList.add('show');
        };
        reader.readAsDataURL(file);
      }

      if (practiceImage) {
        practiceImage.addEventListener('change', function(event) {
          const file = event.target.files && event.target.files[0];
          handleImageFile(file);
        });
      }

      if (practiceImagePreview) {
        // Drag & drop
        practiceImagePreview.addEventListener('dragover', function(e) {
          e.preventDefault();
          practiceImagePreview.style.background = '#e3f2fd';
        });
        practiceImagePreview.addEventListener('dragleave', function(e) {
          e.preventDefault();
          practiceImagePreview.style.background = '';
        });
        practiceImagePreview.addEventListener('drop', function(e) {
          e.preventDefault();
          practiceImagePreview.style.background = '';
          const file = e.dataTransfer.files && e.dataTransfer.files[0];
          handleImageFile(file);
        });
        // Click en preview abre input file
        practiceImagePreview.addEventListener('click', function() {
          practiceImage && practiceImage.click();
        });
      }

      renderCards(loadSavedCards());

      if (practiceSaveBtn) {
        practiceSaveBtn.addEventListener('click', function() {
          const body = practiceInput.value.trim();
          const title = practiceTitle && practiceTitle.value.trim() ? practiceTitle.value.trim() : 'Descripcion sin titulo';

          if (!body) {
            practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ Escribe tu descripcion antes de guardar.</strong></div>';
            practiceResults.classList.add('show');
            return;
          }

          const cards = loadSavedCards();
          cards.push({
            title,
            body,
            imageData: selectedImageData || '',
            imageSource: selectedImageSource || '',
            createdAt: new Date().toISOString()
          });

          saveCards(cards);
          renderCards(cards);

          if (practiceTitle) practiceTitle.value = '';
          practiceInput.value = '';
          if (practiceImage) practiceImage.value = '';
          setPreview('');

          practiceResults.innerHTML = '<div class="practice-results success show">✅ Texto guardado correctamente. La tarjeta queda almacenada en este archivo.</div>';
          practiceResults.classList.add('show');
        });
      }

      practiceBtn.addEventListener('click', async function() {
        const text = practiceInput.value.trim();
        const activeUserEmail = (window.getActivatedUserEmail && window.getActivatedUserEmail()) || '';

        if (!text) {
          practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ Por favor escribe una frase primero</strong></div>';
          practiceResults.classList.add('show');
          return;
        }

        if (!activeUserEmail) {
          practiceResults.innerHTML = '<div class="practice-results error show"><strong>⚠️ Debes ingresar el correo del destinatario en el item 1 para usar la revision de escritura.</strong></div>';
          practiceResults.classList.add('show');
          return;
        }

        if (isLikelySpanishText(text)) {
          practiceResults.innerHTML = '<div class="practice-results success show">✅ Se detectó texto en español. En esta sección se permite español, por lo que no se marcarán errores gramaticales.</div>';
          practiceResults.classList.add('show');
          return;
        }

        practiceBtn.disabled = true;
        practiceBtn.textContent = '⏳ Validando...';
        practiceResults.classList.remove('show');

        try {
          // Errores típicos de hispanohablantes (sin internet)
          const esCheck = window.ChargeLearnSpanishCheck;
          const esFound = esCheck ? esCheck.check(text) : [];
          const esHtml = esFound.length ? esCheck.render(text, esFound) : '';

          // Validación local rápida
          const localErrors = performLocalGrammarCheck(text);

          // Solicitar LanguageTool API (sin datos del estudiante)
          const apiErrorsRaw = await checkGrammarWithLanguageTool(text, activeUserEmail);
          // No repetir lo que ya explicó el detector de hispanohablantes
          const apiErrors = apiErrorsRaw.filter(err => typeof err.offset !== 'number' ||
            !esFound.some(f => err.offset < f.end && err.offset + (err.length || 0) > f.start));

          // Combinar y mostrar resultados
          const allErrors = [...localErrors, ...apiErrors];

          if (allErrors.length === 0 && esFound.length === 0) {
            practiceResults.innerHTML = '<div class="practice-results success show">✅ <strong>¡Excelente!</strong> No se encontraron errores de gramática u ortografía.</div>';
          } else if (allErrors.length === 0) {
            practiceResults.innerHTML = '<div class="practice-results error show">' + esHtml + '</div>';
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
            practiceResults.innerHTML = (esHtml ? '<div class="practice-results error show">' + esHtml + '</div>' : '') + errorHTML;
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

      console.log('✅ Grammar checker inicializado');
    };

    // VALIDACIÓN LOCAL BÁSICA (sin API)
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
          message: '❌ Ortografía: Falta el apóstrofo en la contracción "' + match[0] + '". Debes escribir "' + contractionMap[wrongForm] + '"',
          rule: 'Contracción incorrecta',
          suggestions: [contractionMap[wrongForm]]
        });
      }

      // Patrón 2: Mayúscula inicial
      if (text.length > 0 && !/^[A-Z]|^['"\u201C]/.test(text)) {
        errors.push({
          message: '🔤 Mayúsculas: La primera letra de la oración debe ir en mayúscula',
          rule: 'Mayúscula inicial faltante',
          suggestions: [text.charAt(0).toUpperCase() + text.slice(1)]
        });
      }

      // Patrón 3: Puntuación final
      if (!/[.!?\\n]$/.test(text)) {
        errors.push({
          message: '📝 Puntuación: La oración debe terminar con un signo de puntuación (punto, signo de interrogación o exclamación)',
          rule: 'Puntuación final faltante',
          suggestions: [text + '.']
        });
      }

      // Patrón 4: Doble espacio
      if (/  +/.test(text)) {
        errors.push({
          message: '⚠️ Espaciado: Se detectaron espacios múltiples entre palabras',
          rule: 'Espacios dobles',
          suggestions: [text.replace(/  +/g, ' ')]
        });
      }

      return errors;
    }

    function isLikelySpanishText(text) {
      const normalized = String(text || '').toLowerCase();
      if (!normalized.trim()) return false;

      if (/[áéíóúñü¿¡]/.test(normalized)) return true;

      const spanishMarkers = [
        ' el ', ' la ', ' los ', ' las ', ' de ', ' que ', ' y ', ' por ', ' para ',
        ' una ', ' un ', ' en ', ' con ', ' se ', ' del ', ' al ', ' como ', ' pero '
      ];

      const padded = ' ' + normalized + ' ';
      const markerHits = spanishMarkers.reduce((acc, marker) => acc + (padded.includes(marker) ? 1 : 0), 0);
      return markerHits >= 3;
    }

    // Traducir categorías de errores al español
    function translateGrammarErrorCategory(ruleId) {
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

    // LANGUAGETOOL API INTEGRATION
    
    async function checkGrammarWithLanguageTool(text, activeUserEmail) {
      try {
        const params = new URLSearchParams({
          text: text,
          language: 'en-US'
        });

        // No se envía el correo del estudiante: LanguageTool es un servicio
        // externo y la API pública no lo necesita.
        const response = await fetch('https://api.languagetool.org/v2/check', {
          method: 'POST',
          body: params
        });

        if (!response.ok) {
          throw new Error('API no disponible');
        }

        const data = await response.json();
        const matches = data.matches || [];

        return matches.map(match => {
          const category = translateGrammarErrorCategory(match.rule.id);
          return {
            message: category + ': ' + match.message,
            rule: match.rule.description || match.rule.id,
            suggestions: match.replacements.slice(0, 3).map(r => r.value),
            offset: match.offset,
            length: match.length
          };
        });
      } catch (error) {
        console.warn('Error de LanguageTool API:', error);
        return [];
      }
    }

    // ============================================================
    // INICIALIZAR GRAMMAR CHECKER CUANDO DOM ESTÉ LISTO
    // ============================================================
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() {
        if (window.initGrammarChecker) {
          window.initGrammarChecker();
        }
      });
    } else {
      // Ya está cargado
      if (window.initGrammarChecker) {
        window.initGrammarChecker();
      }
    }
  </script>
</body>
</html>`;

    return html;
  }

  // ============================================================
  // 7. CONSTRUIR RECOMENDACIONES DINÁMICAS
  // ============================================================
  function buildRecommendations(theme, level) {
    const levelNum = parseInt(level.replace(/[A-Z]/g, '')) || 1;
    const recommendations = [];

    recommendations.push(`Comienza con el vocabulario clave sobre "${theme}"`);
    recommendations.push("Observa los colores para entender la estructura gramatical");
    recommendations.push("Lee los ejemplos completos para ver cómo se usan las palabras");
    recommendations.push("Intenta formar tus propias oraciones con los phrasal verbs");
    recommendations.push("Practica los tiempos verbales en contexto real");

    if (levelNum <= 2) {
      recommendations.push("Repite en voz alta para mejorar la pronunciación");
      recommendations.push("Crea historias simples usando las palabras aprendidas");
    } else if (levelNum <= 4) {
      recommendations.push("Crea párrafo completos usando el estructura presentada");
      recommendations.push("Practica diálogos conversacionales");
    } else {
      recommendations.push("Analiza las transformaciones de palabras en la sección de Word Family");
      recommendations.push("Crea contenido nuevo aplicando los patrones aprendidos");
      recommendations.push("Practica expresión escrita y oral avanzada");
    }

    return recommendations.join('\n');
  }

  // ============================================================
  // 9. GENERAR SVG DINÁMICO BASADO EN TEMA Y NIVEL
  // ============================================================
  function getTickerWordsForLevel(level, theme) {
    const fallbackWords = [
      "learn", "speak", "listen", "read", "write", "practice",
      "vocabulary", "grammar", "fluency", "conversation", "confidence"
    ];

    const vocabularyEntries = Array.isArray(window.vocabularyBase?.vocabulary)
      ? window.vocabularyBase.vocabulary
      : [];

    const levelWords = vocabularyEntries
      .map(entry => (entry?.word || "").toString().trim().toLowerCase())
      .filter(word => /^[a-z][a-z'\-]{1,}$/.test(word));

    // Agregar phrasal verbs del nivel
    const phrasalEntries = Array.isArray(window.phrasalBase?.phrasal_verbs)
      ? window.phrasalBase.phrasal_verbs
      : [];

    const phrasalWords = phrasalEntries
      .map(entry => (entry?.base || "").toString().trim().toLowerCase())
      .filter(phrasal => phrasal && phrasal.length > 0);

    const uniqueLevelWords = Array.from(new Set([...levelWords, ...phrasalWords]));

    const shuffle = (items) => {
      const arr = [...items];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };

    const contextualWords = [
      (theme || "english").toLowerCase(),
      `level-${(level || "A1").toLowerCase()}`
    ].filter(Boolean);

    const randomLevelWords = shuffle(uniqueLevelWords);
    const randomFallbackWords = shuffle(fallbackWords);

    const merged = [
      ...randomLevelWords,
      ...randomFallbackWords,
      ...contextualWords
    ];

    return Array.from(new Set(merged));
  }

  function generateDynamicSVG(theme, level) {
    const tickerWords = getTickerWordsForLevel(level, theme);

    const tickerItems = tickerWords
      .filter(Boolean)
      .map(word => `<span class="ticker-word">${escapeHtml(word)}</span><span class="ticker-sep">•</span>`)
      .join('');

    const svgHTML = `
    <div class="ticker-container">
      <button id="themeModeToggle" style="padding:8px 16px;border-radius:6px;border:1px solid #0b5fff;background:white;color:#0b5fff;cursor:pointer;font-weight:500;font-size:0.9rem;">🌙 Dark Mode</button>
      <div class="svg-strip">
        <div class="ticker-wrap">
          <div class="ticker-track">
            ${tickerItems}
            ${tickerItems}
          </div>
        </div>
      </div>
    </div>
    `;

    return svgHTML;
  }

  // La clave viaja dentro del mismo archivo, así que muchas vueltas de PBKDF2 no protegen más:
  // solo hacen lento el celular cuando no hay WebCrypto. 2.000 basta.
  const EXPORT_PBKDF2_ITERATIONS = 2000;

  async function buildEncryptedExportShell(rawHtml, recipientEmail) {
    const safeRecipient = String(recipientEmail || "").replace(/'/g, "\\'");
    const subtle = window.crypto && window.crypto.subtle;
    if (!subtle) {
      throw new Error("WebCrypto no disponible en este navegador");
    }

    const encoder = new TextEncoder();
    const randomSecret = "chl_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 14);
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const keyMaterial = await subtle.importKey(
      "raw",
      encoder.encode(randomSecret),
      "PBKDF2",
      false,
      ["deriveKey"]
    );

    const aesKey = await subtle.deriveKey(
      {
        name: "PBKDF2",
        salt,
        iterations: EXPORT_PBKDF2_ITERATIONS,
        hash: "SHA-256"
      },
      keyMaterial,
      {
        name: "AES-GCM",
        length: 256
      },
      false,
      ["encrypt"]
    );

    const encryptedBuffer = await subtle.encrypt(
      { name: "AES-GCM", iv },
      aesKey,
      encoder.encode(String(rawHtml || ""))
    );

    const bytesToBase64 = (bytes) => {
      const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      let binary = "";
      for (let i = 0; i < view.length; i++) {
        binary += String.fromCharCode(view[i]);
      }
      return btoa(binary);
    };

    const payload = bytesToBase64(new Uint8Array(encryptedBuffer));
    const saltB64 = bytesToBase64(salt);
    const ivB64 = bytesToBase64(iv);
    const reverseString = (s) => String(s || "").split("").reverse().join("");
    const payloadToken = reverseString(payload);
    const saltToken = reverseString(saltB64);
    const ivToken = reverseString(ivB64);
    const secretToken = reverseString(btoa(randomSecret));

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contenido Protegido</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0f172a;
      color: #e2e8f0;
      font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
    }
    .loading {
      text-align: center;
      max-width: 520px;
      padding: 28px;
      border-radius: 12px;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.25);
    }
    .spinner {
      width: 34px;
      height: 34px;
      border: 4px solid rgba(226, 232, 240, 0.25);
      border-top-color: #38bdf8;
      border-radius: 50%;
      margin: 0 auto 14px auto;
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    code {
      color: #38bdf8;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <div class="loading">
    <div class="spinner"></div>
    <h2>Preparando contenido seguro...</h2>
    <p>El archivo se encuentra encriptado en reposo y se está desencriptando de forma local.</p>
    <div style="margin:16px auto 6px;max-width:320px;height:12px;border-radius:6px;background:rgba(226,232,240,0.18);overflow:hidden;">
      <div id="clProgressBar" style="height:100%;width:0%;background:#38bdf8;transition:width .2s;"></div>
    </div>
    <p id="clProgressText" style="font-size:1.4em;font-weight:700;margin:4px 0;">0%</p>
    <p id="clProgressStage" style="opacity:0.85;margin:0;">Si se queda en 0 %, este visor no ejecuta la lección: ábrela con Chrome.</p>
    <p id="clProgressTime" style="opacity:0.6;font-size:0.85em;margin:4px 0 0;"></p>
    <p style="opacity:0.85;">Destinatario: <code>${safeRecipient}</code></p>
    <p style="opacity:0.75;font-size:0.9em;margin-top:18px;">¿Se queda en esta pantalla? Abre el archivo con un navegador: en Android, Chrome (Abrir con → Chrome); en iPhone, una app de archivos que tenga navegador. La vista previa de WhatsApp o de Archivos no puede abrir la lección.</p>
  </div>

  <script>
    window.clSetProgress = function (pct, stage) {
      var b = document.getElementById('clProgressBar'), t = document.getElementById('clProgressText'), g = document.getElementById('clProgressStage');
      if (b) b.style.width = pct + '%';
      if (t) t.textContent = pct + '%';
      if (g && stage) g.textContent = stage;
    };
    window.onerror = function (msg) {
      var g = document.getElementById('clProgressStage');
      if (g) g.innerHTML = 'Error: <code>' + String(msg).replace(/</g, '&lt;') + '</code>';
    };
    window.clSetProgress(1, 'Leyendo el archivo…');
    (function () {
      var start = Date.now();
      window.clTimer = setInterval(function () {
        var el = document.getElementById('clProgressTime');
        if (el) el.textContent = Math.round((Date.now() - start) / 1000) + ' s';
      }, 1000);
    })();
  </script>
  <script>
    ${(window.chargeLearnFallbackDecrypt || function chargeLearnFallbackDecrypt() { throw new Error('WebCrypto no disponible'); }).toString()}
  </script>
  <script>
    (function () {
      'use strict';

      const decodeToken = function(token) {
        return String(token || '').split('').reverse().join('');
      };

      const encryptedPayload = decodeToken('${payloadToken}');
      const secret = atob(decodeToken('${secretToken}'));
      const saltB64 = decodeToken('${saltToken}');
      const ivB64 = decodeToken('${ivToken}');
      const ITERATIONS = ${EXPORT_PBKDF2_ITERATIONS};
      const subtle = window.crypto && window.crypto.subtle;

      function b64ToU8(b64) {
        const binary = atob(b64);
        const out = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          out[i] = binary.charCodeAt(i);
        }
        return out;
      }

      // Sin almacenamiento (algunas formas de abrir el archivo en el celular): uno en memoria
      try { const t = '__chl'; window.localStorage.setItem(t, '1'); window.localStorage.removeItem(t); }
      catch (e) {
        const mem = {};
        const store = {
          getItem: (k) => (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null),
          setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; },
          clear: () => { Object.keys(mem).forEach((k) => delete mem[k]); },
          key: (i) => Object.keys(mem)[i] || null, get length() { return Object.keys(mem).length; }
        };
        try { Object.defineProperty(window, 'localStorage', { value: store, configurable: true }); } catch (e2) { /* sin cambios */ }
      }

      async function decryptPayload() {
        if (!subtle) {
          // Celular: el archivo abierto desde WhatsApp o Archivos (content://) no es una página
          // "segura" y el navegador no ofrece crypto.subtle. Se descifra en JavaScript puro.
          window.clSetProgress(2, 'Desencriptando en el celular…');
          await new Promise((r) => setTimeout(r, 30));
          return chargeLearnFallbackDecrypt(secret, b64ToU8(saltB64), b64ToU8(ivB64), b64ToU8(encryptedPayload), ITERATIONS,
            (pct) => window.clSetProgress(Math.max(2, Math.min(95, pct)), pct >= 95 ? 'Abriendo la lección…' : 'Desencriptando en el celular…'));
        }
        window.clSetProgress(30, 'Desencriptando…');

        const encoder = new TextEncoder();
        const keyMaterial = await subtle.importKey(
          'raw',
          encoder.encode(secret),
          'PBKDF2',
          false,
          ['deriveKey']
        );

        const aesKey = await subtle.deriveKey(
          {
            name: 'PBKDF2',
            salt: b64ToU8(saltB64),
            iterations: ITERATIONS,
            hash: 'SHA-256'
          },
          keyMaterial,
          {
            name: 'AES-GCM',
            length: 256
          },
          false,
          ['decrypt']
        );

        const decrypted = await subtle.decrypt(
          { name: 'AES-GCM', iv: b64ToU8(ivB64) },
          aesKey,
          b64ToU8(encryptedPayload)
        );

        return new TextDecoder().decode(new Uint8Array(decrypted));
      }

      decryptPayload()
        .then((html) => {
          window.clSetProgress(100, 'Abriendo la lección…');
          return new Promise((r) => setTimeout(() => r(html), 30));
        })
        .then((html) => {
          document.open();
          document.write(html);
          document.close();
        })
        .catch((error) => {
          document.body.innerHTML = '<div class="loading"><h2>Error al cargar el contenido</h2><p>No se pudo desencriptar el archivo. Solicita una nueva copia del material.</p><p><code>' + String(error && error.message ? error.message : error) + '</code></p></div>';
        });
    })();
  </script>
</body>
</html>`;
  }

  function slugify(text) {
    return (text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40) || "contenido";
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function capitalizeType(type) {
    const map = {
      noun: "Nombre",
      verb: "Verbo",
      adjective: "Adjetivo",
      adverb: "Adverbio",
      pronoun: "Pronombre",
      preposition: "Preposición",
      phrasal: "Phrasal",
      modal: "Modal",
      interrogative: "Interrogativo",
      quantifier: "Cuantificador",
      demonstrative: "Demostrativo",
      article: "Artículo",
      interjection: "Interjección",
      unknown: "Otro"
    };
    return map[type] || type;
  }

  function downloadFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  console.log('✅ exporter.js cargado correctamente. window.exportContent:', typeof window.exportContent);

})();
