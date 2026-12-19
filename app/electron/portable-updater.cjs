const { app, dialog } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const { latest, downloadVerified } = require("./portable-update-core.cjs");
const CALM = /^(|#\/?|#\/home|#\/chapter\/\d+)$/;
const text = {
  available: ["A new LearnAI update is available", "LearnAI کی نئی اپ ڈیٹ دستیاب ہے"],
  download: ["Download update", "اپ ڈیٹ ڈاؤن لوڈ کریں"], later: ["Later", "بعد میں"],
  ready: ["Your update is ready", "آپ کی اپ ڈیٹ تیار ہے"],
  restart: ["Restart & update", "دوبارہ کھولیں اور اپ ڈیٹ کریں"],
  detail: ["Your classes and saved work will stay in place. LearnAI will close and reopen with the new version.", "آپ کی کلاسیں اور محفوظ کام وہیں رہیں گے۔ LearnAI نئے ورژن کے ساتھ بند ہو کر دوبارہ کھلے گا۔"],
  failed: ["The update could not finish. Your current app will keep working. Try again when connected to the internet.", "اپ ڈیٹ مکمل نہیں ہوئی۔ موجودہ ایپ کام کرتی رہے گی۔ انٹرنیٹ سے جڑ کر دوبارہ کوشش کریں۔"],
};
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
  let available = null, downloaded = null, checking = false, busy = false, postponed = false;
  const safe = () => !window.isDestroyed() && canInstall() && (test || CALM.test(new URL(window.webContents.getURL()).hash));
  async function offer() {
    if (!available || busy || postponed || !safe()) return;
    busy = true;
    try {
      let ur = false;
      try { ur = await window.webContents.executeJavaScript('localStorage.getItem("learnai.interface-language") === "ur"'); } catch {}
      const t = key => text[key][ur ? 1 : 0];
      if (!downloaded) {
        if (!test && (await dialog.showMessageBox(window, { type: "info", title: "LearnAI", message: t("available"), detail: `Version ${available.version}`, buttons: [t("download"), t("later")], defaultId: 0, cancelId: 1, noLink: true })).response !== 0) { postponed = true; return; }
        downloaded = await downloadVerified(available, path.join(app.getPath("userData"), "updates-portable"), { allowLocal: Boolean(options.allowLocal), onProgress: ratio => { if (!window.isDestroyed()) window.setProgressBar(ratio); } });
        if (!window.isDestroyed()) window.setProgressBar(-1);
      }
      if (!safe()) return;
      if (!test && (await dialog.showMessageBox(window, { type: "info", title: "LearnAI", message: t("ready"), detail: t("detail"), buttons: [t("restart"), t("later")], defaultId: 0, cancelId: 1, noLink: true })).response !== 0) { postponed = true; return; }
      if (safe()) { log("applying portable " + available.version); await launchSwap(downloaded, available, process.env.PORTABLE_EXECUTABLE_FILE); }
    } catch {
      postponed = true;
      if (!window.isDestroyed()) { window.setProgressBar(-1); if (!test) await dialog.showMessageBox(window, { type: "warning", title: "LearnAI", message: text.failed[0] + "\n" + text.failed[1] }); }
      log("portable update postponed after an error");
    } finally { busy = false; }
  }
  async function checkNow() {
    if (checking || busy) return { status: "busy" };
    checking = true;
    try {
      const info = await latest(app.getVersion(), options);
      if (!info) return { status: "current", version: app.getVersion() };
      if (available?.version !== info.version) downloaded = null;
      available = info; postponed = false;
      void offer(); return { status: "available", version: info.version };
    } catch { return { status: "offline" }; }
    finally { checking = false; }
  }
  void checkNow();
  const timers = [setInterval(checkNow, 4 * 60 * 60 * 1000), setInterval(offer, 20000)];
  window.once("closed", () => timers.forEach(clearInterval));
  return { checkNow };
}
module.exports = { startPortableUpdater };
