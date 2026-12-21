const { app, BrowserWindow, Menu, dialog, ipcMain, shell, safeStorage } = require("electron");
const { isAllowedHelpLink } = require("./external-links.cjs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
let schoolHost;
let trainingHost;
let updater;
if (!app.requestSingleInstanceLock()) app.exit(0);
const updateRequested = args => args.some(arg => /^learnai:\/\/update\/?$/i.test(arg));
app.on("second-instance", (_, args) => {
  if (updateRequested(args)) void updater?.checkNow();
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
      const portable = process.env.PORTABLE_EXECUTABLE_FILE;
      app.setAsDefaultProtocolClient("learnai", portable || process.execPath);
      updater = require("./updater.cjs").startUpdater(window, () => !schoolHost?.isRunning());
      // Both updaters already check on startup, including protocol launches.
    } catch (error) {
      console.error("update:", error);
      if (process.env.LEARNAI_UPDATE_LOG) require("node:fs").appendFileSync(process.env.LEARNAI_UPDATE_LOG, String(error?.stack || error));
    }
  }
}

app.whenReady().then(async () => {
  trainingHost = require("./training-host.cjs").createTrainingHost({
    runtime: app.isPackaged
      ? path.join(process.resourcesPath, "training-server", "training-server.exe")
      : path.join(__dirname, "..", "server-dist", "training-server", "training-server.exe"),
    source: app.isPackaged
      ? path.join(process.resourcesPath, "training-service")
      : path.join(__dirname, "..", "..", "services", "training"),
  });
  ipcMain.handle("learnai:start-training-service", event => {
    if (event.senderFrame?.url.split("#")[0] !== pathToFileURL(rendererPath).href) throw new Error("untrusted-window");
    return trainingHost.start();
  });
  const keyFile = path.join(app.getPath("userData"), "school-server", "groq-key.encrypted");
  const trusted = event => event.senderFrame?.url.split("#")[0] === pathToFileURL(rendererPath).href;
  try {
    if (safeStorage.isEncryptionAvailable() && require("node:fs").existsSync(keyFile))
      process.env.GROQ_API_KEY = safeStorage.decryptString(require("node:fs").readFileSync(keyFile));
  } catch { /* A moved Windows profile can reconnect from the teacher setup. */ }
  ipcMain.handle("learnai:groq-remember", async (event, input) => {
    if (!trusted(event) || !input || !/^gsk_[A-Za-z0-9_-]{16,196}$/.test(input.key) || typeof input.token !== "string" || input.token.length > 300) throw new Error("invalid-key-setup");
    const url = new URL(input.server);
    if (!["127.0.0.1", "localhost"].includes(url.hostname) || url.port !== "8100" || url.protocol !== "http:" || !schoolHost?.isRunning()) return {persistent:false};
    const response = await fetch("http://127.0.0.1:8100/teacher/classes", {headers:{Authorization:"Bearer "+input.token},signal:AbortSignal.timeout(5000)});
    if (!response.ok) throw new Error("teacher-required");
    process.env.GROQ_API_KEY = input.key;
    if (!safeStorage.isEncryptionAvailable()) return {persistent:false};
    require("node:fs").mkdirSync(path.dirname(keyFile),{recursive:true});
    require("node:fs").writeFileSync(keyFile,safeStorage.encryptString(input.key));
    return {persistent:true};
  });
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
  ipcMain.handle("learnai:open-student", async event => {
    if (event.senderFrame?.url.split("#")[0] !== pathToFileURL(rendererPath).href || !schoolHost.isRunning())
      throw new Error("school-server-required");
    await shell.openExternal("http://127.0.0.1:8100/");
  });
  Menu.setApplicationMenu(null);
  try {
    await openWindow();
  } catch (error) {
    dialog.showErrorBox("LearnAI", String(error));
    app.exit(1);
  }
});

app.on("window-all-closed", () => app.quit());

app.on("before-quit", () => {
  schoolHost?.stop();
  trainingHost?.stop();
});
