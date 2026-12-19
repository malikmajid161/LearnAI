const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require("electron");
const { isAllowedHelpLink } = require("./external-links.cjs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
let schoolHost;
let updater;
if (!app.requestSingleInstanceLock()) app.exit(0);
app.on("second-instance", () => {
  const window = BrowserWindow.getAllWindows()[0];
  if (window) { if (window.isMinimized()) window.restore(); window.show(); window.focus(); }
});

const rendererPath = app.isPackaged
  ? path.join(process.resourcesPath, "web-app", "index.html")
  : path.join(__dirname, "..", "dist", "index.html");

async function openWindow() {
  const window = new BrowserWindow({
    icon: app.isPackaged ? path.join(__dirname, "learnai.ico") : path.join(__dirname, "..", "src", "assets", "brand", "learnai.ico"),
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

  require("./confirm-close.cjs").protectWindowClose(window, dialog);

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedHelpLink(url)) shell.openExternal(url).catch(error => console.error("help link:", error));
    return { action: "deny" };
  });
  window.webContents.on("will-navigate", (event) => event.preventDefault());
  window.once("ready-to-show", () => window.show());
  await window.loadFile(rendererPath);
  if (app.isPackaged) {
    try {
      updater = require("./updater.cjs").startUpdater(window, () => !schoolHost?.isRunning());
    } catch (error) {
      console.error("update:", error);
      if (process.env.LEARNAI_UPDATE_LOG) require("node:fs").appendFileSync(process.env.LEARNAI_UPDATE_LOG, String(error?.stack || error));
    }
  }
}

app.whenReady().then(async () => {
  ipcMain.handle("learnai:check-for-updates", event => {
    if (event.senderFrame?.url.split("#")[0] !== pathToFileURL(rendererPath).href) throw new Error("untrusted-window");
    return updater?.checkNow() || { status: "unavailable" };
  });
  ipcMain.handle("learnai:find-school-server", () => require("./find-server.cjs").findSchoolServer());
  ipcMain.handle("learnai:find-school-servers", () => require("./find-server.cjs").findSchoolServers());
  schoolHost = require("./school-host.cjs").createSchoolHost({
    executable: app.isPackaged
      ? path.join(process.resourcesPath, "school-server", "school-server.exe")
      : path.join(__dirname, "..", "server-dist", "school-server", "school-server.exe"),
    dataDirectory: path.join(app.getPath("userData"), "school-server"),
    webDirectory: app.isPackaged ? path.join(process.resourcesPath, "web-app") : path.join(__dirname, "..", "dist"),
  });
  for (const method of ["status", "setup", "start", "stop"]) {
    ipcMain.handle(`learnai:school-host:${method}`, (event, input) => {
      if (event.senderFrame?.url.split("#")[0] !== pathToFileURL(rendererPath).href) throw new Error("untrusted-window");
      return schoolHost[method](input);
    });
  }
  Menu.setApplicationMenu(null);
  try {
    await openWindow();
  } catch (error) {
    dialog.showErrorBox("LearnAI", String(error));
    app.exit(1);
  }
});

app.on("window-all-closed", () => app.quit());

app.on("before-quit", () => schoolHost?.stop());
