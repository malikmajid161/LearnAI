// Checks for a new version when internet is available and asks before installing it.
const { dialog } = require("electron");
const { autoUpdater } = require("electron-updater");

const CHECK_EVERY = 4 * 60 * 60 * 1000;
const ASK_AGAIN_EVERY = 20 * 1000;
// Only interrupt on calm screens, never inside a lesson, activity or quiz.
const CALM = /^(|#\/?|#\/home|#\/chapter\/\d+)$/;

function startUpdater(window, canInstall = () => true) {
  const unattended = process.env.LEARNAI_UPDATE_TEST === "1";
  let available = null;
  let busy = false;
  let postponed = false;
  if (unattended && process.env.LEARNAI_UPDATE_LOG) {
    const write = (...parts) => require("node:fs").appendFileSync(process.env.LEARNAI_UPDATE_LOG, parts.map(String).join(" ") + "\n");
    autoUpdater.logger = { info: write, warn: write, error: write, debug: write };
  }
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  // Offline is normal for a school lab; a failed check must stay silent.
  autoUpdater.on("error", (error) => console.error("update:", error?.message));
  autoUpdater.on("update-available", (info) => { available = info; offer(); });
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
      await autoUpdater.downloadUpdate();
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

  const check = () => {
    postponed = false;
    autoUpdater.checkForUpdates().catch(() => {});
  };
  check();
  const timers = [setInterval(check, CHECK_EVERY), setInterval(offer, ASK_AGAIN_EVERY)];
  window.once("closed", () => timers.forEach(clearInterval));
}

module.exports = { startUpdater };
