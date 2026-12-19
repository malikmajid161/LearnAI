const http = require("node:http");
const os = require("node:os");
const dgram = require("node:dgram");

const PORT = 8100;

function probe(host, { port = PORT } = {}) {
  return new Promise((resolve) => {
    const request = http.get({ host, port, path: "/health", timeout: 900 }, (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("error", () => resolve(null));
      response.on("aborted", () => resolve(null));
      response.on("data", (chunk) => {
        body += chunk;
        if (body.length > 2000) request.destroy();
      });
      response.on("end", () => {
        try {
          const health = JSON.parse(body);
          resolve(response.statusCode === 200 && health.ok === true && health.service === "learnai-access" ? `http://${host}:${port}` : null);
        } catch {
          resolve(null);
        }
      });
    });
    request.on("timeout", () => request.destroy());
    request.on("error", () => resolve(null));
    request.on("close", () => resolve(null));
  });
}

function candidates() {
  const hosts = ["127.0.0.1"];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    if (/vEthernet|WSL|Docker|VMware|VirtualBox|Loopback|Bluetooth/i.test(name)) continue;
    for (const item of list || []) {
      if (item.family !== "IPv4" || item.internal) continue;
      if (!/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(item.address)) continue;
      const prefix = item.address.split(".").slice(0, 3).join(".");
      for (let last = 1; last <= 254; last += 1) {
        const host = `${prefix}.${last}`;
        if (!hosts.includes(host)) hosts.push(host);
      }
    }
  }
  return hosts;
}

function broadcastTargets() {
  const result = new Set(["255.255.255.255"]);
  for (const [name, entries] of Object.entries(os.networkInterfaces())) {
    if (/vEthernet|WSL|Docker|VMware|VirtualBox|Loopback|Bluetooth/i.test(name)) continue;
    for (const item of entries || []) {
      if (item.family !== "IPv4" || item.internal) continue;
      const ip = item.address.split(".").map(Number);
      if (!/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(item.address)) continue;
      const mask = item.netmask.split(".").map(Number);
      result.add(ip.map((part, i) => part | (255 ^ mask[i])).join("."));
    }
  }
  return [...result];
}

// Broadcast works across the Wi-Fi subnet even when its mask is wider than /24.
// The responder shares only a service marker; verify HTTP health before using it.
function discoverBroadcast({ targets = broadcastTargets(), waitMs = 1200, collect = false, port = PORT, discoveryPort = 8101 } = {}) {
  return new Promise(resolve => {
    const socket = dgram.createSocket("udp4");
    const checked = new Set();
    const found = new Set();
    let done = false;
    const finish = address => {
      if (done) return;
      done = true; clearTimeout(timer);
      try { socket.close(); } catch {}
      resolve(collect ? [...found] : address);
    };
    const timer = setTimeout(() => finish(null), waitMs);
    socket.on("error", () => finish(null));
    socket.on("message", (message, remote) => {
      if (message.toString() !== `learnai-school-v1:${port}` || checked.has(remote.address)) return;
      if (!/^(127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(remote.address)) return;
      checked.add(remote.address);
      void probe(remote.address, { port }).then(address => { if (address) { found.add(address); if (!collect) finish(address); } });
    });
    socket.bind(0, () => {
      if (done) return;
      try {
        socket.setBroadcast(true);
        for (const target of targets) socket.send("learnai-discover-v1", discoveryPort, target, () => {});
      } catch { finish(null); }
    });
  });
}

/** Returns the first school server address found on this laptop's own network, or null. */
async function findSchoolServer() {
  const advertised = await discoverBroadcast();
  if (advertised) return advertised;
  const hosts = candidates();
  const batch = 64;
  for (let start = 0; start < hosts.length; start += batch) {
    const found = (await Promise.all(hosts.slice(start, start + batch).map(probe))).find(Boolean);
    if (found) return found;
  }
  return null;
}

module.exports = { findSchoolServer, discoverBroadcast, probe };

/** Collect all available classrooms instead of silently selecting the first teacher. */
async function findSchoolServers({ hosts = candidates(), targets = broadcastTargets(), port = PORT, discoveryPort = 8101, waitMs = 1800 } = {}) {
  const found = new Set(await discoverBroadcast({ collect: true, waitMs, targets, port, discoveryPort }));
  for (let start = 0; start < hosts.length; start += 64) {
    for (const address of await Promise.all(hosts.slice(start, start + 64).map(host => probe(host, { port })))) if (address) found.add(address);
  }
  return [...found];
}
module.exports.findSchoolServers = findSchoolServers;
