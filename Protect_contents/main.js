// Handler para obtener todos los archivos JSON de la carpeta Cards
ipcMain.handle('get-cards-json', async () => {
  try {
    const cardsDir = path.join(__dirname, 'Cards');
    if (!fs.existsSync(cardsDir)) return [];
    const files = fs.readdirSync(cardsDir).filter(f => f.endsWith('.json'));
    const cards = files.map(f => {
      const content = fs.readFileSync(path.join(cardsDir, f), 'utf8');
      return { file: f, data: JSON.parse(content) };
    });
    return cards;
  } catch (err) {
    return [];
  }
});
// main.js
// Electron main process for MAC/email authentication app

const { app, BrowserWindow, ipcMain, dialog } = require('electron');
// Handler para abrir el diálogo nativo de selección de archivo HTML
ipcMain.handle('select-html-file', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Selecciona el archivo HTML a proteger',
    filters: [{ name: 'HTML', extensions: ['html', 'htm'] }],
    properties: ['openFile']
  });
  if (canceled || !filePaths.length) return null;
  return filePaths[0];
});
const path = require('path');
const fs = require('fs');
const macaddress = require('node-macaddress');

const CONFIG_PATH = path.join(app.getPath('userData'), 'auth-config.json');



function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  win.loadFile('setup.html'); // Siempre mostrar la UI de protección
}


app.whenReady().then(() => {
  createWindow();
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});


app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// IPC handlers for auth logic
ipcMain.handle('get-mac', async () => {
  return await macaddress.one();
});
ipcMain.handle('get-auth-config', async () => {
  if (fs.existsSync(CONFIG_PATH)) {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  }
  return null;
});
ipcMain.handle('save-auth-config', async (event, config) => {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  return true;
});

// Nuevo handler para proteger y generar paquete
ipcMain.handle('protect-and-generate', async (event, { filePath, clientName, clientEmail }) => {
  try {
    // Crear carpeta de salida
    const outDir = path.join(__dirname, 'paquete_protegido_' + Date.now());
    fs.mkdirSync(outDir);
    // Copiar HTML original
    const htmlName = path.basename(filePath);
    const destHtml = path.join(outDir, htmlName);
    fs.copyFileSync(filePath, destHtml);
    // Crear config protegida (sin MAC, se "quema" en primer uso del cliente)
    const config = {
      email: clientEmail,
      nombre: clientName,
      html: htmlName
    };
    fs.writeFileSync(path.join(outDir, 'auth-config.json'), JSON.stringify(config, null, 2));
    // Copiar archivos necesarios de la app (main.js, preload.js, renderer.js, package.json)
    const filesToCopy = ['main.js', 'preload.js', 'renderer.js', 'package.json'];
    filesToCopy.forEach(f => {
      fs.copyFileSync(path.join(__dirname, f), path.join(outDir, f));
    });
    // (Opcional) Copiar node_modules si se requiere ejecución directa
    // fs.cpSync(path.join(__dirname, 'node_modules'), path.join(outDir, 'node_modules'), { recursive: true });
    return { success: true, outDir, htmlName };
  } catch (err) {
    return { success: false, error: err.message };
  }
});
