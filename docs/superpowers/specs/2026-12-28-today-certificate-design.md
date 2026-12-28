# Today's Work Certificate — Design

**Date:** 2026-12-28  
**Goal:** Add a **"Create Today's Work Certificate"** feature to StudyPunch that generates a theme-synced daily certificate with graphical models of what the user studied today and what remains unstudied, plus high-resolution PNG export.

## Approaches Considered
1. **Interactive Theme-Synced Certificate Modal + 2x Canvas PNG Export (Selected):**
   - Renders a responsive, glassmorphic certificate inside an accessible modal using the active theme's live CSS tokens (`--scene-bg`, `--accent-main`, `--accent-alt`, `--card-bg`, `THEME_CHART_PALETTE`)—so when **Sakura Katana** is active, the misty blossoms, dusk sky, and katana artwork appear directly as the certificate backdrop.
   - Composites the exact `--scene-bg` SVG artwork + certificate frame + graphical charts onto a 1600×1000 offscreen `<canvas>` for crisp PNG download.
2. **Pure `<canvas>` Certificate:** Rejected because it is less responsive on mobile viewports and loses live CSS theme styling.

## What the Certificate Displays
- **Header & Identity:** Exam track (`NEET` / `JEE`), student name, today's date, active theme badge (e.g., *Sakura Katana*), and a certificate serial/seal.
- **Graphical Models (Studied vs. Unstudied):**
  1. **Daily Focus Goal Ring (SVG/Canvas):** Today's logged focus hours vs. daily target hours (`targetHours`), showing % achieved and remaining hours.
  2. **Today's Subject Breakdown (Stacked Bar / Donut):** Time logged per subject today + unstudied subjects highlighted.
  3. **Today's Planner Tasks (Studied vs. Remaining):** Completed vs. pending tasks from `weeklySprint` for today's date, with a completion progress bar and pill list.
  4. **NCERT / JEE Syllabus Mastery (Studied vs. Unstudied):** Per-subject mastery bars from `syllabusChecked` showing studied chapters vs. remaining chapters.
- **Entry Points:**
  - Prominent **"Create Today's Work Certificate"** button on the Overview dashboard (Summary Metrics / Today's Focus area) and in the top navbar / Planner view.
- **Theme Sync:**
  - Automatically adapts to all 10 painterly themes (`sakura`, `sunset`, `flora`, `night`, `obsidian`, `crimson`, `ocean`, `amethyst`, `solar`, `arctic`) and both `scenic` and `classic` styles.
