/**
 * API CONFIGURATION MODULE
 * Configuración de credenciales de API por usuario
 * Cada usuario debe configurar sus propias API keys
 * 
 * Las credenciales se guardan en: credentials/users-credentials.json
 */

const credentialsStorage = require('./credentials-storage.js');

const apiConfig = {};

/**
 * Estructura de usuario:
 * {
 *   username: "usuario",
 *   email: "usuario@ejemplo.com",
 *   apiKeys: {
 *     myMemory: { key: "opcional", endpoint: "https://..." },
 *     languageTool: { apiKey: "opcional", endpoint: "https://..." }
 *   },
 *   preferences: {
 *     maxChunkSize: 450,
 *     delayBetweenRequests: 100
 *   }
 * }
 */

// ============================================================
// ALMACENAMIENTO DE USUARIOS (en memoria para sesión actual)
// ============================================================
const users = {};

apiConfig.registerUser = function(username, config) {
  if (!username || username.trim() === '') {
    throw new Error('❌ Username es requerido');
  }

  if (users[username]) {
    throw new Error('❌ Usuario ya registrado en sesión actual: ' + username);
  }

  // Crear usuario en memoria (sesión actual)
  const userData = {
    username: username,
    email: config.email || '',
    created: new Date().toISOString(),
    apiKeys: {
      myMemory: {
        apiKey: config.myMemoryApiKey || null,
        endpoint: config.myMemoryEndpoint || 'https://api.mymemory.translated.net/get'
      },
      languageTool: {
        apiKey: config.languageToolApiKey || null,
        endpoint: config.languageToolEndpoint || 'https://api.languagetool.org/v2/check'
      }
    },
    preferences: {
      maxChunkSize: config.maxChunkSize || 450,
      delayBetweenRequests: config.delayBetweenRequests || 100,
      language: config.language || 'en-US'
    },
    usageStats: {
      translationRequests: 0,
      grammarRequests: 0,
      totalCharactersTranslated: 0,
      lastUsed: null
    }
  };

  users[username] = userData;

  // TAMBIÉN guardar en archivo para persistencia
  try {
    credentialsStorage.addUserCredential(username, config);
  } catch (error) {
    console.warn(`⚠️ No se guardaron credenciales en archivo: ${error.message}`);
  }

  console.log('✅ Usuario registrado en sesión:', username);
  return userData;
};

apiConfig.getUser = function(username) {
  if (!users[username]) {
    throw new Error('❌ Usuario no encontrado: ' + username);
  }
  return users[username];
};

apiConfig.updateUserApiKey = function(username, service, apiKey) {
  const user = apiConfig.getUser(username);
  
  if (!user.apiKeys[service]) {
    throw new Error('❌ Servicio no válido: ' + service);
  }

  user.apiKeys[service].apiKey = apiKey;
  
  // Guardar cambio en archivo
  try {
    credentialsStorage.updateUserApiKey(username, service, apiKey);
  } catch (error) {
    console.warn(`⚠️ No se guardó en archivo: ${error.message}`);
  }
  
  console.log(`✅ API key actualizada para ${username} en ${service}`);
  return user;
};

apiConfig.updateUserPreference = function(username, preference, value) {
  const user = apiConfig.getUser(username);
  
  if (!user.preferences.hasOwnProperty(preference)) {
    throw new Error('❌ Preferencia no válida: ' + preference);
  }

  user.preferences[preference] = value;
  
  // Guardar cambio en archivo
  try {
    credentialsStorage.updateUserPreference(username, preference, value);
  } catch (error) {
    console.warn(`⚠️ No se guardó en archivo: ${error.message}`);
  }
  
  console.log(`✅ Preferencia actualizada para ${username}: ${preference} = ${value}`);
  return user;
};

apiConfig.getUserStats = function(username) {
  const user = apiConfig.getUser(username);
  return {
    username: user.username,
    email: user.email,
    created: user.created,
    stats: user.usageStats
  };
};

apiConfig.updateUserStats = function(username, type, value = 1) {
  const user = apiConfig.getUser(username);
  
  if (type === 'translation') {
    user.usageStats.translationRequests += value;
  } else if (type === 'grammar') {
    user.usageStats.grammarRequests += value;
  } else if (type === 'totalCharacters') {
    user.usageStats.totalCharactersTranslated += value;
  }
  
  user.usageStats.lastUsed = new Date().toISOString();
  return user.usageStats;
};

apiConfig.listAllUsers = function() {
  return Object.keys(users).map(username => ({
    username: username,
    email: users[username].email,
    created: users[username].created,
    stats: users[username].usageStats,
    hasSavedCredentials: credentialsStorage.userExists(username)
  }));
};

apiConfig.deleteUser = function(username) {
  if (!users[username]) {
    throw new Error('❌ Usuario no encontrado: ' + username);
  }
  delete users[username];
  console.log('✅ Usuario eliminado:', username);
};

// ============================================================
// CARGAR CREDENCIALES DESDE ARCHIVO
// ============================================================
apiConfig.loadSavedCredentials = function(username) {
  try {
    const credential = credentialsStorage.getUserCredential(username);
    
    // Cargar en memoria
    users[username] = {
      username: credential.username,
      email: credential.email,
      created: credential.created,
      apiKeys: credential.apiKeys,
      preferences: credential.preferences,
      usageStats: {
        translationRequests: 0,
        grammarRequests: 0,
        totalCharactersTranslated: 0,
        lastUsed: null
      }
    };
    
    console.log(`✅ Credenciales cargadas desde archivo para: ${username}`);
    return users[username];
  } catch (error) {
    console.error(`❌ Error al cargar credenciales: ${error.message}`);
    throw error;
  }
};

// ============================================================
// CARGAR TODOS LOS USUARIOS GUARDADOS
// ============================================================
apiConfig.loadAllSavedUsers = function() {
  const savedUsers = credentialsStorage.listAllUsers();
  
  savedUsers.forEach(userData => {
    try {
      apiConfig.loadSavedCredentials(userData.username);
    } catch (error) {
      console.warn(`⚠️ No se pudo cargar usuario ${userData.username}: ${error.message}`);
    }
  });
  
  console.log(`✅ Cargados ${Object.keys(users).length} usuarios desde archivo`);
  return Object.keys(users);
};

// SESSION MANAGEMENT
// ============================================================
let currentUser = null;

apiConfig.setCurrentUser = function(username) {
  const user = apiConfig.getUser(username);
  currentUser = username;
  console.log('👤 Sesión iniciada para:', username);
  return user;
};

apiConfig.getCurrentUser = function() {
  if (!currentUser) {
    throw new Error('❌ No hay usuario en sesión activa');
  }
  return users[currentUser];
};

apiConfig.getCurrentUsername = function() {
  return currentUser;
};

apiConfig.logout = function() {
  if (currentUser) {
    console.log('👤 Sesión cerrada para:', currentUser);
  }
  currentUser = null;
};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
apiConfig.validateUserSession = function(username) {
  if (!username) {
    return { valid: false, error: '❌ Username requerido' };
  }
  
  if (!users[username]) {
    return { valid: false, error: '❌ Usuario no encontrado: ' + username };
  }

  const user = users[username];
  
  if (!user.apiKeys.myMemory.apiKey && !user.apiKeys.myMemory.endpoint) {
    return { valid: false, error: '⚠️ Configuración incompleta para MyMemory' };
  }

  return { valid: true, user: user };
};

apiConfig.getTimeoutConfig = function(username) {
  const user = apiConfig.getUser(username);
  return {
    maxChunkSize: user.preferences.maxChunkSize,
    delayBetweenRequests: user.preferences.delayBetweenRequests
  };
};

// ============================================================
// ACCESO A CREDENCIALES GUARDADAS
// ============================================================
apiConfig.getCredentialsFilePath = function() {
  return credentialsStorage.getCredentialsFilePath();
};

apiConfig.listSavedUsers = function() {
  return credentialsStorage.listAllUsers();
};

// ============================================================
// EXPORT
// ============================================================
module.exports = apiConfig;
