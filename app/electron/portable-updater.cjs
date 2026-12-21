const { app } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const { latest, downloadVerified } = require("./portable-update-core.cjs");
const CALM = /^(|#\/?|#\/home|#\/chapter\/\d+)$/;
function reportUpdate(window, state, progress = -1) {
  if (window.isDestroyed()) return;
  window.setProgressBar(state === "downloading" ? progress : -1);
  window.webContents.send("learnai:update-progress", { state, progress });
}

async function launchSwap(file, manifest, target) {
  target = path.resolve(target);
  if (path.extname(target).toLowerCase() !== ".exe" || !fs.existsSync(target)) throw Error("invalid-portable-path");
  const cache = path.join(app.getPath("userData"), "updates-portable");
  const incoming = path.join(path.dirname(target), `.learnai-update-${crypto.randomUUID()}.exe`);
  // Copy before quitting, so an unwritable folder cannot close a working app.
  await fs.promises.copyFile(file, incoming, fs.constants.COPYFILE_EXCL);
  const script = path.join(cache, "apply-update.ps1");
  const config = path.join(cache, `apply-${crypto.randomUUID()}.json`);
  await fs.promises.writeFile(script, await fs.promises.readFile(path.join(__dirname, "apply-portable-update.ps1")));
  await fs.promises.writeFile(config, JSON.stringify({ target, incoming, cache, staged: file, sha256: manifest.sha256, version: manifest.version, appPid: process.pid, launcherPid: process.ppid, userData: app.getPath("userData") }));
  const child = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", script, "-ConfigPath", config], { detached: true, windowsHide: true, stdio: "ignore" });
  await new Promise((resolve, reject) => { child.once("spawn", resolve); child.once("error", reject); });
  child.unref(); app.quit();
}
function startPortableUpdater(window, canInstall = () => true) {
  const test = process.env.LEARNAI_UPDATE_TEST === "1";
  const options = test && process.env.LEARNAI_PORTABLE_FEED ? { url: process.env.LEARNAI_PORTABLE_FEED, allowLocal: true } : {};
  const log = message => { if (test && process.env.LEARNAI_UPDATE_LOG) fs.appendFileSync(process.env.LEARNAI_UPDATE_LOG, message + "\n"); };
  log("portable version " + app.getVersion());
  let available = null, downloaded = null, checking = false, busy = false;
  let retryAt = 0;
  const safe = () => !window.isDestroyed() && canInstall() && (test || CALM.test(new URL(window.webContents.getURL()).hash));
  async function offer() {
    if (!available || busy || Date.now() < retryAt || window.isDestroyed()) return;
    if (downloaded && !safe()) return;
    busy = true;
    try {
      if (!downloaded) {
        reportUpdate(window, "downloading", 0);
        downloaded = await downloadVerified(available, path.join(app.getPath("userData"), "updates-portable"), {
          allowLocal: Boolean(options.allowLocal),
          onProgress: ratio => reportUpdate(window, "downloading", ratio),
        });
        reportUpdate(window, "ready");
      }
      if (!safe()) return;
      log("applying portable " + available.version);
      await launchSwap(downloaded, available, process.env.PORTABLE_EXECUTABLE_FILE);
    } catch {
      retryAt = Date.now() + 60000;
      reportUpdate(window, "retrying");
      log("portable update will retry");
    } finally { busy = false; }
  }
  let needsNetwork = true;
  async function checkNow() {
    if (checking || busy) return { status: "busy" };
    checking = true;
    try {
      const info = await latest(app.getVersion(), options);
      needsNetwork = false;
      if (!info) return { status: "current", version: app.getVersion() };
      if (available?.version !== info.version) downloaded = null;
      available = info;
      void offer(); return { status: "available", version: info.version };
    } catch { needsNetwork = true; return { status: "offline" }; }
    finally { checking = false; }
  }
  void checkNow();
  const timers = [setInterval(checkNow, 4 * 60 * 60 * 1000), setInterval(() => { if (needsNetwork) void checkNow(); else void offer(); }, 20000)];
  window.once("closed", () => timers.forEach(clearInterval));
  return { checkNow };
}
module.exports = { startPortableUpdater, reportUpdate };
