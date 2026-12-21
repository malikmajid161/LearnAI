// Downloads updates in the background and restarts at a safe point.
const { app } = require("electron");
const { autoUpdater } = require("electron-updater");
const { startPortableUpdater, reportUpdate } = require("./portable-updater.cjs");
const { isNewer } = require("./portable-update-core.cjs");

const CHECK_EVERY = 4 * 60 * 60 * 1000;
const ASK_AGAIN_EVERY = 20 * 1000;
// Only interrupt on calm screens, never inside a lesson, activity or quiz.
const CALM = /^(|#\/?|#\/home|#\/chapter\/\d+)$/;

function startUpdater(window, canInstall = () => true) {
  if (process.env.PORTABLE_EXECUTABLE_FILE) return startPortableUpdater(window, canInstall);
  const unattended = process.env.LEARNAI_UPDATE_TEST === "1";
  let available = null;
  let busy = false;
  let retryAt = 0;
  let needsNetwork = true;
  let checking = false;
  let downloaded = false;
  if (unattended && process.env.LEARNAI_UPDATE_LOG) {
    const write = (...parts) => require("node:fs").appendFileSync(process.env.LEARNAI_UPDATE_LOG, parts.map(String).join(" ") + "\n");
    autoUpdater.logger = { info: write, warn: write, error: write, debug: write };
  }
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  // Offline is normal for a school lab; a failed check must stay silent.
  autoUpdater.on("error", (error) => console.error("update:", error?.message));
  autoUpdater.on("update-available", (info) => { if (available?.version !== info.version) downloaded = false; available = info; offer(); });
  autoUpdater.on("download-progress", (p) => {
    reportUpdate(window, "downloading", p.percent / 100);
  });

  const safe = () => !window.isDestroyed() && canInstall() &&
    (unattended || CALM.test(new URL(window.webContents.getURL()).hash));
  async function offer() {
    if (!available || busy || Date.now() < retryAt || window.isDestroyed() || (downloaded && !safe())) return;
    busy = true;
    try {
      if (!downloaded) {
        reportUpdate(window, "downloading", 0);
        await autoUpdater.downloadUpdate();
        downloaded = true;
        reportUpdate(window, "ready");
      }
      if (safe()) autoUpdater.quitAndInstall(true, true);
    } catch {
      retryAt = Date.now() + 60000;
      reportUpdate(window, "retrying");
    } finally { busy = false; }
  }
  const check = async () => {
    if (busy || checking) return { status: "busy" };
    checking = true;
    try {
      const result = await autoUpdater.checkForUpdates();
      needsNetwork = false;
      return { status: result?.updateInfo && isNewer(result.updateInfo.version, app.getVersion()) ? "available" : "current", version: result?.updateInfo?.version };
    } catch {
      needsNetwork = true;
      return { status: "offline" };
    } finally { checking = false; }
  };
  check();
  const timers = [setInterval(check, CHECK_EVERY), setInterval(() => { if (needsNetwork) void check(); else void offer(); }, ASK_AGAIN_EVERY)];
  window.once("closed", () => timers.forEach(clearInterval));
  return { checkNow: check };
}

module.exports = { startUpdater };
