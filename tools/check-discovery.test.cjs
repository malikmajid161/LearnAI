const { test } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const dgram = require("node:dgram");
const { discoverBroadcast, probe } = require("../app/electron/find-server.cjs");

test("discovery verifies real HTTP health before accepting a local UDP reply", async () => {
  let healthy = false;
  let oversized = false;
  const web = http.createServer((request, response) => {
    response.setHeader("Content-Type", "application/json");
    if (oversized) { response.write("x".repeat(4096)); setTimeout(() => response.end(), 50); return; }
    response.end(JSON.stringify(healthy ? { ok: true, service: "learnai-access" } : { ok: true, service: "another-app" }));
  });
  const udp = dgram.createSocket("udp4");
  try {
    await new Promise(resolve => web.listen(8100, "127.0.0.1", resolve));
    udp.on("message", (message, remote) => {
      assert.equal(message.toString(), "learnai-discover-v1");
      udp.send("learnai-school-v1:8100", remote.port, remote.address);
    });
    await new Promise(resolve => udp.bind(8101, "127.0.0.1", resolve));
    assert.equal(await discoverBroadcast({ targets: ["127.0.0.1"], waitMs: 200 }), null);
    oversized = true;
    assert.equal(await probe("127.0.0.1"), null);
    oversized = false;
    healthy = true;
    assert.equal(await discoverBroadcast({ targets: ["127.0.0.1"] }), "http://127.0.0.1:8100");
  } finally {
    udp.close();
    await new Promise(resolve => web.close(resolve));
  }
  assert.equal(await probe("127.0.0.1"), null);
});
