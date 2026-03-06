# Extracción de Funciones de API - Documentación

## Objetivo
Separar las funciones de API en módulos externos para mejorar la organización del código, facilitar el debugging y permitir reutilización en otros proyectos.

## Archivos Creados

### 1. `api-translation.js`
**Propósito:** Maneja la integración con MyMemory Translation API

**Funciones exportadas:**
- `translateText(text, langFrom, langTo)` - Async
  - Traduce texto usando MyMemory API
  - Divide texto automáticamente en chunks de 450 caracteres
  - Incluye delays de 100ms entre requests para evitar rate limiting
  - Parámetros:
    - `text`: Texto a traducir
    - `langFrom`: Código de idioma origen (ej: 'es')
    - `langTo`: Código de idioma destino (ej: 'en')
  - Retorna: String con el texto traducido
  - Logging: Incluye mensajes detallados para debugging

- `splitTextForTranslation(text, maxLength = 450)` - Sync
  - Helper que divide texto en chunks respetando límites de oración
  - Intenta cortar en puntos (`. `) o espacios
  - Parámetros:
    - `text`: Texto a dividir
    - `maxLength`: Longitud máxima de caracteres por chunk
  - Retorna: Array de strings

**Cómo usar:**
```javascript
const translationAPI = require('./api-translation.js');

// Ejemplo básico
const translated = await translationAPI.translateText('Hola mundo', 'es', 'en');
console.log(translated); // "Hello world"
```

**API Service Details:**
- Endpoint: `https://api.mymemory.translated.net/get`
- Método: GET con parámetros URL
- Rate Limit: ~10-15 requests/min (free tier)
- Error: HTTP 429 cuando se excede el límite
- Delay recomendado: 100ms entre chunks, 500-700ms en caso de error

---

### 2. `api-grammar.js`
**Propósito:** Maneja la integración con LanguageTool Grammar API

**Funciones exportadas:**
- `checkGrammarWithLanguageTool(text)` - Async
  - Valida gramática usando LanguageTool API
  - Retorna array de errores encontrados
  - Parámetros:
    - `text`: Texto a validar
  - Retorna: Array de objetos con formato:
    ```javascript
    {
      message: "🔤 Mayúsculas: descripción del error",
      rule: "Nombre de la regla",
      suggestions: ["sugerencia1", "sugerencia2", "sugerencia3"]
    }
    ```

- `translateGrammarErrorCategory(ruleId)` - Sync
  - Traduce IDs de reglas de LanguageTool a categorías en español con emoji
  - 15 categorías mapeadas (mayúsculas, ortografía, artículos, etc.)
  - Parámetros:
    - `ruleId`: ID de regla de LanguageTool
  - Retorna: String con categoría traducida (ej: "🔤 Mayúsculas")

**Cómo usar:**
```javascript
const grammarAPI = require('./api-grammar.js');

// Ejemplo básico
const errors = await grammarAPI.checkGrammarWithLanguageTool('Te is a cat');
console.log(errors);
// Salida: [{ message: "🔤 Mayúsculas: ...", rule: "...", suggestions: ["it is"] }]
```

**API Service Details:**
- Endpoint: `https://api.languagetool.org/v2/check`
- Método: POST with URLSearchParams
- Idioma fijo: en-US
- Errores: Devuelve array vacío en caso de fallo (no lanza excepción)
- Rate Limit: No especificado (public API)

---

## Cambios en `exporter.js`

### Imports agregados (líneas 7-8)
```javascript
const translationAPI = require('./api-translation.js');
const grammarAPI = require('./api-grammar.js');
```

### Actualizaciones de llamadas
- **Línea 72:** Llama `translationAPI.translateText()` en lugar de función local
  - Usado para traducir resumen de español a inglés
  - Contexto: Node.js (lado servidor)

- **Líneas 2571-2720:** Las funciones de grammar check se mantienen inline
  - `checkGrammarWithLanguageTool()` definida en línea 2686
  - `translateGrammarErrorCategory()` definida en línea 2661
  - `performLocalGrammarCheck()` definida arriba
  - Contexto: Generado en HTML (lado cliente, navegador)
  - Razón: Se ejecutan en el navegador del cliente, no en Node.js

---

## Workflow de Debugging

### Para errores de traducción:
1. Revisar logs de `api-translation.js` (incrementales con 🌍, 📦, ✅, ❌)
2. Verificar si API_MYMEMORY devuelve HTTP 429 (rate limiting)
3. Aumentar delay si es necesario (actualmente 100ms)
4. Revisar longitud de chunks (actualmente 450 caracteres)

Ejemplo de salida de logs:
```
🌍 Iniciando traducción: es → en
   Texto original longitud: 156 caracteres
   Dividido en 1 chunks
   📦 Traduciendo chunk 1/1 (156 chars)...
   ✅ Chunk 1 traducido: Lorem ipsum...
   ✅ Traducción completa: 160 caracteres
```

### Para errores de gramática:
1. Revisar categorías mapeadas en `api-grammar.js` (15 categorías)
2. Validar que LanguageTool API está disponible
3. Revisar reglas que devuelve la API (ruleId)
4. Agregar nuevas categorías a `translateGrammarErrorCategory()` si es necesario

---

## Ventajas de esta estructura

✅ **Organización:** APIs separadas en módulos dedicados
✅ **Mantenibilidad:** Fácil localizar y actualizar lógica de API
✅ **Reutilización:** Otros scripts pueden importar estos módulos
✅ **Debugging:** Logs detallados en cada función
✅ **Testing:** Funciones puras, fáciles de testear en aislamiento
✅ **Performance:** Exports optimizados para CommonJS (Node.js)

---

## Próximos pasos opcionales

**Phase 1 (Actual):**
- ✅ Extraer API functions a módulos externos
- ✅ Mantener grammar check en HTML (lado cliente)
- ✅ Documentar estructura y workflow

**Phase 2 (Futuro):**
- Agregar cache para traducciones frecuentes
- Implementar sistema de reintento automático
- Crear archivo de configuración para API keys
- Agregar unit tests para cada módulo
- Crear versión para lado cliente (ES modules)

---

**Última actualización:** 2024
**Commit:** Extracción de API functions a módulos externos
