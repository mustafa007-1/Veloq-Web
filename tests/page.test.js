// Static checks on the HTML pages: links, images, accessibility basics.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const root = new URL('../', import.meta.url);
const load = (file) => new JSDOM(readFileSync(new URL(file, root), 'utf8')).window.document;
const doc = load('index.html');

test('every in-page link points at an element that exists', () => {
  const missing = [...doc.querySelectorAll('a[href^="#"]')]
    .map((a) => a.getAttribute('href').slice(1))
    .filter((id) => id && !doc.getElementById(id));
  assert.deepEqual(missing, []);
});

test('every local image exists, has alt text and real width/height', () => {
  for (const img of doc.querySelectorAll('img[src^="/"]')) {
    const src = img.getAttribute('src');
    assert.ok(existsSync(new URL(`public${src}`, root)), `${src} is missing`);
    assert.ok(img.getAttribute('alt')?.trim(), `${src} has no alt text`);
    assert.ok(img.getAttribute('width') && img.getAttribute('height'), `${src} has no width/height`);
  }
});

test('links that open a new tab use rel="noopener noreferrer"', () => {
  for (const a of doc.querySelectorAll('a[target="_blank"]')) {
    assert.match(a.getAttribute('rel') ?? '', /noopener/, a.getAttribute('href'));
  }
});

test('local pages linked from the footer exist', () => {
  for (const a of doc.querySelectorAll('a[href$=".html"]')) {
    const file = a.getAttribute('href').replace(/^\//, '');
    assert.ok(existsSync(new URL(file, root)), `${file} is missing`);
  }
});

test('no element hides itself with an inline display:none', () => {
  assert.equal(doc.querySelectorAll('[style*="display: none"], [style*="display:none"]').length, 0);
});

test('FAQ buttons control a region that is labelled by them', () => {
  for (const btn of doc.querySelectorAll('.faq-question')) {
    const region = doc.getElementById(btn.getAttribute('aria-controls'));
    assert.ok(region, `${btn.id} controls nothing`);
    assert.equal(region.getAttribute('aria-labelledby'), btn.id);
  }
});

test('ids are unique', () => {
  const ids = [...doc.querySelectorAll('[id]')].map((el) => el.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('JSON-LD is valid JSON', () => {
  const ld = doc.querySelector('script[type="application/ld+json"]');
  assert.doesNotThrow(() => JSON.parse(ld.textContent));
});

test('GitHub links all point at mustafa007-1', () => {
  const links = [...doc.querySelectorAll('a[href*="github.com"]')].map((a) => a.href);
  assert.ok(links.length >= 1);
  for (const href of links) assert.match(href, /^https:\/\/github\.com\/mustafa007-1(\/|\?|$)/);
});

for (const page of ['privacy.html', 'terms.html']) {
  test(`${page} has a title, a heading and a link back home`, () => {
    const d = load(page);
    assert.ok(d.title.includes('VELOQ'));
    assert.ok(d.querySelector('h1'));
    assert.ok(d.querySelector('a[href="/"]'));
  });
}

test('the footer carries the copyright and author credit', () => {
  const footer = doc.querySelector('.footer-bottom').textContent.replace(/\s+/g, ' ');
  assert.match(footer, /© \d{4} Mustafa Waheed · VELOQ\. ALL RIGHTS RESERVED\./);
  assert.match(footer, /DESIGNED & DEVELOPED BY MUSTAFA WAHEED/);
  assert.equal(doc.querySelector('meta[name="author"]').content, 'Mustafa Waheed');
});
