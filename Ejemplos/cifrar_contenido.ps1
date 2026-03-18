# Script de Cifrado Automático para ChargeLearn
# Cifra archivos HTML generados con 7-Zip AES-256

param(
    [Parameter(Mandatory=$false)]
    [string]$ArchivoHTML,
    
    [Parameter(Mandatory=$false)]
    [string]$Contraseña
)

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  🔐 ChargeLearn - Cifrado de Contenido HTML  " -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Buscar 7z.exe en ubicaciones comunes
$posibles7z = @(
    "C:\Program Files\7-Zip\7z.exe",
    "C:\Program Files (x86)\7-Zip\7z.exe",
    "$env:ProgramFiles\7-Zip\7z.exe",
    "${env:ProgramFiles(x86)}\7-Zip\7z.exe"
)

$7zPath = $null
foreach ($path in $posibles7z) {
    if (Test-Path $path) {
        $7zPath = $path
        break
    }
}

# Si no encontró 7z.exe, buscar en PATH
if (-not $7zPath) {
    $7zFromPath = Get-Command "7z" -ErrorAction SilentlyContinue
    if ($7zFromPath) {
        $7zPath = $7zFromPath.Source
    }
}

# Verificar instalación de 7-Zip
if (-not $7zPath) {
    Write-Host "❌ ERROR: 7-Zip no está instalado" -ForegroundColor Red
    Write-Host ""
    Write-Host "Por favor instala 7-Zip desde:" -ForegroundColor Yellow
    Write-Host "https://www.7-zip.org/" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Después de instalar, ejecuta este script nuevamente." -ForegroundColor Yellow
    Read-Host "Presiona Enter para salir"
    exit 1
}

Write-Host "✅ 7-Zip encontrado en: $7zPath" -ForegroundColor Green
Write-Host ""

# Si no se proporcionó archivo, buscar HTMLs en el directorio actual
if (-not $ArchivoHTML) {
    Write-Host "Buscando archivos HTML en el directorio actual..." -ForegroundColor Yellow
    $htmlFiles = Get-ChildItem -Path . -Filter "contenido_*.html" | Sort-Object LastWriteTime -Descending
    
    if ($htmlFiles.Count -eq 0) {
        Write-Host "❌ No se encontraron archivos HTML con el patrón 'contenido_*.html'" -ForegroundColor Red
        Write-Host ""
        $ArchivoHTML = Read-Host "Ingresa la ruta del archivo HTML a cifrar"
        
        if (-not (Test-Path $ArchivoHTML)) {
            Write-Host "❌ El archivo no existe: $ArchivoHTML" -ForegroundColor Red
            Read-Host "Presiona Enter para salir"
            exit 1
        }
    } else {
        Write-Host "📄 Archivos HTML encontrados:" -ForegroundColor Cyan
        for ($i = 0; $i -lt $htmlFiles.Count; $i++) {
            $file = $htmlFiles[$i]
            $size = [math]::Round($file.Length / 1KB, 2)
            Write-Host "  [$($i+1)] $($file.Name) ($size KB) - Modificado: $($file.LastWriteTime.ToString('dd/MM/yyyy HH:mm'))" -ForegroundColor White
        }
        Write-Host ""
        
        $seleccion = Read-Host "Selecciona el número del archivo (1-$($htmlFiles.Count)) o presiona Enter para el más reciente"
        
        if ([string]::IsNullOrWhiteSpace($seleccion)) {
            $ArchivoHTML = $htmlFiles[0].FullName
        } else {
            $index = [int]$seleccion - 1
            if ($index -ge 0 -and $index -lt $htmlFiles.Count) {
                $ArchivoHTML = $htmlFiles[$index].FullName
            } else {
                Write-Host "❌ Selección inválida" -ForegroundColor Red
                Read-Host "Presiona Enter para salir"
                exit 1
            }
        }
    }
}

# Verificar que el archivo exista
if (-not (Test-Path $ArchivoHTML)) {
    Write-Host "❌ El archivo no existe: $ArchivoHTML" -ForegroundColor Red
    Read-Host "Presiona Enter para salir"
    exit 1
}

Write-Host ""
Write-Host "📁 Archivo seleccionado:" -ForegroundColor Green
Write-Host "   $ArchivoHTML" -ForegroundColor White
Write-Host ""

# Solicitar contraseña si no se proporcionó
if (-not $Contraseña) {
    Write-Host "🔑 Ingresa la contraseña para cifrar el archivo" -ForegroundColor Yellow
    Write-Host "   (Recomendación: mínimo 12 caracteres, combinar mayúsculas, minúsculas, números y símbolos)" -ForegroundColor Gray
    Write-Host ""
    
    $securePass1 = Read-Host "Contraseña" -AsSecureString
    $securePass2 = Read-Host "Confirmar contraseña" -AsSecureString
    
    $pass1 = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePass1))
    $pass2 = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePass2))
    
    if ($pass1 -ne $pass2) {
        Write-Host "❌ Las contraseñas no coinciden" -ForegroundColor Red
        Read-Host "Presiona Enter para salir"
        exit 1
    }
    
    if ($pass1.Length -lt 8) {
        Write-Host "⚠️  Advertencia: La contraseña es muy corta (menor a 8 caracteres)" -ForegroundColor Yellow
        $continuar = Read-Host "¿Deseas continuar de todas formas? (S/N)"
        if ($continuar -ne "S" -and $continuar -ne "s") {
            Write-Host "Operación cancelada" -ForegroundColor Yellow
            Read-Host "Presiona Enter para salir"
            exit 0
        }
    }
    
    $Contraseña = $pass1
}

# Generar nombre de archivo de salida
$archivoBase = [System.IO.Path]::GetFileNameWithoutExtension($ArchivoHTML)
$fecha = Get-Date -Format "yyyyMMdd_HHmmss"
$nombreSalida = "${archivoBase}_cifrado_${fecha}.7z"

Write-Host ""
Write-Host "🔒 Cifrando archivo..." -ForegroundColor Yellow
Write-Host "   Método: AES-256" -ForegroundColor Gray
Write-Host "   Compresión: Máxima" -ForegroundColor Gray
Write-Host "   Cifrado de nombres: Activado" -ForegroundColor Gray
Write-Host ""

# Ejecutar 7-Zip
try {
    $argumentos = @(
        "a",                    # añadir/crear archivo
        "-p$Contraseña",        # contraseña
        "-mhe=on",              # cifrar nombres de archivos
        "-mx=9",                # máxima compresión
        "-mmt=on",              # multi-threading
        "-sdel",                # eliminar archivos después de comprimir (opcional, comentar si no deseas)
        $nombreSalida,
        $ArchivoHTML
    )
    
    # Ejecutar sin mostrar contraseña en pantalla
    $process = Start-Process -FilePath $7zPath -ArgumentList $argumentos -NoNewWindow -Wait -PassThru
    
    if ($process.ExitCode -eq 0) {
        Write-Host "✅ ¡Archivo cifrado exitosamente!" -ForegroundColor Green
        Write-Host ""
        Write-Host "📦 Archivo de salida:" -ForegroundColor Cyan
        Write-Host "   $nombreSalida" -ForegroundColor White
        
        $archivoInfo = Get-Item $nombreSalida
        $tamañoKB = [math]::Round($archivoInfo.Length / 1KB, 2)
        Write-Host "   Tamaño: $tamañoKB KB" -ForegroundColor Gray
        Write-Host ""
        
        Write-Host "⚠️  IMPORTANTE - Instrucciones de distribución:" -ForegroundColor Yellow
        Write-Host "   1. Envía el archivo .7z al destinatario por un canal (ej: email)" -ForegroundColor White
        Write-Host "   2. Envía la contraseña por un canal DIFERENTE (ej: WhatsApp, SMS)" -ForegroundColor White
        Write-Host "   3. NUNCA envíes archivo y contraseña juntos" -ForegroundColor White
        Write-Host ""
        Write-Host "   El archivo HTML contiene protección anti-copia adicional:" -ForegroundColor Cyan
        Write-Host "   • Copia de texto deshabilitada" -ForegroundColor Gray
        Write-Host "   • Clic derecho bloqueado" -ForegroundColor Gray
        Write-Host "   • DevTools deshabilitadas" -ForegroundColor Gray
        Write-Host "   • Marca de agua visible" -ForegroundColor Gray
        Write-Host ""
        
        # Preguntar si desea abrir la carpeta
        $abrirCarpeta = Read-Host "¿Deseas abrir la carpeta donde se guardó el archivo? (S/N)"
        if ($abrirCarpeta -eq "S" -or $abrirCarpeta -eq "s") {
            explorer.exe /select,$archivoInfo.FullName
        }
        
    } else {
        Write-Host "❌ Error al cifrar el archivo (Código de salida: $($process.ExitCode))" -ForegroundColor Red
    }
    
} catch {
    Write-Host "❌ Error durante el cifrado:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

Write-Host ""
Read-Host "Presiona Enter para salir"
