# VELOQ

**A digital agency website that doubles as the web portfolio of Mustafa Waheed**

It presents VELOQ's services and process, shows every website Mustafa has built with a link to the live site, lists his skills from GitHub, and turns the project-inquiry form into a ready-to-send WhatsApp message.

[![Node.js CI](https://github.com/mustafa007-1/Veloq-Web/actions/workflows/node.js.yml/badge.svg)](https://github.com/mustafa007-1/Veloq-Web/actions/workflows/node.js.yml)
![Vite](https://img.shields.io/badge/Build-Vite%208-646CFF?logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla%20ES%20modules-F7DF1E?logo=javascript&logoColor=black)
![Tests](https://img.shields.io/badge/Tests-node%3Atest%20%2B%20jsdom-339933?logo=nodedotjs&logoColor=white)

BS Artificial Intelligence, Bahria University

![The VELOQ home page](docs/preview.jpg)

---

## Contents

- [What it does](#what-it-does)
- [Key results](#key-results)
- [Features](#features)
- [What changed since the first version](#what-changed-since-the-first-version)
- [System architecture](#system-architecture)
- [The portfolio](#the-portfolio)
- [Tech stack](#tech-stack)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Testing](#testing)
- [Limitations and next steps](#limitations-and-next-steps)
- [Author](#author)
- [Copyright](#copyright)
- [Sources](#sources)

---

## What it does

| # | Question a visitor has | How the site answers it |
|---|---|---|
| 1 | What can VELOQ build for me? | Six services, a seven-step process and an FAQ |
| 2 | Has it built anything real? | Five live websites, each with a screenshot and a link to the site |
| 3 | Who builds it, and with what? | A *Built by* section with Mustafa's skills, kept in line with his GitHub profile |
| 4 | How do I start? | A short form that opens WhatsApp with the whole enquiry already written |

There is no backend. The site is plain HTML, CSS and JavaScript, built by Vite into static files.

---

## Key results

| | First version | Now |
|---|---|---|
| **Pages in the production build** | **1 of 3** (Privacy and Terms returned 404) | **3 of 3** |
| **Inquiry form** | Always said “Please allow pop-ups”, even when WhatsApp opened | Reports success, and falls back to the same tab if a pop-up is blocked |
| Size of the images | 12.6 MB (three screenshots over 2 MB each) | 1.9 MB |
| GitHub Actions | Failed on every push (`npm test` did not exist, Node 18 cannot run Vite 8) | Tests and build pass |
| Automated tests | 0 | 24 |
| Known vulnerabilities in dependencies (`npm audit`) | 2 (1 critical) | 0 |

---

## Features

- **Portfolio of live work.** HU Consultants, Top Marketing, SquareUp, DigitX and Retro Roller, each with an accurate description and a link to the deployed site.
- **Built by + skills.** Web, AI/ML, systems and mobile skills, matching the tech stack on [github.com/mustafa007-1](https://github.com/mustafa007-1).
- **Copyright.** Every page carries “© Mustafa Waheed · VELOQ” and a “Designed & developed by Mustafa Waheed” credit, and the repository has an all-rights-reserved [LICENSE](LICENSE).
- **WhatsApp inquiry form.** Name, phone, email, company, needs, budget and details become one tidy message.
- **Accessible.** The mobile menu closes with Escape and its links leave the Tab order while it is closed, FAQ answers are labelled by their questions, keyboard focus is always visible, and “reduce motion” turns animations off.
- **Search and sharing.** Open Graph and Twitter cards, a canonical URL and schema.org data.
- **Custom cursor** on mouse devices only, never on touch screens or with reduced motion.

---

## What changed since the first version

| Problem in the first version | Now |
|---|---|
| Vite only built `index.html`, so the footer's Privacy Policy and Terms links were broken on the live site | `vite.config.js` builds all three pages, and a test checks it |
| `window.open(url, '_blank', 'noopener,noreferrer')` always returns `null`, so the form told every visitor to allow pop-ups | Opens WhatsApp normally and cuts `opener` afterwards; uses the same tab only if the pop-up is really blocked |
| The WhatsApp message started with four stray spaces on an empty line | The message is built by a small tested function in `src/whatsapp.js` |
| The form could be sent twice by double-clicking | The button is disabled until the form resets |
| Retro Roller was described as an “endless rolling game” | It is a two-player dice game, and the card now says so |
| HU Consultants was listed as “Business Consulting” and Top Marketing as a “Marketing Agency” | Study-abroad consultancy and real-estate investment consultancy, as on the live sites |
| “Digits Web, a web agency portfolio” | DigitX, a product landing page |
| The “reduce motion” rules sat inside a phone-only media query, so desktop users never got them | They apply on every screen size |
| The custom cursor sat in the top-left corner until the mouse moved, and created a timer on every mouse move | It appears on the first move and follows with `requestAnimationFrame` |
| The hidden mobile menu's links could still be reached with Tab | The menu is `inert` while closed |
| Hidden projects used inline `display: none` and an inline script | `hidden` attribute, logic moved into `src/app.js` |
| The navbar style only updated after the first scroll | It is correct on load too |
| Image sizes in the HTML did not match the files (layout shift) | Every image has its real width and height |
| Three screenshots were 2.3–2.9 MB, and a 50-pixel avatar was a 669 KB PNG named `.jpg` | Resized and recompressed: 12.6 MB → 1.9 MB |
| Location links were long tracked Google Search URLs | Plain Google Maps links |
| Unused template file `public/icons.svg`, no `.gitignore`, no README | Removed, added, written |
| CI ran on Node 18 and called a missing `npm test` | Node 22 and 24, runs the tests and the build |
| Vite 8.2.2 with known vulnerabilities | Vite 8.4.4, `npm audit` clean |

---

## System architecture

```mermaid
flowchart LR
    HTML["index.html<br/>privacy.html<br/>terms.html"] --> VITE
    MAIN["src/main.js"] --> APP["src/app.js<br/>menu, FAQ, cursor,<br/>reveal, form"]
    APP --> WA["src/whatsapp.js<br/>message + link"]
    CSS["src/style.css"] --> VITE
    MAIN --> VITE["Vite build<br/>vite.config.js"]
    PUB["public/<br/>images, favicon"] --> VITE
    VITE --> DIST[("dist/<br/>static site")]
    DIST --> HOST["Vercel or any<br/>static host"]
    APP -. "submit" .-> WAPP(["WhatsApp<br/>wa.me"])
```

`main.js` only imports the CSS and calls `initSite()`. All behaviour lives in `app.js`, which takes the `document` and `window` as arguments, so the tests can run it in jsdom without a browser.

---

## The portfolio

| Website | What it is | Live |
|---|---|---|
| HU Consultants | Study-abroad consultancy for the UK, USA, Canada and Europe | [huconsultants-web-mustafa.vercel.app](https://huconsultants-web-mustafa.vercel.app/) |
| Top Marketing | Real-estate investment consultancy with a WhatsApp lead form | [topmarketing-by-veloq.vercel.app](https://topmarketing-by-veloq.vercel.app/) |
| SquareUp | Digital product studio site with a custom budget slider, later rebuilt in Next.js | [squareupwebdemo.vercel.app](https://squareupwebdemo.vercel.app/) |
| DigitX | One-page product landing page | [digits-web-mustafa.vercel.app](https://digits-web-mustafa.vercel.app/) |
| Retro Roller | Two-player pixel-art dice game | [retro-roller.vercel.app](https://retro-roller.vercel.app/) |

---

## Tech stack

| Layer | Tools |
|---|---|
| Pages | HTML5, CSS3 (custom properties, grid, flexbox) |
| Behaviour | JavaScript ES modules, IntersectionObserver |
| Build | Vite 8 (multi-page) |
| Testing | `node:test`, jsdom, GitHub Actions |
| Hosting | Vercel |

---

## Repository structure

```text
Veloq-Web/
├── index.html                    # the home page and portfolio
├── privacy.html                  # privacy policy
├── terms.html                    # terms and conditions
├── vite.config.js                # builds all three pages
├── src/
│   ├── main.js                   # imports the CSS and starts the site
│   ├── app.js                    # menu, FAQ, cursor, animations, form
│   ├── whatsapp.js               # builds the WhatsApp message and link
│   └── style.css                 # all styles
├── public/
│   ├── favicon.svg
│   └── images/                   # project screenshots and client photos
├── tests/
│   ├── whatsapp.test.js          # the message and the link
│   ├── page.test.js              # links, images, ids, accessibility basics
│   ├── app.test.js               # menu, FAQ, "View all", navbar, form in jsdom
│   └── build.test.js             # the production build has all pages
├── docs/                         # image for this README
├── LICENSE                       # copyright, all rights reserved
└── .github/workflows/node.js.yml # tests and build on every push
```

---

## Getting started

**Requirements:** Node.js 22.12 or newer (the site itself builds on Node 20.19+; the tests need 22.22+).

```bash
git clone https://github.com/mustafa007-1/Veloq-Web.git
cd Veloq-Web
npm install
npm run dev
```

The site opens at `http://localhost:5173`.

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves `dist/` at `http://localhost:4173` |
| `npm test` | Runs all tests |

To add a website to the portfolio, copy one `project-card` block in `index.html`, put its screenshot in `public/images/` and give the `<img>` its real `width` and `height`. The tests fail if the image is missing or has no size or alt text.

---

## Deployment

On Vercel, import the repository and keep the detected settings: framework **Vite**, build command `npm run build`, output directory `dist`. Any static host works the same way.

---

## Testing

```bash
npm test
```

| Suite | What it checks | Tests |
|---|---|---|
| `whatsapp.test.js` | Every field in the message, fallbacks, no stray spaces, URL encoding | 4 |
| `page.test.js` | In-page links, images, `rel="noopener"`, unique ids, FAQ labels, JSON-LD, GitHub links, copyright credit, both legal pages | 12 |
| `app.test.js` | Mobile menu and Escape, FAQ, “View all work”, navbar on load, form success and blocked pop-up | 7 |
| `build.test.js` | The production build contains index, privacy and terms | 1 |
| **Total** | | **24** |

The tests do not check how the pages look. That was checked by hand in Chromium at desktop and phone sizes.

---

## Limitations and next steps

- **The form depends on WhatsApp.** Enquiries are not stored anywhere. A small form backend or email service would keep a record.
- **The About numbers (25+ projects, 98% satisfaction) and the testimonials are not backed by anything on the site.** Linking them to real projects or reviews would make them stronger.
- **Six extra projects under “View all work” have no live link.** If they are concept designs, labelling them as concepts would be clearer.
- **Screenshots are JPEG and PNG.** WebP or AVIF with `srcset` would make them smaller still.
- **No visual tests.** A screenshot test in Playwright would catch layout changes.

---

## Author

**Mustafa Waheed** · 01-136232-101 · [@mustafa007-1](https://github.com/mustafa007-1) · [LinkedIn](https://www.linkedin.com/in/mustafawaheed) · BS Artificial Intelligence, Bahria University

---

## Copyright

© 2026 Mustafa Waheed. All rights reserved. The code is public to view, but copying or reusing it needs written permission. See [LICENSE](LICENSE).

---

## Sources

- [MDN: `Window.open()` returns `null` when `noopener` is set](https://developer.mozilla.org/en-US/docs/Web/API/Window/open)
- [HTML Standard: the `inert` attribute](https://html.spec.whatwg.org/multipage/interaction.html#the-inert-attribute)
- [Vite: Multi-page app](https://vite.dev/guide/build#multi-page-app)
- [Vite: Getting started and Node.js requirements](https://vite.dev/guide/)
- [MDN: `prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
