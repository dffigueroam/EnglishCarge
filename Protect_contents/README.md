# Instrucciones de Uso: App Protegida por MAC y Correo

## 1. Requisitos previos
- Tener instalado [Node.js](https://nodejs.org/)
- Tener la carpeta completa del proyecto (incluyendo `package.json`, `main.js`, `preload.js`, `renderer.js`, `nombre_entrega.html` y `node_modules/`)

## 2. Instalación de dependencias (solo la primera vez)
Abre una terminal en la carpeta del proyecto y ejecuta:

```
npm install
```

Esto instalará Electron y las dependencias necesarias.

## 3. Ejecución de la app
En la misma terminal, ejecuta:

```
npm start
```

Esto abrirá la ventana de la app protegida.

## 4. Primer uso (registro)
- Ingresa el correo electrónico cuando la app lo solicite.
- La app detectará la MAC address de la máquina y guardará ambos datos.
- Si el registro es exitoso, se mostrará el contenido de `nombre_entrega.html`.

## 5. Usos posteriores
- Al abrir la app, deberás ingresar el mismo correo.
- La app validará que la MAC address coincida con la registrada.
- Si ambos coinciden, se mostrará el contenido protegido.
- Si no coinciden, el acceso será bloqueado.

## 6. Cambiar el archivo HTML interactivo
- Puedes reemplazar `nombre_entrega.html` por cualquier otro archivo HTML interactivo.
- Solo asegúrate de que el nombre coincida con el especificado en `main.js`:
  ```js
  win.loadFile('nombre_entrega.html');
  ```

## 7. Empaquetar como .exe (opcional)
Para entregar la app como ejecutable, puedes usar [electron-packager](https://www.npmjs.com/package/electron-packager) o [electron-builder](https://www.npmjs.com/package/electron-builder). Consulta la documentación oficial para más detalles.

---

**Soporte:** Si tienes dudas, contacta al creador de la app.
