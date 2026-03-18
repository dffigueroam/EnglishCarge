@echo off
REM =============================================
REM  Servidor web portable para archivos interactivos
REM =============================================
echo =============================================
echo  INSTRUCCIONES PARA USAR EL ARCHIVO INTERACTIVO
echo =============================================
echo.
echo 1. Si NO tienes Node.js instalado, descargalo e instalalo desde:
echo    https://nodejs.org/
echo.
echo 2. Una vez instalado Node.js, vuelve a ejecutar este archivo (servidor_portable.bat)
echo.
echo 3. Se abrira un servidor local en el puerto 8081.
echo    Abre tu navegador y visita: http://localhost:8081/
echo    Desde ahi puedes abrir el archivo HTML interactivo sin errores de seguridad.
echo.
echo 4. Para detener el servidor, cierra esta ventana.
echo ---------------------------------------------
echo.
REM Cierra procesos previos de node y http-server
TASKKILL /F /IM node.exe >nul 2>&1
TASKKILL /F /IM http-server.exe >nul 2>&1



REM Prueba puertos 8081, 8082, 8085, 9000
set PORTS=8081 8082 8085 9000
set FOUND=0
for %%P in (%PORTS%) do (
	if !FOUND! == 0 (
		echo Intentando iniciar en el puerto %%P...
		npx http-server . -p %%P --cors --no-auto-index
		if !ERRORLEVEL! == 0 (
			set FOUND=1
			echo.
			echo =============================================
			echo  Servidor iniciado en http://localhost:%%P/
			echo =============================================
			goto :END
		)
	)
)
echo No se pudo iniciar el servidor en los puertos 8081, 8082, 8085 ni 9000. Cierra otros servidores o reinicia tu PC.
pause
exit /b
:END

REM Espera a que el usuario cierre la ventana
pause
