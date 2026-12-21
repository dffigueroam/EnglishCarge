
function renderSurveyIndex(recipientName, recipientEmail) {
  return (
    '<div class="section">' +
    '<h2 style="color:#0b5fff; margin-top:0;">⭐ Evaluación de Experiencia</h2>' +
    '<div id="surveyContainer" style="display:flex; flex-direction:column; gap:15px;">' +
      '<div class="survey-item">' +
        '<label>1. ¿Cómo funcionó la activación del archivo (20%)</label>' +
        '<div class="stars" data-weight="0.20" data-id="q1">' +
          '<span data-v="1">☆</span><span data-v="2">☆</span><span data-v="3">☆</span><span data-v="4">☆</span><span data-v="5">☆</span>' +
        '</div>' +
      '</div>' +
      '<div class="survey-item">' +
        '<label>2. ¿Fue útil el contenido textual (35%)</label>' +
        '<div class="stars" data-weight="0.35" data-id="q2">' +
          '<span data-v="1">☆</span><span data-v="2">☆</span><span data-v="3">☆</span><span data-v="4">☆</span><span data-v="5">☆</span>' +
        '</div>' +
      '</div>' +
      '<div class="survey-item">' +
        '<label>3. ¿Cuánto aumentó el aprendizaje con las Interacciones (Audio, Escritura, Imágenes) (25%)</label>' +
        '<div class="stars" data-weight="0.25" data-id="q3">' +
          '<span data-v="1">☆</span><span data-v="2">☆</span><span data-v="3">☆</span><span data-v="4">☆</span><span data-v="5">☆</span>' +
        '</div>' +
      '</div>' +
      '<div class="survey-item">' +
        '<label>4. ¿Cómo fue el rendimiento del contenido (20%)</label>' +
        '<div class="stars" data-weight="0.20" data-id="q4">' +
          '<span data-v="1">☆</span><span data-v="2">☆</span><span data-v="3">☆</span><span data-v="4">☆</span><span data-v="5">☆</span>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div style="margin-top:20px; padding:10px; background:#fff; border-radius:8px; border:1px solid #ddd; display:flex; align-items:center; justify-content:space-between; gap:8px;">' +
      '<div style="display:flex; align-items:center; gap:8px;">' +
        '<span style="font-weight:normal; font-size:0.92rem; color:#555;">Puntaje Total Ponderado: </span>' +
        '<span id="totalScore" style="font-size:1.5rem; color:#0b5fff; font-weight:800;">0.0</span>' +
      '</div>' +
      '<label style="display:flex; align-items:center; gap:6px; font-size:0.9rem; cursor:pointer; margin-bottom:0;">' +
        '<input type="checkbox" id="authCheck"> Autorizo el envío' +
      '</label>' +
    '</div>' +
    '<div style="margin-top:8px;">' +
      '<button id="gmailBtn" disabled>✉️ Enviar vía Gmail</button>' +
      '<div style="font-size:0.88rem; color:#555; margin-top:4px;">' +
        'Al hacer clic serás direccionado a tu correo personal.<br>' +
        'Deberás dar un clic en <b>Enviar</b> cuando aparezca la ventana de Gmail con el correo construido totalmente.' +
      '</div>' +
    '</div>' +
    '<div style="margin-top:10px;font-size:0.92em;color:#888;">' +
      'El correo de origen será: <strong>' + recipientEmail + '</strong><br>' +
      'El destinatario siempre será: <strong>' + recipientName + '</strong>' +
    '</div>' +
    '</div>' +
    '<script>' +
    'document.addEventListener("DOMContentLoaded", function() {' +
      'var ratings = { q1: 0, q2: 0, q3: 0, q4: 0 };' +
      'var weights = { q1: 0.20, q2: 0.35, q3: 0.25, q4: 0.20 };' +
      'Array.prototype.forEach.call(document.querySelectorAll(".stars span"), function(star) {' +
        'star.addEventListener("click", function() {' +
          'var container = this.parentElement;' +
          'var qId = container.getAttribute("data-id");' +
          'var value = parseInt(this.getAttribute("data-v"));' +
          'ratings[qId] = value;' +
          'Array.prototype.forEach.call(container.children, function(s) {' +
            's.textContent = parseInt(s.getAttribute("data-v")) <= value ? "★" : "☆";' +
            's.classList.toggle("active", parseInt(s.getAttribute("data-v")) <= value);' +
          '});' +
          'calculateTotal();' +
        '});' +
      '});' +
      'function calculateTotal() {' +
        'var total = 0;' +
        'for (var key in ratings) {' +
          'total += ratings[key] * weights[key];' +
        '}' +
        'document.getElementById("totalScore").textContent = total.toFixed(2);' +
      '}' +
      'var check = document.getElementById("authCheck");' +
      'var btn = document.getElementById("gmailBtn");' +
      'check.addEventListener("change", function() {' +
        'btn.disabled = !check.checked;' +
        'btn.style.cursor = check.checked ? "pointer" : "not-allowed";' +
        'btn.style.opacity = check.checked ? "1" : "0.6";' +
      '});' +
      'btn.addEventListener("click", function() {' +
        'var tema = document.getElementById("themeTitle").value || "Sin_Titulo";' +
        'var total = document.getElementById("totalScore").textContent;' +
        'var autor = document.getElementById("author").value || "Anonimo";' +
        'var email = "dffigueroam@gmail.com";' +
        'var subject = "Calificación: " + tema;' +
        'var body = "RESUMEN DE EVALUACIÓN\n";' +
        'body += "Tema: " + tema + "\n\n";' +
        'body += "⭐ 1. Activación (20%): " + ratings.q1 + " estrellas\n";' +
        'body += "⭐ 2. Contenido (35%): " + ratings.q2 + " estrellas\n";' +
        'body += "⭐ 3. Interacciones (25%): " + ratings.q3 + " estrellas\n";' +
        'body += "⭐ 4. Rendimiento (20%): " + ratings.q4 + " estrellas\n";' +
        'body += "\nPuntaje Total: " + total + "\n";' +
        'body += "Autor: " + autor + "\n";' +
        'body += "Correo de origen: " + recipientEmail + "\n";' +
        'body += "Destinatario: " + recipientName + "\n";' +
        'var gmailUrl = "https://mail.google.com/mail/?view=cm&fs=1&to=" + email + "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);' +
        'window.open(gmailUrl, "_blank");' +
      '});' +
    '});' +
    '</script>'
  );
}

// Exportación para Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = renderSurveyIndex;
}
// Hacer disponible en navegador
if (typeof window !== 'undefined' && !window.renderSurveyIndex) window.renderSurveyIndex = renderSurveyIndex;
