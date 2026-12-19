const http = require("node:http");
const os = require("node:os");

const PORT = 8100;

function probe(host) {
  return new Promise((resolve) => {
    const request = http.get({ host, port: PORT, path: "/health", timeout: 900 }, (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => {
        body += chunk;
        if (body.length > 2000) request.destroy();
      });
      response.on("end", () => {
        try {
          resolve(JSON.parse(body).service === "learnai-access" ? `http://${host}:${PORT}` : null);
        } catch {
          resolve(null);
        }
      });
    });
    request.on("timeout", () => request.destroy());
    request.on("error", () => resolve(null));
  });
}

function candidates() {
  const hosts = ["127.0.0.1"];
  for (const list of Object.values(os.networkInterfaces())) {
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

/** Returns the first school server address found on this laptop's own network, or null. */
async function findSchoolServer() {
  const hosts = candidates();
  const batch = 64;
  for (let start = 0; start < hosts.length; start += batch) {
    const found = (await Promise.all(hosts.slice(start, start + batch).map(probe))).find(Boolean);
    if (found) return found;
  }
  return null;
}

module.exports = { findSchoolServer };
