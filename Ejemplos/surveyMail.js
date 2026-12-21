document.addEventListener('DOMContentLoaded', () => {
  const ratings = { q1: 0, q2: 0, q3: 0, q4: 0 };
  const weights = { q1: 0.20, q2: 0.35, q3: 0.25, q4: 0.20 };

  // Manejo de Estrellas
  document.querySelectorAll('.stars span').forEach(star => {
    star.addEventListener('click', function() {
      const container = this.parentElement;
      const qId = container.getAttribute('data-id');
      const value = parseInt(this.getAttribute('data-v'));
      
      ratings[qId] = value;
      
      // Visualizar estrellas
      Array.from(container.children).forEach(s => {
        s.textContent = s.getAttribute('data-v') <= value ? '★' : '☆';
        s.classList.toggle('active', s.getAttribute('data-v') <= value);
      });

      calculateTotal();
    });
  });

  function calculateTotal() {
    let total = 0;
    for (let key in ratings) {
      total += ratings[key] * weights[key];
    }
    document.getElementById('totalScore').textContent = total.toFixed(2);
  }

  // Checkbox de Autorización
  const check = document.getElementById('authCheck');
  const btn = document.getElementById('gmailBtn');
  check.addEventListener('change', () => {
    btn.disabled = !check.checked;
    btn.style.cursor = check.checked ? 'pointer' : 'not-allowed';
    btn.style.opacity = check.checked ? '1' : '0.6';
  });

  // Envío Gmail
  btn.addEventListener('click', () => {
    const tema = document.getElementById('themeTitle').value || "Sin_Titulo";
    const total = document.getElementById('totalScore').textContent;
    const email = "dffigueroam@gmail.com";
    const subject = `Calificación: ${tema}`;
    const author = document.getElementById('author').value || "Anonimo";
    let body = `RESUMEN DE EVALUACIÓN\n`;
    body += `Tema: ${tema}\n\n`;
    body += `⭐ 1. Activación (20%): ${ratings.q1} estrellas\n`;
    body += `⭐ 2. Contenido (35%): ${ratings.q2} estrellas\n`;
    body += `⭐ 3. Interacciones (25%): ${ratings.q3} estrellas\n`;
    body += `⭐ 4. Rendimiento (20%): ${ratings.q4} estrellas\n`;
    body += `\nPUNTUACIÓN TOTAL: ${total} / 5.0\n`;
    body += `Autor: ${author}`;
    body = encodeURIComponent(body);

    // Abrir Gmail web con el correo prellenado
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${encodeURIComponent(subject)}&body=${body}`;
    window.open(gmailUrl, '_blank');
  });
});
