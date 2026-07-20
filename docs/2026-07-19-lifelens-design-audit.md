# LifeLens (Year 7 Cells & Classification) — design & UI audit

Date: 2026-07-19 (Australia/Sydney)
Auditor: Claude Fable, live audit of the running production build at
`http://127.0.0.1:4173` (`npm run start`).
Scope: **visual design, UI, layout, typography, wayfinding, accessibility of the
presentation layer.** Out of scope by request: the Year 7 science content itself,
the scientific contracts, and the release/verification gates.
Status: **directive for Codex — front-end presentation only.** Nothing here changes
scientific contracts, evidence handling, the release matrix, deferral of 3.1.7,
privacy posture, or any pending human gate. No new routes, no content changes.

## Evidence base

- Live routes exercised: `/` (learning map), `/microscope` (full Stage-2 slice),
  `/cells/compare` (content module), `/teacher` (route board). Desktop 1280,
  mobile 375, and the DOM/console inspected directly.
- Source read: `app/globals.css`, `app/layout.tsx`, `src/components/AppShell.tsx`,
  `src/app/route-manifest.ts`.
- All contrast ratios below were computed from the actual design tokens (WCAG
  relative luminance), not estimated. The runtime font was verified by canvas
  metrics, not assumed.

## Overall impression

This is a genuinely strong, accessibility-first build — noticeably more mature than
a typical first pass. The visual language is calm and confident: a warm paper
background with a soft lime radial wash, deep-green ink, generous whitespace, big
confident display headings, and a consistent "learning rhythm" (Orient → Learn →
Explore → Investigate → Check → Explain → Connect) repeated on every module. The
microscope slice in particular looks and behaves like a real instrument: a circular
field of view over authentic micrographs, a full control cluster (objective, stage,
focus, illumination, contrast, scale bar), and a complete semantic-table alternative
beside it. Accessibility fundamentals are present and correct — skip link, ARIA
landmarks, keyboard controls, `:focus-visible`, semantic equivalents for every
visual, and measured colour contrast that mostly clears AA with room to spare.

Two things hold the *design* back, and both are high-leverage:

1. **The site never actually loads its typeface.** `globals.css` asks for Inter, but
   nothing imports Inter anywhere — so every heading and paragraph renders in
   whatever sans the OS falls back to. The polished type you see is luck, not
   design, and it differs machine to machine. (Irvin's stated preference, and the
   Spark-the-Question brand doc, both point to **Lexend** — adopt it properly.)
2. **The global navigation is a wall of 18 undifferentiated links across four rows.**
   For a Year 7 student or a teacher on the projector, that is the hardest single
   thing on the screen — and the app already knows how to fix it, because the
   `/teacher` board groups the exact same routes into tidy categories.

Everything else is refinement on an already-good base.

## What works well (keep, don't regress)

- **Accessibility.** Skip-to-content, `aria-label`led landmarks, keyboard-operable
  microscope, per-visual semantic tables, honest "evidence boundary" language.
  This is the app's strongest asset — protect it through every change below.
- **The colour/space/radius/shadow token system** in `:root` (`--ink-*`, `--green-*`,
  `--lime`, `--paper`, `--surface`, `--radius-*`, `--shadow-*`, `--ease-out`). Real
  tokens, used consistently. Only the *type* scale is missing (F6).
- **The microscope instrument** — circular FOV, authentic imagery, live state
  readout, semantic mirror. This is the fidelity bar the rest of the app should
  meet.
- **The learning-rhythm chip nav** (`.rhythm-nav`) is already `position: sticky`
  and repeats identically across modules — excellent consistency.
- **The `/teacher` route board** — grouped by Investigation / Cells / Classification
  / Organisms / Study tools, with green-topped cards and stated boundaries. This is
  the template the global nav should copy (F2).
- **Responsive base** — clean single-column mobile, working hamburger sheet, cards
  that reflow. Favicon/PWA icons already present and wired in `layout.tsx`.
- **Light theme** — matches Irvin's preference. Keep it light-only.

---

## Findings

Severity: 🔴 fix first · 🟡 should fix · 🟢 polish.

### F1 🔴 The typeface is declared but never loaded

`app/globals.css:57-64` sets `font-family: Inter, ui-sans-serif, system-ui, …`, but
there is **no `next/font` call, no `@fontsource` import, no `@font-face`, and no
font `<link>` anywhere in the app.** Verified at runtime: the string `"Inter"`
resolves to the *same* glyph metrics as a nonsense font name — i.e. the browser is
silently substituting its default sans. So the entire type system is unstyled
fallback that changes between Mac, Windows, a classroom PC and a projector.

Adopt **Lexend** (Irvin's preference; already the Spark-the-Question identity face),
self-hosted so the app stays fully offline-capable — a hard requirement here.

**Fix (Next 16 `next/font`, which self-hosts and needs no network at runtime):**

```ts
// app/layout.tsx
import { Lexend } from "next/font/google";
const lexend = Lexend({ subsets: ["latin"], display: "swap", variable: "--font-sans" });
// on <html>: className={lexend.variable}
```

```css
/* app/globals.css:57 */
font-family: var(--font-sans), ui-sans-serif, system-ui, -apple-system, sans-serif;
```

`next/font` downloads and bundles the font at build time — no runtime Google
request, so offline classrooms are unaffected. Lexend is wider than the current
fallback; after wiring it, re-check the hero size (F3) and the nav wrapping (F2),
which both currently sit right at their overflow points. This one change is the
single biggest visual-quality lift in the app.

### F2 🔴 Global navigation is an 18-item, four-row flat wall

`AppShell.tsx:92-93` renders `exposedRoutes.filter(r => r.navigation).map(...)` as
one undifferentiated list. At 1280 px it wraps to **four rows of small links** with
no grouping, no section headers, and only a faint green pill marking the current
page. There is no sense of "where am I" or "what belongs together". On mobile the
hamburger sheet is the same flat list of ~18.

The information architecture to fix this **already exists**: every route carries a
`stage` and a path prefix (`/cells/*`, `/classify/*`, `/investigations/*`,
`/habitat/*`, `/living/*`), and `/teacher` already groups them into named
categories. Reuse that grouping.

**Fix:** restructure the primary nav into labelled groups, not a flat list. Two
acceptable shapes — recommend the first:

- **Grouped disclosure nav** (recommended): a slim top bar of ~6 group triggers —
  **Microscope · Cells · Classification · Investigations · Study · Teacher** — each
  opening a small panel of its child routes (with the `shortLabel` field that
  already exists in the manifest but is unused in the top nav). Keeps the projector
  footprint to one row.
- **Persistent left rail** on ≥1024 px: grouped, collapsible, current-section
  expanded; content shifts right. More screen cost, best wayfinding.

Add an explicit current-group + current-page treatment (weight + left accent bar,
not colour alone — see F7). Carry the same grouping into the mobile sheet, and make
the sheet close on selection and on `Esc`. Derive the groups from a single
`navGroups` map next to `route-manifest.ts` so nav and the teacher board can share
one source of truth.

### F3 🟡 Hero display type is oversized and eats the first screen

The learning-page `h1` computes to **~94 px** at desktop with `letter-spacing:
-3.3px`. It's striking, but the hero (eyebrow + 94 px headline + intro + status
card) fills the entire viewport, pushing the first learning content and the sticky
step-nav fully below the fold on a laptop. Combined with F1 (wrong font) the tight
tracking currently collapses some letter pairs.

**Fix:** move heading sizes onto a responsive modular scale (see F6) and cap the
hero. Target `h1` `clamp(2.4rem, 5vw, 4rem)` (~38–64 px), reduce negative tracking
to ~-0.02em, and tighten hero vertical padding so the step-nav or first module
peeks above the fold. Keep the confident scale — just stop it from owning a whole
screen.

### F4 🟡 Visual fidelity is inconsistent between modules

The microscope view is richly designed; the cell-model diagrams on `/cells/compare`
are **bare outline SVG** — the "selected plant model" is a plain rounded square with
a smaller square and a circle inside, and the "animal model" is a single circle
outline. This austerity is a deliberate scientific-honesty choice (don't dress a
schematic up as a micrograph), and that intent is right — but as drawn it reads as
*unfinished* rather than *deliberately schematic*, which undersells the module.

**Fix — make the schematic look intentionally schematic, not incomplete:**

- Give diagram-mode a consistent "blueprint" chrome: a faint dotted grid or corner
  ticks, a persistent `Diagram — not to scale` caption chip, a single stroke system
  (one weight, one dash convention for "boundary"), and labelled leader lines to the
  named structures already in the DOM.
- Use the existing token palette (green strokes, lime/`--surface-soft` fills) so the
  diagrams read as the same family as the rest of the app.
- Apply the same treatment to every schematic diagram module for cross-module
  consistency, so the fidelity gap between "instrument" surfaces and "diagram"
  surfaces becomes a clear, designed distinction rather than an accidental one.

### F5 🟡 The sticky step-nav has no active ("you are here") state

`.rhythm-nav` is already `position: sticky` (good), but on pages 10 000 px+ tall it
doesn't indicate which of the seven steps you're currently in — every chip looks
the same the whole way down.

**Fix:** add scroll-spy. Observe the seven `region`s with an `IntersectionObserver`
and mark the corresponding chip `aria-current="true"` with a filled-pill active
style (weight + underline bar, not colour alone). This turns the existing sticky bar
into real wayfinding for the long single-page modules.

### F6 🟡 No type scale — heading sizes are ad hoc

The colour, space, radius and shadow scales are tokenised, but font sizes are set
case by case (the 94 px hero, various `h2`/`h3`, eyebrows). Formalise a type scale
alongside the existing tokens:

```css
:root {
  --font-sans: /* set by next/font, F1 */;
  --fs-eyebrow: .72rem;  --fs-body: 1rem;    --fs-lg: 1.15rem;
  --fs-h3: 1.35rem;      --fs-h2: clamp(1.6rem, 2.6vw, 2.2rem);
  --fs-h1: clamp(2.4rem, 5vw, 4rem);
  --lh-tight: 1.08;      --lh-body: 1.62;    --tracking-display: -.02em;
}
```

Map every heading/eyebrow to a token; keep body line-height (1.62 is good).
This makes F3 a one-line change and stops future drift.

### F7 🟢 A few contrast / colour-signal items

Measured contrast is largely excellent (body `#10231f` on paper = 15.2:1; buttons
`white` on `--green-800` = 7.9:1; muted `--ink-650` = 6.1:1). Remaining items:

- **Lime as text fails** — `--lime` `#c6e464` on paper is **1.33:1**. It's fine as a
  graphic accent (dots, dark-card highlights, fills) but must never carry text on a
  light background. Add a lint note / audit that `--lime` is decoration-only.
- **Amber advisory text** on the pale amber strip is ~4.6:1 — only just AA. Nudge
  the amber ink one step darker (e.g. `#8f5200`) for headroom on the safety/"review
  pending" strips.
- **Never signal state by colour alone** (a stated project rule). Apply it to the
  nav current-page (F2) and the step-nav active chip (F5): pair colour with weight
  and a shape cue (underline/left-bar), and set `aria-current`.
- The focus ring `--focus` `#6d3df2` (purple) is off-palette but deliberately
  high-contrast (5.4:1) — keep it, just confirm it's applied uniformly to custom
  controls (radios, range sliders, the stage map).

### F8 🟢 Header / brand presentation polish

- The masthead ("LifeLens / YEAR 7 SCIENCE" beside a small cell glyph) is clean, but
  it competes with the four-row nav for the same band. Once F2 slims the nav to one
  row, give the masthead a touch more presence (slightly larger glyph, a hairline
  divider under the whole header when it's stuck).
- Consider a thin sticky header shadow (`--shadow-sm`) that only appears once the
  page is scrolled, so the header/nav separates cleanly from long content.

### F9 🟢 Mobile sheet grouping and behaviour

The hamburger sheet works and is keyboard-reachable. When F2 lands, carry the same
grouped structure into the sheet (collapsible groups), ensure it closes on link
selection and `Esc`, traps focus while open, and restores focus to the toggle on
close. These are small additions on top of a working control.

---

## Implementation plan for Codex — ordered, keep each phase shippable

Hard constraints:

- **Presentation layer only.** No changes to scientific contracts, evidence/Progress
  handling, privacy, the release matrix, deferred outcomes, or any pending human
  gate. No route added or removed. Content strings unchanged except where a finding
  explicitly edits UI chrome.
- **Offline-capable, no runtime network.** Fonts via `next/font` (self-hosted at
  build). No CDN, no Google Fonts request at runtime.
- **Preserve accessibility.** Every change keeps skip link, landmarks, semantic
  tables, keyboard operation, `aria-current`/`aria-expanded`, and AA contrast. Do
  not regress any of it. Australian English throughout.
- After every phase, the existing suite must stay green:
  `npm run typecheck && npm run lint && npm run test:unit && npm run test:component
  && npm run build && npm run test:browser`. Then a live check at 1440 / 1024 / 768
  / 375.

**Phase A — typography foundation (F1, F6, F3).** Wire Lexend via `next/font` in
`layout.tsx`; point `--font-sans` at it; add the type-scale tokens; map headings and
the hero to the scale. Biggest visible lift, low risk. Verify no layout overflow
now that the real (wider) font is loaded.

**Phase B — navigation (F2, F9).** Add a `navGroups` map beside `route-manifest.ts`;
rebuild `AppShell` nav as grouped disclosure (desktop) + grouped sheet (mobile) with
`aria-current` and non-colour-only active states; share the grouping with the
`/teacher` board if practical. This is the highest-UX-impact change — test keyboard
and screen-reader flows explicitly.

**Phase C — wayfinding & module fidelity (F5, F4).** Scroll-spy the sticky
`.rhythm-nav`; give schematic diagram modes a deliberate blueprint treatment and
apply it consistently across diagram modules.

**Phase D — polish (F7, F8).** Amber-ink nudge; lime decoration-only audit note;
uniform focus ring on custom controls; header presence + scrolled shadow.

### Acceptance checklist (visual, per final build)

- [ ] Canvas metrics confirm Lexend is the *actual* rendered font for headings and
      body (not a fallback); no machine-to-machine drift.
- [ ] The primary nav shows at most one row of grouped triggers at 1280 px; every
      link lives under a named group; current group and page are indicated by weight
      **and** a shape cue, with `aria-current` set.
- [ ] The hero no longer fills the whole viewport on a 900 px-tall laptop; the
      sticky step-nav or first module is visible above the fold.
- [ ] Scrolling a module updates the sticky step-nav's active chip.
- [ ] Schematic diagrams read as intentional blueprints (grid/ticks + "not to
      scale" chip + labels), visually part of the same family as the rest of the app.
- [ ] `--lime` carries no text on any light surface; amber advisory text ≥ 4.5:1.
- [ ] Full existing test suite green; no new console errors or a11y regressions.

## Suggested vault note

LifeLens Year 7 design/UI audit — presentation-layer only; scientific contracts,
evidence handling, privacy and release gates untouched.
