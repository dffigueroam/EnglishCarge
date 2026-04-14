// preload.js
// Exposes secure APIs to renderer

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('authAPI', {
  getMac: () => ipcRenderer.invoke('get-mac'),
  getAuthConfig: () => ipcRenderer.invoke('get-auth-config'),
  saveAuthConfig: (config) => ipcRenderer.invoke('save-auth-config', config),
  protectAndGenerate: (filePath, clientName, clientEmail) => ipcRenderer.invoke('protect-and-generate', { filePath, clientName, clientEmail }),
  selectHtmlFile: () => ipcRenderer.invoke('select-html-file'),
  getCardsJson: () => ipcRenderer.invoke('get-cards-json')
});
