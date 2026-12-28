# quoran-3d — 3D Quran Constellation (25 Prophets • 114 Surahs • 6,236 Ayat)

An interactive **3D space constellation** to explore the Holy Quran from top to bottom — connecting **Pillars → ALL 25 Prophets named in the Quran & Life Lessons → Verified Anchor Ayat → Full 114-Surah / 6,236-Ayah Explorer** — styled with **Aurora Nebula Glass** over an **Islamic night sky** (golden crescent moon, 8-point Rub el Hizb geometric star, and mosque silhouette).

![quoran-3d Preview](docs/screenshot_preview.png)

## Features (v2.0)
- **ALL 25 Quranic Prophets in 3D**: Adam, Idris, Nuh, Hud, Salih, Ibrahim, Lut, Ismail, Ishaq, Yaqub, Yusuf, Ayyub, Shu'ayb, Musa, Harun, Dhul-Kifl, Dawud, Sulaiman, Ilyas, Al-Yasa, Yunus, Zakariya, Yahya, Isa, and Muhammad ﷺ arranged in a staggered double orbital ring in chronological order with Arabic calligraphy (`Amiri` / `Reem Kufi`).
- **Complete Quran Lazy-Loaded Explorer (`Quran 114` tab)**: Browse, filter (Makkan/Madinan), and search all **114 surahs** and **6,236 verified ayat** via tiered static JSON (`data/surahs_index.json` 20 KB + `data/surahs/001.json`..`114.json`, ~2.5 MB total, loaded one surah at a time).
- **Verified Full Ayat & Conservative Tafsir**: Exact Arabic text (`Tanzil quran-simple` via AlQuran Cloud), `Saheeh International` translation, focal phrase gold highlight, simplified scholar tafsir summaries (`cf.`), and historical context.
- **Interactive 3D Controls & Decluttered Labels**: Orbit drag, touch **pinch-zoom**, keyboard arrows/`+`/`-`, smooth focus rotation, collision-aware label placement, `prefers-reduced-motion` support, and responsive 390px mobile layout.
- **URL Deep Links**: Share exact nodes (`#node=t-adam`, `#node=v-21-87`) or exact ayat (`#surah=2&ayah=255`).
- **Offline Quran RAG (`quran_rag_engine.js`)**: Client-side TF-IDF + cosine similarity search with Arabic prefix stemming, diacritic/alef/ya/ta-marbuta normalization, and bilingual synonym groups.
- **Verification & Build Scripts**:
  - `build_full_quran_data.py` — fetches all 114 surahs (6,236 ayat) from AlQuran Cloud into `data/surahs_index.json` + `data/surahs/*.json`.
  - `verify_quran_text.py` — verifies all 114 surahs, 6,236 ayat, 25 prophets, and 28 anchor passages (add `--online` to spot-check against AlQuran Cloud).
  - `build_quran_rag.py` / `generate_graph_node_with_gemini.py` — expansion utilities.

## Quick Start
On **Cloudflare Pages** (zero build), deploy the folder directly.

Locally (so `fetch()` can lazy-load `data/surahs/*.json`):
```bash
python3 -m http.server 8000
```
To verify all 6,236 ayat and 25 prophets:
```bash
python3 verify_quran_text.py --online
```

See [REVIEW.md](REVIEW.md) for the PM review, architecture decisions, and Round 2 full-Quran expansion summary.
