// All page behaviour. main.js imports the CSS and calls initSite();
// keeping the logic here lets the tests run it in jsdom.
import { buildWhatsAppUrl } from './whatsapp.js';

export function initCursor(doc = document, win = window) {
  const cursor = doc.querySelector('.cursor');
  const follower = doc.querySelector('.cursor-follower');
  if (!cursor || !follower || !win.matchMedia) return;

  const finePointer = win.matchMedia('(pointer: fine)').matches;
  const reducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reducedMotion) return;

  let x = 0, y = 0, fx = 0, fy = 0, running = false, seen = false;

  const follow = () => {
    fx += (x - fx) * 0.18;
    fy += (y - fy) * 0.18;
    follower.style.left = `${fx}px`;
    follower.style.top = `${fy}px`;
    if (Math.abs(x - fx) > 0.1 || Math.abs(y - fy) > 0.1) {
      win.requestAnimationFrame(follow);
    } else {
      running = false;
    }
  };

  doc.addEventListener('mousemove', (e) => {
    x = e.clientX;
    y = e.clientY;
    if (!seen) { fx = x; fy = y; seen = true; } // start the ring under the pointer, not at 0,0
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
    doc.body.classList.add('cursor-ready');
    if (!running) {
      running = true;
      win.requestAnimationFrame(follow);
    }
  }, { passive: true });

  // Event delegation also covers cards that are revealed later.
  const selector = 'a, button, .project-card, .faq-item, .repo-card';
  doc.addEventListener('mouseover', (e) => {
    if (e.target.closest?.(selector)) {
      cursor.classList.add('active');
      follower.classList.add('active');
    }
  });
  doc.addEventListener('mouseout', (e) => {
    const from = e.target.closest?.(selector);
    const to = e.relatedTarget?.closest?.(selector);
    if (from && from !== to) {
      cursor.classList.remove('active');
      follower.classList.remove('active');
    }
  });
}

export function initMobileMenu(doc = document) {
  const toggle = doc.querySelector('.menu-toggle');
  const menu = doc.querySelector('.mobile-menu');
  if (!toggle || !menu) return null;

  const setOpen = (open) => {
    toggle.classList.toggle('active', open);
    menu.classList.toggle('active', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    // inert keeps the hidden menu's links out of the Tab order
    if (open) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
    doc.body.style.overflow = open ? 'hidden' : '';
  };

  setOpen(false);
  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('active')));
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('active')) {
      setOpen(false);
      toggle.focus();
    }
  });
  return setOpen;
}

export function initNavbar(doc = document, win = window) {
  const navbar = doc.querySelector('.navbar');
  if (!navbar) return;
  const update = () => navbar.classList.toggle('scrolled', win.scrollY > 50);
  win.addEventListener('scroll', update, { passive: true });
  update(); // correct state when the page loads already scrolled
}

export function initFaq(doc = document) {
  const items = [...doc.querySelectorAll('.faq-item')];
  items.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const wasOpen = item.classList.contains('active');
      items.forEach((other) => {
        other.classList.remove('active');
        const icon = other.querySelector('.icon');
        if (icon) icon.textContent = '+';
        other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('active');
        const icon = item.querySelector('.icon');
        if (icon) icon.textContent = '−';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

export function initViewAllWork(doc = document) {
  const btn = doc.getElementById('view-all-work-btn');
  const extra = [...doc.querySelectorAll('.extra-project')];
  if (!btn || extra.length === 0) return;
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    extra.forEach((card) => { card.hidden = false; });
    btn.setAttribute('aria-expanded', 'true');
    btn.closest('.center-btn-wrapper').hidden = true;
    // move focus to the first revealed project for keyboard users
    const firstLink = extra[0].querySelector('a');
    if (firstLink) firstLink.focus({ preventScroll: false });
  });
}

export function initRevealAnimations(doc = document, win = window) {
  const targets = doc.querySelectorAll('.fade-up, .reveal-text');
  if (!('IntersectionObserver' in win)) {
    targets.forEach((el) => el.classList.add('visible'));
    return;
  }
  const observer = new win.IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach((el) => observer.observe(el));
}

export function initLeadForm(doc = document, win = window) {
  const form = doc.getElementById('lead-form');
  if (!form) return;
  const status = doc.getElementById('form-status');
  const btn = form.querySelector('button[type="submit"]');
  const original = btn.textContent;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (btn.disabled) return;

    const value = (id) => doc.getElementById(id)?.value ?? '';
    const url = buildWhatsAppUrl({
      name: value('name'),
      phone: value('phone'),
      email: value('email'),
      company: value('company'),
      details: value('details'),
      needs: [...form.querySelectorAll('input[name="needs"]:checked')].map((cb) => cb.value),
      budget: form.querySelector('input[name="budget"]:checked')?.value,
    });

    // window.open with "noopener" always returns null, which made the old code
    // report a blocked pop-up every time. Open normally, then cut the opener.
    const tab = win.open(url, '_blank');
    if (tab) {
      tab.opener = null;
      status.textContent = 'Your inquiry is ready in WhatsApp. Press send there and we will reply soon.';
    } else {
      status.textContent = 'Opening WhatsApp…';
      win.location.assign(url);
    }

    btn.disabled = true;
    btn.textContent = 'INQUIRY READY ✓';
    btn.classList.add('success');
    win.setTimeout(() => {
      form.reset();
      btn.disabled = false;
      btn.textContent = original;
      btn.classList.remove('success');
    }, 3000);
  });
}

export function initSite(doc = document, win = window) {
  initCursor(doc, win);
  initMobileMenu(doc);
  initNavbar(doc, win);
  initFaq(doc);
  initViewAllWork(doc);
  initRevealAnimations(doc, win);
  initLeadForm(doc, win);
  const year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
}
