// The production build must contain all three pages (privacy and terms were missing before).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

test('vite build outputs index, privacy and terms pages', async () => {
  const outDir = mkdtempSync(join(tmpdir(), 'veloq-build-'));
  try {
    await build({ root: fileURLToPath(new URL('../', import.meta.url)), logLevel: 'silent', build: { outDir, emptyOutDir: true } });
    for (const page of ['index.html', 'privacy.html', 'terms.html']) {
      assert.ok(existsSync(join(outDir, page)), `${page} missing from the build`);
    }
    assert.ok(existsSync(join(outDir, 'images', 'work-7.jpg')));
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});
