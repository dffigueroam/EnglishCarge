# 🔐 Sistema de APIs con Autenticación por Usuario

## Descripción General

Se ha implementado un sistema donde **cada usuario tiene sus propias credenciales de API** en lugar de usar credenciales quemadas en el script.

### Cambio Principal:
```javascript
// ANTES: API pública, anónimo
const summaryEN = await translateText(content.summary, 'es', 'en');

// AHORA: Usuario autenticado con credenciales propias
const summaryEN = await translationAPI.translateText(
  'juan_perez',        // ← Username actual
  content.summary, 
  'es', 
  'en'
);
```

---

## 📋 Componentes del Sistema

### 1. **api-config.js** (NUEVO)
Módulo de gestión de usuarios y configuración.

**Responsabilidades:**
- Registrar usuarios con credenciales
- Gestionar sesiones de usuario
- Rastrear uso por usuario
- Almacenar preferencias de API

**Funciones principales:**
```javascript
// Registrar usuario con sus API keys
apiConfig.registerUser('juan_perez', {
  email: 'juan@ejemplo.com',
  myMemoryApiKey: 'clave_juan_123',
  languageToolApiKey: 'clave_juan_456',
  maxChunkSize: 450,
  delayBetweenRequests: 100,
  language: 'en-US'
});

// Iniciar sesión
apiConfig.setCurrentUser('juan_perez');

// Obtener usuario actual
const currentUser = apiConfig.getCurrentUser();

// Ver estadísticas de uso
const stats = apiConfig.getUserStats('juan_perez');

// Actualizar API key
apiConfig.updateUserApiKey('juan_perez', 'myMemory', 'nueva_clave');
```

---

### 2. **api-translation.js** (ACTUALIZADO)
Ahora usa credenciales de usuario.

**Cambio de signature:**
```javascript
// ANTES:
async function translateText(text, langFrom, langTo)

// AHORA:
async function translateText(username, text, langFrom, langTo)
```

**Características:**
- ✅ Usa API key personal del usuario (si existe)
- ✅ Respeta configuración de delay por usuario
- ✅ Registra uso en estadísticas de usuario
- ✅ Logging con identificador de usuario

**Ejemplo:**
```javascript
const translationAPI = require('./api-translation.js');
const apiConfig = require('./api-config.js');

// Registrar usuario
apiConfig.registerUser('maria', {
  email: 'maria@ejemplo.com',
  myMemoryApiKey: 'maria_key_xyz',
  delayBetweenRequests: 150
});

// Usar API con usuario
const translated = await translationAPI.translateText(
  'maria',
  'Hola mundo',
  'es',
  'en'
);

// Verificar uso
const stats = apiConfig.getUserStats('maria');
console.log(stats.stats.translationRequests);  // 1
```

---

### 3. **api-grammar.js** (ACTUALIZADO)
Ahora usa credenciales de usuario.

**Cambio de signature:**
```javascript
// ANTES:
async function checkGrammarWithLanguageTool(text)

// AHORA:
async function checkGrammarWithLanguageTool(username, text)
```

**Características:**
- ✅ Usa API key personal del usuario (si existe)
- ✅ Usa idioma configurado por usuario
- ✅ Registra uso en estadísticas
- ✅ Incluye timestamp y username en respuesta

**Ejemplo:**
```javascript
const grammarAPI = require('./api-grammar.js');
const apiConfig = require('./api-config.js');

// Registrar usuario
apiConfig.registerUser('carlos', {
  email: 'carlos@ejemplo.com',
  languageToolApiKey: 'carlos_key_abc',
  language: 'en-US'
});

// Usar API con usuario
const errors = await grammarAPI.checkGrammarWithLanguageTool(
  'carlos',
  'She have a cat'
);

// Respuesta incluye username y timestamp
errors.forEach(err => {
  console.log(err.username);     // "carlos"
  console.log(err.timestamp);    // "2024-03-05T10:30:00Z"
});
```

---

### 4. **exporter.js** (ACTUALIZADO)
Ahora importa apiConfig y la usa para llamadas de API.

**Cambios:**
- Importa `api-config.js`
- Intenta usar usuario actual en sesión
- Crea usuario anónimo temporal si no hay sesión activa
- Pasa username a todas las llamadas de API

```javascript
// Importa config
const apiConfig = require('./api-config.js');

// Obtiene usuario actual
const currentUser = apiConfig.getCurrentUsername();

// Llama a API con usuario
const summaryEN = await translationAPI.translateText(
  apiConfig.getCurrentUsername(),
  content.summary,
  'es',
  'en'
);
```

---

## 🎯 Workflow Típico

### Escenario 1: Usuario Registrado y en Sesión

```javascript
// 1. Registrar usuario (ejecutarse una sola vez)
apiConfig.registerUser('alice', {
  email: 'alice@empresa.com',
  myMemoryApiKey: 'alice_mymemory_key',
  languageToolApiKey: 'alice_languagetool_key',
  delayBetweenRequests: 120
});

// 2. Iniciar sesión (antes de usar APIs)
apiConfig.setCurrentUser('alice');

// 3. Usar exporter (usa usuario automáticamente)
window.exportContent({ formatType: 'html' });
  // ↓ Internamente llama:
  // await translationAPI.translateText('alice', ...)

// 4. Ver estadísticas
console.log(apiConfig.getUserStats('alice'));
// Output:
// {
//   username: "alice",
//   email: "alice@empresa.com",
//   created: "2024-03-05T10:00:00Z",
//   stats: {
//     translationRequests: 1,
//     grammarRequests: 0,
//     totalCharactersTranslated: 500,
//     lastUsed: "2024-03-05T10:05:00Z"
//   }
// }
```

### Escenario 2: Usuario Sin Credenciales (API Pública)

```javascript
// 1. Registrar sin API keys
apiConfig.registerUser('bob', {
  email: 'bob@empresa.com',
  // No proporciona myMemoryApiKey ni languageToolApiKey
});

// 2. Iniciar sesión
apiConfig.setCurrentUser('bob');

// 3. Usar APIs públicas (gratis, con límites)
window.exportContent({ formatType: 'html' });
  // Usa endpoints públicos sin autenticación
  // Sujeto a rate limiting público
```

### Escenario 3: Sin Sesión Activa (Fallback)

```javascript
// 1. Se llama a exportContent sin usuario en sesión
window.exportContent({ formatType: 'html' });
  // exporter.js detecta que no hay usuario
  // ↓ Crea usuario temporal anónimo
  // apiConfig.registerUser('anonimo_1709630400000', { email: 'anonimo@local' })
  // apiConfig.setCurrentUser('anonimo_1709630400000')
  // ↓ Continúa con API pública
```

---

## 👥 Gestión de Usuarios

### Registrar Usuario

```javascript
apiConfig.registerUser('username', {
  email: 'user@ejemplo.com',
  
  // Credenciales opcionales
  myMemoryApiKey: 'api_key_mymemory',
  myMemoryEndpoint: 'https://api.mymemory.translated.net/get',
  
  languageToolApiKey: 'api_key_languagetool',
  languageToolEndpoint: 'https://api.languagetool.org/v2/check',
  
  // Configuración de preferencias
  maxChunkSize: 450,              // Máximo caracteres por chunk
  delayBetweenRequests: 100,      // Milisegundos entre requests
  language: 'en-US'               // Idioma para validación
});
```

### Listar Todos los Usuarios

```javascript
const users = apiConfig.listAllUsers();
users.forEach(user => {
  console.log(`${user.username} (${user.email})`);
  console.log(`  Traducciones: ${user.stats.translationRequests}`);
  console.log(`  Validaciones: ${user.stats.grammarRequests}`);
  console.log(`  Caracteres: ${user.stats.totalCharactersTranslated}`);
});
```

### Ver Estadísticas de Usuario

```javascript
const stats = apiConfig.getUserStats('juan_perez');
// Output:
// {
//   username: "juan_perez",
//   email: "juan@ejemplo.com",
//   created: "2024-03-05T10:00:00Z",
//   stats: {
//     translationRequests: 5,
//     grammarRequests: 3,
//     totalCharactersTranslated: 2500,
//     lastUsed: "2024-03-05T10:15:00Z"
//   }
// }
```

### Actualizar API Key de Usuario

```javascript
apiConfig.updateUserApiKey('juan_perez', 'myMemory', 'nueva_clave_123');
```

### Actualizar Preferencia de Usuario

```javascript
apiConfig.updateUserPreference('juan_perez', 'delayBetweenRequests', 200);
apiConfig.updateUserPreference('juan_perez', 'maxChunkSize', 500);
apiConfig.updateUserPreference('juan_perez', 'language', 'es-ES');
```

### Eliminar Usuario

```javascript
apiConfig.deleteUser('juan_perez');
```

---

## 📊 Rastreo y Auditoría

Cada llamada a API se registra automáticamente:

```javascript
// Cuando se llama translationAPI.translateText('alice', text, ...)
apiConfig.updateUserStats('alice', 'translation', 1);
apiConfig.updateUserStats('alice', 'totalCharacters', text.length);

// Cuando se llama grammarAPI.checkGrammarWithLanguageTool('bob', text)
apiConfig.updateUserStats('bob', 'grammar', 1);
```

**Estadísticas disponibles:**
- `translationRequests`: Número de solicitudes de traducción
- `grammarRequests`: Número de validaciones gramaticales
- `totalCharactersTranslated`: Total de caracteres procesados
- `lastUsed`: Último timestamp de uso

---

## 🔑 Seguridad de Credenciales

### ⚠️ Importante:
- **NO guardes API keys en el código fuente**
- **NO subas api-config.js con credenciales reales a GitHub**
- Usa variables de entorno (process.env) para credenciales sensibles

### Mejor práctica:

```javascript
// MALO: Credenciales hardcodeadas
apiConfig.updateUserApiKey('juan_perez', 'myMemory', 'abc123def456');

// BUENO: Usar variables de entorno
apiConfig.updateUserApiKey(
  'juan_perez', 
  'myMemory', 
  process.env.JUAN_MYMEMORY_KEY
);

// ÓPTIMO: Archivo .env (no en git)
// .env
// JUAN_MYMEMORY_KEY=abc123def456
```

---

## 📁 Estructura de Archivos

```
c:\EnglishCarge\
├── api-config.js              ← Gestión de usuarios (NUEVO)
├── api-translation.js         ← Traducción con usuario (ACTUALIZADO)
├── api-grammar.js             ← Gramática con usuario (ACTUALIZADO)
├── exporter.js                ← Usa apiConfig (ACTUALIZADO)
├── ejemplo-uso-apis.js        ← Ejemplo de uso (NUEVO)
└── USUARIOS_AUTENTICACION.md  ← Este documento
```

---

## ✅ Validación y Testing

```bash
# Verificar sintaxis
node --check api-config.js
node --check api-translation.js
node --check api-grammar.js

# Ejecutar ejemplo
node ejemplo-uso-apis.js

# Probar módulos
node -e "
const apiConfig = require('./api-config.js');
apiConfig.registerUser('test', { email: 'test@local' });
console.log(apiConfig.listAllUsers());
"
```

---

## 🎓 Próximos Pasos

### Fase 2: Persistencia
- Guardar usuarios en base de datos
- Guardar estadísticas en base de datos
- Recuperar sesiones al reiniciar

### Fase 3: Seguridad
- Hash de API keys
- Encriptación de credenciales
- System de permisos (admin, user, guest)

### Fase 4: Dashboard
- Panel web de administración
- Vista de estadísticas por usuario
- Gestión de API keys desde web

### Fase 5: Auditoría
- Logs detallados por usuario
- Export de reportes
- Alertas de uso anormal

---

## 📞 Referencia de Funciones

| Función | Parámetros | Retorna | Descripción |
|---------|-----------|---------|------------|
| `registerUser()` | username, config | user object | Registra nuevo usuario |
| `getUser()` | username | user object | Obtiene datos del usuario |
| `setCurrentUser()` | username | user object | Inicia sesión |
| `getCurrentUser()` | - | user object | Usuario en sesión actual |
| `getCurrentUsername()` | - | string | Username en sesión |
| `logout()` | - | void | Cierra sesión |
| `updateUserApiKey()` | username, service, key | user object | Actualiza API key |
| `updateUserPreference()` | username, preference, value | user object | Actualiza preferencia |
| `getUserStats()` | username | stats object | Estadísticas de usuario |
| `updateUserStats()` | username, type, value | stats | Actualiza estadísticas |
| `listAllUsers()` | - | array | Lista todo usuarios |
| `deleteUser()` | username | void | Elimina usuario |
| `validateUserSession()` | username | {valid, error} | Valida sesión |

---

**Versión:** 1.0  
**Actualizado:** 2024-03-05  
**Status:** ✅ Implementado

