const { contextBridge, ipcRenderer } = require("electron");

// Lets the app ask the desktop shell to look for a LearnAI school server on this network.
contextBridge.exposeInMainWorld("learnaiDesktop", {
  groq: { remember: input => ipcRenderer.invoke("learnai:groq-remember",input) },
  checkForUpdates: () => ipcRenderer.invoke("learnai:check-for-updates"),
  onUpdateProgress: callback => {
    const listen = (_, update) => callback(update);
    ipcRenderer.on("learnai:update-progress", listen);
    return () => ipcRenderer.removeListener("learnai:update-progress", listen);
  },
  openStudent: () => ipcRenderer.invoke("learnai:open-student"),
  startTrainingService: () => ipcRenderer.invoke("learnai:start-training-service"),
  schoolHost: {
    status: () => ipcRenderer.invoke("learnai:school-host:status"),
    setup: input => ipcRenderer.invoke("learnai:school-host:setup", input),
    start: () => ipcRenderer.invoke("learnai:school-host:start"),
    stop: () => ipcRenderer.invoke("learnai:school-host:stop"),
  },
  findSchoolServer: () => ipcRenderer.invoke("learnai:find-school-server"),
  findSchoolServers: () => ipcRenderer.invoke("learnai:find-school-servers"),
});
