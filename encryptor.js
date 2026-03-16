// encryptor.js
// Utilidad para cifrar y descifrar archivos usando CryptoJS
// Permite usar email, machineId y storagePath como clave

// Asegúrate de incluir CryptoJS en tu HTML o proyecto
// Ejemplo: <script src="cryptojs.min.js"></script>

function getMachineId() {
  // Simple fingerprint: userAgent + platform + language
  return [
    navigator.userAgent,
    navigator.platform,
    navigator.language
  ].join('|');
}

function getStoragePath() {
  // Puede ser una ruta elegida por el usuario o localStorage key
  return localStorage.getItem('storagePath') || 'defaultPath';
}

function buildEncryptionKey(email) {
  const machineId = getMachineId();
  const storagePath = getStoragePath();
  // Combina email, machineId y storagePath
  if (typeof CryptoJS === 'undefined') {
    console.error('❌ CryptoJS no está definido. Verifica que cryptojs.min.js esté cargado antes de encryptor.js');
    throw new Error('CryptoJS is not defined');
  }
  return CryptoJS.SHA256(email + '|' + machineId + '|' + storagePath).toString();
}

function encryptContent(content, email) {
  if (typeof CryptoJS === 'undefined') {
    console.error('❌ CryptoJS no está definido. Verifica que cryptojs.min.js esté cargado antes de encryptor.js');
    throw new Error('CryptoJS is not defined');
  }
  const key = buildEncryptionKey(email);
  return CryptoJS.AES.encrypt(content, key).toString();
}

function decryptContent(encrypted, email) {
  if (typeof CryptoJS === 'undefined') {
    console.error('❌ CryptoJS no está definido. Verifica que cryptojs.min.js esté cargado antes de encryptor.js');
    throw new Error('CryptoJS is not defined');
  }
  const key = buildEncryptionKey(email);
  const bytes = CryptoJS.AES.decrypt(encrypted, key);
  return bytes.toString(CryptoJS.enc.Utf8);
}

// Exporta funciones para uso global
window.encryptor = {
  encryptContent,
  decryptContent,
  getMachineId,
  getStoragePath,
  buildEncryptionKey
};
