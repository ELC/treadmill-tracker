# Agent guide — Treadmill Tracker

Instructions for humans and coding agents working in this repo. **When you change stack
choices, lint rules, or conventions, update this file in the same change.**

## Project

- React + TypeScript SPA (Vite). **React Router** with a thin app shell (`/`) and
 self-contained **features** under `src/features/` (`workout-runner`,
 `workout-editor`, `settings`, `feedback`). Each feature registers routes and home rows via
  `AppFeature` in [`src/features/index.tsx`](src/features/index.tsx). Workout data
  flows through `@shared/data` hooks only (`useWorkoutList`, `useWorkout`,
  `useSaveWorkout`, `useDeleteWorkout`, `useSettings`). **Settings**
  lives at `/settings`. App preferences (`theme`, runner blink dim/accent,
  `keepScreenAwake`, `allowAnalytics`, `intensityEditTimeout` presets) use
 **`SettingsProvider`** / **`useSettings()`** with versioned JSON in
 `localStorage["treadmill-tracker-settings"]` (migrates legacy
 `treadmill-tracker-theme` once). `useSettings()` returns only
 **`settings`**, **`set(key, value)`**, and **`toggle(key)`** (theme and every
 on/off preference); a new preference needs no new facade members.
 Migration, persistence, and document attributes stay in `appSettings.ts` /
 the provider. **Analytics** (GA4 via `gtag.js`): production
  Pages builds receive **`VITE_GA_MEASUREMENT_ID`** from the repo variable
  **`GA_MEASUREMENT_ID`** (see `.github/workflows/pages.yml`). Builds without an
  ID are inert (no script, Privacy toggle hidden). **`AnalyticsProvider`** /
  **`useAnalytics()`** in `@shared/shell` load gtag only when the ID is present
  and **`allowAnalytics`** is on (default on). All sends are fire-and-forget
  (`trackEvent` never blocks UI). Offline hits queue in
  `localStorage["treadmill-tracker-analytics-queue"]` and replay on `online` or
  app start with `original_timestamp` and `replayed` params; turning analytics
  off clears the queue. SPA **`page_view`** on route changes; runner
  **`useWorkoutAnalytics`** emits `workout_start`, `workout_restart`,
  `workout_complete`, `workout_abandon`, `workout_pause`, `workout_resume`,
 `workout_set_view` (on set changes; `transition_kind` `timer` or `manual` with
 `manual_direction` `next` / `previous`), and `intensity_change` (one per Step).
 Session events come from the pure **`workoutSessionAnalyticsEvents(prior, next)`**
 (`workout-runner/session/workoutSessionAnalytics.ts`), keyed on
 **`WorkoutSession.change`**; the hook only watches the session, it never wraps
 actions. A restart sends `workout_restart` and no `workout_set_view`.
 Feedback emits `feedback_submit` / `feedback_submit_error` with only
 `has_contact` (never the text or email).
  Workout names in events are sanitized
 (trim, collapse whitespace, lowercase, 100-char cap) via
 `sanitizeWorkoutName` in `@shared/services`. **Feedback** lives at
 `/feedback`: an app-styled form POSTs (`fetch`, `mode: "no-cors"`) to the
 Google Form "Treadmill Tracker Feedback" `/formResponse`; form ID and
 `entry.*` IDs are hardcoded in `src/features/feedback/feedbackForm.ts`
 (re-read them from the form if its questions change). The response is
 opaque, so success means "left the device"; only network failures surface.
 Send is disabled offline; nothing is queued. A successful send
 `replace`-navigates to **`/feedback/thanks?contact=provided|omitted`**
 (emoji differs by contact; missing/unknown → `omitted`), so browser back
 skips the sent form. The optional contact field is an
 email input because the Google Form validates it as email and silently drops
 non-emails. E2E specs must intercept `formResponse` (see `FeedbackView`). **PWA** via `vite-plugin-pwa`
  (web manifest, service worker, installable on mobile). Do not intercept
  `beforeinstallprompt` with `preventDefault`—that suppresses the browser’s
  native install UI. Regenerate derived icons from `public/icon-source.png` with
  `npm run pwa:icons` after icon art changes.
- Node via **mise** (`mise.toml`). Prefer `mise run <task>` over ad hoc npm scripts.

## Commands

| Task | Command |
|------|---------|
| Install | `mise run install` |
| Dev server | `mise run dev` |
| Lint | `mise run lint` |
| Build | `mise run build` |
| Regenerate PWA PNG icons | `npm run pwa:icons` |
| E2E tests | `mise run test:e2e` |
| E2E UI mode | `mise run test:e2e:ui` |
| Install Playwright browser | `mise run test:e2e:install` (once per machine) |

## Git commits and local patches

The repo root **`patches/`** directory holds **local-only** mailbox patches
(`git format-patch` output). It is listed in **`.gitignore`** and must not be
committed.

When the user asks you to **create a git commit** and the commit **succeeds**,
also export that commit as a patch:

```bash
git format-patch -1 HEAD -o patches/
```

Use `git format-patch --root -o patches/` only to rebuild the full series from
scratch (e.g. new clone), not after every commit.

## Styling (strict)

### SCSS only

- Global styles use plain **`.scss`** under [`src/shared/styles/`](src/shared/styles/)
  (tokens, global reset, fonts)—exempt from component lint rules.
- Component styles use **CSS Modules**: colocated `Component.module.scss` with
  `import styles from "./Component.module.scss"` and `className={styles.block}`.
  Typings are generated by `vite-plugin-sass-dts` as `*.module.d.scss.ts` (gitignored);
  ambient `*.module.scss` types live in [`src/vite-env.d.ts`](src/vite-env.d.ts).
- Entry: [`src/index.scss`](src/index.scss) loads `shared/styles` only
  (includes global **`blink.scss`** for runner set-transition highlights via
  `data-highlighted` and `html[data-blink-*]`).
- Path aliases: `@shared/data`, `@shared/services` (shared internals), `@shared/shell`
  (app + features), `@features`
  (app only), `@tests/support` (under `**/tests/**` only).

### Design tokens

- **Single source of truth:** `src/shared/styles/tokens.scss` defines `:root` custom
  properties (`--color-*`, `--space-*`, `--size-*`, `--font-*`, etc.). Raw
  numbers, lengths, and HSL components live **only** in that file (and partials
  it owns).
- **Colors:** `hsl(var(--hue-*) var(--sat-*) var(--l-*))` on semantic
  `--color-*` tokens. Dark-theme lightness is stored as `--l-dark-*`; light
  theme sets `--l-*: calc(100% - var(--l-dark-*))` for every step (accent
  included). Text tiers: `--color-text`, `--color-text-muted`,
  `--color-text-subtle`, `--color-text-disabled`. Text on accent uses
  `--color-accent-text` (dark glyph in dark theme; inverts mechanically).
- **Type:** shared steps `--font-size-sm` through `--font-size-2xl` plus
  `--font-size-display` (countdown only). Weights:
  `--font-weight-regular|semibold|bold`. Line heights include
  `--line-height-stack` for the first line of label/value stacks (stack
  `gap: var(--space-0)`).
- **Fonts:** UI copy uses `--font-family-base` (`system-ui`); numeric
  displays (timers, speed, incline, stats) use `--font-family-metric`
  (JetBrains Mono weight 600 via `@fontsource/jetbrains-mono/600.css` in
  `main.tsx`) plus
  `font-variant-numeric: tabular-nums`.
- **Everywhere else** (component `.scss`, `global.scss`): use
  **`var(--token-name)`** only—no magic numbers or ad hoc hex/rgb/hsl.
- Add new tokens in `tokens.scss` when you need a new value; reference them from
  components.
- **Run screen rhythm:** optional φ spacing (`--space-phi-sm` … `--space-phi-xl`,
  `--ratio-phi`) adapted from [LiftKit](https://github.com/chainlift/liftkit)
  proportions—not the LiftKit npm/React package. Use for runner gaps and panel
  offsets; keep the main `--space-*` scale elsewhere.

```scss
// tokens.scss — define once
:root {
  --space-4: 1rem;
  --size-content-max: 40rem;
}

// App.scss — consume
.app {
  padding: var(--space-4);
  grid-template-columns: min(var(--size-full-percent), var(--size-content-max));
}
```

### BEM naming

Class names use **BEM** with **kebab-case** segments:

| Pattern | Example |
|---------|---------|
| Block | `session-list` |
| Element | `session-list__item` |
| Modifier | `session-list--compact` |
| Element + modifier | `session-list__item--active` |

In **TSX**, every `className` must be a **string literal** (so lint can verify
BEM). Each space-separated token must match BEM.

In **SCSS**, use the **`&` nesting syntax** for elements and modifiers—do not
write full nested class names without `&`. Pseudo-classes, pseudo-elements, and
attribute selectors on nested `&` are fine (e.g. `&:hover`, `&--nav:disabled`,
`&[aria-hidden="true"]`).

```scss
// Good
.session-list {
  padding: var(--space-4);

  &__item {
    &--active {
      font-weight: 600;
    }
  }

  &--compact {
    padding: var(--space-2);
  }
}

// Bad — rejected by ESLint
.session-list {
  .session-list__item { }
  .session-list--compact { }
}
```

Each component stylesheet (except under `src/styles/`) must have **exactly one
root** `.block` selector; all structure nests under it with `&__` / `&--`.

### Layout (mobile-first grid)

- **Mobile-first**: default styles target the narrow viewport; do not add
  breakpoint-based overrides.
- **CSS Grid only** for layout: every component root block uses `display: grid`
  plus an explicit **`grid-template-*`** (rows, columns, areas, or shorthand
  `grid-template`).
- **`src/styles/global.scss`**: `body` must be a grid with a template (page
  shell).
- **Forbidden** (enforced by ESLint): `display: flex` / `inline-flex`,
  `@media`, and `@container`.
- Prefer **`min()`**, **`clamp()`**, **`fr`**, and **`auto`** in templates to
  adapt width without queries—not min/max-width breakpoint patterns.

```scss
// Good — single mobile layout, grid template defines structure
.card-list {
  display: grid;
  grid-template-columns: min(var(--size-full-percent), var(--size-card-max));
  justify-content: center;
  gap: var(--space-3);

  &__item {
    display: grid;
    grid-template-rows: auto auto;
    gap: var(--space-2);
  }
}

// Bad
.card-list {
  display: flex;
  @media (min-width: 768px) { }
}
```

## ESLint

- Flat config: `eslint.config.js` imports blocks from the **`eslint/index.js`**
  barrel.
- Shared app rules: `eslint/app-typescript-block.js`.
- SCSS rules: `eslint/scss-block.js` (plain-text parser + PostCSS).
- **Custom rules** live in `eslint/rules/` and are registered on the
  `treadmill-tracker` plugin in `eslint/custom-rules.js`.

| Rule | Scope | Enforces |
|------|--------|----------|
| `treadmill-tracker/css-module-class-name` | `*.{ts,tsx}` | `className` from colocated `styles` default import |
| `treadmill-tracker/css-module-export-key` | `*.{ts,tsx}` | `styles.*` keys match BEM exports from imported `.module.scss` |
| `treadmill-tracker/scss-style-import` | `*.{ts,tsx}` | `.module.scss` imports only (`index.scss` and `@fontsource/*` CSS on `main.tsx`) |
| `treadmill-tracker/feature-boundaries` | `*.{ts,tsx}` and `**/*.scss` | App / feature / shared import boundaries |
| `treadmill-tracker/scss-bem` | `**/*.module.scss` except `src/shared/styles/**` and `src/index.scss` | Root `.block` + `&` BEM nesting |
| `treadmill-tracker/scss-layout` | `**/*.module.scss` except `src/index.scss` | No flex / `@media` / `@container`; grid + template on component roots and `body` |
| `treadmill-tracker/scss-tokens` | `**/*.module.scss` (not `src/shared/styles/**`) | Token-only colors and spacing |
| `treadmill-tracker/scss-color-format` | `src/shared/styles/tokens.scss` | Colors via `hsl()`, `var()`, `calc()`, or `color-mix()` only |
| `treadmill-tracker/scss-type-scale` | `**/*.module.scss` (not `src/shared/styles/**`) | Type tokens for font \* properties |
| `treadmill-tracker/playwright-test-id-locators` | `**/tests/**/*.ts` | No `locator()`; use `getByTestId` |
| `treadmill-tracker/playwright-spec-behaviour-only` | `**/tests/**/*.spec.ts` | No `page`, `getBy*`, `locator`, or `evaluate` in specs |
| `treadmill-tracker/playwright-view-no-expect` | `**/tests/**/*.ts` except specs | No `expect()` in views, drivers, fixtures |

When adding a new convention, add or extend a rule under `eslint/rules/`, wire
it in `custom-rules.js`, and document it here.

## React

- Functional components only. Each UI unit lives in its own folder with
  `ComponentName.tsx` and `ComponentName.module.scss` side by side (no flat
  `views/` or `components/` bags). Nest folders only when a parent composes
  distinct children (e.g. `StartPage/WorkoutPickerCard/`). Prefer small,
  composable siblings (`SetPanel/`, `WorkoutCompletePanel/`) over a deep
  `components/WorkoutRunner/components/` tree.
- Keep diffs minimal; match existing patterns.

## TypeScript

- **Named types only:** do not use inline object types in type positions—no
  `{ ... }` in intersections, unions, generics, or `extends`. Extract a
  `export type Foo = { ... }` (or a local alias) and reference it by name,
  including when composing with `&` or `|`.
- **Narrow with the type itself:** do not use `"prop" in value` (or similar
  attribute probes) to discriminate unions. Prefer **`instanceof`** for class
  hierarchies, or an explicit discriminant field and equality checks when types
  stay plain data.
- **Meaningful names:** every binding must read clearly (`sessionState`, not
  `s`). Inline a one-off when a name would not help; keep a variable when it is
  reused or makes an **`instanceof`** guard easier to read.
- **Conditionals:** avoid multi-line ternaries and ternary-heavy control flow.
  Use **`if` / `else`** (or early `return`) for branches; reserve **`?:`** for
  genuine one-liners (single expression, fits on one line).
- **No `await` inside expressions:** never `expect(await x())`, `f(await x())`,
  `(await x()).y`, or `await a === b`. Assign `const result = await x();` first,
  then use `result` (enforced by ESLint `no-restricted-syntax`). Name the
  variable for what it holds.
- **Typed control flow:** avoid **boolean parameters** that switch behavior.
  Prefer a **union of named types or classes** (often two variants plus a union
  alias) and narrow with **`instanceof`** or a discriminant.

## Workout domain

- **Types first:** `@shared/data` models (`Workout`, `WorkoutSet`, catalog);
  runner session types under `src/features/workout-runner/models/`.
- **Scalars (Zod):** schemas and inferred brands in
  `src/shared/data/models/types.ts` — `uuid5Schema`, `nonEmptyStrSchema`,
  `positiveIntSchema`, `positiveIntOrZeroSchema`, `positiveFloatSchema`,
  `speedKmhSchema` (planned set speed **1.0–9.9** km/h, quantized to 0.1;
  see `workoutMetricLimits.ts` and ADR 0001), `inclinePercentSchema` (planned
  incline **0–20**%, quantized to 0.5). Session elapsed averages stay non-negative
  only. Parse at
  model boundaries with **`.parse()`**. `Workout` / `WorkoutSet` **names** are
  **`NonEmptyStr`**; **`WorkoutSet.id`** is **`Uuid5`** (`uuid` v5 + fixed namespace
  in `workoutSet.ts` + name). **`Workout.id`** is **`WorkoutId`** (`workoutIdSchema`):
  stable identity, never re-derived from the name after creation. Catalog workouts
  and legacy saved records use **`workoutIdFromName`** (v5); new saved workouts use
  **`newWorkoutId()`** (v4). Saved workouts are matched by **`id`**, never by name
  (duplicate names are allowed); set fields use the other schemas
  (speed/incline rounded before parse in `WorkoutSet`). Session
  **`WorkoutSessionStatus`** — `WorkoutSessionStatus` `as const` literals +
  `workoutSessionStatusSchema` (`z.enum` of those values) in `workoutSession.ts`;
  type from `z.infer<typeof workoutSessionStatusSchema>`.
- **Building workouts:** use positional constructors —
  `new WorkoutSet(name, durationSeconds, speedKmh, inclinePercent)` and
  `new Workout(name, sets, id?)` (see `src/shared/data/data/defaultWorkout.ts`;
  omit `id` only for catalog workouts).
- **Active workout:** **`workoutCatalog.ts`** defines **`WorkoutCatalogKeys`**
  (`as const` literal map), **`WorkoutCatalogKey`** (union type), **`WORKOUT_CATALOG`**
  (`Map<WorkoutCatalogKey, Workout>`), **`workoutCatalogKeyFromString`** (URL →
  key or `null`), and **`workoutFromCatalogKey`**.   **`useActiveWorkout`** (in
  `src/features/workout-runner/hooks/`) reads **`?workout=<key>`**; missing or unknown keys
  resolve to **`WorkoutCatalogKeys.Default`** and the URL is updated with
  **`history.replaceState`** so **`?workout=`** is always present. Optional
  **`speedIntensity`** and **`inclineIntensity`** query params carry runner
  **Intensity** (see `GLOSSARY.md`). **`WorkoutRunner`** calls **`useActiveWorkout`**,
  **`useUrlWorkoutIntensity`**, and **`useWorkoutSession(workout, intensity)`**;
  **`useIntensityEditMode`**
  governs pencil edit UI (idle timeout from **`intensityEditTimeout`** in settings).
- **Data layer:** import workout types and catalog via **`@shared/data`**;
  persisted workouts via **`workoutStorageController`** (`src/shared/data/workoutStorage.ts`),
  using **`storage/localStorage`**, **`storage/json`**, and
  **`storage/models/workout`** under `src/shared/services/`. Workout data hooks live in
  **`src/shared/data/hooks/`**. Domain types extend **`StorageEntity`** and
  implement **`serialize()`** plus a **`static load()`** (see **`Workout`**).
  The runner feature keeps
  `hooks/`, `session/`, and `models/` barrels—import hooks via
  `src/features/workout-runner/hooks/index.js`, not individual hook files.
 **`App`** routes via **`AppRoutes`**; the runner lives at **`/run`**. Workout
 selection uses **`useActiveWorkout`** (`?workout=` + catalog and
 **`localStorage`** saved workouts via **`WorkoutDataProvider`**).
 **`workoutLibrary.ts`** exposes the **`workoutLibrary`** store: it loads saved
 workouts once from a **`WorkoutCollectionStorage`** (`workoutStorageController`
 in the app) and owns an immutable **`WorkoutLibrarySnapshot`** (saved workouts,
 **`revision`**, start options, **`resolve(key)`**). **`save`** / **`delete`**
 persist, replace the snapshot, and notify subscribers;
 **`WorkoutDataProvider`** only subscribes (`useSyncExternalStore`).
 Planning CRUD is basic (name + ordered sets); editing a catalog workout saves a
 copy with a new id.
- **Workout storage:** `localStorage["treadmill-tracker-workouts"]` holds
 `{ version: 1, workouts: [{ id, name, sets }] }` (`storage/models/workout` + **`Workout.serialize`**). Records
 without `id` still load, with ids from **`workoutIdFromName`**. Records are parsed one by one; anything unreadable
 (bad record, invalid JSON, unknown `version`) is copied to
 `treadmill-tracker-workouts-unreadable` before the next save can drop it. Bump
 **`STORED_WORKOUTS_VERSION`** and keep reading older layouts when the shape changes.
- **Intensity:** **`WorkoutIntensity`** (`models/workoutIntensity.ts`) applies
  whole steps to every set's baseline without mutating stored workouts. Each metric
  checks its own limits (speed/incline caps in `workoutMetricLimits.ts`). A step
  applies only if at least one set's displayed value changes:
  **`withStep(metric, direction, workout)`** / **`canStep(...)`** with
  **`IntensityMetric`** `speed`, `incline`, or `combined`. Screens get
  **`WorkoutIntensityControls`** (`intensity`, `step`, `canStep`) from one hook
  core with two backings: **`useUrlWorkoutIntensity`** (runner, URL params) and
  **`useLocalWorkoutIntensity`** (each start card, in memory). The runner
  passes URL Steps through **`WorkoutIntensity.normalizedFor(workout)`** (the
  smallest counts that display the same, so a hand-typed `=999` becomes the
  workout's real max) and rewrites the URL to match. The URL codec
  (`lib/intensityUrlParams.ts`: read, write, **`runPathWithIntensity`**) deals in
  **`WorkoutIntensity`** values. **`WorkoutSessionSnapshot.withIntensity`**
  drives UI; **`WorkoutSession.tick(intensity)`** credits elapsed seconds at the
  intensity-adjusted speed/incline of the active set.
- **Screen wake lock:** When **`keepScreenAwake`** is on (default), **`useScreenWakeLock`**
  holds the [Screen Wake Lock API](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API)
  while **`WorkoutSessionStatus.Running`**; releases on pause, completion, or
  unmount; re-requests on **`visibilitychange`** when the tab is visible again.
  Unsupported browsers no-op.
- **Session UI:** The runner body listens for **ArrowLeft** / **ArrowRight** /
  **Space** and **ArrowUp** / **ArrowDown** (combined intensity step) via
  **`useWorkoutRunnerSessionControls`** (same rules as the footer prev / next /
  pause controls). **Double-tap** on the runner surface toggles pause/resume;
  **touchend** on **`button`** elements is ignored so stepper taps do not pause.
  Horizontal swipes are not intercepted so the browser can use system back /
  forward gestures.
  **`WorkoutSession`** (`src/features/workout-runner/session/workoutSession.ts`)
  is an immutable value holding the session state and its
  **`SessionRunStatistics`** together. Guards and transitions live there:
  **`tick(intensity)`**, **`pause`**, **`resume`**, **`goToNextSet`**,
  **`goToPreviousSet`**, **`backFromCompletion`**, **`restart`** each return
  the next session (statistics credited in the same step), or `this` for a
  no-op so React skips the render. **`useWorkoutSession(workout, intensity)`**
  is the thin React adapter: one `useState<WorkoutSession>` plus the timer.
  The timer counts **wall-clock** seconds
  (`Date.now()`), not interval callbacks: it polls and on `visibilitychange`
  commits one tick per elapsed second, so throttled background tabs and locked
  screens catch up. It returns **`snapshot`**, **`sessionStatistics`**, and
  session actions.
  **`WorkoutRunner`**
  passes **`sessionStatistics`** into **`WorkoutRunnerSessionProvider`**;
  **`useWorkoutRunnerSession()`**
  supplies the header and completion panel from the same aggregates.
- **Runner set panels:** the runner does not show set names in the UI (only
  **`aria-label`** on current/upcoming **`SetPanel`** sections; the editor still
  shows names). The upcoming panel shows centered planned duration on top, then
  speed and incline (no “Next:” heading); upcoming speed/incline use accent tint
  when they differ from the current set (`data-upcoming-change`).
- **Set-transition highlight:** on any change to **`currentSetIndex`** (timer
  advance, Next, Previous), **`useSetTransitionHighlight`** compares the new set to the
  last set shown (not **`snapshot.previous`**). Remaining time always gets
  **`data-highlighted`**; speed and incline only when their branded values differ.
  **`SetTransitionHighlight`** in `lib/setTransitionHighlight.ts` drives
  **`data-highlighted`** on the current panel; CSS in **`shared/styles/blink.scss`**
  animates when **`html[data-blink-dim="on"]`** and/or **`data-blink-accent="on"]`**
  (independent settings). Animation play state pauses with
  **`data-session-status="paused"`** on the current set panel.
- **Session statistics (actual run):** `src/features/workout-runner/models/sessionStatistics.ts`
  holds **`SessionRunStatistics`** (**`forWorkout`**, **`secondsCompletedBySet`**,
  **`sessionElapsedSeconds`**, **`withElapsedSecond`**, immutable **`recordTransition`**), **`SecondsCompletedBySet`**, and
  **`SessionRunStatisticsDisplay`** (from **`SessionRunStatistics`** only—never
  **`Workout.completionStats()`**): **`sessionElapsedText`** for header and completion
  **Total time** (wall-clock; not reduced by “Previous”), **`workoutName`**, averages
  from timer seconds on the active set (`withElapsedSecond(setIndex)`). One rule covers every
  transition: sets from the prior index up to the destination are credited at
  full planned duration (so “Next” counts skipped sets fully), sets after the
  destination are dropped (so “Previous” forgets the abandoned branch), and the
  destination gets **`planned − remainingSeconds`**. **Total time** (header and
  completion) uses **`sessionElapsedText`**; completion averages use credited
  elapsed-weighted averages on **`SessionRunStatistics`** only (not credit-weighted).

## End-to-end tests (Playwright)

**Every new user-facing behavior needs a Playwright test in the same change.**
No backend; tests run against the Vite dev server (started by
`playwright.config.ts`).

### Layout (colocated)

Tests live **next to the feature** they cover:

```text
src/<feature>/
  …component source…
  tests/
    <Name>View.ts      # or <Name>Component.ts — view/component object (POM)
    <feature>.fixture.ts   # optional Playwright fixture for that feature only
    <feature>.spec.ts
```

Shared, cross-feature helpers only under `src/tests/`: `support/` (drivers,
`HomeView`, `DocumentView`, `support.fixture.ts`) and `fixtures.ts`, the **root
test entry** that `mergeTests` every fixture. **Every spec imports `test` /
`expect` from `src/tests/fixtures.js`** (relative path) and receives views and
drivers as fixtures. Do **not** centralize all selectors or flows in one script.

### View / Component objects (not “Page” objects)

Specs describe **behaviour**; views own **how** the DOM is driven.

- Name objects **`FooView`** or **`FooComponent`** depending on scope (screen vs
  widget). Each owns **one BEM block** (or UI widget) and is constructed with
  Playwright `Page`.
- **Locators are `private`.** Public API is only: `open*` / navigation, actions
  (`pause()`, `toggle("blink-dim")`), **async state readers** that return plain
  values (`currentSpeed()`, `isOn(...)`, `statusText()`), and
  `waitUntilReady()` (a wait, not an assertion).
- **Views never assert.** No `expect(...)` in views, drivers, or fixtures
  (ESLint `playwright-view-no-expect`). **Every assertion lives in the spec**:
  `await expect.poll(() => view.reader()).toBe(...)` for anything that settles
  asynchronously, plain `expect(await view.reader())` otherwise.
- **Specs never touch `page`, locators, or `page.evaluate`** (ESLint
  `playwright-spec-behaviour-only`). Anything that needs them goes into a view
  or driver method.
- Drivers (`src/tests/support/`): `DeviceDriver` (`goto`, `reload`, `goBack`,
  `path()`, offline, keyboard, viewport, fake clock, `fetchJson`),
  `StorageDriver` (seed/read real `localStorage`), `WakeLockDriver` and
  `AnalyticsDriver` (observe the fakes below). Fixture names: `device`,
  `storage`, `wakeLock`, `analytics`, `home`, `documentRoot`, plus each
  feature's views (`workoutRunner`, `workoutStart`, `workoutPlan`,
  `workoutEditor`, `settings`, `feedback`, `app`).
- Prefer a **local `*.fixture.ts`** per feature (`test.extend({ view: … })`) and
  register it in `src/tests/fixtures.ts`.
- **Locators:** use **`getByTestId` only**—never `locator('.class')`, `#id`, or
  other CSS selectors (enforced by ESLint).
- Add **`data-testid` string literals** on elements under test in TSX; use the
  same literal strings in View objects’ `getByTestId(...)`.
- Naming: kebab-case, feature prefix (`app-title`, `session-list-item`).

### Fakes for browser services (e2e builds only)

Services that are awkward to observe through the real browser sit behind a
port with a real implementation and an in-`src` fake, so tests never stub
`navigator` or the network:

- **`ScreenWakeLock`** (`shared/services/wakeLock`): `BrowserScreenWakeLock`
  (Wake Lock API) vs `FakeScreenWakeLock`.
- **`AnalyticsTransport`** (`shared/services/analytics/analyticsClient.ts`):
  `GtagAnalytics` vs `FakeAnalyticsTransport`. The fake sits **below** the
  dispatch controller and offline queue, so queueing, replay, and consent logic
  still run for real.
- `shared/services/ports.ts` is the composition root (`getScreenWakeLock`,
  `createAnalyticsTransport`, `override*`). `main.tsx` dynamically imports
  `shared/services/e2e/installE2eFakes` only when **`VITE_E2E=true`** (set by
  the e2e dev server in `playwright.config.ts`), so production bundles omit the
  fakes. The fakes expose state on `window.__treadmillE2E` (`E2E_HANDLE_KEY`),
  read only by the support drivers.
- `localStorage` is **not** faked (persistence across `reload()` is under test).
  The `chromium-pwa` preview build has no fakes; keep those specs free of the
  `wakeLock` / `analytics` drivers.

### Commands

- `mise run test:e2e` — headless (uses **system Google Chrome** via
  `PW_CHANNEL=chrome` in mise; `npm run test:e2e` uses bundled Chromium)
- `npm run typecheck:e2e` — `tsc -p tsconfig.playwright.json`
- Config: `playwright.config.ts`; tests match `src/**/tests/**/*.spec.ts`.
  E2E dev server runs on port **5183** (not 5173, so a running `mise run dev` is
  never reused) with `VITE_PWA_DEV=false` so missing `dev-dist/sw.js` does not
  block the Vite overlay during tests, and `VITE_E2E=true` (fakes above).
- PWA output (manifest, service worker) only exists in the production build:
  name those specs **`*.pwa.spec.ts`**; the `chromium-pwa` project runs them
  against `vite build && vite preview` on port **5184**.
- Timer behavior: `device.installClock()` before the first navigation;
  `device.fastForwardClock(...)` simulates a suspended tab / locked screen.
