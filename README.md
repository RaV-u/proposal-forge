# ProposalForge

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Stack: HTML + CSS + JS](https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20JS-orange.svg)](app/index.html)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![No build step](https://img.shields.io/badge/build-none-blue.svg)](app/index.html)

**Language / Язык:** [English](README.md) · [Русский](README.ru.md)

Choose language and country right on the first screen of the [landing page](https://nononamix-web.github.io/proposal-forge/) — the choice sets currency and tax in the generator and follows you into the app. Direct links: [RU · Россия](https://nononamix-web.github.io/proposal-forge/?lang=ru&country=RU) · [EN · USA](https://nononamix-web.github.io/proposal-forge/?lang=en&country=US).

A static commercial proposal generator for freelancers and small studios. Fill in the client, scope and price on the left; get a printable document on the right. Export it as a standalone HTML file or print it to PDF.

[Source](https://github.com/nononamix-web/proposal-forge) · [Landing page](https://nononamix-web.github.io/proposal-forge/) · [Open generator](https://nononamix-web.github.io/proposal-forge/app/) · [Examples](examples/) · [Architecture](docs/ARCHITECTURE.md) · [Roadmap](docs/ROADMAP.md) · [Monetization notes](docs/MONETIZATION.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Desktop install](docs/DESKTOP.md)

![ProposalForge interface](assets/preview.png)

## The problem

Writing the same proposal from scratch takes 20–40 minutes: structure, price, discount, tax, terms, formatting. With five enquiries a week that is a few hours gone. Existing builders either ask for a subscription or need a server.

## What it does

- Live preview while you type. No "Refresh" button.
- Editable proposal number, issue date and validity date, with a generated yearly proposal number.
- Fixed price or rate × hours, plus discount, tax and currency (RUB, USD, EUR, KZT, BYN, GBP).
- Deliverables and milestones as plain lines; the document formats them into lists and a timeline.
- Four document themes: classic, medieval, IT neon, risograph. Plus a custom accent color.
- Settings in one dialog: document language (RU/EN), working country, currency, tax, theme, accent and app theme.
- Country presets set currency and tax; everything is saved with the proposal.
- Four niche templates: design, development, consulting, construction.
- Export as one self-contained HTML file, copy the markup, or print to PDF.
- Draft autosave and a "Fill example" button.
- Signup with a six-digit code. In demo mode the code is shown on screen; passwords are hashed with PBKDF2 + salt via Web Crypto and never leave the browser.
- Local account: saved proposals, open and delete, autosave on every edit.
- Two calculators on the landing page: price from rate/hours and rate from a target monthly income.
- Installable on the desktop: PWA with an offline cache, plus `install-desktop.ps1` for a standalone Chrome/Edge shortcut on Windows. See [docs/DESKTOP.md](docs/DESKTOP.md).
- User input is escaped before it is inserted into the document.

## Run it

No install, no build, no dependencies:

```powershell
Start-Process "app\index.html"
```

Or open `app/index.html` in any modern browser. The hosted version is at <https://nononamix-web.github.io/proposal-forge/app/>.

Ready-made exported documents:

- [`examples/sample-kp.html`](examples/sample-kp.html) — classic theme, Russian.
- [`examples/medieval-kp.html`](examples/medieval-kp.html) — medieval theme, Russian.
- [`examples/english-kp.html`](examples/english-kp.html) — risograph theme, English, USD.

## Email codes

By default the confirmation code appears on screen so the flow works without a server. To send real email, define `window.PF_MAIL_ENDPOINT` before `assets/auth.js`; the endpoint receives `POST {"email":"...","code":"000000"}`. See [docs/EMAIL.md](docs/EMAIL.md).

## GitHub Pages

The site is published from `main`, repository root:

- Landing page: <https://nononamix-web.github.io/proposal-forge/>
- Generator: <https://nononamix-web.github.io/proposal-forge/app/>

`.nojekyll` is in the root, so Pages serves the files as-is. `CNAME` is prepared for <https://proposalforgfrilans.com>; GitHub Pages stays on the URL above until the domain is bought and DNS is set up as described in [docs/DOMAIN.md](docs/DOMAIN.md).

To prepare a local checkout for publishing, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\publish.ps1
```

It checks repository links, makes a commit and prints the remote commands. Git is only needed for publishing, not for using the app.

## Repository layout

```text
proposal-forge/
├── index.html              # landing page with two calculators and account panel
├── manifest.webmanifest    # PWA install metadata
├── sw.js                   # offline cache for the installed app
├── install-desktop.ps1     # creates a Windows desktop/Start Menu shortcut
├── app/
│   └── index.html          # generator, no build and no dependencies
├── assets/
│   ├── auth.js             # signup, login, proposal history
│   ├── logo.svg
│   ├── preview.png
│   ├── icon-192.png
│   ├── icon-512.png
│   └── icon.ico
├── examples/
│   ├── README.md           # index of examples
│   ├── sample-kp.html      # classic theme, RU
│   ├── medieval-kp.html    # medieval theme, RU
│   └── english-kp.html     # risograph theme, EN
├── docs/
│   ├── MONETIZATION.md
│   ├── ROADMAP.md
│   ├── ARCHITECTURE.md     # Mermaid diagrams of data, PWA, publishing
│   ├── DOMAIN.md           # custom .ru/.com domain
│   ├── EMAIL.md            # real confirmation emails
│   └── DESKTOP.md          # install as a desktop app
├── scripts/
│   ├── check-scripts.mjs   # inline JS syntax check in CI
│   └── check-links.mjs     # local link check in CI
├── .github/
│   ├── ISSUE_TEMPLATE/     # bug and feature forms
│   ├── workflows/          # check on push/PR, archive on tag
│   └── PULL_REQUEST_TEMPLATE.md
├── SECURITY.md
├── CODE_OF_CONDUCT.md
├── publish.ps1
├── set-domain.ps1          # writes CNAME for a custom domain
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── .gitignore
└── .nojekyll
```

## Monetization

The core is free under MIT. Paid extras are templates, limits and white-label reuse; there is no payment gateway in this repo. Details in [docs/MONETIZATION.md](docs/MONETIZATION.md).

## Roadmap and contributions

See [docs/ROADMAP.md](docs/ROADMAP.md). Pull requests are welcome; open an issue for larger changes ([CONTRIBUTING.md](CONTRIBUTING.md)).

## License

[MIT](LICENSE). You can use, modify and sell it, including in commercial projects, as long as the copyright notice is kept.
