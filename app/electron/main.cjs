const { app, BrowserWindow, Menu, dialog, ipcMain } = require("electron");
const path = require("node:path");

const rendererPath = app.isPackaged
  ? path.join(__dirname, "dist", "index.html")
  : path.join(__dirname, "..", "dist", "index.html");

async function openWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      zoomFactor: 0.8,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", (event) => event.preventDefault());
  window.once("ready-to-show", () => window.show());
  await window.loadFile(rendererPath);
  if (app.isPackaged) {
    try {
      require("./updater.cjs").startUpdater(window);
    } catch (error) {
      console.error("update:", error);
      if (process.env.LEARNAI_UPDATE_LOG) require("node:fs").appendFileSync(process.env.LEARNAI_UPDATE_LOG, String(error?.stack || error));
    }
  }
}

app.whenReady().then(async () => {
  ipcMain.handle("learnai:find-school-server", () => require("./find-server.cjs").findSchoolServer());
  Menu.setApplicationMenu(null);
  try {
    await openWindow();
  } catch (error) {
    dialog.showErrorBox("LearnAI", String(error));
    app.exit(1);
  }
});

app.on("window-all-closed", () => app.quit());
