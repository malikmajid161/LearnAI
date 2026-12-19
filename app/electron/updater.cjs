// Checks for a new version when internet is available and asks before installing it.
const { app, dialog } = require("electron");
const { autoUpdater } = require("electron-updater");
const { startPortableUpdater } = require("./portable-updater.cjs");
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
  let postponed = false;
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
    if (!window.isDestroyed()) window.setProgressBar(p.percent / 100);
  });

  async function offer() {
    if (!available || busy || postponed || window.isDestroyed() || !canInstall()) return;
    if (!unattended && !CALM.test(new URL(window.webContents.getURL()).hash)) return;
    busy = true;
    try {
      if (!unattended) {
        const { response } = await dialog.showMessageBox(window, {
          type: "info",
          title: "LearnAI",
          message: "LearnAI ka naya update aaya hai\nA new LearnAI update is available",
          detail: `Version ${available.version}\n\nUpdate karne mein kuch minute lagen ge. App khud band ho ke dobara khulegi.\nThis takes a few minutes. The app will close and open again.`,
          buttons: ["Update", "Baad mein / Later"],
          defaultId: 0,
          cancelId: 1,
          noLink: true,
        });
        if (response !== 0) { postponed = true; return; }
      }
      if (!downloaded) { await autoUpdater.downloadUpdate(); downloaded = true; }
      if (window.isDestroyed() || !canInstall() || (!unattended && !CALM.test(new URL(window.webContents.getURL()).hash))) return;
      autoUpdater.quitAndInstall(true, true);
    } catch (error) {
      if (!window.isDestroyed()) {
        window.setProgressBar(-1);
        postponed = true;
        dialog.showMessageBox(window, {
          type: "warning",
          title: "LearnAI",
          message: "Update nahi ho saka. Internet check karein.\nThe update did not finish. Check the internet connection.",
          detail: "LearnAI pehle ki tarah chalti rahegi. / LearnAI keeps working as before.",
        });
      }
    } finally {
      busy = false;
    }
  }

  const check = async () => {
    postponed = false;
    try { const result = await autoUpdater.checkForUpdates(); return { status: result?.updateInfo && isNewer(result.updateInfo.version, app.getVersion()) ? "available" : "current", version: result?.updateInfo?.version }; }
    catch { return { status: "offline" }; }
  };
  check();
  const timers = [setInterval(check, CHECK_EVERY), setInterval(offer, ASK_AGAIN_EVERY)];
  window.once("closed", () => timers.forEach(clearInterval));
  return { checkNow: check };
}

module.exports = { startUpdater };
