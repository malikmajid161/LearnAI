const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { Readable, Transform } = require("node:stream");
const { pipeline } = require("node:stream/promises");
const FEED = "https://github.com/malikmajid161/LearnAI/releases/latest/download/portable-update.json";
const HOSTS = new Set(["github.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com"]);

function isNewer(next, current) {
  const parse = value => /^\d+\.\d+\.\d+$/.test(value) ? value.split(".").map(Number) : null;
  const a = parse(next), b = parse(current);
  if (!a || !b || [...a, ...b].some(n => !Number.isSafeInteger(n))) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}
function trusted(url, allowLocal) {
  const parsed = new URL(url);
  if (parsed.username || parsed.password) throw Error("invalid-update-address");
  if (allowLocal && parsed.protocol === "http:" && parsed.hostname === "127.0.0.1") return parsed;
  if (parsed.protocol !== "https:" || !HOSTS.has(parsed.hostname)) throw Error("untrusted-update-address");
  return parsed;
}
async function fetchTrusted(url, { allowLocal = false, signal } = {}) {
  for (let i = 0; i < 6; i++) {
    trusted(url, allowLocal);
    const response = await fetch(url, { redirect: "manual", headers: { "User-Agent": "LearnAI-desktop" }, signal });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      if (!location) throw Error("invalid-update-redirect");
      url = new URL(location, url).href;
    } else {
      if (!response.ok) { await response.body?.cancel(); throw Error("update-unavailable"); }
      return response;
    }
  }
  throw Error("too-many-update-redirects");
}
function validateManifest(value, allowLocal = false) {
  if (!value || !/^\d+\.\d+\.\d+$/.test(value.version) || !/^[a-f0-9]{64}$/i.test(value.sha256) || !Number.isSafeInteger(value.size) || value.size < 1 || value.size > 1024 * 1024 * 1024) throw Error("invalid-update-manifest");
  const url = trusted(value.url, allowLocal);
  if (!allowLocal && (url.hostname !== "github.com" || url.pathname !== `/malikmajid161/LearnAI/releases/download/v${value.version}/LearnAI.exe`)) throw Error("invalid-update-release");
  return { version: value.version, url: url.href, sha256: value.sha256.toLowerCase(), size: value.size };
}
async function latest(current, { url = FEED, allowLocal = false } = {}) {
  const response = await fetchTrusted(url, { allowLocal, signal: AbortSignal.timeout(20000) });
  let size = 0; const parts = [];
  for await (const chunk of response.body) { size += chunk.length; if (size > 16384) throw Error("update-manifest-too-large"); parts.push(chunk); }
  const manifest = validateManifest(JSON.parse(Buffer.concat(parts).toString("utf8")), allowLocal);
  return isNewer(manifest.version, current) ? manifest : null;
}
async function downloadVerified(input, directory, { allowLocal = false, onProgress = () => {} } = {}) {
  const manifest = validateManifest(input, allowLocal);
  await fs.promises.mkdir(directory, { recursive: true });
  const file = path.join(path.resolve(directory), `LearnAI-${manifest.version}-${crypto.randomUUID()}.exe`);
  const hash = crypto.createHash("sha256"); let size = 0;
  try {
    const response = await fetchTrusted(manifest.url, { allowLocal, signal: AbortSignal.timeout(20 * 60 * 1000) });
    await pipeline(Readable.fromWeb(response.body), new Transform({ transform(chunk, _, done) {
      size += chunk.length;
      if (size > manifest.size) { done(Error("update-size-mismatch")); return; }
      hash.update(chunk); onProgress(size / manifest.size); done(null, chunk);
    } }), fs.createWriteStream(file, { flags: "wx" }));
    if (size !== manifest.size || hash.digest("hex") !== manifest.sha256) throw Error("update-verification-failed");
    return file;
  } catch (error) { await fs.promises.rm(file, { force: true }).catch(() => {}); throw error; }
}
module.exports = { FEED, isNewer, validateManifest, latest, downloadVerified };
