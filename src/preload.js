const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getBalances: () => ipcRenderer.invoke('get-balances'),
  getConfig: () => ipcRenderer.invoke('get-config'),
  onRecordingStatus: (callback) => ipcRenderer.on('recording-status', callback),
  setRecordingStatus: (status) => ipcRenderer.send('recording-status', status),
});