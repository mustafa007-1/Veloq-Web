// Runs the real page behaviour (src/app.js) against index.html in jsdom.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { initMobileMenu, initFaq, initViewAllWork, initLeadForm, initNavbar } from '../src/app.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let dom, doc, win;

beforeEach(() => {
  dom = new JSDOM(html, { url: 'https://veloq.test/', pretendToBeVisual: true });
  win = dom.window;
  doc = win.document;
});

test('mobile menu opens, closes on Escape and is inert while closed', () => {
  initMobileMenu(doc);
  const toggle = doc.querySelector('.menu-toggle');
  const menu = doc.getElementById('mobile-menu');
  assert.ok(menu.hasAttribute('inert'));

  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(menu.getAttribute('aria-hidden'), 'false');
  assert.ok(!menu.hasAttribute('inert'));

  doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.ok(menu.hasAttribute('inert'));
});

test('a mobile link closes the menu', () => {
  initMobileMenu(doc);
  doc.querySelector('.menu-toggle').click();
  doc.querySelector('.mobile-link').click();
  assert.ok(!doc.getElementById('mobile-menu').classList.contains('active'));
});

test('FAQ opens one answer at a time', () => {
  initFaq(doc);
  const [a, b] = doc.querySelectorAll('.faq-question');
  a.click();
  assert.equal(a.getAttribute('aria-expanded'), 'true');
  b.click();
  assert.equal(a.getAttribute('aria-expanded'), 'false');
  assert.equal(b.getAttribute('aria-expanded'), 'true');
  b.click();
  assert.equal(b.getAttribute('aria-expanded'), 'false');
});

test('"View all work" reveals the hidden projects and hides itself', () => {
  initViewAllWork(doc);
  const hidden = doc.querySelectorAll('.extra-project[hidden]');
  assert.ok(hidden.length > 0);
  doc.getElementById('view-all-work-btn').click();
  assert.equal(doc.querySelectorAll('.extra-project[hidden]').length, 0);
  assert.ok(doc.getElementById('view-all-work-btn').closest('.center-btn-wrapper').hidden);
});

test('navbar gets .scrolled when the page loads already scrolled', () => {
  Object.defineProperty(win, 'scrollY', { value: 400, configurable: true });
  initNavbar(doc, win);
  assert.ok(doc.querySelector('.navbar').classList.contains('scrolled'));
});

function fillForm() {
  doc.getElementById('name').value = 'Ali';
  doc.getElementById('phone').value = '03001234567';
  doc.getElementById('email').value = 'ali@example.com';
  doc.querySelector('input[name="needs"][value="Website"]').checked = true;
}

test('form opens WhatsApp and reports success when the tab opens', () => {
  const opened = [];
  win.open = (url, target) => { opened.push({ url, target }); return { opener: win }; };
  initLeadForm(doc, win);
  fillForm();
  doc.getElementById('lead-form').dispatchEvent(new win.Event('submit', { cancelable: true }));

  assert.equal(opened.length, 1);
  assert.ok(opened[0].url.startsWith('https://wa.me/923081110707?text='));
  assert.match(decodeURIComponent(opened[0].url), /Needs: Website/);
  assert.match(doc.getElementById('form-status').textContent, /ready in WhatsApp/);
  assert.ok(doc.querySelector('#lead-form button[type="submit"]').disabled, 'blocks double submit');
});

test('form falls back to the same tab when the pop-up is blocked', () => {
  win.open = () => null;
  let assigned = null;
  const fakeWin = new Proxy(win, {
    get(target, prop) {
      if (prop === 'location') return { assign: (u) => { assigned = u; } };
      const v = Reflect.get(target, prop);
      return typeof v === 'function' ? v.bind(target) : v;
    },
  });
  initLeadForm(doc, fakeWin);
  fillForm();
  doc.getElementById('lead-form').dispatchEvent(new win.Event('submit', { cancelable: true }));
  assert.ok(assigned?.startsWith('https://wa.me/'));
});
