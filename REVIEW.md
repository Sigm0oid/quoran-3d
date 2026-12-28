# quoran-3d — PM Review, Decisions & Scaling Plan

## 1. PM Review

### Visual Design & Branding
- **Strengths**: The Aurora Nebula Glass palette over an Islamic night sky (crescent moon, rotating Rub el Hizb, mosque dome silhouette) gives the app a distinctive, serene identity that fits a Sadaqah Jariyah educational project. Using `Amiri` and `Reem Kufi` for Arabic mode and Prophet names elevates readability and cultural respect.
- **Issues found (before)**:
  - The fixed Arabic dedication footer overlapped the bottom HUD (`zoomLabel`, `Reset`, legend) on desktop and clipped drawer content on mobile because `.layout` didn't reserve space for the footer.
  - `docs/screenshot_preview.png` was an outdated 8-circle v0 placeholder with overlapping text.
  - Drawer copy referred to passage nodes as "emerald" while the rendered color was rose/pink (`#F472B6`).

### UI/UX & Accessibility
- **Issues found (before)**:
  - **Label overlap**: With 35 nodes across 4 orbital rings, lower-ring passage labels overlapped heavily at default zoom, especially on desktop and mobile.
  - **Mobile overflow (`<= 920px`)**: At 390px wide, the drawer overflowed horizontally, clipping the "Ask Quran RAG" tab and Arabic ayah off the right edge; the topbar brand wrapped to 3 lines.
  - **Touch controls**: No two-finger pinch-zoom and no `touch-action: none` on `#spaceCanvas`.
  - **Missing pillar filter**: `p-iman` (Iman & Tawakkul) existed in the graph data but had no filter button in the topbar.
  - **Search & navigation**: Search dimmed non-matches but didn't let users jump directly to a match or share a link to a specific node.
  - **Zoom consistency**: Initial zoom showed `105%` while `Reset` returned to `95%`.
  - **Accessibility & hygiene**: Missing `aria-label`s, focus outlines, keyboard navigation, `prefers-reduced-motion` handling, and HTML escaping (`esc()`) for user-entered search/RAG strings.

### Accuracy & Trust
- **Findings from live AlQuran Cloud check (`quran-simple` + `en.sahih`)**:
  - All 15 passage entries were authentic excerpts, but **11 of 15** truncated the full ayah without showing the rest of the verse (e.g., `2:261`, `21:87`, `17:23`, `34:13`, `27:19`).
  - Translations were shortened paraphrases without citing the translation source.
  - Scholar notes were presented as direct names (`Tafsir Ibn Kathir`) without clarifying they are simplified paraphrases for learners.
  - Minor historical wording refinements (e.g., citing `29:14` for Nuh's 950 years, clarifying `cf. Seerah` for Conquest of Makkah, citing `Sahih al-Bukhari` for Dawud working with his hands, fixing "five words" vs full ayah phrasing for `21:107`).

### Scale Review: 15 Passages → Whole Quran (6,236 Ayat)
Currently, `graph_data.js` holds 35 nodes / 48 edges inline and `app.js` renders every node + edge every frame on a 2D canvas. That works smoothly up to ~150–250 nodes, **not** 6,236 ayat at once.

To scale cleanly on **Cloudflare Pages (static, zero build)**:
1. **Tiered Data Model (keep overview small, lazy-load detail)**:
   - `graph_index.json` (lightweight, <50 KB): Root → 4–6 Pillars → Topics / Surahs (114) / Prophets (25).
   - `surahs/001.json` … `surahs/114.json`: full ayat (`surah`, `ayah`, `arabic`, `highlight`, `translation`, `revelation`, `tafsir_summary`, `links`) fetched on demand when a Surah or Topic is expanded.
   - `search_index/` (precomputed inverted index chunks or Lunr/MiniSearch JSON) loaded lazily when the user opens Search or RAG.
2. **Progressive Rendering / LOD**:
   - At macro zoom (`zoom < 1.2`), show Pillars, Prophets, and Surah clusters (not individual ayat).
   - Expanding a Surah/Topic reveals its ayat as a local sub-constellation.
3. **Renderer Migration Path**:
   - 2D Canvas is fine up to ~300 visible nodes. For thousands of visible stars, add a WebGL/Three.js renderer with instanced sprites and frustum culling (or keep the current cluster-expand model on 2D Canvas, which is faster to load and friendlier to low-end phones).
4. **Automated Verification**:
   - Keep `verify_quran_text.py` in CI so every added passage is programmatically verified against Tanzil / AlQuran Cloud before merge.

---

## 2. Decisions
| Decision | Choice | Why |
|---|---|---|
| Full ayah vs excerpt | Store **full verified ayah** in `arabic` + exact substring in `highlight` | Respects Quranic completeness while keeping the focal phrase scannable with a subtle gold highlight. |
| Translation source | **Saheeh International** (`en.sahih`) via AlQuran Cloud | Widely recognized, accurate, consistent attribution, matches existing `build_quran_rag.py`. |
| Scholar attribution | Prefix with `cf.` + simplified-paraphrase disclaimer | Conservative and honest — avoids presenting kid-friendly summaries as verbatim scholar quotes. |
| Label decluttering | Priority-sorted screen-space bounding-box check | Keeps active/hovered/neighbor/prophet labels crisp with zero pileup without hiding nodes. |
| Deep links | Hash URL `#node=<id>` | Works identically on `file://`, GitHub Pages, and Cloudflare Pages with zero server routing rules. |
| Default zoom / reset | Unified `100%` | Removes confusing `105%` vs `95%` drift. |
| Reduced motion | Auto-orbit defaults `false` when `prefers-reduced-motion: reduce` | Better accessibility for motion-sensitive users. |
| Rendering engine | Keep zero-build 2D Canvas for v1.x | Instant load, tiny payload, zero dependencies; migrate only if simultaneous visible nodes exceed ~300. |

---

## 3. Open Questions for Owner
1. **Default translation preference**: Keep **Saheeh International** as the sole English translation, or add a toggle (e.g., Clear Quran / Pickthall / Abdel Haleem)?
2. **Quranic script**: Keep `quran-simple` (broadest cross-platform font support) or switch to `quran-uthmani` with a bundled Uthmani Hafs webfont?
3. **Prophet scope**: Expand from the current 12 prophets to all **25 prophets** mentioned in the Quran?
4. **Audio recitation**: Should passages include a play button streaming ayah audio (e.g., Alafasy / Husary via AlQuran Cloud/EveryAyah CDN)?
5. **Cloudflare Pages custom domain & OG image**: Confirm the public site URL so we can set an absolute `og:image` and `<link rel="canonical">` tag.
6. **Dedication footer**: Confirm whether you want the dedication text identical across all sub-pages (kept verbatim as instructed).

---

## 4. Changes Made
- **`graph_data.js`**: Rebuilt as strict JSON payload with all **15 passages** upgraded to full verified Arabic ayat (`quran-simple`), exact `highlight` substrings, `Saheeh International` translations, `surah`/`ayah` numeric fields, `cf.` conservative scholar attributions, refined historical notes, and `meta` schema block.
- **`index.html`**: Added SEO/Open Graph/Twitter meta tags, inline crescent SVG favicon, missing **Iman** (`p-iman`) filter button, responsive two-row topbar structure, `aria-label`s, search results listbox, and clean `.dedication-footer` preserving the exact Arabic dedication.
- **`styles.css`**: Reserved `--footer-h: 36px` so the footer never overlaps HUD or drawer; fixed mobile (`<= 920px`) horizontal overflow and topbar wrapping; added `touch-action: none` on `#spaceCanvas`; improved Arabic verse typography (`Amiri`, line-height `2.0`, `<mark class="ayah-hl">`); added focus-visible outlines, search dropdown, and source attribution styling.
- **`app.js`**:
  - Collision-aware label decluttering with priority order (active > hovered > neighbor > root > pillar > prophet > topic > passage) and subtle dark pill backings.
  - Multi-pointer **touch pinch-zoom** and improved tap picking.
  - **Search-to-focus** dropdown + Enter-to-focus + Escape-to-clear.
  - **URL deep links** (`#node=<id>`) with `hashchange` sync and **Copy link** button.
  - Smooth rotation animation bringing jumped/selected nodes to the front.
  - Responsive canvas fit scaling for mobile screens.
  - Keyboard shortcuts (`+`/`-`, arrow keys) on focused canvas and `prefers-reduced-motion` support.
  - Escaped dynamic strings (`esc()`) against HTML injection.
  - Cached static level arrays and adjacency map; fixed "emerald" → "rose" copy and `100%` zoom/reset consistency.
- **`quran_rag_engine.js`**: Added Arabic normalization (`أإآٱ`→`ا`, `ى`→`ي`, `ة`→`ه`, full Quranic diacritic stripping), title/ref boosting, and indexed `highlight`.
- **`verify_quran_text.py`**: New standalone verification script checking every passage's Arabic text, highlight substring, and English translation against AlQuran Cloud API.
- **`README.md` & `docs/screenshot_preview.png`**: Updated docs and replaced the stale v0 diagram with a fresh headless Chrome screenshot.

---

## 6. Round 2 — Full Quran (114 Surahs / 6,236 Ayat) & All 25 Prophets (v2.0)

### What Shipped
- **Complete Quran Tiered Dataset (`build_full_quran_data.py`)**:
  - Fetched in 2 bulk API requests from AlQuran Cloud (`quran-simple` + `en.sahih`) — zero hallucinated ayat.
  - `data/surahs_index.json` (**20 KB**) lists all 114 surahs with Arabic/English names, meanings, revelation type, and ayah counts.
  - `data/surahs/001.json`..`114.json` (**2.5 MB total**, ~22 KB/surah average) store all **6,236 ayat** (`{n, ar, en}`), fetched lazily one surah at a time on Cloudflare Pages.
- **All 25 Prophets Named in the Quran (`graph_data.js`)**:
  - Expanded from 12 → **25 Prophets** in chronological order (Adam, Idris, Nuh, Hud, Salih, Ibrahim, Lut, Ismail, Ishaq, Yaqub, Yusuf, Ayyub, Shu'ayb, Musa, Harun, Dhul-Kifl, Dawud, Sulaiman, Ilyas, Al-Yasa, Yunus, Zakariya, Yahya, Isa, Muhammad ﷺ) + 3 core lessons = **61 nodes, 95 edges, 28 verified anchor passages**.
  - Arranged in a **staggered double orbital ring** (`rx=320/435`, `y=2/50`) with collision-aware priority label decluttering so all 25 prophets read cleanly in both EN and AR (`Amiri` calligraphy).
- **Full Quran 114-Surah Explorer Drawer Tab (`app.js`, `styles.css`, `index.html`)**:
  - New 3rd tab **`Quran 114` / `السور (١١٤)`** with searchable 114-surah list, Makkan/Madinan filters, lazy-loaded surah reader, ayah-number/keyword filter, and `#surah=<num>&ayah=<n>` deep links (e.g., `#surah=2&ayah=255` jumps directly to Ayat al-Kursi highlighted in gold).
  - Friendly `file://` notice explaining `python3 -m http.server` for local testing while Cloudflare Pages serves all JSON files automatically.
- **Upgraded Verification (`verify_quran_text.py`)**:
  - Verifies **114/114 surahs**, **6,236/6,236 ayat** (0 empty), **25/25 Quranic prophets** with Arabic names, **28/28 anchor passages** byte-for-byte against `data/surahs/*.json`, plus optional `--online` API spot-check (**PASS, 0 errors**).
- **Refreshed Docs & Screenshot**: Updated `README.md` and `docs/screenshot_preview.png` to v2.0.

### Round 2 Architecture Decision
- **Why tiered JSON instead of embedding 6,236 ayat in `graph_data.js`?** Keeping the initial constellation payload lean (`graph_data.js` ≈ 36 KB) ensures instant first paint on mobile/slow connections, while `data/surahs/XXX.json` gives instant access to every ayah on demand with zero backend and zero build step.

