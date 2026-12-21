# Instrucciones para abrir tu archivo de contenido ChargeLearn

¡Hola! Recibiste un archivo personalizado generado con ChargeLearn. Sigue estos pasos para visualizarlo:


1. Descarga el archivo adjunto (por ejemplo: contenido_A1.html, contenido_B2.html, etc.).
2. **Antes de abrir el archivo, colócalo en la carpeta definitiva donde deseas trabajar (por ejemplo, una carpeta personal en tu equipo).**
	- La autenticación quedará ligada a esa carpeta y a tu equipo. Si mueves el archivo después de autenticar, no podrás volver a abrirlo.
3. Haz doble clic sobre el archivo descargado para abrirlo.
4. Ingresa tu correo cuando se solicite. Si coincide con el registrado, el acceso quedará habilitado solo en esa carpeta y equipo.
5. El archivo se abrirá directamente en tu navegador web (recomendado: Chrome, Edge, Brave, Opera).
6. No necesitas instalar ningún programa ni librería adicional.
7. Si tienes dudas o el archivo no se visualiza correctamente, responde a este correo para recibir ayuda.



## Opciones avanzadas

### 1. Control de velocidad de voz en inglés
Si tu archivo incluye funciones de lectura en voz alta (text-to-speech):

- Busca el ícono o botón de altavoz junto a la palabra o frase.
- Haz clic para escuchar la pronunciación en inglés.
- Para ajustar la velocidad de la voz, utiliza el control deslizante o menú de velocidad (normalmente identificado como "Velocidad" o "Speed").
- Puedes seleccionar entre velocidad lenta, normal o rápida según tu preferencia.

### 2. Cargar y guardar cards en "Practica tu escritura"
En la sección "Practica tu escritura" puedes trabajar con tarjetas (cards) personalizadas:

- Para **cargar** cards existentes, haz clic en el botón "Cargar cards" o "Importar" y selecciona el archivo correspondiente (.json o .csv).
- Para **guardar** tus cards, utiliza el botón "Guardar cards" o "Exportar". El sistema descargará un archivo con tus tarjetas para que puedas reutilizarlas.
- Asegúrate de guardar tus avances antes de cerrar la página para no perder tu trabajo.

Si tienes dudas sobre estas funciones, enviar correo notas desde la encuesta disponible.

---

**Nota:** Si tu archivo es .json o .xml, puedes abrirlo con cualquier editor de texto o importarlo en la plataforma ChargeLearn si tienes acceso.

---


## Función de resumen
La función de resumen te permite obtener una visión general rápida del contenido trabajado:

- Facilita repasar los puntos clave y conceptos principales.
- Es útil para estudiar antes de una evaluación o repasar lo aprendido en cada sesión.
- Puedes usar el resumen como guía para enfocar tu práctica o identificar temas que necesitas reforzar.

## Encuesta de retroalimentación
Al final de tu experiencia, encontrarás una encuesta opcional. Te invitamos a completarla porque:

- Nos ayuda a mejorar la calidad y utilidad de los contenidos.
- Permite adaptar futuras entregas a tus necesidades y preferencias.
- Tus comentarios pueden influir en nuevas funciones o secciones.

¡Tu opinión es muy valiosa para nosotros!

---

## Exportar y proteger tu archivo interactivo (avanzado)

Si deseas máxima protección para tus cards o contenido, sigue este procedimiento detallado:

### Requisitos
- Tener Node.js instalado (descargar de https://nodejs.org)

### Pasos
1. **Recibe los archivos:**
   - El archivo de cards (ejemplo: `greetings_and_introductions.json`)
   - El script `exporter-node.js`
2. **Coloca ambos archivos en la misma carpeta.**
3. **Abre una terminal en esa carpeta:**
   - Windows: Shift + clic derecho > "Abrir ventana de PowerShell aquí" o "Abrir terminal aquí".
   - Mac/Linux: Click derecho > "Abrir en Terminal".
4. **Ejecuta el script:**
   - Escribe: `node exporter-node.js`
   - Si es la primera vez, el script instalará automáticamente la librería necesaria.
5. **Sigue las instrucciones en pantalla:**
   - Indica el nombre del archivo de cards (ejemplo: `greetings_and_introductions.json`).
   - Ingresa tu correo electrónico cuando lo pida.
   - Elige el nombre base para el archivo exportado (por ejemplo: "cards_final", "vocabularioA2", etc.). El archivo final tendrá ese nombre y la extensión .json.
6. **Listo:**
   - Se generará un archivo protegido (ejemplo: `cards_final.json`) que solo podrá abrirse en tu máquina y carpeta.

### Notas importantes
- Si cambias el archivo protegido de carpeta o de computadora, no podrás abrirlo.
- Si tienes dudas, consulta con soporte o revisa los mensajes en la terminal.
- El script exporter-node.js es seguro y no realiza cambios en tu sistema, solo protege tus archivos.

---

¡Disfruta tu contenido!