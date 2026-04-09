// preload.js
// Exposes secure APIs to renderer

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('authAPI', {
  getMac: () => ipcRenderer.invoke('get-mac'),
  getAuthConfig: () => ipcRenderer.invoke('get-auth-config'),
  saveAuthConfig: (config) => ipcRenderer.invoke('save-auth-config', config)
});
