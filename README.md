# quoran-3d — 3D Interactive Quran Constellation & Offline RAG

An interactive **3D space constellation** to explore the Holy Quran from top to bottom — connecting **Pillars → 12 Prophets & Life Lessons → Verified Full Ayat** — styled with **Aurora Nebula Glass** over an **Islamic night sky** (golden crescent moon, 8-point Rub el Hizb geometric star, and mosque silhouette).

![quoran-3d Preview](docs/screenshot_preview.png)

## Features
- **Interactive 3D Constellation**: Drag or touch to orbit, scroll or **pinch-zoom** on mobile/tablet, keyboard arrows/`+`/`-` when focused, toggle auto-orbit (respects `prefers-reduced-motion`).
- **Decluttered Labels & Smart Focus**: Collision-aware screen-space label placement prevents overlap; clicking a star, searching, or following a link smoothly rotates that node to the front.
- **URL Deep Links**: Every node has a shareable `#node=<id>` URL with a one-click **Copy link** button in the drawer.
- **Arabic Calligraphy & Bilingual UI**: Uses `Amiri` & `Reem Kufi` fonts for Prophet names and Arabic mode (`EN` / `العربية` toggle).
- **Verified Full Ayat & Conservative Tafsir**: Full Arabic ayah text (`Tanzil quran-simple` via AlQuran Cloud) with the focal phrase subtly highlighted, `Saheeh International` translation, simplified scholar tafsir summaries (`cf.`), and historical context.
- **Offline Quran RAG (`quran_rag_engine.js`)**: Client-side TF-IDF + cosine similarity search with Arabic diacritic/alef/ya/ta-marbuta normalization that jumps straight to the matching 3D node.
- **Short Video Spec Export**: One-click export to JSON compatible with `animated-sticks-shorts`.
- **Verification & Expansion Tools**:
  - `verify_quran_text.py` — verifies every passage's Arabic text, highlight substring, and English translation against AlQuran Cloud.
  - `build_quran_rag.py` — ingests additional surahs from AlQuran Cloud into a local JSON index.
  - `generate_graph_node_with_gemini.py` + `.github/workflows/expand-quran-graph.yml` — drafts new passage nodes.

## Quick Start
Open `index.html` directly in any browser — zero build step required (ready for Cloudflare Pages).

To verify Quranic text accuracy:
```bash
python3 verify_quran_text.py
```

See [REVIEW.md](REVIEW.md) for the PM review, architecture decisions, scaling roadmap (15 passages → 6,236 ayat), and next steps.
