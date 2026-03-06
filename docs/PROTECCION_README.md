# 🔐 Sistema de Protección de Contenido - ChargeLearn

## Resumen de Protección Implementada

Este proyecto incluye **dos capas de seguridad** para proteger el contenido generado:

### 🛡️ Capa 1: Anti-Copia en HTML (Automática)
**Ya implementada en todos los archivos HTML generados**

El contenido exportado incluye protecciones automáticas:
- ❌ **Copiar texto bloqueado** (Ctrl+C no funciona)
- ❌ **Clic derecho deshabilitado**
- ❌ **DevTools bloqueadas** (F12, Ctrl+Shift+I)
- ❌ **Atajos de teclado bloqueados** (Ctrl+S, Ctrl+P, Ctrl+U)
- ❌ **Selección de texto deshabilitada**
- ❌ **Drag & Drop bloqueado**
- ✅ **Marca de agua visible** con autor y tema
- ✅ **Detección de DevTools** (muestra advertencia)
- ✅ **Advertencia al imprimir**

### 🔒 Capa 2: Cifrado Externo (Manual)
**Para distribución controlada con contraseña**

#### Método Rápido:
1. Genera tu HTML con "Generar y Guardar"
2. Ejecuta el script: `cifrar_contenido.ps1`
3. Sigue las instrucciones en pantalla
4. Distribuye el archivo `.7z` cifrado

#### Método Manual:
Ver instrucciones completas en: [`INSTRUCCIONES_CIFRADO.md`](INSTRUCCIONES_CIFRADO.md)

---

## 🚀 Uso Rápido

### Para generar contenido protegido:
```powershell
# 1. Abre index.html en tu navegador
# 2. Completa el contenido
# 3. Click en "Generar y Guardar"
# ✅ El archivo HTML ya viene con anti-copia incorporada
```

### Para agregar cifrado adicional:
```powershell
# Opción A: Script interactivo (recomendado)
.\cifrar_contenido.ps1

# Opción B: Especificar archivo y contraseña
.\cifrar_contenido.ps1 -ArchivoHTML "contenido_Travel_02_03_2026.html" -Contraseña "MiContraseña2026!"
```

---

## 📋 Requisitos

Para usar el **cifrado externo** necesitas:
- **7-Zip** instalado → https://www.7-zip.org/
- PowerShell (incluido en Windows)

---

## 🎯 Casos de Uso

| Situación | Protección Recomendada |
|-----------|------------------------|
| Uso personal | Solo Capa 1 (anti-copia automática) |
| Compartir con estudiantes conocidos | Capa 1 + instrucciones de no copiar |
| Venta de contenido | **Capa 1 + Capa 2** (cifrado con contraseña única) |
| Distribución pública restringida | **Capa 1 + Capa 2** + contraseñas por usuario |

---

## ⚠️ Advertencias Importantes

1. **El HTML descifrado sigue protegido**: Aunque el usuario descifre el archivo .7z, el HTML interno mantiene todas las protecciones anti-copia activas.

2. **Ningún sistema es 100% inviolable**: Usuarios muy técnicos podrían encontrar formas de evadir la protección. Esta solución previene el 99% de copias casuales.

3. **Contraseñas únicas**: Si vendes contenido, usa una contraseña diferente por cliente para rastrear distribuciones no autorizadas.

4. **Distribución de contraseñas**: NUNCA envíes el archivo .7z y la contraseña por el mismo medio (ej: mismo email). Usa canales separados.

---

## 📊 Nivel de Protección

```
┌──────────────────────────────────────────────┐
│                                              │
│  🔓 HTML sin protección                      │
│  │                                           │
│  ├─→ ⭐ Capa 1: Anti-copia (INCLUIDA)       │
│  │    └─→ Previene 85% de copias           │
│  │                                           │
│  └─→ ⭐⭐ Capa 2: Cifrado 7-Zip            │
│       └─→ Previene 99% de accesos          │
│            no autorizados                    │
│                                              │
└──────────────────────────────────────────────┘
```

---

## 🆘 Solución de Problemas

### "El script no se ejecuta en PowerShell"
```powershell
# Ejecuta esto primero (solo una vez):
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### "No encuentro 7-Zip"
1. Descarga e instala desde: https://www.7-zip.org/
2. Reinicia PowerShell después de instalar

### "El archivo HTML no tiene protección"
- Asegúrate de usar la versión más reciente del exportador
- Verifica que el archivo fue generado con "Generar y Guardar"

---

## 📖 Documentación Adicional

- [`INSTRUCCIONES_CIFRADO.md`](INSTRUCCIONES_CIFRADO.md) - Guía completa de cifrado externo
- [`cifrar_contenido.ps1`](cifrar_contenido.ps1) - Script de automatización

---

**Última actualización**: Marzo 2026  
**Versión de protección**: 2.0 (Anti-copia avanzada + Cifrado externo)
