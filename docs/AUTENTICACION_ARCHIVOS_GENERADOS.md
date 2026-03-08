# 🔐 Autenticación de APIs: Exportación vs Archivos Generados

## 📋 Pregunta Clave

**"Si genero archivos HTML y se los entrego a varias personas, ¿cómo se autentican para usar las APIs?"**

---

## 🎯 Respuesta Directa

Hay **DOS escenarios diferentes** con distintas necesidades de autenticación:

### 1️⃣ **AL EXPORTAR** (Tú, el creador del contenido)
- ✅ **SÍ necesitas credenciales** (tu usuario registrado)
- Usas: `api-translation.js` con tus credenciales
- Se ejecuta: En Node.js o tu navegador
- Para: Traducir el resumen durante la exportación

### 2️⃣ **AL USAR EL HTML** (Personas que reciben el archivo)
- ❌ **NO necesitan credenciales**
- Usan: API pública de LanguageTool (anónimo)
- Se ejecuta: En su navegador cuando abren el HTML
- Para: Grammar Checker embebido en el HTML

---

## 🔍 Análisis Detallado

### Durante la EXPORTACIÓN (Proceso de Creación)

```javascript
// exporter.js (líneas 87-132)
// TU usuario exporta contenido

if (apiConfig && translationAPI) {
  // Usa TUS credenciales registradas
  const currentUser = apiConfig.getCurrentUsername();
  const summaryEN = await translationAPI.translateText(
    currentUser,  // ← TU usuario
    content.summary,
    'es',
    'en'
  );
} else {
  // Fallback: API pública anónima
  const summaryEN = await fallbackTranslateText(content.summary, 'es', 'en');
}
```

**➡️ Resultado:** El HTML generado YA tiene la traducción incorporada (ya no necesita traducción)

---

### Después de ENTREGAR el HTML (Uso por Otras Personas)

```javascript
// Código embebido en el HTML exportado (líneas 2747-2777)
// Este código lo ejecuta CADA persona en SU navegador

async function checkGrammarWithLanguageTool(text) {
  try {
    const response = await fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      body: new URLSearchParams({
        text: text,
        language: 'en-US'
      })
    });
    // API PÚBLICA - Sin API key, sin autenticación
    // ...
  }
}
```

**➡️ Cada persona usa la API pública de LanguageTool desde SU navegador**

---

## 📊 Comparación de Escenarios

| Aspecto | AL EXPORTAR (Tú) | AL USAR HTML (Ellos) |
|---------|------------------|----------------------|
| **Código ejecutado** | `exporter.js` | JavaScript embebido en HTML |
| **Entorno** | Node.js o tu navegador | Su navegador |
| **API usada** | MyMemory (traducción) | LanguageTool (gramática) |
| **Autenticación** | ✅ SÍ (tu usuario) | ❌ NO (anónimo) |
| **Credenciales** | `credentials/users-credentials.json` | Ninguna |
| **Rate Limiting** | Tu cuenta (si tienes API key) | Límite público compartido |
| **Quién paga/controla** | Tú (si tienes cuenta paga) | API pública gratuita |

---

## 🚨 Problemas Potenciales

### Problema 1: Rate Limiting Compartido

Las personas que reciben el HTML usan **API pública de LanguageTool SIN autenticación**:

```
Persona A → abre HTML → usa Grammar Checker → API LanguageTool (anónimo)
Persona B → abre HTML → usa Grammar Checker → API LanguageTool (anónimo)
Persona C → abre HTML → usa Grammar Checker → API LanguageTool (anónimo)
```

**Consecuencia:**
- Cada uno está sujeto a límites de rate de API pública
- Si LanguageTool detecta mucho uso desde una IP, puede bloquear temporalmente
- No hay forma de rastrear quién está usando qué

### Problema 2: Sin Rastreo de Uso

```
Tú exportas → credentials/users-credentials.json (rastreado)
     ↓
HTML generado
     ↓
Personas lo usan → Grammar Checker → NO rastreado
```

**Consecuencia:**
- No sabes cuántas veces se usa el Grammar Checker
- No hay métricas de uso por persona
- No puedes aplicar tus propias cuotas

---

## ✅ Soluciones Propuestas

### Opción 1: **Estado Actual (Sin Cambios)**

**Mantener como está:**
- Tú usas tus credenciales al exportar
- Ellos usan API pública anónima

**✅ Ventajas:**
- Simple, sin configuración adicional
- Funciona offline (HTML es standalone)
- No requiere servidor

**❌ Desventajas:**
- Sin control de uso por persona
- Sujeto a límites públicos de LanguageTool

---

### Opción 2: **Embedir API Keys en el HTML (NO RECOMENDADO)**

```javascript
// En el HTML generado
const LANGUAGETOOL_API_KEY = 'tu_clave_compartida';

fetch('https://api.languagetool.org/v2/check', {
  body: new URLSearchParams({
    text: text,
    language: 'en-US',
    apiKey: LANGUAGETOOL_API_KEY  // ← Hardcodeado en HTML
  })
});
```

**❌ Desventajas:**
- Cualquiera puede ver tu API key (HTML es código fuente visible)
- Riesgo de abuso (alguien copia tu key)
- Límites compartidos entre todos los usuarios

**⚠️ NO RECOMENDADO** por seguridad

---

### Opción 3: **Backend Proxy (Arquitectura Cliente-Servidor)**

```
Persona abre HTML
     ↓
Grammar Checker se activa
     ↓
Llama a TU servidor/proxy → /api/grammar
     ↓
Tu servidor valida usuario → usa TU API key
     ↓
Tu servidor llama LanguageTool → devuelve resultado
     ↓
HTML recibe respuesta
```

**Implementación:**

```javascript
// En el HTML generado
async function checkGrammarWithLanguageTool(text) {
  const response = await fetch('https://tu-servidor.com/api/grammar', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer token_del_usuario',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ text: text, language: 'en-US' })
  });
  return await response.json();
}
```

```javascript
// Tu servidor (Node.js/Express)
app.post('/api/grammar', async (req, res) => {
  const { text, language } = req.body;
  const userToken = req.headers.authorization;
  
  // Validar usuario
  const user = validateToken(userToken);
  
  // Llamar LanguageTool con TU API key
  const result = await fetch('https://api.languagetool.org/v2/check', {
    method: 'POST',
    body: new URLSearchParams({
      text: text,
      language: language,
      apiKey: process.env.LANGUAGETOOL_API_KEY  // Tu key segura
    })
  });
  
  // Rastrear uso
  logUsage(user.id, 'grammar', text.length);
  
  res.json(await result.json());
});
```

**✅ Ventajas:**
- Control total sobre uso
- API keys seguras en servidor
- Rastreo de métricas por usuario
- Puedes aplicar cuotas personalizadas
- Puedes monetizar si quieres

**❌ Desventajas:**
- Requiere servidor 24/7
- Más complejo de implementar
- Archivos HTML necesitan conexión a tu servidor
- Costos de hosting

---

### Opción 4: **Sistema de Tokens de Sesión (Híbrido)**

```javascript
// Al exportar, generas token único por HTML
const sessionToken = generateUniqueToken(); // 'abc123xyz'

// Embedido en el HTML
const SESSION_TOKEN = 'abc123xyz';

async function checkGrammarWithLanguageTool(text) {
  const response = await fetch('https://tu-servidor.com/api/grammar', {
    method: 'POST',
    headers: { 'X-Session-Token': SESSION_TOKEN },
    body: JSON.stringify({ text, language: 'en-US' })
  });
  
  if (!response.ok) {
    alert('Límite de uso alcanzado para este archivo');
    return [];
  }
  
  return await response.json();
}
```

```javascript
// Tu servidor valida el token
const tokenUsage = {
  'abc123xyz': { used: 15, limit: 100, expiresAt: '2026-04-01' }
};

app.post('/api/grammar', async (req, res) => {
  const token = req.headers['x-session-token'];
  
  // Validar token
  if (!tokenUsage[token]) {
    return res.status(401).json({ error: 'Token inválido' });
  }
  
  if (tokenUsage[token].used >= tokenUsage[token].limit) {
    return res.status(429).json({ error: 'Límite alcanzado' });
  }
  
  if (new Date() > new Date(tokenUsage[token].expiresAt)) {
    return res.status(401).json({ error: 'Token expirado' });
  }
  
  // Procesar solicitud
  tokenUsage[token].used++;
  
  // Llamar LanguageTool API...
});
```

**✅ Ventajas:**
- Un token único por archivo HTML exportado
- Puedes controlar cuotas por archivo
- Puedes dar expiración (ej: 30 días)
- Rastreo de uso por archivo

**❌ Desventajas:**
- Aún requiere servidor
- Token visible en HTML (pero con cuota limitada)

---

## 🎯 Recomendación por Escenario

### Escenario A: **Uso Interno / Pocos Usuarios**

**→ Opción 1 (Estado Actual)**
- Mantén API pública anónima
- Sin complicaciones adicionales
- Funciona bien para 5-20 personas

### Escenario B: **Distribución Masiva / Control Necesario**

**→ Opción 3 (Backend Proxy)**
- Implementa servidor proxy
- Control total sobre uso y API keys
- Rastreo completo de métricas

### Escenario C: **Distribución con Cuotas**

**→ Opción 4 (Tokens de Sesión)**
- Tokens únicos por archivo
- Límites personalizados
- Balanceo entre control y simplicidad

---

## 📝 Implementación Rápida: Backend Proxy Básico

Si decides ir por **Opción 3**, aquí está el código inicial:

### Servidor (Node.js + Express)

```javascript
// server-grammar-proxy.js
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Base de datos simple de usuarios
const users = {
  'user123': { apiKey: 'languagetool_key_abc', quota: 1000, used: 0 }
};

app.post('/api/grammar', async (req, res) => {
  const userId = req.headers['x-user-id'];
  const { text, language } = req.body;
  
  // Validar usuario
  if (!users[userId]) {
    return res.status(401).json({ error: 'Usuario no autorizado' });
  }
  
  // Verificar cuota
  if (users[userId].used >= users[userId].quota) {
    return res.status(429).json({ error: 'Cuota excedida' });
  }
  
  try {
    // Llamar LanguageTool con API key del usuario
    const response = await fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      body: new URLSearchParams({
        text: text,
        language: language || 'en-US'
      })
    });
    
    const data = await response.json();
    
    // Incrementar uso
    users[userId].used++;
    
    res.json({ 
      matches: data.matches,
      usedQuota: users[userId].used,
      remainingQuota: users[userId].quota - users[userId].used
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al validar gramática' });
  }
});

app.listen(3000, () => {
  console.log('🚀 Grammar Proxy Server running on http://localhost:3000');
});
```

### Cliente (En HTML Exportado)

```javascript
// Modificar checkGrammarWithLanguageTool en exporter.js
async function checkGrammarWithLanguageTool(text) {
  try {
    const response = await fetch('https://tu-servidor.com/api/grammar', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': 'user123'  // Puede ser dinámico
      },
      body: JSON.stringify({
        text: text,
        language: 'en-US'
      })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error de validación');
    }
    
    const data = await response.json();
    
    // Mostrar cuota restante
    if (data.remainingQuota !== undefined) {
      console.log(`Cuota restante: ${data.remainingQuota} requests`);
    }
    
    return data.matches.map(match => ({
      message: translateGrammarErrorCategory(match.rule.id) + ': ' + match.message,
      rule: match.rule.description || match.rule.id,
      suggestions: (match.replacements || []).slice(0, 3).map(r => r.value)
    }));
  } catch (error) {
    console.warn('Error de LanguageTool API:', error);
    return [];
  }
}
```

---

## 🔧 ¿Quieres que Implemente Alguna Opción?

Dime cuál escenario te interesa:

1. **Mantener como está** (API pública anónima)
2. **Backend proxy básico** (implemento el servidor)
3. **Sistema de tokens** (genero tokens únicos por HTML)
4. **Otra solución personalizada**

Y te lo implemento completamente con código listo para usar.

---

**Última actualización:** 2026-03-06  
**Status:** Documentación completa de escenarios
