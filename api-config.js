/**
 * API CONFIGURATION MODULE
 * Configuración de credenciales de API por usuario
 * Cada usuario debe configurar sus propias API keys
 */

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
// ALMACENAMIENTO DE USUARIOS (en memoria o localStorage)
// ============================================================
const users = {};

apiConfig.registerUser = function(username, config) {
  if (!username || username.trim() === '') {
    throw new Error('❌ Username es requerido');
  }

  if (users[username]) {
    throw new Error('❌ Usuario ya registrado: ' + username);
  }

  users[username] = {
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

  console.log('✅ Usuario registrado:', username);
  return users[username];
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
  console.log(`✅ API key actualizada para ${username} en ${service}`);
  return user;
};

apiConfig.updateUserPreference = function(username, preference, value) {
  const user = apiConfig.getUser(username);
  
  if (!user.preferences.hasOwnProperty(preference)) {
    throw new Error('❌ Preferencia no válida: ' + preference);
  }

  user.preferences[preference] = value;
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
    stats: users[username].usageStats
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
// EXPORT
// ============================================================
module.exports = apiConfig;
