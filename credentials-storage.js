/**
 * API CREDENTIALS STORAGE MODULE
 * Maneja la persistencia de credenciales de usuarios en archivo JSON
 * Permite que las credenciales se guarden y recuperen entre sesiones
 */

const fs = require('fs');
const path = require('path');

const credentialsStorage = {};

// ============================================================
// CONFIGURACIÓN DE ARCHIVOS
// ============================================================
const CREDENTIALS_DIR = path.join(__dirname, 'credentials');
const CREDENTIALS_FILE = path.join(CREDENTIALS_DIR, 'users-credentials.json');

// Crear directorio si no existe
if (!fs.existsSync(CREDENTIALS_DIR)) {
  fs.mkdirSync(CREDENTIALS_DIR, { recursive: true });
  console.log('📁 Directorio de credenciales creado:', CREDENTIALS_DIR);
}

// ============================================================
// CARGAR CREDENCIALES DESDE ARCHIVO
// ============================================================
credentialsStorage.loadCredentials = function() {
  try {
    if (fs.existsSync(CREDENTIALS_FILE)) {
      const data = fs.readFileSync(CREDENTIALS_FILE, 'utf8');
      const credentials = JSON.parse(data);
      console.log('✅ Credenciales cargadas desde:', CREDENTIALS_FILE);
      console.log(`   👥 Usuarios encontrados: ${Object.keys(credentials).length}`);
      return credentials;
    } else {
      console.log('📝 Archivo de credenciales no existe. Creando nuevo...');
      return {};
    }
  } catch (error) {
    console.error('❌ Error al cargar credenciales:', error.message);
    return {};
  }
};

// ============================================================
// GUARDAR CREDENCIALES EN ARCHIVO
// ============================================================
credentialsStorage.saveCredentials = function(credentials) {
  try {
    const jsonData = JSON.stringify(credentials, null, 2);
    fs.writeFileSync(CREDENTIALS_FILE, jsonData, 'utf8');
    console.log('✅ Credenciales guardadas en:', CREDENTIALS_FILE);
    return true;
  } catch (error) {
    console.error('❌ Error al guardar credenciales:', error.message);
    return false;
  }
};

// ============================================================
// AGREGAR CREDENCIAL DE USUARIO
// ============================================================
credentialsStorage.addUserCredential = function(username, credentialData) {
  if (!username || username.trim() === '') {
    throw new Error('❌ Username es requerido');
  }

  const credentials = credentialsStorage.loadCredentials();

  if (credentials[username]) {
    console.warn(`⚠️ Usuario ya existe: ${username}. Se sobrescribirá.`);
  }

  credentials[username] = {
    username: username,
    email: credentialData.email || '',
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
    apiKeys: {
      myMemory: {
        apiKey: credentialData.myMemoryApiKey || null,
        endpoint: credentialData.myMemoryEndpoint || 'https://api.mymemory.translated.net/get'
      },
      languageTool: {
        apiKey: credentialData.languageToolApiKey || null,
        endpoint: credentialData.languageToolEndpoint || 'https://api.languagetool.org/v2/check'
      }
    },
    preferences: {
      maxChunkSize: credentialData.maxChunkSize || 450,
      delayBetweenRequests: credentialData.delayBetweenRequests || 100,
      language: credentialData.language || 'en-US'
    }
  };

  credentialsStorage.saveCredentials(credentials);
  console.log(`✅ Credenciales agregadas para ${username}`);
  return credentials[username];
};

// ============================================================
// OBTENER CREDENCIAL DE USUARIO
// ============================================================
credentialsStorage.getUserCredential = function(username) {
  const credentials = credentialsStorage.loadCredentials();
  
  if (!credentials[username]) {
    throw new Error(`❌ No se encontraron credenciales para: ${username}`);
  }

  return credentials[username];
};

// ============================================================
// ACTUALIZAR API KEY DE USUARIO
// ============================================================
credentialsStorage.updateUserApiKey = function(username, service, apiKey) {
  const credentials = credentialsStorage.loadCredentials();
  
  if (!credentials[username]) {
    throw new Error(`❌ Usuario no encontrado: ${username}`);
  }

  if (!credentials[username].apiKeys[service]) {
    throw new Error(`❌ Servicio no válido: ${service}`);
  }

  credentials[username].apiKeys[service].apiKey = apiKey;
  credentials[username].updated = new Date().toISOString();
  
  credentialsStorage.saveCredentials(credentials);
  console.log(`✅ API key actualizada para ${username} → ${service}`);
  return credentials[username];
};

// ============================================================
// ACTUALIZAR PREFERENCIA DE USUARIO
// ============================================================
credentialsStorage.updateUserPreference = function(username, preference, value) {
  const credentials = credentialsStorage.loadCredentials();
  
  if (!credentials[username]) {
    throw new Error(`❌ Usuario no encontrado: ${username}`);
  }

  if (!credentials[username].preferences.hasOwnProperty(preference)) {
    throw new Error(`❌ Preferencia no válida: ${preference}`);
  }

  credentials[username].preferences[preference] = value;
  credentials[username].updated = new Date().toISOString();
  
  credentialsStorage.saveCredentials(credentials);
  console.log(`✅ Preferencia actualizada para ${username}: ${preference} = ${value}`);
  return credentials[username];
};

// ============================================================
// LISTAR TODOS LOS USUARIOS
// ============================================================
credentialsStorage.listAllUsers = function() {
  const credentials = credentialsStorage.loadCredentials();
  
  return Object.keys(credentials).map(username => ({
    username: username,
    email: credentials[username].email,
    created: credentials[username].created,
    updated: credentials[username].updated,
    hasMyMemoryKey: !!credentials[username].apiKeys.myMemory.apiKey,
    hasLanguageToolKey: !!credentials[username].apiKeys.languageTool.apiKey
  }));
};

// ============================================================
// ELIMINAR USUARIO
// ============================================================
credentialsStorage.deleteUser = function(username) {
  const credentials = credentialsStorage.loadCredentials();
  
  if (!credentials[username]) {
    throw new Error(`❌ Usuario no encontrado: ${username}`);
  }

  delete credentials[username];
  credentialsStorage.saveCredentials(credentials);
  console.log(`✅ Usuario eliminado: ${username}`);
};

// ============================================================
// VERIFICAR SI USUARIO EXISTE
// ============================================================
credentialsStorage.userExists = function(username) {
  const credentials = credentialsStorage.loadCredentials();
  return !!credentials[username];
};

// ============================================================
// OBTENER RUTA DEL ARCHIVO DE CREDENCIALES
// ============================================================
credentialsStorage.getCredentialsFilePath = function() {
  return CREDENTIALS_FILE;
};

// ============================================================
// OBTENER RUTA DEL DIRECTORIO DE CREDENCIALES
// ============================================================
credentialsStorage.getCredentialsDirectory = function() {
  return CREDENTIALS_DIR;
};

// ============================================================
// EXPORT
// ============================================================
module.exports = credentialsStorage;
