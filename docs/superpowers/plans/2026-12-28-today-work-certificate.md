# Today's Work Certificate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a **"Create Today's Work Certificate"** feature to StudyPunch that opens a theme-synced certificate modal (matching Sakura Katana or whichever of the 10 painterly themes is active) with graphical models of what was studied today vs. what remains unstudied, plus a 2x high-res PNG image export.

**Architecture:** All changes live in `index.html` (and a lightweight verification test script in `tests/` if needed, or Playwright/browser verification). We add a pure data-aggregation helper `computeTodayCertificateData()`, a native `<dialog id="todayCertificateDialog">` modal styled with live theme CSS variables (`--scene-bg`, `--accent-main`, `--accent-alt`, `--card-bg`) and inline SVG/Canvas graphical models, and an offscreen 1600×1000 `<canvas>` renderer `exportTodayCertificatePng()` that extracts and paints the active theme's `--scene-bg` SVG artwork underneath the certificate layout and charts.

**Tech Stack:** Vanilla HTML5 (`<dialog>`), CSS3 custom properties, Vanilla JS (ES6+), Canvas 2D API, Chart.js / SVG graphics.

**Spec:** `docs/superpowers/specs/2026-12-28-today-certificate-design.md`

## Global Constraints

- Single-file app architecture in `index.html` — no build step or new npm runtime dependencies.
- Accessible native `<dialog>` modal following Modern Web Guidance: `aria-labelledby`, no `role="dialog"` or `aria-modal`, `dialog:modal` + `dialog::backdrop` `overscroll-behavior: contain`, `closedby="any"` with pointerdown/pointerup fallback, and visible close `<button>`.
- Must dynamically match all 10 painterly themes (`sakura`, `sunset`, `flora`, `night`, `obsidian`, `crimson`, `ocean`, `amethyst`, `solar`, `arctic`) and both `scenic` and `classic` styles.
- Must show **studied vs. unstudied** across all three data sources: Today's Focus Hours vs. Target, Today's Planner Tasks (`weeklySprint`), and Syllabus/Subject Mastery (`syllabusChecked`).

## Review Focus

- **Zero study data today (fresh/guest user):** Certificate must still render cleanly with 0h 00m, empty-state task pills, 0% goal ring, and unstudied subjects clearly listed without `NaN` or division-by-zero errors.
- **Classic theme style (`data-theme-style="classic"`):** When `--scene-bg` is `none`, both the modal preview and the PNG exporter must gracefully render the dark radial/gradient theme backdrop instead of failing to parse `url(...)`.
- **Sakura Katana & SVG data-URI encoding in Canvas:** `getComputedStyle(document.documentElement).getPropertyValue('--scene-bg')` returns `url("data:image/svg+xml,...")`; PNG export must decode and load it into an `Image()` with `crossOrigin` safety and fall back to theme gradients if image decoding fails.
- **Mobile viewport & scroll containment:** On 375px viewports, the certificate modal must scroll smoothly inside `<dialog>` without scrolling the background page or clipping action buttons.
- **Long subject/task names:** Very long chapter or task titles must truncate cleanly (`text-overflow: ellipsis` in DOM, `ctx.measureText` clipping in Canvas) without overflowing certificate borders.

---

### Task 1: Certificate Trigger Buttons & Native `<dialog>` Modal Shell + CSS

**Files:**
- Modify: `index.html` (CSS around lines 240–270, Navbar/Dashboard around lines 1002–1128, Modal section near other modals)

**Interfaces:**
- Produces: DOM elements `#openCertificateBtn`, `#dashCertificateBtn`, `#todayCertificateDialog`, `#certCloseBtn`, `#certDownloadPngBtn`, `#certBackdropLayer`, `#certBodyContainer`.
- Produces: CSS rules for `dialog:modal`, `dialog::backdrop`, and `.sp-cert-frame`.

- [ ] **Step 1: Add CSS for native `<dialog>` scroll containment and `.sp-cert-frame` theme-synced styling in `index.html`**
  - Add `dialog:modal { overscroll-behavior: contain; }` and `dialog::backdrop { overflow: hidden; overscroll-behavior: contain; background: rgba(2, 3, 8, 0.82); backdrop-filter: blur(8px); }`.
  - Add `.sp-cert-frame` using `var(--card-bg)`, `var(--card-border)`, and an inner `.sp-cert-scene-layer` using `background-image: var(--scene-bg); background-size: cover; background-position: center;`.
- [ ] **Step 2: Add "Create Today's Work Certificate" trigger buttons**
  - Add a compact button `#openCertificateBtn` in the top navbar (`header`) and a prominent **"✦ Create Today's Work Certificate"** button `#dashCertificateBtn` in the Overview dashboard (`#dashboardView` near Today's Focus / Summary Metrics).
- [ ] **Step 3: Add `<dialog id="todayCertificateDialog" closedby="any" aria-labelledby="certModalTitle">` markup**
  - Include header with `<h1 id="certModalTitle">Today's Work Certificate</h1>`, theme badge, **"⬇ Download PNG Image"** button (`#certDownloadPngBtn`), and visible close button (`#certCloseBtn`).
  - Include `#certPreviewCard` containing `.sp-cert-scene-layer` + `#certBodyContainer` for the live certificate layout.
- [ ] **Step 4: Verify markup & CSS**
  - Open `index.html` in a local HTTP server and confirm no HTML/CSS syntax errors and dialog opens/closes with `Esc` and close button.

---

### Task 2: Study Data Aggregation (`computeTodayCertificateData`)

**Files:**
- Modify: `index.html` (`<script>` section)

**Interfaces:**
- Consumes: `currentUser`, `toLocalYMD`, `computeUserStreakAndShield`, `getCheckedCount`, `TOTAL_SYLLABUS_TOPICS`, `getSprintTaskState`, `getTodayDayKey`, `EXAM_CONFIG`, `activeExamTrack`, `activeWebTheme`, `activeThemeStyle`, `THEME_OPTIONS`, `THEME_CHART_PALETTE`.
- Produces: `window.computeTodayCertificateData()` returning:
  ```js
  {
    dateLabel, isoDate, studentName, examLabel,
    themeId, themeName, themeSubtitle, themeStyle, palette,
    todaySeconds, targetSeconds, goalPct, remainingSeconds,
    sessionCount, streak,
    subjectBreakdown: [{ name, seconds, pct, studied }],
    plannerDone: [{ title }], plannerPending: [{ title }],
    syllabusTotal, syllabusCheckedCount, syllabusPct,
    syllabusSubjects: [{ name, checked, total, pct }]
  }
  ```

- [ ] **Step 1: Implement `computeTodayCertificateData()`**
  - Aggregate `currentUser.sessions` matching `toLocalYMD(new Date())` into `todaySeconds`, `sessionCount`, and `subjectBreakdown` (categorizing into Physics / Chemistry / Biology or Maths based on `activeExamTrack` and subject keywords, marking subjects with `0` seconds today as `studied: false` so "what I haven't studied today" is explicit).
  - Aggregate `currentUser.weeklySprint` tasks for today (`t.date === todayStr || (!t.date && t.day === todayDayKey)`) into `plannerDone` (`getSprintTaskState(t) === 'confirmed'`) and `plannerPending` (all other states).
  - Aggregate syllabus mastery per subject from the active syllabus tree (`NEET` or `JEE`) using `currentUser.syllabusChecked` so each subject shows `checked` vs `total` (studied vs. unstudied chapters).
- [ ] **Step 2: Handle edge cases (null `currentUser`, 0 sessions, 0 targetHours)**
  - Guard against `targetHours <= 0` (default to `6`), empty `sessions`, empty `weeklySprint`, and `null` `currentUser`.

---

### Task 3: Live Certificate Modal Rendering & Graphical Models

**Files:**
- Modify: `index.html` (`<script>` section)

**Interfaces:**
- Consumes: `computeTodayCertificateData()`, `todayCertificateDialog`.
- Produces: `window.openTodayCertificateModal()`, `renderCertificateModal(data)`.

- [ ] **Step 1: Implement `renderCertificateModal(data)` with 4 graphical models**
  1. **Certificate Header & Official Seal:** Student name, exam track (`NEET 2027` / `JEE 2027`), formatted date, active theme pill (e.g., *Sakura Katana*), and an SVG wax/crest seal using `palette.bar` and `palette.line`.
  2. **Graphical Model 1 — Daily Focus Goal Ring (SVG):** Circular progress ring showing `todayHours` / `targetHours`, `%` complete, and remaining time needed.
  3. **Graphical Model 2 — Today's Subject Radar / Bar Breakdown (SVG):** Horizontal proportional bars for each subject showing minutes studied today vs. unstudied (`0m — Not studied yet`) badges.
  4. **Graphical Model 3 — Today's Planner Checklist (Studied vs. Remaining):** Progress bar + two-column pill list of **Completed Today** vs. **Remaining Today**.
  5. **Graphical Model 4 — Syllabus Mastery Bars (Studied vs. Unstudied Chapters):** Per-subject stacked progress bars showing `checked / total` chapters.
- [ ] **Step 2: Wire `openTodayCertificateModal()` and `closedby="any"` Safari fallback**
  - Bind `#openCertificateBtn` and `#dashCertificateBtn` to `openTodayCertificateModal()`.
  - Call `dialog.showModal()`, render fresh data, and attach the `pointerdown`/`pointerup` light-dismiss fallback when `!('closedBy' in HTMLDialogElement.prototype)`.
  - Ensure switching themes updates the live certificate if reopened or viewed.

---

### Task 4: High-Res Theme-Matched Canvas PNG Exporter (`exportTodayCertificatePng`)

**Files:**
- Modify: `index.html` (`<script>` section)

**Interfaces:**
- Consumes: `computeTodayCertificateData()`, `getComputedStyle(document.documentElement).getPropertyValue('--scene-bg')`.
- Produces: `window.exportTodayCertificatePng()` downloading `StudyPunch-Certificate-YYYY-MM-DD.png`.

- [ ] **Step 1: Implement SVG `--scene-bg` loader helper `loadThemeSceneImage()`**
  - Read `--scene-bg` from `document.documentElement` computed style. If `activeThemeStyle === 'scenic'` and it matches `url("data:image/svg+xml,...")`, extract the URL, load into an `Image()`, and resolve (with `null` fallback on error or `classic` mode).
- [ ] **Step 2: Implement `exportTodayCertificatePng()` on a 1600×1000 offscreen `<canvas>`**
  - Paint dark theme base (`--bg` / `#08040e`), draw the loaded theme scene image (`ctx.drawImage`) with `cover` scaling (e.g. Sakura Katana's blossoms, dusk mist, and katana!), and apply a subtle dark scrim so text and charts are crisp and legible.
  - Draw ornate double certificate border in `palette.bar` / `palette.line`, header typography ("CERTIFICATE OF DAILY FOCUS"), student name, date, streak badge, and official SVG-style crest.
  - Draw the graphical models directly on Canvas:
    - **Goal Progress Ring** (arc + percentage + hours studied vs. remaining).
    - **Today's Subject Output Bars** (studied subjects vs. unstudied subjects).
    - **Today's Planner Tasks** (done vs. pending count & top items).
    - **Syllabus Mastery Bars** (studied vs. unstudied chapters per subject).
  - Trigger PNG download via `canvas.toBlob` / `toDataURL('image/png')` with temporary feedback on `#certDownloadPngBtn` ("✓ Saved PNG!").

---

### Task 5: End-to-End Verification in Live Browser

**Files:**
- Test: Live local HTTP server + browser verification (Sakura theme + another theme, 0-data & populated-data states, PNG export).

- [ ] **Step 1: Start local static server (`python3 -m http.server`)**
- [ ] **Step 2: Verify in headless browser / browser subagent**
  - Switch to **Sakura Katana** theme.
  - Log a sample study session & add a planner task (1 done, 1 pending), then click **"Create Today's Work Certificate"**.
  - Verify the Sakura Katana background artwork is visible in the certificate, all 4 graphical models show studied vs. unstudied data, and clicking **"Download PNG Image"** succeeds without console errors.
  - Switch to another theme (e.g. **Lotus Sanctuary** or **Starfall Valley**) and verify the certificate theme updates dynamically.
  - Close the dialog via `Esc` and close button, confirming no page-scroll lock bugs.
