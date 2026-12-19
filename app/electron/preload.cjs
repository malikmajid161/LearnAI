const { contextBridge, ipcRenderer } = require("electron");

// Lets the app ask the desktop shell to look for a LearnAI school server on this network.
contextBridge.exposeInMainWorld("learnaiDesktop", {
  findSchoolServer: () => ipcRenderer.invoke("learnai:find-school-server"),
});
