# Abi 2027 – Klausuren & Abi-Rechner: Design

Date: 2026-12-06 · Demo deadline: 10.12.2026 (Projektkurs)

## Intent
Andrii's Projektkurs: a small website for his Jahrgangsstufe (Q2, Gesamtschule, NRW, Abitur 2027).
On 10.12 he shows that the site works and walks through its features. The code must be simple
enough for him to explain every part.

## Goals
1. **Klausuren** – upcoming Klausuren for the student's own courses, with "in N Tagen".
2. **Abi-Termine** – official written Abitur exam dates 2027 (NRW), same filtered list.
3. **Abi-Rechner** – Block I + Block II → total points → Abiturnote. If exam points are not
   entered yet, show the exam points needed for a chosen target grade.

## Non-goals (base version)
- No server, no login, no database.
- No check of Belegungs-/Zulassungsregeln (labelled "vereinfachte Berechnung").
- No besondere Lernleistung, no separate written/oral weighting inside an exam subject.
- Extra materials come later.

## Anti-goals
- Code the son can't explain (frameworks, build tools, npm).
- Classmates' grades leaving their device.
- Wrong formulas presented as official.

## Constraints
- 4 days.
- Must also work when opened directly from a file (offline demo backup) → data in a `.js` file,
  no `fetch()` of JSON.
- UI language: German. Code comments: short, German.
- Current APO-GOSt applies; the new APO-GOSt only applies from EF 2027/28.

## Approaches
- **A (chosen): static HTML/CSS/plain JavaScript, data in `data.js`, hosted on GitHub Pages.**
  Free, no server, opens offline, least code to explain.
- B: Python/Flask backend with an admin form for Klausuren. Needs hosting and much more code;
  none of the goals needs a server.
- C: Website builder (Google Sites/Wix). No real calculator logic; weak as a programming project.

Chosen by Claude: Vlad handed over the "how" ("simple code, no clutter").

## Design

### Files
Changed 06.12.2026 (Vlad: start with a welcome page): separate pages instead of tabs –
plain links, no tab-switching code.

| File | Role |
|---|---|
| `index.html` + `start.js` | welcome page, countdown to the first written exam |
| `klausuren.html`, `abi-termine.html`, `rechner.html` | one page per feature |
| `style.css` | shared, simple, mobile-friendly styling |
| `fonts/` | Barlow / Barlow Condensed, self-hosted (offline, no Google request) |
| `data.js` | `KLAUSUREN` (son maintains from the school Klausurplan) and `ABI_TERMINE` (official) |
| `termine.js` | renders a date list with checkbox filter – used by both list pages |
| `rechner.js` | the calculator |

### Look (approved 06.12.2026)
- Purple gradient header over the full width with dot pattern and a wave at the bottom; menu
  Start / Klausuren / Abi-Termine / Abi-Rechner (links added as pages get built).
- Large live countdown (Tage, Stunden, Minuten, Sekunden) in its own row, target
  13.04.2027 9:00 ("Die Prüfungen beginnen jeweils um 9.00 Uhr", Runderlass 3.5).
- Cards with illustrations; two text sections (Abitur in NRW, about the site) alternating
  with illustrations; dark footer.
- Illustrations: unDraw (free use, no attribution required; credited in footer), recolored #6a45d1.
- Colour tokens in `:root` of `style.css`.

### Lists (Klausuren, Abi-Termine)
- Entry format: `{ datum: "2027-01-12", kurs: "Biologie LK", info: "" }`.
- Filter checkboxes are built from the distinct `kurs` values.
- Selection is saved in `localStorage` (wrapped in try/catch).
- Only today and future dates, sorted; label "heute" / "morgen" / "in N Tagen".
- `ABI_TERMINE`: Haupttermine from Runderlass vom 30.05.2025 (BASS 12-65 Nr. 2), Anlage A,
  without "(WbK)"-only entries and without "prüfungsfreier Tag".

### Calculator
- **Block I**: rows (Fach, LK checkbox, Q1.1, Q1.2, Q2.1, Q2.2), points 0–15; empty cell = not
  eingebracht; button "+ Fach".
  P = sum of points (LK ×2), S = number of results (LK ×2), **EI = round(P · 40 / S)**, max 600.
  Info only: number of results, number of Defizite (< 5 points).
- **Block II**: 4 inputs (0–15), the final result per Abiturfach. **EII = sum × 5**, max 300.
- **Grade**: E = EI + EII. Integer form of N = 5 2/3 − E/180, truncated to one decimal:
  `N10 = floor((1020 − E) / 18)`, clamped to 10…40 → N = N10 / 10. E < 300 → "nicht bestanden".
  Warnings: EI < 200, EII < 100.
- **Target mode** (Block II empty): target grade N → `Emin = max(300, 1003 − 18 · N10)`;
  needed EII = max(100, Emin − EI); needed exam points total = ceil(EII / 5); show total and
  average per exam; > 60 → "nicht erreichbar".
- Inputs saved in `localStorage` only; nothing is sent anywhere.

### Sources
- APO-GOSt § 29 (Block I/II rules): recht.nrw.de
- Notentabelle / formula N = 5 2/3 − P/180: bass.schule.nrw/anlagen/20319-14.pdf
- Fachprüfungstermine 2027: bass.schule.nrw/Inhalt/20189.htm

## Left to the builder
Styling details, wording, demo Klausuren until the real plan arrives (marked "Beispiel").

## Open input
Real Klausurplan of the Jahrgangsstufe from school.
