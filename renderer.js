// renderer.js
// Lógica de autenticación y registro para Electron

window.addEventListener('DOMContentLoaded', async () => {
  const authForm = document.getElementById('authForm');
  const emailInput = document.getElementById('email');
  const errorMsg = document.getElementById('errorMsg');
  const authContainer = document.getElementById('authContainer');
  const contentContainer = document.getElementById('contentContainer');

  // Obtener MAC y config
  const mac = await window.authAPI.getMac();
  let config = await window.authAPI.getAuthConfig();

  // Si no hay config, es primer uso: registrar
  if (!config) {
    authForm.onsubmit = async (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        errorMsg.textContent = 'Correo inválido.';
        errorMsg.classList.remove('hidden');
        return;
      }
      // Guardar config
      await window.authAPI.saveAuthConfig({ email, mac });
      authContainer.classList.add('hidden');
      contentContainer.classList.remove('hidden');
    };
    errorMsg.textContent = 'Primera vez: registra tu correo para proteger el acceso.';
    errorMsg.classList.remove('hidden');
  } else {
    // Validar correo y MAC
    authForm.onsubmit = (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      if (email !== config.email) {
        errorMsg.textContent = 'Correo incorrecto.';
        errorMsg.classList.remove('hidden');
        return;
      }
      if (mac !== config.mac) {
        errorMsg.textContent = 'Esta app solo puede abrirse en la máquina original.';
        errorMsg.classList.remove('hidden');
        return;
      }
      authContainer.classList.add('hidden');
      contentContainer.classList.remove('hidden');
    };
  }
});
