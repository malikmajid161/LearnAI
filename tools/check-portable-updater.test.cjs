const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { createHash } = require('node:crypto');
const { isNewer, validateManifest, latest, downloadVerified } = require('../app/electron/portable-update-core.cjs');

test('offers only newer stable releases from the pinned project', () => {
  assert.equal(isNewer('0.3.4', '0.3.3'), true);
  assert.equal(isNewer('0.3.3', '0.3.3'), false);
  assert.equal(isNewer('0.3.2', '0.3.3'), false);
  assert.equal(isNewer('1.0.0-preview', '0.3.3'), false);
  const info = { version: '0.3.4', size: 1, sha256: 'a'.repeat(64), url: 'https://github.com/malikmajid161/LearnAI/releases/download/v0.3.4/LearnAI.exe' };
  assert.equal(validateManifest(info).version, '0.3.4');
  assert.throws(() => validateManifest({ ...info, url: 'http://github.com/malikmajid161/LearnAI/releases/download/v0.3.4/LearnAI.exe' }));
  assert.throws(() => validateManifest({ ...info, url: 'https://github.com/other/project/releases/download/v0.3.4/LearnAI.exe' }));
  assert.throws(() => validateManifest({ ...info, size: 2 ** 40 }));
});

test('downloads and verifies actual bytes; corrupt or oversized payloads are discarded', async () => {
  const payload = Buffer.from('LearnAI updater transport verification');
  const checksum = createHash('sha256').update(payload).digest('hex');
  let base, broken = false;
  const server = http.createServer((req, res) => {
    if (req.url === '/manifest') res.end(JSON.stringify({ version: '0.3.4', size: payload.length, sha256: checksum, url: base + '/LearnAI.exe' }));
    else res.end(broken ? Buffer.concat([payload, Buffer.from('extra')]) : payload);
  });
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'learnai-download-test-'));
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); base = `http://127.0.0.1:${server.address().port}`;
    const manifest = await latest('0.3.3', { url: base + '/manifest', allowLocal: true });
    assert.equal(await latest('0.3.4', { url: base + '/manifest', allowLocal: true }), null);
    const file = await downloadVerified(manifest, directory, { allowLocal: true });
    assert.deepEqual(fs.readFileSync(file), payload); fs.unlinkSync(file);
    await assert.rejects(downloadVerified({ ...manifest, sha256: '0'.repeat(64) }, directory, { allowLocal: true }));
    assert.deepEqual(fs.readdirSync(directory), []);
    broken = true;
    await assert.rejects(downloadVerified(manifest, directory, { allowLocal: true }));
    assert.deepEqual(fs.readdirSync(directory), []);
    await assert.rejects(latest('0.3.3', { url: base + '/manifest' }));
  } finally { await new Promise(resolve => server.close(resolve)); fs.rmdirSync(directory); }
});
