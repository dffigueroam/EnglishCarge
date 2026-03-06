# 📁 ¿Dónde se Guardan las Credenciales de API?

## Respuesta Directa

**Las credenciales se guardan automáticamente en:**
```
credentials/users-credentials.json
```

Este archivo se crea automáticamente en el mismo directorio que `exporter.js`.

---

## 🔄 Flujo de Trabajo Completo

### 1️⃣ Cuando el Usuario Registra sus Credenciales (Primera Vez)

```javascript
// Usuario registra sus API keys
apiConfig.registerUser('juan_perez', {
  email: 'juan@ejemplo.com',
  myMemoryApiKey: 'su_clave_aqui',
  languageToolApiKey: 'otra_clave',
  maxChunkSize: 450,
  delayBetweenRequests: 100
});

// ✅ RESULTADO: 
// Se crea automáticamente: credentials/users-credentials.json
```

### 2️⃣ Dentro del Archivo guardado

El archivo `credentials/users-credentials.json` se ve así:

```json
{
  "juan_perez": {
    "username": "juan_perez",
    "email": "juan@ejemplo.com",
    "created": "2026-03-06T00:05:06Z",
    "updated": "2026-03-06T00:05:06Z",
    "apiKeys": {
      "myMemory": {
        "apiKey": "su_clave_aqui",
        "endpoint": "https://api.mymemory.translated.net/get"
      },
      "languageTool": {
        "apiKey": "otra_clave",
        "endpoint": "https://api.languagetool.org/v2/check"
      }
    },
    "preferences": {
      "maxChunkSize": 450,
      "delayBetweenRequests": 100,
      "language": "en-US"
    }
  }
}
```

### 3️⃣ Cuando el Usuario Abre la Aplicación Nuevamente

```javascript
// Al iniciar, cargar todas las credenciales guardadas
apiConfig.loadAllSavedUsers();

// ✅ RESULTADO:
// Carga automáticamente: credentials/users-credentials.json
// Todos los usuarios están disponibles

// Luego el usuario inicia sesión
apiConfig.setCurrentUser('juan_perez');

// ✅ Sus credenciales están lista para usar
```

### 4️⃣ Cuando se Exporta Contenido (exporter.js)

```javascript
// El exporter obtiene el usuario actual
const currentUser = apiConfig.getCurrentUsername();

// Usa las credenciales guardadas para las APIs
await translationAPI.translateText(
  currentUser,
  'Hola mundo',
  'es',
  'en'
);

// ✅ Las credenciales vienen del archivo credentials/users-credentials.json
```

---

## 📊 Estructura de Carpetas

```
c:\EnglishCarge\
├── exporter.js                    (Usa credenciales)
├── api-config.js                  (Gestiona usuarios)
├── credentials-storage.js         (Lee/escribe archivo)
├── api-translation.js             (Usa credenciales)
├── api-grammar.js                 (Usa credenciales)
├── ejemplo-flujo-credenciales.js
│
└── credentials/                   📁 CARPETA NUEVA
    └── users-credentials.json     📄 ARCHIVO NUEVO
        (Contiene todas las credenciales guardadas)
```

---

## 🔑 ¿Cómo Agregar Credenciales?

### Opción 1: Desde el Código (Desarrollo)

```javascript
const apiConfig = require('./api-config.js');

// Registrar usuario CON credenciales
apiConfig.registerUser('mi_usuario', {
  email: 'yo@empresa.com',
  myMemoryApiKey: 'mi_api_key_12345',
  languageToolApiKey: 'mi_api_key_67890',
  maxChunkSize: 450,
  delayBetweenRequests: 100
});

// ✅ Se guarda automáticamente en credentials/users-credentials.json
```

### Opción 2: Actualizar Credenciales Posteriormente

```javascript
// Cambiar API key después de registrar
apiConfig.updateUserApiKey('mi_usuario', 'myMemory', 'nueva_clave_xyz');

// ✅ Se actualiza automáticamente en el archivo
```

### Opción 3: Editar Directamente el Archivo

Puedes editar `credentials/users-credentials.json` directamente:

```json
{
  "mi_usuario": {
    "username": "mi_usuario",
    "email": "yo@empresa.com",
    "apiKeys": {
      "myMemory": {
        "apiKey": "nueva_clave_que_edes_pegar_aqui"
      }
    }
  }
}
```

---

## ⚠️ IMPORTANTE: Seguridad

### ❌ NO hagas esto:

1. **NO subas `credentials/` a GitHub**
   ```bash
   # El archivo está en .gitignore automáticamente
   # Pero verifica que no esté en git historico
   git ls-files credentials/
   ```

2. **NO guardes credenciales en el código**
   ```javascript
   // ❌ MAL
   myMemoryApiKey: 'abc123def456'  // Hardcodeado
   
   // ✅ BIEN (desde archivo o variable de entorno)
   myMemoryApiKey: process.env.MY_MEMORY_KEY
   ```

3. **NO ignores el archivo .gitignore**
   ```
   credentials/                    # ← Protegido
   users-credentials.json          # ← Protegido
   ```

### ✅ SÍ haz esto:

```bash
# Verifica que .gitignore está actualizado
cat .gitignore | grep credentials

# Output debe incluir:
# credentials/
# **/users-credentials.json
```

---

## 🔄 Workflow Típico del Usuario

### Primera Sesión (Nuevos Usuarios)

```
1. Abrir aplicación
   ↓
2. Registrar usuario: apiConfig.registerUser('alice', {...})
   ↓
3. Credenciales SE GUARDAN AUTOMÁTICAMENTE
   ↓
4. Archivo creado: credentials/users-credentials.json
   ↓
5. Iniciar sesión: apiConfig.setCurrentUser('alice')
   ↓
6. Exportar contenido (usa credenciales guardadas)
```

### Sesiones Posteriores

```
1. Abrir aplicación (restart)
   ↓
2. Cargar credenciales: apiConfig.loadAllSavedUsers()
   ↓
3. Iniciar sesión: apiConfig.setCurrentUser('alice')
   ↓
4. Credenciales listas (del archivo)
   ↓
5. Exportar contenido (usa credenciales guardadas)
```

---

## 📋 Funciones Relacionadas

### Guardar Credenciales

```javascript
// Registrar (guarda automáticamente)
apiConfig.registerUser(username, config);

// Actualizar and guardar
apiConfig.updateUserApiKey(username, service, newKey);
apiConfig.updateUserPreference(username, pref, value);
```

### Cargar Credenciales

```javascript
// Cargar un usuario específico
apiConfig.loadSavedCredentials('juan_perez');

// Cargar todos los usuarios
apiConfig.loadAllSavedUsers();

// Ver ruta del archivo
apiConfig.getCredentialsFilePath();
// → C:\EnglishCarge\credentials\users-credentials.json

// Listar usuarios guardados
apiConfig.listSavedUsers();
```

### Información Sensible

```javascript
// Obtener usuario en sesión
const user = apiConfig.getCurrentUser();
console.log(user.apiKeys.myMemory.apiKey);  // ¡Cuidado! Es sensible

// Mostrar si existe API key (sin mostrar valor)
if (user.apiKeys.myMemory.apiKey) {
  console.log('✓ MyMemory configurada');
}
```

---

## 🎯 Respuesta a tu Pregunta Original

### "¿Dónde se ponen las credenciales después de que se guarda el archivo de contenido?"

**Respuesta:**
1. **Se guardan automáticamente** en `credentials/users-credentials.json` cuando registras el usuario
2. **Se cargan automáticamente** al iniciar la aplicación
3. **Se usan automáticamente** cuando exportas contenido
4. **Se actualizan automáticamente** si cambias API keys

**No necesitas hacer nada manualmente.** El sistema maneja todo automáticamente.

### Alternativa: Si quieres guardarlas en un lugar diferente

```javascript
// Editar credentials-storage.js para cambiar ruta
const CREDENTIALS_DIR = path.join(__dirname, 'tu-carpeta-aqui');
const CREDENTIALS_FILE = path.join(CREDENTIALS_DIR, 'tu-nombre-archivo.json');
```

---

## 📊 Ejemplo Completo de Sesión

```javascript
// ============ SESIÓN 1 (Primera Vez) ============

// 1. Registrar usuario
apiConfig.registerUser('alice', {
  email: 'alice@empresa.com',
  myMemoryApiKey: 'alice_key_123'
});
// ✅ Archivo creado: credentials/users-credentials.json

// 2. Iniciar sesión
apiConfig.setCurrentUser('alice');

// 3. Exportar
window.exportContent({ formatType: 'html' });
// Usa credenciales de archivo

// ============ SESIÓN 2 (Días después, nuevo inicio) ============

// 1. Cargar credenciales guardadas
apiConfig.loadAllSavedUsers()
// ✅ Carga desde: credentials/users-credentials.json

// 2. Iniciar sesión
apiConfig.setCurrentUser('alice');

// 3. Exportar
window.exportContent({ formatType: 'html' });
// Usa mismas credenciales (del archivo)
```

---

## 🚀 Próximas Mejoras (Opcionales)

- [ ] Encriptar archivo credentials/users-credentials.json
- [ ] Interfaz web para gestionar credenciales
- [ ] Guardar en base de datos en lugar de JSON
- [ ] Autenticación multi-usuario en exporter
- [ ] Limpiar securely API keys no usadas

---

**Versión:** 2.0  
**Fecha:** 2026-03-06  
**Status:** ✅ Implementado y Funcional

