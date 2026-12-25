import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

const dist = path.resolve('dist');

test('política CSP permite apenas a compilação WebAssembly do visualizador', async () => {
  const headers = await readFile(path.join(dist, '_headers'), 'utf8');
  assert.match(headers, /script-src 'self' 'wasm-unsafe-eval'/);
  assert.doesNotMatch(headers, /script-src[^;]*'unsafe-eval'/);
});

test('modelo GLB v2 completo', async () => {
  const model = await readFile(path.join(dist, 'models/TouchLight.glb'));
  assert.ok(model.length >= 12);
  assert.equal(model.readUInt32LE(0), 0x46546c67);
  assert.equal(model.readUInt32LE(4), 2);
  assert.equal(model.readUInt32LE(8), model.length);
});

test('biblioteca de palco contém 54 GLB completos', async () => {
  const catalogue = JSON.parse(await readFile(path.join(dist, 'stage-library/catalogo.json')));
  assert.equal(catalogue.objects.length, 54);
  for (const item of catalogue.objects) {
    const model = await readFile(path.join(dist, 'stage-library', item.glbPath.replace(/^glb\//, '')));
    assert.ok(model.length >= 12, item.id);
    assert.equal(model.readUInt32LE(0), 0x46546c67, item.id);
    assert.equal(model.readUInt32LE(4), 2, item.id);
    assert.equal(model.readUInt32LE(8), model.length, item.id);
  }
});

test('manifesto de downloads contém apenas referências válidas', async () => {
  const manifest = JSON.parse(await readFile(path.join(dist, 'latest.json'), 'utf8'));
  assert.match(manifest.tag, /^v?[0-9A-Za-z._-]{1,32}$/);
  const names = { windows: 'TouchLight.exe', android: 'TouchLight.apk', macos: 'TouchLight.dmg' };
  for (const [platform, name] of Object.entries(names)) {
    const asset = manifest.platforms?.[platform];
    if (asset == null) continue;
    assert.equal(asset.name, name);
    assert.ok(Number.isFinite(asset.size) && asset.size > 0);
    assert.match(asset.sha256, /^[0-9a-f]{64}$/i);
    assert.equal(asset.browser_download_url, `https://github.com/manuelmalaquiasfernandes-dev/touchlight-releases/releases/download/${encodeURIComponent(manifest.tag)}/${name}`);
  }
});

test('HTML referencia bundles existentes', async () => {
  const html = await readFile(path.join(dist, 'index.html'), 'utf8');
  const assets = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)];
  assert.ok(assets.length > 0);
  await Promise.all(assets.map((match) => access(path.join(dist, match[1]))));
});

test('demonstração TouchLight está empacotada no site', async () => {
  const demo = await readFile(path.join(dist, 'demo/index.html'), 'utf8');
  const assets = [...demo.matchAll(/(?:src|href)="\.\/(assets\/[^\"]+)"/g)];
  assert.ok(assets.length > 0);
  await Promise.all(assets.map((match) => access(path.join(dist, 'demo', match[1]))));
});

