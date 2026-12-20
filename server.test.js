import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from './server.js';
import { buildStaticSite } from './build.mjs';

async function withServer(fn) {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET / serves portfolio.html with 200 and expected title', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/html/);
    const body = await res.text();
    assert.match(body, /<title>Portfolio — Minju Kang<\/title>/);
  });
});

test('GET /portfolio.html serves portfolio.html with 200', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/portfolio.html`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/html/);
    await res.text();
  });
});

test('Server does not expose server.js or package.json', async () => {
  await withServer(async (baseUrl) => {
    const serverRes = await fetch(`${baseUrl}/server.js`);
    assert.equal(serverRes.status, 404);
    await serverRes.text();
    const pkgRes = await fetch(`${baseUrl}/package.json`);
    assert.equal(pkgRes.status, 404);
    await pkgRes.text();
  });
});

test('buildStaticSite generates dist/index.html and dist/portfolio.html for Vercel', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-dist-'));
  try {
    buildStaticSite({ outDir: tmpDir });
    const indexPath = path.join(tmpDir, 'index.html');
    const portfolioPath = path.join(tmpDir, 'portfolio.html');
    assert.equal(fs.existsSync(indexPath), true);
    assert.equal(fs.existsSync(portfolioPath), true);
    const indexContent = fs.readFileSync(indexPath, 'utf8');
    assert.match(indexContent, /<title>Portfolio — Minju Kang<\/title>/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('vercel.json is valid and targets dist output directory', () => {
  const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  assert.equal(config.buildCommand, 'npm run build');
  assert.equal(config.outputDirectory, 'dist');
});
