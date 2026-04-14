// renderer.js
// Lógica de autenticación y registro para Electron

window.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="setup-container">
      <h2>Protector de Contenido HTML</h2>
      <form id="protectForm">
        <label>Archivo HTML a proteger:</label><br>
        <input type="text" id="htmlFilePath" placeholder="Selecciona un archivo..." readonly required style="background:#eee;cursor:pointer;">
        <button type="button" id="selectHtmlBtn" style="margin-bottom:16px;">Seleccionar archivo</button><br>
        <label>Nombre del cliente:</label><br>
        <input type="text" id="clientName" required><br><br>
        <label>Correo del cliente:</label><br>
        <input type="email" id="clientEmail" required><br><br>
        <button type="submit">Proteger y generar paquete</button>
      </form>
      <div id="protectMsg" class="hidden"></div>
      <div id="cardsContainer" style="margin-top:32px;"></div>
    </div>
  `;

  const protectForm = document.getElementById('protectForm');
  const htmlFilePathInput = document.getElementById('htmlFilePath');
  const selectHtmlBtn = document.getElementById('selectHtmlBtn');
  const clientNameInput = document.getElementById('clientName');
  const clientEmailInput = document.getElementById('clientEmail');
  const protectMsg = document.getElementById('protectMsg');
  const cardsContainer = document.getElementById('cardsContainer');
  let selectedHtmlPath = '';

  // Cargar y mostrar los JSON de Cards
  async function loadCards() {
    const cards = await window.authAPI.getCardsJson();
    if (!cards.length) {
      cardsContainer.innerHTML = '<em>No hay tarjetas (JSON) en la carpeta Cards.</em>';
      return;
    }
    cardsContainer.innerHTML = '<h3>Tarjetas encontradas:</h3>' +
      cards.map(card => `<div style="border:1px solid #ccc;padding:10px;margin-bottom:10px;"><b>${card.file}</b><pre style="white-space:pre-wrap;">${JSON.stringify(card.data, null, 2)}</pre></div>`).join('');
  }
  loadCards();

  selectHtmlBtn.onclick = async (e) => {
    e.preventDefault();
    const filePath = await window.authAPI.selectHtmlFile();
    if (filePath) {
      selectedHtmlPath = filePath;
      htmlFilePathInput.value = filePath;
      protectMsg.classList.add('hidden');
    }
  };

  protectForm.onsubmit = async (e) => {
    e.preventDefault();
    const clientName = clientNameInput.value.trim();
    const clientEmail = clientEmailInput.value.trim();
    if (!selectedHtmlPath) {
      protectMsg.textContent = 'Selecciona un archivo HTML.';
      protectMsg.classList.remove('hidden');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(clientEmail)) {
      protectMsg.textContent = 'Correo inválido.';
      protectMsg.classList.remove('hidden');
      return;
    }
    protectMsg.textContent = 'Procesando...';
    protectMsg.classList.remove('hidden');

    const result = await window.authAPI.protectAndGenerate(selectedHtmlPath, clientName, clientEmail);
    if (result.success) {
      protectMsg.textContent = `¡Paquete protegido generado en: ${result.outDir}!\nEntrega al cliente el archivo: ${result.htmlName}`;
      protectMsg.classList.remove('hidden');
    } else {
      protectMsg.textContent = 'Error: ' + result.error;
      protectMsg.classList.remove('hidden');
    }
  };
});
