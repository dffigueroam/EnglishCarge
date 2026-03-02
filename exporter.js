/**
 * EXPORTER.JS
 * Módulo de exportación para ChargeLearn
 * Genera HTML interactivo con colores funcionales, JSON estructurado, y anti-copia
 */

(function() {
  'use strict';

  // ============================================================
  // 1. FUNCIÓN PRINCIPAL DE EXPORTACIÓN
  // ============================================================
  window.exportContent = function(options = {}) {
    console.log("exportContent llamado", options);
    
    const theme = (document.getElementById("themeTitle")?.value || "").trim();
    const author = (document.getElementById("author")?.value || "").trim();
    const level = (document.getElementById("level")?.value || "A1").trim();

    console.log("Datos:", { theme, author, level });

    if (!theme) {
      alert("⚠ Debes completar el campo Tema (item 1) antes de exportar.");
      document.getElementById("themeTitle")?.focus();
      return;
    }

    const formatType = options.formatType || document.getElementById("exportFormat")?.value || "html";

    console.log("Formato seleccionado:", formatType);

    if (formatType === "html") {
      exportAsHTML({ theme, author, level });
    } else if (formatType === "json") {
      exportAsJSON({ theme, author, level });
    }
  };

  // ============================================================
  // 2. EXPORTAR COMO HTML INTERACTIVO
  // ============================================================
  function exportAsHTML({ theme, author, level }) {
    console.log("exportAsHTML iniciado");
    
    const now = new Date();
    const ddMmYyyy = `${String(now.getDate()).padStart(2, '0')}_${String(now.getMonth() + 1).padStart(2, '0')}_${now.getFullYear()}`;
    const fileName = `contenido_${slugify(theme)}_${ddMmYyyy}.html`;

    console.log("Nombre de archivo:", fileName);

    // Recopilar contenido desde index
    const content = getContentFromIndex();
    console.log("Contenido recopilado:", content);

    // Generar HTML
    try {
      const html = generateInteractiveHTML({
        theme,
        author,
        level,
        content,
        generatedAt: now.toISOString()
      });

      console.log("HTML generado, longitud:", html.length);

      // Descargar
      downloadFile(html, fileName, "text/html");
      console.log("Descarga iniciada");
    } catch (error) {
      console.error("Error al generar HTML:", error);
      alert("Error al generar el archivo: " + error.message);
    }
  }

  // ============================================================
  // 3. EXPORTAR COMO JSON ESTRUCTURADO
  // ============================================================
  function exportAsJSON({ theme, author, level }) {
    const now = new Date();
    const ddMmYyyy = `${String(now.getDate()).padStart(2, '0')}_${String(now.getMonth() + 1).padStart(2, '0')}_${now.getFullYear()}`;
    const fileName = `contenido_${slugify(theme)}_${ddMmYyyy}.json`;

    const content = getContentFromIndex();

    const payload = {
      metadata: {
        theme,
        author,
        level,
        generatedAt: now.toISOString(),
        format: "json_estruturado"
      },
      color_guide: getColorGuideState(),
      vocabulary: content.vocabulary,
      phrasal_verbs: content.phrasal_verbs,
      modal_verbs: content.modal_verbs,
      verb_tenses: content.verb_tenses,
      grammar: content.grammar,
      word_family: content.word_family,
      section_titles: content.section_titles || {},
      paragraph: content.paragraph,
      conversation: content.conversation
    };

    const jsonString = JSON.stringify(payload, null, 2);
    downloadFile(jsonString, fileName, "application/json");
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
          html: el.innerHTML
        }))
        .filter(item => item.text);
    };

    const extractWordFamilyItems = () => {
      const container = document.getElementById("wfList");
      if (!container) return [];
      return Array.from(container.querySelectorAll(".item"))
        .map(el => ({
          text: el.textContent.trim(),
          html: el.outerHTML,
          preserveLayout: true
        }))
        .filter(item => item.text);
    };

    // Para párrafo y conversación, buscar primero en preview (tokenizado), luego en input
    const getParagraphContent = () => {
      const preview = document.getElementById("paragraphPreview");
      if (preview && preview.innerHTML.trim()) {
        return {
          html: preview.innerHTML,
          text: preview.textContent.trim()
        };
      }
      const input = document.getElementById("paragraphInput");
      if (input && input.value.trim()) {
        return {
          html: escapeHtml(input.value.trim()),
          text: input.value.trim()
        };
      }
      return { html: "", text: "" };
    };

    const getConversationContent = () => {
      const preview = document.getElementById("conversationPreview");
      if (preview && preview.innerHTML.trim()) {
        return {
          html: preview.innerHTML,
          text: preview.textContent.trim()
        };
      }
      const input = document.getElementById("conversationInput");
      if (input && input.value.trim()) {
        return {
          html: escapeHtml(input.value.trim()),
          text: input.value.trim()
        };
      }
      return { html: "", text: "" };
    };

    return {
      vocabulary: extractListItems("vocabList"),      // Leer del DOM, no del array
      phrasal_verbs: extractListItems("phraseList"),  // Leer del DOM, no del array
      modal_verbs: extractListItems("modalList"),
      verb_tenses: extractListItems("tenseList"),
      grammar: extractListItems("grammarList"),
      word_family: extractWordFamilyItems(),
      section_titles: {
        grammar: (document.getElementById("g_title")?.value || "").trim(),
        paragraph: (document.getElementById("paragraph_title")?.value || "").trim(),
        conversation: (document.getElementById("conversation_title")?.value || "").trim()
      },
      paragraph: getParagraphContent(),
      conversation: getConversationContent()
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

    // Crear mapa de referencias ordenadas por longitud (más largas primero)
    const sortedRefs = refIndex
      .filter(ref => ref.term && ref.term.trim())
      .sort((a, b) => b.term.length - a.term.length);

    sortedRefs.forEach(ref => {
      // Crear regex para buscar palabras completas (case insensitive)
      const escapedTerm = ref.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(
        `\\b${escapedTerm}\\b`,
        'gi'
      );

      // Solo reemplazar si el término no está ya dentro de un span de referencia
      result = result.replace(regex, (match) => {
        // Verificar que no esté ya dentro de un ref-link
        const beforeMatch = result.substring(0, result.indexOf(match));
        if (beforeMatch.lastIndexOf('<span class="ref-link"') > beforeMatch.lastIndexOf('</span>')) {
          return match; // Ya está wrapped, no hacer nada
        }
        return `<span class="ref-link" data-ref-id="${ref.id}" title="${escapeHtml(ref.text)}">${match}</span>`;
      });
    });

    return result;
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
  // 6. GENERAR HTML INTERACTIVO
  // ============================================================
  function generateInteractiveHTML({ theme, author, level, content, generatedAt }) {
    const colorGuide = getColorGuideState();
    
    // Crear índice de referencias
    const refIndex = createRefIndex(content);
    
    // Procesar contenido para agregar referencias
    const processedContent = processContentWithReferences(content, refIndex);

    const colorMap = {
      noun: { bg: "#2E86DE", text: "#ffffff" },
      verb: { bg: "#e03e2c", text: "#ffffff" },
      adjective: { bg: "#a35768", text: "#ffffff" },
      adverb: { bg: "#16A085", text: "#ffffff" },
      pronoun: { bg: "#34495E", text: "#ffffff" },
      preposition: { bg: "#FF8C42", text: "#ffffff" },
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
      display: inline-block;
      width: auto;
      height: auto;
      position: relative;
      vertical-align: middle;
      cursor: pointer;
      margin-right: 8px;
    }
    .color-check input[type="checkbox"] {
      width: 18px;
      height: 18px;
      margin: 0;
      position: absolute;
      left: 0;
      top: 0;
      cursor: pointer;
      z-index: 2;
      accent-color: transparent;
      opacity: 1;
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
      border: none;
    }
    .color-check .checkmark {
      display: none;
      position: absolute;
      left: 0;
      top: 3px;
      width: 6px;
      height: 10px;
      border-style: solid;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
      z-index: 3;
      pointer-events: none;
    }
    .color-check input[type="checkbox"]:checked + .checkmark {
      display: block;
    }
    .legend-item .color-check .checkmark,
    #colorGuideBar .color-check .checkmark {
      border-color: #000 !important;
      left: 6px;
    }
    .color-check.noun .checkmark { border-color: #2E86DE; }
    .color-check.verb .checkmark { border-color: #e03e2c; }
    .color-check.adjective .checkmark { border-color: #a35768; }
    .color-check.adverb .checkmark { border-color: #16A085; }
    .color-check.pronoun .checkmark { border-color: #34495E; }
    .color-check.preposition .checkmark { border-color: #FF8C42; }
    .color-check.phrasal .checkmark { border-color: #39FF14; }
    .color-check.modal .checkmark { border-color: #b34e0b; }
    .color-check.interrogative .checkmark { border-color: #7B68EE; }
    .color-check.quantifier .checkmark { border-color: #FF6B9D; }
    .color-check.demonstrative .checkmark { border-color: #00CED1; }
    .color-check.article .checkmark { border-color: #DA70D6; }
    .color-check.interjection .checkmark { border-color: #FFD700; }
    .color-check.unknown .checkmark { border-color: #95a5a6; }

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
    #colorGuideBar {
      display: flex;
      gap: 18px;
      align-items: center;
      justify-content: flex-start;
      padding: 10px 0 6px 0;
      margin: 0 0 10px 0;
      overflow-x: auto;
      border-bottom: 1.5px solid #e0e6f0;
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
      max-width: 1000px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
      overflow: hidden;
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
    }

    .content {
      padding: 40px 30px;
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

    .color-guide {
      background: #f9f9f9;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 30px;
    }

    .color-guide h3 {
      font-size: 1.1rem;
      margin-bottom: 15px;
      color: #333;
    }

    .color-checks {
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
    }

    .color-check-item {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      user-select: none;
    }

    .color-check-item input {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }

    .color-swatch {
      width: 20px;
      height: 20px;
      border-radius: 3px;
      border: 1px solid #ccc;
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

    .item {
      background: #f5f5f5;
      border-left: 4px solid #0b5fff;
      padding: 15px;
      margin: 12px 0;
      border-radius: 4px;
      word-break: break-word;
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
  </style>
</head>
<body>
  <div class="container">
    <!-- HEADER CON SVG DINÁMICO -->
    <div class="header">
      ${generateDynamicSVG(theme, level)}
      <div class="meta" style="margin-top: 20px;">
        <span>Nivel: <strong>${escapeHtml(level)}</strong></span> | 
        <span>Generado: <strong>${new Date(generatedAt).toLocaleDateString('es-ES')}</strong></span>
      </div>
    </div>

    <div class="content">
      <!-- COLOR GUIDE INTERACTIVO -->
      <div class="color-guide">
        <h3>🎨 Guía de Colores (Haz clic para mostrar/ocultar)</h3>
        <div class="color-checks">
          ${Object.entries(colorMap).map(([type, { bg, text }]) => `
            <label class="color-check-item">
              <input type="checkbox" class="color-toggle" data-type="${type}" ${colorGuide[type] !== false ? 'checked' : ''}>
              <div class="color-swatch" style="background-color: ${bg};"></div>
              <span>${capitalizeType(type)}</span>
            </label>
          `).join('')}
        </div>
      </div>

      <!-- VOCABULARIO -->
      <div class="section">
        <h2>📚 Vocabulario</h2>
        ${content.vocabulary && content.vocabulary.length > 0 ? `
          ${content.vocabulary.map((item) => `
            <div class="item">${item.html || escapeHtml(item.text || item)}</div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- PHRASAL VERBS -->
      <div class="section">
        <h2>🔗 Phrasal Verbs</h2>
        ${content.phrasal_verbs && content.phrasal_verbs.length > 0 ? `
          ${content.phrasal_verbs.map(item => `
            <div class="item">${item.html || escapeHtml(item.text || item)}</div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- VERBOS MODALES -->
      <div class="section">
        <h2>🎯 Verbos Modales</h2>
        ${content.modal_verbs && content.modal_verbs.length > 0 ? `
          ${content.modal_verbs.map(item => `
            <div class="item">${item.html || escapeHtml(item.text || item)}</div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- TIEMPOS VERBALES -->
      <div class="section">
        <h2>⏰ Tiempos Verbales</h2>
        ${content.verb_tenses && content.verb_tenses.length > 0 ? `
          ${content.verb_tenses.map(item => `
            <div class="item">${item.html || escapeHtml(item.text || item)}</div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- GRAMÁTICA -->
      <div class="section">
        <h2>✍️ Gramática</h2>
        ${content.section_titles?.grammar ? `<h3 style="margin:6px 0 12px 0;color:#333;font-size:1.08rem;">${escapeHtml(content.section_titles.grammar)}</h3>` : ''}
        ${content.grammar && content.grammar.length > 0 ? `
          ${content.grammar.map(item => `
            <div class="item">${item.html || escapeHtml(item.text || item)}</div>
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- WORD FAMILY -->
      <div class="section">
        <h2>🌳 Familias de Palabras</h2>
        ${content.word_family && content.word_family.length > 0 ? `
          ${content.word_family.map(item => `
            ${item.preserveLayout ? (item.html || '') : `<div class="item">${item.html || escapeHtml(item.text || item)}</div>`}
          `).join('')}
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- PÁRRAFO -->
      <div class="section">
        <h2>${escapeHtml(content.section_titles?.paragraph || '📖 Párrafo')}</h2>
        ${processedContent.paragraph && processedContent.paragraph.html && processedContent.paragraph.html.trim() ? `
          <div class="item">${processedContent.paragraph.html}</div>
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- CONVERSACIÓN -->
      <div class="section">
        <h2>${escapeHtml(content.section_titles?.conversation || '💬 Conversación')}</h2>
        ${processedContent.conversation && processedContent.conversation.html && processedContent.conversation.html.trim() ? `
          <div class="item">${processedContent.conversation.html}</div>
        ` : `<div class="item" style="color:#999;font-style:italic;">Sin contenido agregado</div>`}
      </div>

      <!-- RECOMENDACIONES -->
      <div class="recommendations">
        <h3>💡 Cómo aprovechar este contenido</h3>
        <ul>
          ${recommendationsText.split('\n').map(line => line.trim()).filter(Boolean).map(line => `<li>${line}</li>`).join('')}
        </ul>
      </div>
    </div>

    <!-- FOOTER -->
    <div class="footer">
      <div class="footer-left">
        <strong>Level:</strong> ${escapeHtml(level)}
      </div>
      <div class="footer-right">
        ${author ? `<small>Autor: ${escapeHtml(author)}</small>` : ''}
        <small>${new Date(generatedAt).toLocaleDateString('es-ES')}</small>
      </div>
    </div>
  </div>

  <script>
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

    // Anti-copia: evitar que se copien los colores
    document.addEventListener("copy", function(e) {
      const selection = window.getSelection();
      const selectedText = selection.toString();
      e.clipboardData.setData("text/plain", selectedText);
      e.clipboardData.setData("text/html", selectedText);
      e.preventDefault();
    });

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
      recommendations.push("Crea párrafos completos usando el estructura presentada");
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
  function generateDynamicSVG(theme, level) {
    // Determinar colores según nivel
    const levelNum = parseInt(level.replace(/[A-Z]/g, '')) || 1;
    const colorSchemes = {
      1: { primary: '#0b5fff', secondary: '#e3f2fd', accent: '#2196F3' }, // A1 - Azul claro
      2: { primary: '#1976d2', secondary: '#e8f5e9', accent: '#4CAF50' }, // A2 - Verde claro
      3: { primary: '#c62828', secondary: '#fce4ec', accent: '#E91E63' }, // B1 - Rojo claro
      4: { primary: '#6f42c1', secondary: '#f3e5f5', accent: '#9C27B0' }, // B2 - Púrpura
      5: { primary: '#0097a7', secondary: '#e0f2f1', accent: '#00BCD4' }, // C1 - Turquesa
      6: { primary: '#f57c00', secondary: '#fff3e0', accent: '#FF9800' }, // C2 - Naranja
      7: { primary: '#d32f2f', secondary: '#ffebee', accent: '#F44336' }  // C3 - Rojo fuerte
    };
    
    const colors = colorSchemes[levelNum] || colorSchemes[1];

    // SVG representativo con elementos educativos
    const svgHTML = `
    <svg width="100%" height="300" viewBox="0 0 800 300" xmlns="http://www.w3.org/2000/svg" style="background: linear-gradient(135deg, ${colors.secondary} 0%, #ffffff 100%);">
      <!-- Fondo decorativo -->
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${colors.primary};stop-opacity:0.1" />
          <stop offset="100%" style="stop-color:${colors.accent};stop-opacity:0.05" />
        </linearGradient>
        <pattern id="dots" x="40" y="40" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="2" fill="${colors.primary}" opacity="0.1"/>
        </pattern>
      </defs>
      
      <!-- Patrón de fondo -->
      <rect width="800" height="300" fill="url(#dots)"/>
      
      <!-- Círculos decorativos -->
      <circle cx="100" cy="80" r="50" fill="${colors.primary}" opacity="0.15"/>
      <circle cx="700" cy="250" r="60" fill="${colors.accent}" opacity="0.12"/>
      
      <!-- Libro (símbolo de aprendizaje) -->
      <g transform="translate(150, 100)">
        <rect x="0" y="10" width="80" height="60" rx="3" fill="none" stroke="${colors.primary}" stroke-width="3"/>
        <line x1="40" y1="10" x2="40" y2="70" stroke="${colors.primary}" stroke-width="2"/>
        <line x1="10" y1="30" x2="70" y2="30" stroke="${colors.accent}" stroke-width="1.5" opacity="0.6"/>
        <line x1="10" y1="45" x2="70" y2="45" stroke="${colors.accent}" stroke-width="1.5" opacity="0.6"/>
      </g>
      
      <!-- Globo terráqueo (idioma global) -->
      <g transform="translate(500, 100)">
        <circle cx="40" cy="40" r="35" fill="none" stroke="${colors.primary}" stroke-width="2.5"/>
        <path d="M 40 5 Q 60 25 60 40 Q 60 55 40 70 Q 20 55 20 40 Q 20 25 40 5" fill="${colors.accent}" opacity="0.3"/>
        <circle cx="40" cy="40" r="30" fill="none" stroke="${colors.primary}" stroke-width="1.5" opacity="0.5"/>
        <!-- Líneas ecuatoriales -->
        <line x1="10" y1="40" x2="70" y2="40" stroke="${colors.primary}" stroke-width="1" opacity="0.4"/>
        <line x1="40" y1="10" x2="40" y2="70" stroke="${colors.primary}" stroke-width="1" opacity="0.4"/>
      </g>
      
      <!-- Mega texto principal -->
      <text x="400" y="200" font-size="32" font-weight="bold" text-anchor="middle" fill="${colors.primary}">
        ${escapeHtml(theme)}
      </text>
      
      <!-- Subtítulo con nivel -->
      <text x="400" y="235" font-size="18" text-anchor="middle" fill="${colors.accent}" opacity="0.8">
        English Level ${level}
      </text>
      
      <!-- Línea decorativa -->
      <line x1="200" y1="250" x2="600" y2="250" stroke="${colors.primary}" stroke-width="2" opacity="0.3"/>
      
      <!-- Créditos generativos -->
      <text x="400" y="285" font-size="12" text-anchor="middle" fill="#999">
        Generated by ChargeLearn • Interactive English Learning
      </text>
    </svg>
    `;

    return svgHTML;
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

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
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

})();
