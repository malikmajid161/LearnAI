const { spawn } = require("node:child_process");
const { existsSync } = require("node:fs");
const { join } = require("node:path");

const url = "http://127.0.0.1:8000/capabilities";

function createTrainingHost({ runtime, source }) {
  let child;
  let starting;
  async function ready() {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1000) });
      return response.ok && (await response.json()).service === "learnai-training";
    } catch {
      return false;
    }
  }

  async function launch() {
    if (await ready()) return true;
    const bundled = existsSync(runtime);
    if (!bundled && !existsSync(join(source, "desktop_server.py"))) return false;
    const process = spawn(bundled ? runtime : "python", bundled ? [] : ["desktop_server.py"], {
      cwd: bundled ? undefined : source,
      windowsHide: true,
      stdio: "ignore",
      shell: false,
    });
    child = process;
    let stopped = false;
    const detach = () => {
      stopped = true;
      if (child === process) child = undefined;
    };
    process.once("error", detach);
    process.once("exit", detach);
    for (let i = 0; i < 100 && !stopped; i++) {
      if (await ready()) return true;
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    if (child === process) process.kill();
    return false;
  }

  return {
    start() {
      if (!starting) starting = launch().finally(() => { starting = undefined; });
      return starting;
    },
    stop() { child?.kill(); },
  };
}

module.exports = { createTrainingHost };
