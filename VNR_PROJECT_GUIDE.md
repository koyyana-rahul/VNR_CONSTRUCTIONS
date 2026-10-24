# VNR Constructions — Project Guide

> **Analysis date:** 18 October 2026
> **Scope:** `frontend/` of `D:\Projects\VNR_Constructions`
> **Nature of this document:** Codebase analysis only. No application code was
> modified to produce it. Every claim below is backed by a file path; anything
> unverified is explicitly labelled as such in §15.

---

## 1. Project overview

This is a **static, front-end-only marketing website** for VNR Constructions, a
home construction and premium interiors business operating in Hyderabad,
Telangana.

It presents services, a four-stage construction process, interior offerings, an
illustrative project portfolio, a scope-comparison tool, a cost estimator, and
quality standards. It collects enquiries through a form.

**There is no backend.** No server code, database, authentication, or API
integration exists in this repository. The only outbound network capability is
an *optional* enquiry POST, and it is disabled unless an environment variable is
supplied — see §10.3.

---

## 2. Technology stack

| Layer | Technology | Version | Evidence |
|---|---|---|---|
| UI library | React | `^19.2.8` | `package.json` |
| Build tool | Vite | `^8.3.0` | `package.json`, `vite.config.js` |
| CSS | Tailwind CSS | `^4.3.3` | `@tailwindcss/vite` plugin |
| Routing | react-router-dom | `^7.18.4` | `src/App.jsx` |
| Animation | motion (Framer Motion successor) | `^14.2.0` | `src/components/motion/*` |
| Icons | lucide-react | `^1.57.0` | used throughout |
| Forms | react-hook-form + zod | `^7.90.0`, `^4.6.7` | `src/components/forms/*` |
| Test runner | Vitest + jsdom + Testing Library | `^5.0.4` | `vite.config.js`, `src/test/*` |
| Linter | ESLint | `^10.10.0` | `eslint.config.js` |
| Package manager | npm | — | `package-lock.json` present |

**Hosting config exists for two providers:** `netlify.toml` and `vercel.json`.
`public/_redirects` contains SPA rewrite rules for Netlify.

---

## 3. Actual directory structure

```
frontend/
├── index.html                 Entry HTML. Font preconnect, favicon, noscript fallback.
├── vite.config.js             Plugins, manual vendor chunks, Vitest config.
├── eslint.config.js           Flat ESLint config (js, react-hooks, react-refresh).
├── package.json               Scripts + dependencies.
├── netlify.toml, vercel.json  Deployment config for two hosts.
├── public/                    Served verbatim at the site root.
│   ├── vnr-logo.png           Original supplied logo (1.0 MB)
│   ├── vnr-logo-trim.png      Auto-generated cropped logo (0.5 MB)
│   ├── favicon.svg            Simplified monogram for small sizes
│   ├── og-image.svg           Open Graph fallback
│   ├── robots.txt, sitemap.xml
│   ├── _redirects             SPA rewrites (Netlify)
│   └── images/
│       ├── Hero.png           Homepage hero photograph (2.0 MB)
│       ├── hero-interiors.svg, interiors-promo.svg, about-project.svg,
│       │   quality-interiors.svg, gallery-01..06.svg   (illustrative artwork)
├── scripts/                   35 Node maintenance/QA scripts (build-time + CLI)
└── src/
    ├── main.jsx               React entry — mounts <App/> into #root
    ├── App.jsx                Router + code-splitting + Motion root
    ├── pages-registry.js      Flat page export list used by the test suite
    ├── styles/index.css       ★ ALL design tokens + global CSS
    ├── config/                company.js, site.js, estimator.js
    ├── data/                  All page content (home, services, packages,
    │                          projects, quality, process, faqs, testimonials)
    ├── pages/                 14 route components
    ├── components/
    │   ├── layout/            Header, TopBar, Footer, MobileDrawer, Layout…
    │   ├── home/              Homepage section components
    │   ├── common/            Shared primitives (Card, Button, Section, Seo…)
    │   ├── forms/             Consultation form + modal + schema
    │   ├── projects/          ProjectCard, FilterTabs, Gallery
    │   ├── packages/          ScopeComparison
    │   ├── estimator/         CostEstimator
    │   ├── motion/            Reveal, Modal, AnimatedNumber, variants
    │   ├── brand/             Logo
    │   └── contact/           FloatingWhatsApp
    ├── hooks/                 5 custom hooks
    ├── services/enquiry.js    ★ Enquiry submission adapter
    ├── utils/                 cn, format, validation, estimatorMath
    └── test/                  9 test files (Vitest)
```

---

## 4. Architecture: startup to render

The real render chain, verified by reading `main.jsx` → `App.jsx` → `Layout.jsx`:

```
index.html  (loads /src/main.jsx as a module)
   └─ main.jsx
        imports './styles/index.css'   ← Tailwind v4 entry; @theme tokens defined here
        createRoot(#root).render(<StrictMode><App/></StrictMode>)
             └─ App.jsx
                  <BrowserRouter>
                    <LazyMotion features={...} strict>       ← defers Motion runtime
                      <ConsultationModalProvider>
                        <Layout>                            ← shared shell
                          <Suspense fallback={<RouteFallback/>}>
                            <Routes> … </Routes>
```

### Key architectural decisions

**LazyMotion with `strict`.** Motion's animation features load as a separate
async chunk. `strict` makes a stray `motion.*` import throw rather than silently
pulling the whole runtime back into the main bundle. If that chunk fails,
children render un-animated — content never depends on animation.

**Homepage is eager; everything else is `React.lazy`.** `HomePage` and
`NotFoundPage` are imported directly. All other 12 routes are `lazy()` +
`<Suspense>`. Initial bundle = homepage + shared shell only.

**Layout wraps `<Routes>`, not the reverse.** So TopBar/Header/Footer persist
across every route without remounting.

**`<main id="main" tabIndex={-1}>`** is the skip-link target. `flex-1` keeps the
footer at the bottom on short pages (404, privacy).

**Layout order is functional:** SkipLink → ScrollToTop → TopBar → Header →
main → Footer → FloatingWhatsApp. The skip link is deliberately the *first* DOM
node so the first Tab press reaches content, not the topbar phone link.

### Styling application

There is **one** stylesheet: `src/styles/index.css`. Tailwind v4 is configured
via `@theme` inside it — no `tailwind.config.js` file exists. Custom utilities
(`vnr-container`, `eyebrow`, `hairline`, `glass-card`, `frame-gold`) are defined
in `@layer components` / `@layer utilities`.

### State management

**No external state library.** State is local `useState`/`useReducer` only.
Cross-tree communication uses React Context in exactly one place — the
consultation modal (`ConsultationContext.jsx` + `useConsultation()`).

---

## 5. Route and page inventory

All routes live in `src/App.jsx`. Path constants live in `src/config/site.js`
(`ROUTES`).

| # | Route | Component | Lazy? | Purpose |
|---|---|---|---|---|
| 1 | `/` | `HomePage.jsx` | **No** (eager) | 11-section marketing homepage |
| 2 | `/services` | `Services.jsx` | Yes | Six supplied services as full sections |
| 3 | `/services/:slug` | `ServiceDetail.jsx` | Yes | Per-service detail (8 services) |
| 4 | `/about` | `About.jsx` | Yes | Company intro + 4 value statements |
| 5 | `/process` | `ProcessPage.jsx` | Yes | 4-stage process in detail |
| 6 | `/interiors` | `InteriorsPage.jsx` | Yes | Interiors feature page |
| 7 | `/contact` | `Contact.jsx` | Yes | Consultation surface (full page) |
| 8 | `/projects` | `Projects.jsx` | Yes | Filterable portfolio grid |
| 9 | `/projects/:slug` | `ProjectDetail.jsx` | Yes | Single project + related rail |
| 10 | `/packages` | `Packages.jsx` | Yes | 3 scope options + comparison tool |
| 11 | `/estimate` | `Estimator.jsx` | Yes | Cost estimator |
| 12 | `/estimator` | `<Navigate to="/estimate" replace/>` | — | Legacy redirect |
| 13 | `/quality` | `Quality.jsx` | Yes | 7 per-trade quality checklists |
| 14 | `/privacy-policy` | `PrivacyPolicy.jsx` | Yes | Privacy policy |
| 15 | `*` | `NotFoundPage.jsx` | **No** (eager) | 404 catch-all |

Route 12 exists because `/estimator` was previously shared; it is preserved so
old links keep working.

---

## 6. Per-page explanation

### Home (`/`) — `src/pages/HomePage.jsx`
Composes 8 section components in order, all in `src/components/home/`:
`Hero`, `Highlights`, `Services`, `About`, `Process`, `Interiors`, `Gallery`,
`ContactSection`.

- **Data:** `src/data/home.js` only.
- **Assets:** `/images/Hero.png` (hero background, 2.0 MB), `/images/interiors-promo.svg`.
- **Notable:** the ₹1,799/sq ft figure is supplied client content, rendered as a
  *starting price* with a permanently attached disclaimer.
- **Copy provenance is tracked** — `home.js` tags draft copy with
  `copyStatus: 'draft'`. See §15.

### Services (`/services`)
Six services as individual sections using `glass-card` styling. Data:
`src/data/home.js` → `services` (6 entries, supplied titles).

### Service detail (`/services/:slug`)
Data: `src/data/services.js` (8 entries). Each carries `intro`, `suitableFor`,
`planning`, `process`, `inclusions`, `exclusions`, `faqs`. All 8 are
`confirmed: false` — the page discloses this.

**Note:** `/services` (6 services) and `/services/:slug` (8 services) are
different datasets. Not a bug, but worth knowing.

### About (`/about`), Contact (`/contact`), Process (`/process`), Interiors (`/interiors`)
Standard inner pages. `About` and `Process` use `SectionHeading as="h1"`.
`ProcessPage` imports its steps from `data/home.js` (`process`), **not** from
`data/process.js` — see §11.

### Our Projects (`/projects`)
- **Data:** `src/data/projects.js` — **8 placeholder records**, all `verified: false`.
- **States implemented:** loading (skeleton grid), error (message + working Retry),
  empty (`EmptyState`), loaded.
- **Filtering:** `FilterTabs.jsx` — real ARIA `tablist`/`tab`/`tabpanel`, 7 tabs
  (All + 6 categories) with counts, arrow/Home/End key support, horizontally
  scrollable on mobile.
- **No search and no sorting.** Not implemented.
- Simulated async fetch with `AbortController`.

### Project detail (`/projects/:slug`)
Loading → error → loaded. Shows badges, category, location, specs, description,
gallery, and a related-projects rail. Unknown slug renders "Project not found".

### Packages (`/packages`)
**Not priced.** `officialPackagesAvailable = false`. Instead presents 3 *scope*
options (Structure & Shell, Full Build, Turnkey Interiors) with a capability
comparison. `ScopeComparison.jsx` renders a 12-row table on desktop and stacked
cards on mobile.

### Cost Estimator (`/estimate`)
Detailed in §10.2. Fully implemented and unit-tested.

### Quality Standards (`/quality`)
7 trade categories from `src/data/quality.js`, each with `summary` + 4 `checks`.
Deliberately avoids concrete grades, thicknesses, brand names and warranties —
the page says so explicitly.

---

## 7. "Worth Seeing" — how it actually works

**This is not a page. It is a navigation disclosure.**

### Definition
`src/data/home.js`:
- `nav` — 5 primary items (Services, About VNR, Our Process, Interiors, Contact)
- `navHome` — Home, separate so the desktop bar and drawer agree
- `navSecondary` — **the 4 "Worth Seeing" destinations**: Our Projects,
  Packages, Cost Estimator, Quality Standards

### Rendering (three separate places)

| Surface | File | Behaviour |
|---|---|---|
| Desktop header bar | `Header.jsx` (line ~233) | `navWithHome` inline + `<HeaderMoreMenu items={navSecondary} />` |
| Disclosure panel | `HeaderMoreMenu.jsx` | Labelled button, "More" below `xl` / "Also worth seeing" at `xl`+. `aria-label` pins the full phrase at every width |
| Mobile drawer | `MobileDrawer.jsx` (line ~228) | 10 destinations in 2 groups, headed "Also worth seeing" |
| Footer | `Footer.jsx` (line ~25) | `EXPLORE = [navHome, ...nav, ...navSecondary]` |

`HeaderMoreMenu` closes on Escape, on outside click, and **on any route change**.
The panel is unmounted when closed (not faded), so hidden links cannot become a
keyboard trap.

### Why a disclosure rather than a wider bar
All 10 items inline need ~1420px, which overflows every 1366-class laptop and
makes the bar change shape at a breakpoint.

### Shared components across the 4 pages
All four use: `PageIntro`, `Section` (`navy2`/`navy`), `Container`, `SurfaceCard`,
`DataNotice`, `Button`, `IconBadge`, `Reveal`, `CtaBanner`. Styling is **shared,
not per-page**.

---

## 8. File responsibility map

| File | Responsibility | Used by | Safe area for change |
|---|---|---|---|
| `src/main.jsx` | Mounts React into `#root` | — | Global behaviour |
| `src/App.jsx` | Router, lazy loading, providers | All routes | Routing structure |
| `src/styles/index.css` | **All** design tokens + global CSS | Everything | Global theme — affects every page |
| `src/config/company.js` | Business facts, phone, WhatsApp, verified/unverified flags | Header, footer, forms, SEO, sitemap | Business data only |
| `src/config/site.js` | `ROUTES`, `PRIMARY_NAV`, per-page SEO | App, header, footer, sitemap | Add route + SEO together |
| `src/config/estimator.js` | Estimator rates, options, limits, disclaimer | Estimator only | Estimator behaviour |
| `src/components/layout/Layout.jsx` | App shell; skip link; `<main>` | Every route | Global chrome |
| `src/components/layout/Header.jsx` | Desktop nav + mobile trigger | Every route | Navigation |
| `src/components/layout/MobileDrawer.jsx` | Mobile navigation | Every route | Mobile nav only |
| `src/components/layout/HeaderMoreMenu.jsx` | "Worth Seeing" dropdown | Header | Worth Seeing nav |
| `src/components/layout/Footer.jsx` | Footer, explore links, contact | Every route | Footer |
| `src/components/layout/TopBar.jsx` | Top strip (area + phone) | Every route | Top bar |
| `src/components/common/Section.jsx` | Section tones + vertical rhythm | Nearly every page | **High impact** |
| `src/components/common/Container.jsx` | Max content width | Every page | **High impact** |
| `src/components/common/SurfaceCard.jsx` | The shared card | Projects, Packages, Quality, Estimator | **High impact** |
| `src/components/common/Button.jsx` | Buttons + `SectionHeading` | Every page | **High impact** |
| `src/components/common/Seo.jsx` | Per-route meta, OG, JSON-LD | Every route | SEO |
| `src/components/common/DataNotice.jsx` | Honest "not verified" notices + `StatusBadge` | 4 Worth Seeing pages | Content disclosure |
| `src/components/home/Hero.jsx` | Homepage hero | Homepage only | Homepage only |
| `src/components/estimator/CostEstimator.jsx` | Estimator UI | `/estimate` | Estimator only |
| `src/utils/estimatorMath.js` | **All estimator formulas** (pure) | Estimator + tests | Formulas — do not "improve" |
| `src/services/enquiry.js` | Enquiry submission / WhatsApp handoff | Consultation form | Submission behaviour |
| `src/utils/validation.js` | zod schemas for the form | Consultation form | Form validation |
| `src/data/*.js` | All page content | Respective pages | Content only |

---

## 9. Design system

### Colours (all tokens in `src/styles/index.css` `@theme`)

| Token | Value | Use |
|---|---|---|
| `--color-navy` | `#030a12` | Main background |
| `--color-black-blue` | `#02070d` | Topbar, footer |
| `--color-navy-2` | `#071727` | Raised sections |
| `--color-navy-3` | `#102a3d` | Cards |
| `--color-gold` | `#d9ad45` | Primary accent |
| `--color-gold-light` | `#ffe3a0` | Highlighted gold text |
| `--color-ivory` | `#f8f7f2` | Light surfaces |
| `--color-text-primary` | `#f1eee6` | Headings on dark |
| `--color-text-secondary` | `#d0dbe1` | Body on dark |
| `--color-text-muted` | `#aab6bf` | Secondary |
| `--color-border-dark` | `#243746` | Dark borders |

### Typography
- Headings: `--font-display` = Playfair Display → Georgia → Times (serif)
- Body: `--font-sans` = DM Sans → Arial → system-ui

Fonts load **non-blockingly** (`media="print"` + `onload`), so text paints
immediately in Georgia/Arial and re-flows when the webfont arrives. A `<noscript>`
fallback stylesheet is included.

Fluid type via `clamp()`: `--text-h1`, `--text-h2`, `--text-h3`, `--text-lead`,
`--text-fine`, `--text-hero`. No breakpoint ladder.

### Layout
- `--container-page` = 1320px, `--container-prose` = 46rem
- Breakpoints: Tailwind defaults + custom `--breakpoint-xs: 30rem` (480px).
  **This token is not optional** — `xs:grid-cols-2` silently generates nothing
  without it (documented in `index.css`).

### The light/dark surface system (important)

`.on-light` re-points text and gold tokens for light sections; `.on-dark`
restores the dark palette for a dark panel nested inside a light one. Any dark
card placed inside a light section **must** carry `on-dark` or it inherits light
text and disappears. This is applied in several places by design.

### Icons
`lucide-react` throughout. `src/components/common/icons.jsx` re-exports a named
subset used by `IconBadge`, so icons are chosen by string name from data files.

### Animation
`motion` with `LazyMotion`. `Reveal.jsx` provides `Reveal`, `Stagger`,
`StaggerItem`. Every scroll reveal has a **2-second failsafe** — if the
IntersectionObserver never fires, content is force-revealed rather than staying
invisible. `prefers-reduced-motion` renders final state immediately.

---

## 10. Feature implementation status

### 10.1 Fully implemented
- Routing, code-splitting, SEO/meta/JSON-LD per route
- Header, mobile drawer, "Worth Seeing" disclosure, footer
- Portfolio filtering (ARIA tablist, keyboard, counts)
- Portfolio loading / error / empty / loaded states
- Scope comparison tool (table + mobile cards, swap)
- Cost estimator (all inputs, validation, live maths, reset, quotation handoff)
- Consultation form with zod validation
- 404 page, `/estimator` redirect, sitemap generation

### 10.2 Cost Estimator — actual logic

Formulas, from `src/utils/estimatorMath.js` (fixed by brief; **must not be changed**):

```
areaSqFt       = area × conversionToSqFt          (sq ft = 1, sq m = 10.7639)
ratePerSqFt    = baseRate[type] × finishMultiplier (×1 / ×1.3 / ×1.65)
baseEstimate   = areaSqFt × ratePerSqFt
subtotal       = baseEstimate + sum(additionPrices)
contingency    = subtotal × contingency% / 100
estimatedTotal = subtotal + contingency
```

Base rates (₹/sq ft): independent-home 1650, villa-duplex 2050, apartment 1500,
commercial 1850, renovation 1150.

Validation (`validateArea`): empty → "Enter your built-up area."; non-finite →
"Area must be a number."; ≤0 → "Area must be greater than zero."; `<100` → too
small; `>100000` → too large. `validateContingency`: must be 0–30.

**Honesty guards — verified in the browser:** invalid input renders `—`, never a
number. `rateIsVerified = false` keeps a persistent "illustrative, not VNR prices"
banner. The brief-mandated disclaimer renders next to the total.

### 10.3 Enquiry submission — three modes (`src/services/enquiry.js`)

1. **REMOTE** — only if `VITE_ENQUIRY_ENDPOINT` is set. POSTs JSON; reports
   success **only** on a 2xx. Includes a honeypot (`data.website`).
2. **HANDOFF** — no endpoint. Offers WhatsApp with details pre-filled, and states
   plainly that nothing was transmitted.
3. **UNAVAILABLE** — no endpoint and no verified number.

**In this repository, mode 2 is active** (WhatsApp number is confirmed). No data
is stored anywhere.

### 10.4 Placeholder / not implemented

| Item | Status | Evidence |
|---|---|---|
| Project portfolio | **8 placeholder records**, `verified: false` | `data/projects.js` |
| Project photographs | **None.** `PhotoPending` plate renders instead | `images: []` |
| Gallery SVGs | Illustrative concept art, flagged as such | `data/home.js` |
| Testimonials | `data/testimonials.js` is empty **and never imported**; no `<Testimonials />` component exists | grep: 0 imports |
| Business rates | Illustrative, `rateIsVerified: false` | `config/estimator.js` |
| Packages | No prices published by design | `officialPackagesAvailable = false` |
| Search / sorting on Projects | **Not implemented** | No code found |
| Service categories | All 8 `confirmed: false` | `data/services.js` |

---

## 11. Confirmed bugs and technical debt

### Confirmed (verified by inspection and browser)

**D1 — Dead files (6).** Referenced nowhere:
`components/motion/MotionRoot.jsx`, `components/common/PendingConfirmation.jsx`,
`data/process.js`, `data/testimonials.js`, `hooks/useMediaQuery.js`, plus
`Parallax` and `HeroEnter` (exported from `Reveal.jsx`, never rendered).
*Impact:* maintenance confusion. `process.js` is the dangerous one — it looks
authoritative but `ProcessPage` actually imports from `data/home.js`. Editing the
wrong file silently does nothing.

**D2 — Two competing service datasets.** `/services` renders 6 services
(`data/home.js`); `/services/:slug` renders 8 (`data/services.js`). Neither file
references the other. *Impact:* a new service added to one list will not appear
in the other.

**D3 — Asset weight.** `Hero.png` is 2.0 MB, `vnr-logo.png` is 1.0 MB.
*Impact:* Hero.png is preloaded only on `/` (this was fixed — it was previously
preloaded on every route), but it still dominates the homepage LCP.
`vnr-logo.png` is not served to users (only the 0.5 MB trim is).

### Structural risks (not bugs)

**R1 — ServiceDetail is light-themed** while `/services` is dark. Verified
inconsistency between a parent page and its child.

**R2 — `.on-dark` requirement.** A dark card placed inside a light section
without `on-dark` becomes unreadable. This is a documented trap with several
existing call sites; a new component could reintroduce it.

**R3 — Unverified business data.** `company.js` marks 12 fields as
`needsConfirmation` (email, street address, postal code, hours, GST number,
socials, domain). They are currently hidden from UI *and* JSON-LD — correct
behaviour, but the site cannot launch until filled. Run `npm run check:company`.

**R4 — Draft copy.** Much of `data/home.js` is tagged `copyStatus: 'draft'`.
It describes scope only and deliberately contains no statistics, testimonials,
or claims — but it is not client-approved wording.

### Accessibility (verified good)
Skip link first in DOM, visible focus rings, `prefers-reduced-motion` honoured,
aria-live on filter results, labelled form controls, `alt=""` on the decorative
logo, no horizontal overflow at 320–2560px.

---

## 12. User flows

**Homepage → Services.** Click header link → `<NavLink>` → route change →
`ScrollToTop` resets scroll → `Services.jsx` renders. No API.

**"Worth Seeing" → Projects.** Desktop: click "More"/"Also worth seeing" →
panel mounts with 4 links. Click "Our Projects" → `onClick` closes panel →
route change → `Projects.jsx` → simulated fetch (420 ms) → skeleton → grid.

**Filter projects.** Click a tab → `setActiveCategory` → `useMemo` filters →
grid re-renders → `aria-live` announces new count. Arrow keys move between tabs.

**View a project.** Click card → `/projects/:slug` → `fetchProjectBySlug`
(300 ms) → detail or "Project not found".

**Use the estimator.** Change area/type/finish/add-ons/contingency →
`useMemo` recomputes → result card updates (AnimatedNumber) →
`aria-live="polite"`. Invalid input shows `—` and a `role="alert"` message.

**Estimator → quotation.** Click "Request a Quotation" → `navigate('/contact',
{ state: { estimateSummary, prefilledArea } })`. The Contact page reads
`location.state` to prefill.

**Submit the form.** `react-hook-form` + zod validates → `submitEnquiry()` →
**mode 2 (handoff)** in this build → user is offered WhatsApp with their
details pre-filled. **Nothing is stored.**

---

## 13. Development commands

Verified against `package.json`:

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (Vite, HMR) |
| `npm run build` | Logo assets → illustrations → sitemap → `vite build` |
| `npm run preview` | Serve `dist/` on port 5199 |
| `npm run lint` | ESLint over the repo |
| `npm test` | Vitest, single run (121 tests, 9 files) |
| `npm run verify` | lint + test + build — **use this** |
| `npm run check:company` | Lists unverified business fields |
| `npm run check:logo` | Fails if logo dimensions drift from disk |
| `npm run images` | Regenerate illustrative SVGs |
| `npm run sitemap` | Regenerate `sitemap.xml` |

Note `npm run build` runs **four** scripts before Vite. Editing
`company.js` routes requires `npm run sitemap`.

---

## 14. Future development guide

| Requirement | Inspect first | Preserve |
|---|---|---|
| Change global colours | `src/styles/index.css` (`@theme`) | Consistency; `.on-light`/`.on-dark` |
| Add a page | `src/App.jsx`, `src/config/site.js` (`ROUTES` + `PAGE_SEO`), `src/pages-registry.js` | Lazy pattern, `PageIntro`/`Section` usage |
| Change header/footer nav | `src/data/home.js` (`nav*`), `Header.jsx`, `Footer.jsx`, `MobileDrawer.jsx` | Keep the three surfaces in sync |
| Homepage hero | `src/components/home/Hero.jsx`, `data/home.js` | ₹1,799 + its disclaimer, `Hero.png` focal point |
| Project card styling | `src/components/common/SurfaceCard.jsx` + `ProjectCard.jsx` | `relatedIds` linking, `plate` badge tone |
| Package cards | `Packages.jsx`, `packages/ScopeComparison.jsx`, `data/packages.js` | Scope options, `officialPackagesAvailable` |
| Estimator layout | `estimator/CostEstimator.jsx` | **`utils/estimatorMath.js` formulas** |
| Estimator rates | `config/estimator.js` | `rateIsVerified` honesty banner |
| Form validation | `utils/validation.js`, `components/forms/*` | `services/enquiry.js` handoff honesty |
| Business details | `src/config/company.js` | `needsConfirmation` flags |

### How to make changes safely

- **Page-specific:** edit only that file in `src/pages/`. Safe.
- **Shared component:** `Section`, `Container`, `SurfaceCard`, `Button`,
  `DataNotice` affect many pages. Run `npm run verify` and check at least
  `/`, `/services`, `/projects`, `/packages`, `/estimate`, `/quality`.
- **Global theme:** edit `src/styles/index.css` only. Never hardcode a hex in a
  component.
- **After any content change:** `npm run sitemap` if company/route data changed.

### One trap worth memorising
JSX attribute position does not accept bare `/* */` comments. Put the comment
above the JSX element. Inside a `{cond && ( … )}` expression, use `{/* */}`
*outside* the parentheses, or not at all. This caused three parse errors during
recent work.

---

## 15. Verified status, assumptions and open questions

### Verified
Everything in §§1–14 above was read from source or measured in a browser.

### Confirmed measurements (18 Oct 2026)
- Content container: exactly **1320px** at 1440, 1920 and 2560 — no stretching.
- **Zero** horizontal overflow across 320/344/360/375/390/414/430/600/768/820/1024/1280/1366/1440/1920/2560 on all 5 Worth-Seeing routes.
- Estimator: 0 / negative / >100000 all render `—` with correct messages.
- Heading hierarchy: exactly one `h1` per page, zero heading-level skips.
- Lint clean; **121 tests pass**; `npm run build` succeeds.

### Open questions requiring the client
1. Email address, street address, postal code, business hours, GST number,
   social links (`npm run check:company`).
2. Confirmed production domain — `company.seo.siteUrl` is a placeholder, which
   means canonical URLs, OG tags and the sitemap currently point at an unconfirmed
   domain.
3. Real project portfolio + photography to replace 8 placeholders.
4. Official rate card to replace `BASE_RATES_PER_SQFT`.
5. Whether to publish testimonials.
6. Client approval of `copyStatus: 'draft'` copy in `data/home.js`.

### Assumptions I did not verify
- Whether `netlify.toml` and `vercel.json` are both actively used (both exist).
- Whether any external service sits behind `VITE_ENQUIRY_ENDPOINT` — it is unset
  in this repository.
- Real-device iOS/Safari behaviour. All testing was headless Chromium only.

---

*Documentation generated from source inspection and browser measurement.
No application code was modified.*