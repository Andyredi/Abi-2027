# Startseite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A welcome page (`index.html`) that introduces the site and counts down to the first written Abitur exam.

**Architecture:** Multi-page static site (changed from tabs, see design.md): each feature gets its own HTML page later; all share `style.css`. The welcome page has one small script for the countdown.

**Tech Stack:** HTML, CSS, plain JavaScript. Fonts Barlow / Barlow Condensed self-hosted (OFL). Tests: Python Playwright with a fixed clock.

**Spec:** `docs/design.md`

## Global Constraints
- UI language German, comments German, no frameworks, no build step.
- Works when opened from file (no fetch, no external requests; fonts self-hosted, also avoids Google-Fonts/DSGVO issue).
- First written exam: Dienstag, 13.04.2027 (Runderlass 30.05.2025, Anlage A).

## Review Focus
- Countdown on exam day / day before / after start: "Heute!", "1 Tag", no negative numbers.
- Daylight-saving change between today and April (23-/25-hour days) must not shift the count.
- JavaScript disabled: page still readable, date still shown.
- Narrow phone screen (360 px): no horizontal scroll.
- Reduced motion: highlighter animation off.

---

### Task 1: Startseite mit Countdown

**Files:**
- Create: `index.html`, `style.css`, `start.js`, `fonts/*`
- Test: `tests/test_startseite.py`

**Interfaces:**
- Produces: `style.css` tokens (`--papier`, `--karo`, `--tinte`, `--textmarker`, `--rotstift`) and classes `.kopf`, `.inhalt`, `.fuss` reused by later pages.
- `start.js` writes into `#countdown`.

- [ ] **Step 1: Write failing tests** — with `page.clock.set_fixed_time`:
  2026-12-06 → `#countdown` == "128 Tage"; 2027-04-12 → "1 Tag"; 2027-04-13 → "Heute!";
  2027-04-20 → "Los geht's!"; viewport 360 px → `scrollWidth <= 360`.
- [ ] **Step 2: Run** `python3 tests/test_startseite.py` → FAIL (no index.html).
- [ ] **Step 3: Implement** page, styles, countdown (`Math.round` over day difference for DST).
- [ ] **Step 4: Run tests** → all PASS. Screenshot desktop + mobile, review.
- [ ] **Step 5: Commit.**

### Later (separate plans)
Klausuren page, Abi-Termine page, Abi-Rechner page; then turn "Kommt bald" items into links.
