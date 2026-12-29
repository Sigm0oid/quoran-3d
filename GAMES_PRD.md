# Quran Games Website — Product Requirements Document (`GAMES_PRD.md`)

**Product:** Interactive Quran Games Hub (inside `Sigm0oid/quoran-3d`)  
**Branch:** `redesign-v3` → `main` (prod)  
**Owner:** `po-quran` (Product Owner / PM)  
**Audience:** **Solo** (individual learner), **Pairs** (2-player pass-and-play), and **Family** (2–6 customizable teams)  
**Languages:** Bilingual **English (LTR)** + **Arabic (RTL)** toggle on every screen  

> **Sadaqah Jariyah Footer (required verbatim on `games.html` and every game page):**  
> `هذا العمل صدقة جارية على روح والدي محمد وملاكي الصغير عمر 🤲`

---

## 1. Product Vision & Goals

Transform the `quoran-3d` knowledge graph and full local Quran dataset into a joyful, reverent, mobile-first **Quran Games Website** that families, couples/friends, and solo learners can play offline together with **zero hallucinated facts**.

**Primary goals:**
1. **Playable together:** First-class **Solo**, **Pairs (2P pass-and-play)**, and **Family (2–6 teams)** modes with a persistent scoreboard, editable team names, and clear active-turn indicators.
2. **100% locally verified content:** Every question, ayah, surah count, prophet order, and word frequency is generated programmatically from the verified repository files.
3. **Delightful tactile polish:** Celestial Astrolabe aesthetic, crisp 3D card flips, progressive hint reveals, offline synthesized sound effects (non-musical chimes/ticks), and a 3D winning celebration overlay.
4. **Accessible for all ages:** Large touch targets (`>= 44px`), strong contrast (`>= 4.5:1`), full EN/AR RTL support, and `prefers-reduced-motion` respect.

---

## 2. Strict Accuracy & Zero-Hallucination Policy

**Non-negotiable rule for every engineer and script:**
- **ONLY** use these local, verified sources:
  - `data/surahs_index.json` (114 surahs, 6,236 ayat, 86 Makkan, 28 Madinan — `Tanzil quran-simple via AlQuran Cloud`, `Saheeh International`)
  - `data/surahs/001.json` … `114.json` (full Arabic & English ayat, `has_basmala`)
  - `graph_data.js` (1 root, 4 pillars, 28 topics including all **25 Prophets** with `isProphet: true` & `prophetOrder`, and **28 featured `passage` nodes** with verified `ref`, `arabic`, `translation`, `revelation`, `history_en`, `history_ar`, `surah`, `ayah`)
- **Word counts:** Must be computed programmatically across all 6,236 ayat and explicitly labeled **"Exact token match in quran-simple text"** (so anyone can reproduce the count deterministically). Never state fuzzy/tafseer counts as exact.
- **Historical claims:** NEVER include claims not explicitly present in the repo (e.g., "last surah revealed", "longest word", unverified scholarly disputes). If a fact is not in the JSON/JS data, exclude it.
- **Source links:** Every ayah-based question/card/answer must link to its exact reference (`#surah=N&ayah=M` or `index.html#surah=N&ayah=M`).
- **Verification:** `python3 verify_quran_text.py` must pass before merging to `main`.

---

## 3. Complete Game Catalog (3 Core + 3 Bonus = 6 Games)

### Core Game 1 — Multi-Level Quran Quiz (`eng-quiz`)
- **Module:** `games/quiz_game.js` → `window.QuranQuizGame.mount(container, ctx)`
- **Data:** `games/build_quiz_bank.py` → `data/quiz_bank.json` (**1,000+ verified bilingual EN+AR questions**)
- **Levels 1–5:**
  - **Level 1 — Beginner:** Total surahs (114), total ayat (6,236), Makkan (86) vs Madinan (28) classification, surah meanings (EN/AR), Prophet Arabic ↔ EN names.
  - **Level 2 — Explorer:** Exact ayah counts per surah, surah number ↔ name, chronological Prophet order (who came before/after using `prophetOrder`), first-ayah surah identification.
  - **Level 3 — Scholar:** Identify the surah from an actual ayah excerpt (`data/surahs/*.json`), revelation type & ayah count comparisons ("Which surah has more ayat?").
  - **Level 4 — Hafiz:** Last ayah / middle ayah surah identification, continue-the-ayah multiple choice, exact surah neighbors (`N-1`, `N+1`).
  - **Level 5 — Master:** Programmatically computed **exact unvocalized Arabic token counts** across all 6,236 ayat (`الجنة`, `النار`, `الصلاة`, `الزكاة`, `الرحمة`, `الصبر`, `الشكر`, `موسى`, `إبراهيم`, `نوح`, `عيسى`, `يوسف`, `محمد`, `آدم`, `فرعون`, etc.) — clearly labeled *"Exact token match in quran-simple text"*.
- **Features:** Solo/Pairs/Family turns, level selector + unlock/progression, streak bonus, instant source verification link (`#surah=N&ayah=M`), keyboard shortcuts (`1–4` answer, `Enter` next).

### Core Game 2 — Guess the Ayah / Prophet / Surah (`eng-guess`)
- **Module:** `games/guess_game.js` → `window.QuranGuessGame.mount(container, ctx)`
- **Data:** `games/build_guess_bank.py` → `data/guess_bank.json`
  - **All 25 Prophets** (chronological rank, Arabic calligraphy, verified anchor ayah, lesson/meaning from `graph_data.js`)
  - **All 114 Surahs** (revelation type, ayah count, meaning, first word/ayah, Arabic name, surah number)
  - **28 Featured Story Ayat** (surah, revelation type, learner note, key words, full Arabic ayah)
- **Gameplay (Host Mode for Pairs/Family + Solo Self-Guess):**
  - Clear **Privacy Cover / Blur** between turns before Host taps **Peek Answer**.
  - Host reveals **5 progressive hints one by one** (Hint 1 hardest → Hint 5 easiest) with smooth 3D hint-card reveal animation.
  - Points decay by hints used: **1 hint = 50 pts · 2 = 40 pts · 3 = 30 pts · 4 = 20 pts · 5 = 10 pts**.
  - Host awards points to the winning player/team (or **No one guessed = 0 pts**). Category filter: All / Prophets / Surahs / Ayat.

### Core Game 3 — 3D Flip Cards & Progressive Quran Challenges (`eng-cards`)
- **Module:** `games/cards_game.js` → `window.QuranCardsGame.mount(container, ctx)`
- **Visuals:** Real CSS 3D flip (`perspective`, `rotateY(180deg)`, `backface-visibility: hidden`), warm parchment front `#FBF7EC`, brass-gold `#E9C46A` & deep indigo `#0B1026` card back. Respects `prefers-reduced-motion` (crossfade fallback).
- **4 Escalating Modes:**
  1. **Match & Flip (Easy):** Surah EN ↔ AR/Meaning and Prophet EN ↔ Arabic calligraphy.
  2. **Continue the Ayah (Medium):** Sequential ayat directly from `data/surahs/XXX.json` (show Ayah N, player flips/picks Ayah N+1).
  3. **Where Does This Ayah Appear? (Hard):** Real ayah excerpt; flip to verify exact Surah name & ayah number, or pick from 4 choices.
  4. **Exact Word Count Challenge (Master):** Exact pre-computed token counts from `data/quiz_bank.json` (or live scan) — *"How many times does X appear in the Quran (quran-simple token match)?"* with 3D reveal.

### Bonus Game 4 — Surah Order Scramble (`eng-extra`, `gameId: 'surah-order'`)
- **Module:** `games/extra_games.js` → `window.QuranExtraGames.mount(container, ctx, 'surah-order')`
- **Mechanic:** Display **4–5 surahs** shuffled. Players arrange them into exact **Mushaf order (1 → 114)** using **tap-to-swap and/or accessible Up/Down buttons** (mobile-first, zero fragile HTML5 drag-and-drop).
- **Levels 1–5:**
  - L1: 4 iconic surahs (e.g., Al-Faatiha, Al-Ikhlaas, Al-Falaq, An-Naas, Juz' Amma favorites)
  - L2: 4 famous Makkan/Madinan surahs spanning Juz' 1–30
  - L3: 5 mid-length surahs (15–80)
  - L4: 5 neighboring or closely spaced surahs
  - L5: 5 obscure/tricky surahs with narrow number gaps
- **Feedback:** Reveal exact Mushaf numbers (`#N`), Arabic + EN names, and Makkan/Madinan badge after locking in.
- **Scoring:** Base **20 pts** for exact order + **+5 pts per slot correct** on partial attempt (max **40 pts** for 4 surahs, **45 pts** for 5) + streak bonus. Level 1–5 multiplier optional? Keep clean and readable: **Exact order = 10 × level_count (40/50 pts)**; partial = **+5 pts per correctly placed surah**.

### Bonus Game 5 — Word Frequency Duel (`eng-extra`, `gameId: 'word-duel'`)
- **Module:** `games/extra_games.js` → `window.QuranExtraGames.mount(container, ctx, 'word-duel')`
- **Mechanic:** Side-by-side duel showing **two verified Arabic Quran words** (with EN translation & transliteration/meaning). Players guess **which word appears MORE times** in the Quran (*"Exact token match in quran-simple text"*).
- **Reveal:** Animated horizontal bar chart comparing exact counts + source note + option to tap **"Next Duel"**.
- **Data source:** Exact counts pulled from `data/quiz_bank.json` Level 5 / precomputed table (never hardcoded guesses!). Guarantee both words have unequal counts unless a "TIE" button is explicitly shown (prefer unequal pairs for clean gameplay).
- **Modes:**
  - **Solo:** Build a streak across 10 duels.
  - **Pairs / Family:** Alternating turns (or pick which team answers correctly), **+20 pts** correct (+5 streak bonus on 3+ in a row).

### Bonus Game 6 — Prophet Timeline Scramble (`eng-extra`, `gameId: 'prophet-order'`)
- **Module:** `games/extra_games.js` → `window.QuranExtraGames.mount(container, ctx, 'prophet-order')`
- **Mechanic:** Display **4–5 Prophets** drawn from the **25 Prophets** in `graph_data.js` (strictly ordered by `prophetOrder` 1→25). Players arrange them from **earliest → latest** using **tap-to-swap / Up-Down buttons**.
- **Levels 1–5:**
  - L1: 4 major prophets far apart (e.g., Adam, Ibrahim, Musa, Muhammad)
  - L2: 4 prophets spanning early to late eras
  - L3: 5 prophets with medium gaps
  - L4: 5 prophets clustered closer together
  - L5: 5 closely adjacent prophets (`prophetOrder` spread ≤ 8)
- **Reveal:** Show each prophet's exact chronological rank (`#1`–`#25`), Arabic calligraphy, EN name, and short verified theme/lesson from `graph_data.js`.
- **Scoring:** Same clean model as Surah Order Scramble: **Exact order = 10 × N pts (40/50)**; partial = **+5 pts per prophet in the exact right slot**.

---

## 4. Exact Scoring & Level Progression

| Game | Base Points | Bonus / Scaling | Max per Question/Round |
|---|---|---|---|
| **Quiz (L1–L5)** | `10 × level` (10 / 20 / 30 / 40 / 50) | Streak bonus: `+5` at 3+, `+10` at 5+ | 60 pts |
| **Guess (Host Mode)** | `60 - 10 × hintsUsed` (50 / 40 / 30 / 20 / 10) | None (speed is in fewer hints) | 50 pts |
| **3D Flip Cards** | Easy 10 · Medium 20 · Hard 30 · Master 40 | Streak bonus: `+5` at 3+ | 45 pts |
| **Surah Order Scramble** | `10 × N` exact (40/50) | Partial: `+5` per right slot | 50 pts |
| **Word Frequency Duel** | `20` per correct duel | Streak bonus: `+5` at 3+ | 25 pts |
| **Prophet Timeline Scramble** | `10 × N` exact (40/50) | Partial: `+5` per right slot | 50 pts |

**Level Progression (Levels 1–5):**
- All levels are selectable directly from the game header (so parents/teachers can jump straight to a child's level or a Hafiz challenge).
- Completing a round with **≥ 70% accuracy** awards **3 stars** (`>= 90%`), **2 stars** (`>= 70%`), or **1 star** (finished), stored in `localStorage` under `quranGamesProgress` and displayed on lobby cards.
- Finishing a round/level triggers the **3D Winning Celebration Overlay** (`ctx.sfx.win()` + golden confetti + spinning 3D star burst).

---

## 5. Solo, Pairs & Family Turn Rules

- **Solo (1 player):** Single score counter + streak badge + personal best. No turn rotation delays.
- **Pairs (2 players):** Default names `Player 1` / `Player 2` (editable). Turns alternate automatically after each question/round. In **Guess (Host Mode)**, P1 hosts while P2 guesses, then they swap roles.
- **Family (2–6 teams):** Default editable team names (`Team 1` … `Team 6` / `الفريق ١` … `الفريق ٦`). Turns rotate round-robin (`activeTeam = (activeTeam + 1) % teams.length`).
  - **Host Mode (Guess):** Any team can buzz/shout out; the host taps the exact winning team button to award points.
  - **Pass-and-Play (Quiz / Cards / Scrambles / Duel):** Active team badge pulses clearly with team color & name before each question.
- **Tie-breaker:** If two or more teams tie at the end of a session, the Winner Overlay celebrates all tied winners equally and offers a 1-click **"Sudden Death Duel"** or **"Play Again"**.

---

## 6. Visual Theme, EN/AR RTL & Accessibility

**Theme — Celestial Astrolabe:**
- Background: Deep night indigo `#0B1026` (subtle radial starfield)
- Cards / Panels: Warm parchment `#FBF7EC` (dark ink text `#1A1D2E` for >12:1 contrast)
- Accents: Brass gold `#E9C46A`, Luminous teal `#2FA8A0`, Alert rose `#C95B6E`, Success emerald `#2E8B6E`
- Typography: Arabic in `Amiri` (loaded cleanly with graceful serif fallback), Latin in clean legible sans-serif/serif matching `index.html`.
- Audio (`games/sfx.js`): Offline Web Audio API chimes/ticks ONLY (no external MP3s, no musical instruments), persistent mute toggle in topbar.

**Accessibility & Responsive Rules:**
- **Touch targets:** Every button, answer choice, team chip, flip card, swap button, and nav link **≥ 44px** high/wide.
- **Contrast:** **≥ 4.5:1** contrast for all body text, badges, and buttons (both on indigo `#0B1026` and parchment `#FBF7EC`).
- **RTL:** Toggling `AR` sets `dir="rtl"` and `lang="ar"` cleanly; swap arrows, layouts, flex directions, and Arabic text alignment automatically adapt.
- **Motion:** `@media (prefers-reduced-motion: reduce)` disables continuous spinning/bouncing and simplifies 3D flips to quick opacity transitions.
- **Keyboard:** Full focus-visible outlines, `Enter`/`Space` activation on cards, `1–4` answer shortcuts where applicable, `Esc` closes overlays.
- **Viewports:** Zero horizontal overflow at **`390×844`** (mobile) and **`1440×900`** (desktop).

---

## 7. Shared Module Contract (`games_shell.js` ↔ Game Modules)

Every game module mounts via:
```js
window.QuranQuizGame.mount(container, ctx)
window.QuranGuessGame.mount(container, ctx)
window.QuranCardsGame.mount(container, ctx)
window.QuranExtraGames.mount(container, ctx, gameId) // 'surah-order' | 'word-duel' | 'prophet-order'
```
The shell (`games/games_shell.js`) provides `ctx`:
- `ctx.lang`: `'en' | 'ar'`
- `ctx.mode`: `'solo' | 'pairs' | 'family'`
- `ctx.teams`: `Array<{ name: string, score: number, color: string }>`
- `ctx.activeTeam`: number (current turn index)
- `ctx.addScore(teamIdx, pts)`: updates score & animates scoreboard
- `ctx.nextTurn()`: advances `activeTeam` round-robin
- `ctx.sfx`: `{ flip(), correct(), wrong(), win(), tick() }`
- `ctx.showWinner(summary)`: opens the 3D Winning Celebration Overlay
- `ctx.recordProgress(gameKey, level, stars)`: saves best stars to `localStorage`
- `ctx.onBack()`: returns cleanly to the game lobby

---

## 8. QA & Ship-to-Prod Acceptance Criteria

Before `po-quran` approves `@eng-shell [approved] ship to prod`:
1. `data/quiz_bank.json`: **≥ 1,000** verified questions across Levels 1–5, 0 empty fields, 0 broken answer indices, exact word counts reproducible from `data/surahs/*.json`.
2. `data/guess_bank.json`: **25 Prophets + 114 Surahs + 28 Featured Ayat**, 5 progressive hints each, bilingual EN+AR, 0 missing answers.
3. `games/cards_game.js`: Real 3D flip animation, all 4 modes working, reduced-motion safe.
4. `games/extra_games.js`: All 3 bonus games (`surah-order`, `word-duel`, `prophet-order`) working with tap-to-swap / Up-Down mobile controls and verified data.
5. `games.html`, `games/games.css`, `games/games_shell.js`, `games/sfx.js`, `index.html` (`Games` nav link): Clean Celestial Astrolabe theme, exact Sadaqah Jariyah footer, Solo/Pairs/Family modes, persistent scoreboard, 3D winner overlay, EN/AR RTL.
6. Technical checks: `python3 verify_quran_text.py` passes, `node --check games/*.js` passes on every JS file, zero console errors, zero horizontal overflow at `390×844` and `1440×900`.
