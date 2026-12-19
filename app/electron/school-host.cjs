const { spawn } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const os = require("node:os");

function createSchoolHost({ executable, dataDirectory, webDirectory }) {
  let child = null;
  let starting = null;
  const args = command => ["--data-dir", dataDirectory, "--web-dir", webDirectory, "--command", command];
  const addresses = () => {
    const found = new Set();
    for (const [name, entries] of Object.entries(os.networkInterfaces())) for (const item of entries || []) {
      if (/vEthernet|WSL|Docker|VMware|VirtualBox|Loopback|Bluetooth/i.test(name)) continue;
      if (item.family === "IPv4" && !item.internal && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(item.address)) found.add(`http://${item.address}:8100`);
    }
    return [...found];
  };
  function command(name, input) {
    return new Promise((resolve, reject) => {
      if (!fs.existsSync(executable)) return reject(new Error("runtime-unavailable"));
      const process = spawn(executable, args(name), { windowsHide: true, stdio: ["pipe", "pipe", "pipe"], shell: false });
      let output = "";
      process.stderr.resume();
      process.stdin.on("error", () => {});
      const timer = setTimeout(() => { process.kill(); reject(new Error("server-timeout")); }, 20000);
      process.stdout.on("data", chunk => { output += chunk; if (output.length > 65536) process.kill(); });
      process.once("error", () => { clearTimeout(timer); reject(new Error("server-start-failed")); });
      process.once("exit", code => {
        clearTimeout(timer);
        if (code !== 0) return reject(new Error("server-setup-failed"));
        try { resolve(JSON.parse(output)); } catch { reject(new Error("server-response-invalid")); }
      });
      process.stdin.end(input ? JSON.stringify(input) : "");
    });
  }
  function healthy() {
    return new Promise(resolve => {
      const request = http.get("http://127.0.0.1:8100/health", response => {
        let body = ""; response.on("data", chunk => { body += chunk; if (body.length > 2000) request.destroy(); });
        response.on("end", () => { try { resolve(JSON.parse(body).service === "learnai-access"); } catch { resolve(false); } });
      });
      request.setTimeout(500, () => request.destroy());
      request.on("error", () => resolve(false));
    });
  }
  function freePort() {
    return new Promise(resolve => {
      const socket = net.createServer(); socket.once("error", () => resolve(false));
      socket.listen(8100, "0.0.0.0", () => socket.close(() => resolve(true)));
    });
  }
  async function status() {
    const available = fs.existsSync(executable);
    const info = available ? await command("status") : {};
    return { available, configured: Boolean(info.configured), teacherAccountNeeded: Boolean(info.teacherAccountNeeded), teacherId: info.teacherId || undefined, running: Boolean(child && child.exitCode === null && await healthy()), urls: addresses() };
  }
  async function setup(input) {
    if (!input) throw new Error("invalid-setup");
    if (input.completeTeacherAccount !== true && [input.school, input.teacher].some(s => typeof s !== "string" || !s.trim() || s.length > 80)) throw new Error("invalid-setup");
    if (input.teacherId !== undefined && (!/^[a-z][a-z0-9_]{2,29}$/i.test(input.teacherId) || typeof input.password !== "string" || input.password.length < 6 || input.password.length > 64)) throw new Error("invalid-teacher-login");
    return command("setup", { school: input.school?.trim(), teacher: input.teacher?.trim(), teacherId: input.teacherId, password: input.password, completeTeacherAccount: input.completeTeacherAccount === true });
  }
  async function start() {
    if (starting) return starting;
    starting = (async () => {
      if (child && child.exitCode === null) return status();
      const current = await status();
      if (!current.available) throw new Error("runtime-unavailable");
      if (!current.configured) throw new Error("setup-required");
      if (!await freePort()) throw new Error("port-in-use");
      fs.mkdirSync(dataDirectory, { recursive: true });
      const log = fs.openSync(path.join(dataDirectory, "server.log"), "a");
      const process = spawn(executable, args("serve"), { windowsHide: true, stdio: ["ignore", log, log], shell: false });
      fs.closeSync(log); child = process;
      process.on("error", () => { if (child === process) child = null; });
      process.on("exit", () => { if (child === process) child = null; });
      for (let i = 0; i < 150; i++) {
        if (!child || process.exitCode !== null) break;
        if (await healthy()) return status();
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      stop(); throw new Error("server-start-failed");
    })();
    try { return await starting; } finally { starting = null; }
  }
  function stop() { if (child) { child.kill(); child = null; } return { running: false }; }
  return { status, setup, start, stop, isRunning: () => Boolean(child && child.exitCode === null) };
}
module.exports = { createSchoolHost };
