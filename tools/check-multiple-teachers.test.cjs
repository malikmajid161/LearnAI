const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const dgram = require('node:dgram');
const { findSchoolServers } = require('../app/electron/find-server.cjs');

test('collects two real local servers and ignores duplicate discovery replies', async () => {
  const servers = [], sockets = [];
  let port;
  let discoveryPort;
  try {
    for (const host of ['127.0.0.1', '127.0.0.2']) {
      const web = http.createServer((req, res) => res.end(JSON.stringify({ ok: true, service: 'learnai-access' })));
      servers.push(web);
      await new Promise((resolve, reject) => { web.once('error', reject); web.listen(port || 0, host, resolve); });
      port = web.address().port;
      const udp = dgram.createSocket('udp4'); sockets.push(udp);
      await new Promise((resolve, reject) => { udp.once('error', reject); udp.bind(discoveryPort || 0, host, resolve); });
      discoveryPort = udp.address().port;
      udp.on('message', (_, remote) => { for (let i = 0; i < 2; i++) udp.send(`learnai-school-v1:${port}`, remote.port, remote.address); });
    }
    const found = await findSchoolServers({ hosts: ['127.0.0.1', '127.0.0.2'], targets: ['127.0.0.1', '127.0.0.2'], port, discoveryPort, waitMs: 300 });
    assert.deepEqual(found.sort(), [`http://127.0.0.1:${port}`, `http://127.0.0.2:${port}`]);
  } finally {
    for (const socket of sockets) socket.close();
    await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
  }
});
