# 🔐 Instrucciones para Cifrado Externo de Archivos HTML

## Opción 5: Distribución Controlada con Cifrado

Este documento explica cómo cifrar los archivos HTML generados para protegerlos con contraseña antes de distribuirlos.

---

## 📋 Requisitos

### Opción A: 7-Zip (Recomendado - Gratis y multiplataforma)
- **Windows**: Descargar de https://www.7-zip.org/
- **macOS**: Instalar `p7zip` con Homebrew: `brew install p7zip`
- **Linux**: Instalar con: `sudo apt install p7zip-full`

### Opción B: WinRAR (Comercial)
- Descargar de https://www.winrar.es/

### Opción C: GPG (Para usuarios avanzados)
- Descargar de https://gnupg.org/

---

## 🔒 Método 1: Cifrado con 7-Zip (RECOMENDADO)

### Paso 1: Genera tu archivo HTML
1. Completa tu contenido en ChargeLearn
2. Click en "Generar y Guardar"
3. Guarda el archivo, por ejemplo: `contenido_Travel_02_03_2026.html`

### Paso 2: Cifrar con contraseña

#### Por interfaz gráfica (Windows):
1. Click derecho en el archivo HTML
2. Seleccionar **7-Zip → Añadir al archivo...**
3. Configurar:
   - **Formato de archivo**: `7z` o `zip`
   - **Método de cifrado**: `AES-256`
   - **Introducir contraseña**: *(tu contraseña segura)*
   - **Cifrar nombres de archivo**: ✅ (opcional pero recomendado)
4. Click en **Aceptar**

#### Por línea de comandos (Windows/macOS/Linux):
```bash
# Cifrar archivo individual
7z a -p[TU_CONTRASEÑA] -mhe=on -mx=9 contenido_cifrado.7z contenido_Travel_02_03_2026.html

# Explicación de parámetros:
# a         = añadir/crear archivo
# -p        = contraseña (reemplaza [TU_CONTRASEÑA])
# -mhe=on   = cifrar nombres de archivos
# -mx=9     = máxima compresión
```

**Ejemplo real:**
```bash
7z a -pMiContraseña2026! -mhe=on -mx=9 contenido_protegido.7z contenido_Travel_02_03_2026.html
```

### Paso 3: Distribuir el archivo cifrado
- Comparte solo el archivo `.7z` cifrado
- Envía la contraseña por un canal separado (email diferente, WhatsApp, mensaje directo)
- **NUNCA** envíes el archivo y la contraseña juntos

### Paso 4: Instrucciones para el receptor
1. Descargar e instalar 7-Zip
2. Click derecho en el archivo `.7z`
3. Seleccionar **7-Zip → Extraer aquí...**
4. Ingresar la contraseña proporcionada
5. Abrir el archivo HTML descifrado en el navegador

---

## 🔐 Método 2: Cifrado con GPG (Avanzado)

### Cifrar archivo:
```bash
# Con contraseña simétrica
gpg --symmetric --cipher-algo AES256 contenido_Travel_02_03_2026.html

# Salida: contenido_Travel_02_03_2026.html.gpg
```

### Descifrar archivo:
```bash
gpg --decrypt contenido_Travel_02_03_2026.html.gpg > contenido_descifrado.html
```

---

## 🛡️ Mejores Prácticas de Seguridad

### Para contraseñas seguras:
- **Mínimo 12 caracteres**
- Combinar mayúsculas, minúsculas, números y símbolos
- Ejemplo: `Ch@rg3L34rn2026!Tr4v3l`
- Usar generadores de contraseñas: https://bitwarden.com/password-generator/

### Para distribución:
1. ✅ **DO**: Enviar archivo cifrado por email, contraseña por SMS/WhatsApp
2. ✅ **DO**: Usar contraseñas únicas para cada archivo
3. ✅ **DO**: Informar al receptor sobre la protección anti-copia del HTML
4. ❌ **DON'T**: Enviar archivo y contraseña en el mismo mensaje
5. ❌ **DON'T**: Reutilizar la misma contraseña para múltiples archivos
6. ❌ **DON'T**: Publicar archivos cifrados en sitios públicos sin control

### Recordar al receptor:
- El archivo HTML contiene **protección anti-copia** activa
- **No se puede**:
  - Copiar texto (Ctrl+C bloqueado)
  - Clic derecho deshabilitado
  - Imprimir sin advertencia
  - Ver código fuente (F12 bloqueado)
  - Inspeccionar elementos (DevTools bloqueado)
- Contiene marca de agua con autor y tema
- Cualquier intento de copia será detectado

---

## 📊 Niveles de Seguridad

| Método | Seguridad | Facilidad | Recomendado para |
|--------|-----------|-----------|------------------|
| Solo HTML con anti-copia | ⭐⭐ | ⭐⭐⭐⭐⭐ | Uso personal |
| HTML + 7-Zip AES-256 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | **Distribución controlada** |
| HTML + GPG | ⭐⭐⭐⭐⭐ | ⭐⭐ | Usuarios avanzados |
| 7-Zip + Contraseñas únicas por usuario | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | Máxima seguridad |

---

## 🔧 Script de Automatización (PowerShell - Windows)

Guarda esto como `cifrar_html.ps1`:

```powershell
# Script para cifrar automáticamente archivos HTML generados
param(
    [Parameter(Mandatory=$true)]
    [string]$ArchivoHTML,
    
    [Parameter(Mandatory=$true)]
    [string]$Contraseña
)

$fecha = Get-Date -Format "yyyy-MM-dd_HHmmss"
$nombreSalida = "contenido_cifrado_$fecha.7z"

# Verificar que 7z esté instalado
if (-not (Get-Command "7z" -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: 7-Zip no está instalado o no está en el PATH" -ForegroundColor Red
    Write-Host "Descarga 7-Zip de: https://www.7-zip.org/" -ForegroundColor Yellow
    exit 1
}

# Cifrar archivo
Write-Host "Cifrando archivo: $ArchivoHTML..." -ForegroundColor Green
& 7z a "-p$Contraseña" -mhe=on -mx=9 $nombreSalida $ArchivoHTML

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Archivo cifrado exitosamente: $nombreSalida" -ForegroundColor Green
    Write-Host "⚠️  Recuerda enviar la contraseña por un canal separado" -ForegroundColor Yellow
} else {
    Write-Host "❌ Error al cifrar el archivo" -ForegroundColor Red
}
```

**Uso:**
```powershell
.\cifrar_html.ps1 -ArchivoHTML "contenido_Travel_02_03_2026.html" -Contraseña "MiContraseñaSegura2026!"
```

---

## 📞 Soporte

Si tienes problemas con el cifrado:
1. Verifica que 7-Zip esté correctamente instalado
2. Asegúrate de usar contraseñas sin caracteres especiales problemáticos (evita `$` en contraseñas de scripts)
3. Prueba descifrar el archivo tú mismo antes de distribuir

---

**Última actualización**: Marzo 2026
**Autor**: ChargeLearn Security Team
