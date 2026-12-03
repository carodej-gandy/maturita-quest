import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  load: (name: string) => ipcRenderer.invoke('data:load', name),
  save: (name: string, json: string) => ipcRenderer.invoke('data:save', name, json),
  exportFile: (defaultName: string, text: string) => ipcRenderer.invoke('file:export', defaultName, text),
  importFile: () => ipcRenderer.invoke('file:import'),
  openDataFolder: () => ipcRenderer.invoke('data:folder'),
});
