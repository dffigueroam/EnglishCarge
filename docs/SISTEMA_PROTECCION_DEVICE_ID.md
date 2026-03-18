# 🔐 Sistema de Protección con Device ID

## 📋 Índice
- [Descripción General](#descripción-general)
- [Flujo de Funcionamiento](#flujo-de-funcionamiento)
- [Componentes Técnicos](#componentes-técnicos)
- [Guía de Uso](#guía-de-uso)
- [Preguntas Frecuentes](#preguntas-frecuentes)
- [Seguridad](#seguridad)

---

## 🎯 Descripción General

El sistema de protección con Device ID permite que los archivos HTML exportados se vinculen automáticamente al primer dispositivo donde se abren, impidiendo su uso en otros equipos sin autorización adicional.

### Características Principales

✅ **Auto-vinculación al primer dispositivo**
- No requiere contraseñas externas
- Captura automática del dispositivo
- Funciona 100% offline

✅ **Validación por correo electrónico**
- Solo el destinatario correcto puede activar
- Verificación contra email registrado al exportar

✅ **Device Fingerprinting simplificado**
- ID único basado en características del hardware
- Sin cookies ni tracking
- Persistente en localStorage

✅ **Encriptación fuerte en reposo**
- El HTML exportado queda cifrado con AES-GCM
- Derivación de clave con PBKDF2 (SHA-256)
- El contenido solo se desencripta localmente al abrir

✅ **Protección sin servidor**
- No requiere internet después de la activación
- No necesita backend
- Todas las validaciones en el cliente

---

## 🔄 Flujo de Funcionamiento

### Primera Apertura (Activación)

```
📧 Usuario recibe archivo HTML
    ↓
💻 Abre el archivo en su navegador
    ↓
🔐 Aparece pantalla de activación
    ↓
📝 Ingresa su correo electrónico
    ↓
✅ Sistema valida:
   - ¿Email coincide con destinatario?
    ↓
📊 Genera Device ID único
    ↓
💾 Guarda en localStorage:
   {
     email: "usuario@ejemplo.com",
     deviceID: "abc123xyz789",
     activatedAt: "2026-03-06T10:30:00Z",
     activatedDate: "06/03/2026"
   }
    ↓
🎉 Contenido desbloqueado
```

### Aperturas Subsecuentes

```
💻 Usuario abre el archivo nuevamente
    ↓
🔍 Sistema detecta activación previa
    ↓
📊 Genera Device ID actual
    ↓
🔐 Compara con Device ID guardado
    ↓
┌─────────────────┬─────────────────┐
│   ✅ Coincide   │  ❌ NO Coincide │
├─────────────────┼─────────────────┤
│ Abre contenido  │ BLOQUEA acceso  │
│ normalmente     │ Muestra mensaje │
└─────────────────┴─────────────────┘
```

---

## 🔧 Componentes Técnicos

### 0. Encriptación del Archivo Exportado (ACTIVA)

Desde la versión 1.1, el archivo exportado se protege así:

- Algoritmo: `AES-GCM` 256 bits
- Derivación de clave: `PBKDF2` con `SHA-256`
- Iteraciones PBKDF2: `150000`
- `salt` aleatorio por archivo
- `iv` aleatorio por archivo
- Desencriptación local con `window.crypto.subtle` (WebCrypto)

Flujo simplificado:

1. `exporter.js` genera el HTML final.
2. Ese HTML se cifra antes de descargar.
3. Se entrega un archivo "shell" con payload cifrado.
4. Al abrir, el navegador deriva clave y desencripta localmente.
5. Luego se ejecuta el flujo de activación por correo + Device ID.

Importante:

- No hay costo de licencias por cifrado.
- No requiere servidor.
- Requiere navegador moderno con WebCrypto.

### 1. Device Fingerprint

El sistema genera un ID único combinando:

| Componente | Descripción | Ejemplo |
|------------|-------------|---------|
| **Canvas Fingerprint** | Hash del renderizado Canvas (GPU) | `"3a7f2b9c"` |
| **Screen Resolution** | Resolución + profundidad de color | `"1920x1080x24"` |
| **Timezone** | Zona horaria del sistema | `"America/Bogota"` |
| **CPU Cores** | Número de núcleos del procesador | `8` |
| **User Agent** | Hash del navegador/OS | `"5d4e8f1a"` |

**Resultado ejemplo:**
```
Device ID: "3a7f2b9c5d4e8f1a"
```

### 2. Almacenamiento

**localStorage Key:**
```javascript
contentActivation_{base64(recipientEmail)}
```

**Estructura de datos:**
```json
{
  "email": "estudiante@universidad.edu",
  "deviceID": "3a7f2b9c5d4e8f1a",
  "activatedAt": "2026-03-06T10:30:00.000Z",
  "activatedDate": "06/03/2026"
}
```

### 3. Interfaz de Activación

**Elementos HTML:**
- `#activationOverlay` - Modal de pantalla completa
- `#emailInput` - Campo para ingresar email
- `#activateBtn` - Botón de activación
- `#activationError` - Mensajes de error
- `#blockedMessage` - Mensaje de bloqueo
- `#mainContent` - Contenido protegido

**Estilos CSS:**
- `.content-protected` - Blur + sin interacción
- `.activation-card` - Tarjeta central
- `.blocked-message` - Aviso de bloqueo

### 4. Funciones JavaScript

```javascript
// Generar fingerprint único
generateDeviceID() → string

// Hash simple de strings
hashString(str) → string

// Verificar activación existente
checkActivation() → object | null

// Guardar activación
saveActivation(email, deviceID) → void

// Manejar formulario
handleActivation() → void

// Mostrar bloqueo
showBlockedMessage(reason) → void
```

---

## 📖 Guía de Uso

### Para el Creador de Contenido

#### 1. Crear Contenido Protegido

1. Abre `index.html`
2. Completa la sección **1️⃣ Información General**:
   - Tema
   - Descripción
   - Autor
   - Nivel
   - **Nombre Destinatario** ✨
   - **Correo** ✨ (importante para protección)
3. Agrega el contenido (vocabulario, frases, etc.)
4. Click en **Exportar como HTML**

#### 2. Enviar al Cliente

1. Se genera archivo: `contenido_tema_DD_MM_YYYY.html`
2. Envía el archivo al correo del destinatario
3. Informa al cliente:
   ```
   📧 Hola [Nombre],
   
   Te envío tu contenido personalizado de inglés.
   
   ✅ Al abrirlo por primera vez, ingresa tu correo:
      [correo@cliente.com]
   
   🔐 El contenido quedará vinculado a ese dispositivo.
   
   ⚠️ Si necesitas usarlo en otro equipo, contáctame.
   ```

### Para el Cliente/Destinatario

#### 1. Abrir el Archivo

1. Descarga el archivo HTML
2. Abre con tu navegador favorito (Chrome, Firefox, Edge)
3. Verás una pantalla de activación 🔐

#### 2. Activar el Contenido

1. Ingresa tu correo electrónico (el que te informaron)
2. Click en **✓ Activar**
3. Si el correo es correcto → ¡Contenido desbloqueado! 🎉
4. Si el correo no coincide → Error ❌

#### 3. Usar el Contenido

- El contenido ahora está disponible en este dispositivo
- Puedes abrir el archivo cuantas veces quieras
- Se abre automáticamente sin pedir el correo de nuevo

#### 4. Si Cambias de Dispositivo

Si intentas abrir en otro equipo:
```
⛔ Contenido Bloqueado

Este contenido fue activado en otro dispositivo y 
solo puede usarse en ese equipo.

Para obtener acceso en este dispositivo, contacta:
📧 [proveedor@ejemplo.com]
```

---

## ❓ Preguntas Frecuentes

### ¿El archivo queda realmente encriptado cuando lo entrego?

**Sí.**

El archivo descargado contiene un payload cifrado (`AES-GCM`) y un script de desencriptación local.
No se distribuye el HTML en texto plano como archivo final.

### ¿El usuario tiene pasos extra con la encriptación fuerte?

**No.**

El usuario mantiene el mismo flujo:
1. Abrir archivo
2. Ingresar correo en primera activación
3. Usar contenido

### ¿Tiene pagos o suscripciones?

**No.**

- `0` costo por WebCrypto
- `0` costo por servidor (si mantienes modo offline)
- `0` APIs pagas obligatorias para encriptar/desencriptar

### ¿Necesito internet para usar el contenido?

**No.** Una vez activado, el contenido funciona 100% offline.

Solo necesitas internet:
- Si usas la verificación gramatical (opcional)
- Nada más

### ¿Qué pasa si formateo mi equipo?

Si formateas o borras los datos del navegador:
- Se pierde la activación local
- Tendrás que contactar al proveedor
- El proveedor puede generar un nuevo archivo

### ¿Puedo usar en otro navegador del mismo equipo?

**Depende del Device ID generado.**

Cada navegador puede tener:
- Mismo Device ID → Funciona ✅
- Diferente Device ID → Bloqueado ❌

**Recomendación:** Usa el mismo navegador donde activaste inicialmente.

### ¿Se puede hackear o compartir?

El sistema tiene las siguientes protecciones:

| Escenario | Resultado |
|-----------|-----------|
| Compartir archivo sin activar | ✅ Sí se puede usar (necesitan el email correcto) |
| Compartir archivo activado | ❌ NO funciona en otro dispositivo |
| Copiar localStorage | ⚠️ Técnicamente posible pero complejo |
| Modificar código del HTML | ⚠️ Requiere conocimientos técnicos avanzados |

**Conclusión:** Protección suficiente para evitar compartir casual.

### ¿Puedo vender múltiples licencias a la misma persona?

**Sí.**

Genera archivos separados para cada dispositivo:
```
contenido_tema_DD_MM_YYYY_dispositivo1.html
contenido_tema_DD_MM_YYYY_dispositivo2.html
```

Cada uno se activará en su respectivo dispositivo.

---

## 🔒 Seguridad

### Nivel de Protección

**🟢 Protección Básica-Media**

Este sistema NO es infalible, pero es suficiente para:
- ✅ Contenido educativo
- ✅ Materiales de estudio
- ✅ Documentación personal
- ✅ Prevenir compartir masivo

**No recomendado para:**
- ❌ Información altamente confidencial
- ❌ Datos financieros
- ❌ Secretos comerciales críticos

### Vectores de Ataque Conocidos

| Ataque | Dificultad | Mitigación |
|--------|------------|-----------|
| Borrar localStorage | Fácil | Cliente pierde acceso, debe contactar |
| Compartir archivo antes de activar | Fácil | Necesitan email correcto |
| Compartir archivo activado | Imposible | Device ID no coincide → Bloqueo |
| Modificar código HTML | Media-Alta | Requiere conocimientos avanzados |
| Spoofing de Device ID | Alta | Requiere replicar fingerprint exacto |

### Mejoras de Seguridad Futuras

Posibles implementaciones:

1. **Servidor de validación**
   - Autenticación en tiempo real
   - Revocación de licencias
   - Analytics de uso

2. **Multi-factor**
   - Email + Código SMS
   - Email + Contraseña

3. **Ofuscación adicional de metadatos**
    - Fragmentar/derivar secretos del shell
    - Subir dificultad de análisis manual

Nota de politica actual:

- Las licencias se entregan sin vencimiento por tiempo.
- La restriccion vigente es por dispositivo (1 equipo por archivo/licencia).

---

## 📊 Ventajas vs Desventajas

### ✅ Ventajas

| Ventaja | Impacto |
|---------|---------|
| **Sin servidor** | Sin costos recurrentes |
| **Offline** | Funciona sin internet |
| **AES-GCM + PBKDF2** | Cifrado más robusto en archivo exportado |
| **Simple para el usuario** | Solo ingresar email una vez |
| **Automático** | Se vincula al primer uso |
| **Trazable** | Marca de agua con email del usuario |
| **No requiere instalación** | Solo un archivo HTML |

### ⚠️ Desventajas

| Desventaja | Impacto |
|------------|---------|
| **Un solo dispositivo** | Limitante para algunos usuarios |
| **No 100% inviolable** | Sigue siendo seguridad del lado cliente |
| **localStorage volátil** | Se pierde si borran datos del navegador |
| **Sin analytics** | No sabes quién/cuándo usa el contenido |
| **Sin revocación** | No puedes desactivar archivos ya enviados |

---

## 🛠️ Solución de Problemas

### El contenido no se activa

**Posibles causas:**
1. Email incorrecto → Verifica que sea exactamente el mismo
2. JavaScript deshabilitado → Habilita JS en el navegador
3. localStorage bloqueado → Permite almacenamiento local

### Aparece "Contenido Bloqueado" en mi equipo

**Solución:**
1. Verifica que estés usando el mismo navegador
2. No hayas borrado los datos del navegador
3. Contacta al proveedor para nueva activación

### Quiero transferir a otro dispositivo

**Procedimiento:**
1. Contacta al proveedor
2. Solicita una nueva licencia
3. El proveedor genera un nuevo archivo
4. Activas en el nuevo dispositivo

---

## 📝 Registro de Cambios

### Versión 1.0 - 06/03/2026
- ✅ Implementación inicial
- ✅ Device fingerprinting simplificado
- ✅ Validación por email
- ✅ Interfaz de activación
- ✅ Mensaje de bloqueo personalizado
- ✅ Marca de agua dinámica

### Versión 1.1 - 06/03/2026
- ✅ Encriptación del archivo exportado con `AES-GCM`
- ✅ Derivación de clave con `PBKDF2 (SHA-256)`
- ✅ Cifrado en reposo del HTML entregado
- ✅ Desencriptación local automática sin pasos extra para el usuario

---

## 📧 Soporte

Para consultas o problemas:
- Revisa esta documentación
- Contacta al creador del contenido
- Verifica la configuración de tu navegador

---

**Última actualización:** 6 de marzo de 2026 (v1.1)
