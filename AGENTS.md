# AGENTS.md

Guidance for coding agents working in this repository.

## Project Overview

EU-focused web app for metal profile weight and price estimation, built
around a command bar: the user types a query like `hea120 6m x2 s235
@2.50/kg` and gets a live result. Supports 21 profile types (manual and
EN-standard sizes), steel/stainless/aluminum grades, and multiple
pricing modes.

## Commands

```bash
npm run dev        # Start dev server at localhost:3000 (use /en — root redirects by locale)
npm run build      # Production build (prebuild injects the SW cache version)
npm run lint       # ESLint (flat config) — must stay green; CI treats it as a hard gate
npm run test       # Web vitest suite
npm run test:core  # metal-core vitest suite (command parser, suggestions)
npm run test:all   # Both suites
npm run i18n:check # en/bs message parity — fails CI when locales drift
npx playwright test  # e2e (set PLAYWRIGHT_CHROMIUM_EXECUTABLE to reuse a system Chromium)
BASE_URL=http://127.0.0.1:3100 npx playwright test  # e2e against a server you started (e.g. `npx next start -p 3100` after a build)
npm run build && PRODUCTION_SMOKE=1 npx playwright test  # production-only mobile/offline persistence smoke
```

Run a single test file: `npx vitest run src/lib/calculator/engine.test.ts`

## Architecture

### The command flow (the whole app)

Every app route (`/`, `/saved`, `/projects`, `/customers`, `/settings`) renders `null`
and exists only for metadata/URLs; `RouteAwareAppShell`
(`src/components/route-aware-app-shell.tsx`) mounts the client-side
`CommandShell` for all of them. `/qa`, `/faq` and `/contact` are ordinary
pages that render their own content.

1. **State** — `CommandShell` (`src/components/command/command-shell.tsx`)
   holds the query string and every action on it; everything derives from
   it. Two shells (`use-shell-viewport.ts`): phone <640 renders the
   components in `command/phone/` (top bar, hero, session ribbon, suggestion
   strip, query line) above `CommandKeypad`; ≥640 renders `CommandDesktop`
   from `command/desktop/`, single-column below 1024. The shell passes both
   the same values — a layout component never parses or calls a store.
   Toasts come from `use-command-toast.ts`; the Projects action bag from
   `projects/use-project-actions.ts`.
2. **Parsing** — `cmdParse()` from `@ferroscale/metal-core` (source:
   `packages/metal-core/src/command/parser.ts`). Order-tolerant tokens:
   profile+size, length (or bare number using the default unit), `xN`
   quantity, grade alias, inline `@price/unit`. Returns totals plus
   `issues[]` (structured feedback for unknown tokens/sizes, bad
   quantities, geometry rejections).
3. **Suggestions** — `cmdSuggest()` (same package) drives the chip bar:
   stage machine empty → profile → size → length → qty → grade → done,
   with recent queries/sizes (from `useQuickHistory`) ranked before the
   curated lists.
4. **Calculation** — `calculateMetal()` in
   `packages/metal-core/src/calculator/engine.ts`.
5. **Share links** — the query is mirrored to `?q=` (`src/lib/command/share.ts`);
   a `?q=` param on load hydrates the command line.

### Design language

One family, Barlow, for words, titles and figures, with tabular figures for
every number (`font-mono` no longer changes the face; it marks "this is a
number"), and terracotta as the single signal colour marking one thing per
screen: the figure that is the answer.

The two shells differ in how much they are made of. The desk is a workspace:
hairline rules, square corners, dense tables. The phone is layers: soft cards
on a flat ground, sentence-case labels, nothing under 13px, no ruled boxes, and
the steel itself drawn as cut bars (`steel-bar.tsx`) wherever a job, a part or
an answer is named. A screen that renders on both takes `compact` for the
phone; its phone pieces are in `phone/soft.tsx`, `projects/project-phone.tsx`,
`customers/customer-phone.tsx` and `parts/part-tile.tsx`.

Nearly all of it lives in `src/app/globals.css`, which is the place to change
it: the palettes (light + `.dark`, and `.fs-palette` for the calculator), the
zeroed radius scale (every `rounded-*` utility resolves through it on the
desk), `.fs-title` for titles, `--action`/`--action-contrast` for the ink
primary button — kept separate from `--accent` so buttons never compete with
the result — and the `.fs-phone` block, which softens every sheet the phone
opens: its rules are unlayered so they win over the utilities they replace.
The blue and purple token families still exist so call sites did not have to
churn, but both now resolve to ink.

Desktop chrome is two pieces, both in `desktop/desk-rail.tsx`: `DeskRail` (the
56px icon rail that replaced the top tabs) and `DeskViewHeader` (the 42px bar
every view opens with). Shared primitives are in `desktop/desk-atoms.tsx`.

### Workspace layout

- `src/` — Next.js app. `src/lib/calculator/*` and `src/lib/datasets/*`
  are one-line re-export shims over metal-core (kept so app imports stay
  short); real web-only logic lives in `src/lib/command/share.ts`,
  `profile-specs.ts`, `standard-sizes.ts`, `fingerprint.ts`,
  `input-storage.ts`, `settings-stores.ts`, `sync/`.
- `packages/metal-core/` — shared package (engine, validation, units,
  datasets, command parser/suggestions). UI-independent — keep it free of
  web imports and i18n.

### State & persistence

- Settings: `useSyncExternalStore` stores in `src/lib/settings-stores.ts`
  (shared pricing/grade read-modify-writes the persisted
  `CalculationInput`) and `src/lib/external-stores.ts` factories.
- Collections (all localStorage + Google Drive sync):
  `useSaved` (`ferroscale-saved-v2`), `useProjects`
  (`ferroscale-projects-v2`, max 20×50), `useCompare`,
  `useQuickHistory` (`ferroscale-quick-history` — the history, the session
  tape and recency suggestions, capped at 200; rules in
  `lib/command/history.ts`). When each line was logged and how often are
  device-only maps (`ferroscale-quick-history-times-v1`, `-counts-v1`), so
  the synced list stays a plain `string[]`; the session is today's lines, and
  `your-lines.tsx` (Often, Recent, everything by day) is the one history view.
- **Customers are records** (`useCustomers`, `ferroscale-customers-v1`). A
  project points at one by `customerId` and keeps the name in `client` too, so
  quotes and CSVs need no lookup; renaming a customer rewrites `client` on its
  jobs (`renameCustomerOnProjects`). `useCustomerLinking` (mounted once in the
  shell) links any project that names a client but has no `customerId` — the
  migration from free-text clients, and projects pulled from older devices.
  Customers it creates get an id derived from the name
  (`lib/customers/link.ts`) so two devices migrating the same data agree.
- **The library is one store.** Parts, assemblies and what used to be
  "assembly templates" are all `SavedEntry`: `parts.length > 1` (or an
  explicit `isAssembly`) makes it an assembly, and `category`,
  `laborHours` and `additionalCosts` are what a project inherits when one
  is inserted. Nothing ships in it — the app has no built-in entries, so
  `saved` is the whole list and every count is the user's own work.
  `storage-migrations.ts` clears rows left by the release that did ship
  five.
- **Adding a field to a synced entity takes two edits**: the type in its hook,
  *and* `normalizeProject`/`normalizeSavedEntry` in `src/lib/sync/collections.ts`.
  Those normalizers are whitelists — a field they do not name is dropped on
  every load, so it will appear to work until the page reloads.
- Sync layer: `src/lib/sync/` — schema-versioned snapshots
  (`SYNC_SCHEMA_VERSION`), AES-GCM encryption, dirty-tracking registry.
  The engine is `useSyncEngine()` in `google-client.ts`, mounted once for
  the whole app by `<SyncEngine/>` in `RouteAwareAppShell`; every other
  caller uses `useGoogleDriveSync()`, which is only status + actions. Shop
  defaults sync as one `settings:root` record (`settings-sync.ts`): a store
  in `settings-stores.ts` joins it by passing `synced` and adding its field
  to `SyncedSettings`.
  Adding a synced collection touches `keys.ts`, `collections.ts`,
  `records.ts`, and the snapshot types.

### Profile system

Profiles have two modes:
- **manual**: user-entered dimensions; the definition itself carries the
  math — `area(dims)`, `perimeter(dims)`, and optional
  `validateGeometry(dims)` for relational constraints. The engine and
  validation are generic and never switch on profile ids.
- **standard**: EN-standard sizes with pre-computed `areaMm2`

When adding a new profile:
1. Add `ProfileId` to `packages/metal-core/src/datasets/types.ts`
2. Add the definition under `packages/metal-core/src/datasets/profiles/`
   — for manual profiles implement `area`/`perimeter` (and
   `validateGeometry` if dims constrain each other) right on the entry;
   no engine or validation edits needed
3. Add drawing geometry in `src/lib/calculator/profile-specs.ts`
4. Add command aliases in `packages/metal-core/src/command/aliases.ts`
   (without an alias, saved entries can't restore into the command line)
5. Add engine test cases (the benchmark oracle in `engine.test.ts`
   re-implements each formula independently — keep it independent)

**Adding a standard EN size takes two edits**: the size table, *and* its
published catalog mass in `QA_BENCHMARK_ROWS` (`src/lib/qa/benchmark.ts`).
A coverage test fails otherwise. Never satisfy it by copying the app's own
output — for standard profiles that reference is the only independent check
the engine benchmark has, and reading the area back off the dataset is
exactly the bug that let five wrong channel areas ship.

### Standard (stock) sizes for manual profiles

`packages/metal-core/src/datasets/stock-sizes.ts` lists the sizes a buyer can
expect to find for bars, tubes, angles and panel gauges, each list transcribed
from a named table (EN 10219-2 / 10210-2, EN 10060, the angle catalogue, a
merchant's stock list). It drives three things and nothing else — never a
weight: the size-typing chips in `cmdSuggest`, the parser's `stock` note
(steel only; silent outside the range a list covers) and the web's nearby
sizes (`src/lib/datasets/standard-sizes.ts` reads it). Add a size only from a
source you can cite on the list.

### Section properties

`packages/metal-core/src/datasets/section-properties.ts` holds Iy, Wel, Wpl
and Iz per standard size id, **transcribed** from the source named on each
row (ArcelorMittal *Sections and Merchant Bars* 2024-1 with its PDF page;
a DIN EN 10055 table for tees). `buildBreakdownRows` turns them into the
`section` row group, which `BreakdownLedger` (`breakdown-ledger.tsx`, the one
breakdown for the phone sheet and the desk rail) folds under "Section
properties" — only while `showSectionPropertiesStore` (Settings ›
Calculation, synced, **off by default**) is on.

- **Never compute or estimate a row.** A size without a citable row goes in
  `SECTION_PROPERTIES_UNSOURCED` with the reason; the coverage test requires
  one or the other for every standard size.
- Radii of gyration are derived (`sqrt(I/A)`), not stored.
- The tests check each row against the section's own geometry (parallel-flange
  I-sections: A, Iy, Iz, Wpl within 0.12%) and against the size table's
  `areaMm2`. If a new row fails them, re-read the source; don't widen the
  tolerance.
- Standard spec records (`specs.ts`) take h, b, tw, tf and r from this table,
  so the breakdown drawing labels real catalogue dimensions. Sizes without a
  row fall back to solved proportions flagged `thicknessEstimated`, which the
  drawing sketches but does not label.
- Angles (`angle_en`, `profiles/angles.ts`) have no alias of their own: the
  parser sends an `l` query to the catalogue when its legs and thickness are a
  rolled EN 10056-1 size and the grade is steel or stainless, and to the manual
  `angle` formula otherwise (aluminium, off-catalogue sizes). Their section
  properties are in `SECTION_PROPERTIES_UNSOURCED` until the table gets an
  angle row type (Iu, Iv, Iyz; catalogues publish no Wpl).
- Tees are the five EN 10055 sizes T 30–T 60. Nine non-standard tees were
  removed in 3.30.0 — don't re-add a size without a published table behind it.

### The list surfaces

Settings, Projects, Customers and Parts are each one component rendered twice: full on
the wide workspace, `compact` inside the mobile library sheet. The desktop
never has its own copy of a list, so a column means the same thing on both.

- **Settings** — `settings-model.ts` is the single source of truth: each field
  carries its `group`, its one-line `description` and its control shape.
  Adding a setting is one entry there and no JSX. `settings/settings-controls.tsx`
  owns the controls; `desk-settings-view.tsx` (group rail + panes) and
  `sheets/settings-sheet.tsx` (grouped cards, editing in place) own only layout.
- **Projects** — `lib/projects/query.ts` (pure, tested) filters and sorts;
  `projects/project-list.tsx` and `projects/project-detail.tsx` render, and
  the eleven callbacks travel as one `ProjectActions` bag. The list ↔ detail
  drill-down is component state, not a route: the workspace tabs are the app's
  only navigation.
- **Customers** — `customers/customers-view.tsx` (360px list beside the open
  customer; `compact` drills in). On the phone it is the Customers side of the
  library sheet's Projects tab, not a fifth tab. Figures come from
  `lib/customers/query.ts` (pure, tested) and are never stored. Its
  `CustomerActions` bag, the customer list and `onOpenCustomer` ride in
  `ProjectActions`, so a project's client (`customers/client-link.tsx`) can
  jump to its customer; each surface supplies its own navigation. A customer
  with jobs can be archived but not deleted.
- **Parts** (the old Saved) — `parts/parts-view.tsx`. Parts vs Assemblies is
  derived, not stored: an entry with `parts.length > 1` is an assembly.
  History reads `useQuickHistory`. `sheets/saved-edit-sheet.tsx` is the one
  editor for an entry, including an assembly's trade, hours and hardware.
  `projects/insert-assembly-modal.tsx` picks and scales one into the open
  project. Starting a project from one is a tile of the New project dialog.
  Both entry points stay visible while the library holds no assembly; each
  then explains how to make one.
- **New project** — `projects/new-project-dialog.tsx`, one dialog for every
  way a project starts (blank, from an assembly, a copy of a past job, a
  pasted bar list read by `lib/projects/import-list.ts`), with name, customer
  and due date, set in one write (`createProject(name, meta)`). The shell
  owns it and opens it via `ProjectActions.onStartNewProject`; the caller's
  `onCreated` opens the new job wherever that surface shows it. The
  destination picker keeps its own name-only quick create — filing a line
  should stay one step.

### API routes

- `GET /api/health`, `GET /api/captcha`, `POST /api/contact` (rate-limited)
- `src/app/api/sync/google/*` — Drive appdata sync (auth device flow,
  pull/push/disconnect); reads env at request time, so builds need no secrets

### PWA

- `public/sw.js` (cache name injected by `scripts/inject-sw-version.mjs`
  from app version + `DATASET_VERSION`), `public/offline.html`,
  `src/app/manifest.ts`, registration in `src/components/pwa-register.tsx`.

## Testing

Vitest with `@/` and `@ferroscale/metal-core` aliases (see
`vitest.config.mts` and `packages/metal-core/vitest.config.ts`). The benchmark suite in `engine.test.ts` runs
200+ cases and enforces ≤0.5% deviation. e2e lives in `e2e/`:
`command.spec.ts`, `quoting.spec.ts`, `saved.spec.ts`, `customers.spec.ts`,
`routing.spec.ts` (the locale redirect — `src/proxy.ts`), `a11y.spec.ts`; the
phone-viewport tests (390×844) are the only coverage the `phone/` layout gets
— vitest's jsdom renders at 1024px, i.e. the workspace.

## i18n

next-intl, locales `en` + `bs` (`messages/*.json`, bs deep-merges over
en). Every new user-facing string needs keys in **both** files or
`npm run i18n:check` fails CI. metal-core stays i18n-free — parser
issues carry a `code` the web maps to `command.issues.*`.

## Tech Stack

Next.js 16 (App Router) · React 19 · TypeScript 5 · Tailwind CSS 4
(CSS-first, tokens in `src/app/globals.css`) · Vitest 5 · Playwright

## Changelog Maintenance

When adding any user-visible feature, fix, or change:

1. Every merge to master ships, so give the change a version of its own:
   add a new block at the top of `src/lib/changelog.ts` (minor for new
   features, patch for fixes only) dated the day it merges, and bump
   `package.json` and the lock file to match. Never add to a version that is
   already live — that is how 3.37.0 kept an Oct 8 date for ten weeks of work.
   `src/lib/changelog.ts` is the single source of truth for the in-app
   changelog viewer.
2. Keep `CHANGELOG.md` at the repo root in sync (Keep-a-Changelog format).
   The Changelog check on every PR fails when the app changes without a
   changelog line; write `Changelog: none` on its own line in the PR
   description for changes nobody using the app will notice.
3. Bump `DATASET_VERSION` in `packages/metal-core/src/datasets/version.ts`
   if any dataset (profiles, materials, densities) changed.

Entry categories: **added** / **changed** / **fixed** (+ `_bs` variants
for Bosnian).

## Environment notes

- Single service: the Next.js dev server. No database or Docker.
- No env vars needed to run; `RESEND_*` only affect contact-form email,
  `GOOGLE_*` only affect Drive sync.
- The root `/` returns a 307 redirect — always test against `/en`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
