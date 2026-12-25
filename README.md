# quoran-3d — 3D Interactive Quran Constellation & Offline RAG

An interactive **3D space constellation** to explore the Holy Quran from top to bottom — connecting **Pillars → Prophets & Life Lessons → Exact Passages** — styled with **Aurora Nebula Glass** over an **Islamic night sky** (golden crescent moon, 8-point Rub el Hizb geometric star, and mosque silhouette).

![quoran-3d Preview](docs/screenshot_preview.png)

## Features (v1.0)
- **Interactive 3D Constellation**: Drag to rotate, scroll to zoom, toggle auto-orbit, and click any glowing star node to inspect.
- **Arabic Calligraphy for Prophets**: Uses `Amiri` & `Reem Kufi` calligraphic fonts for Prophet names and Arabic mode (`EN` / `AR` toggle).
- **Scholar Tafsir & Historical Context**: Every passage includes Arabic ayah, English translation, summaries from *Ibn Kathir*, *al-Qurtubi*, *at-Tabari*, and *as-Sa'di*, plus Makkan/Madinan context.
- **Built-In Offline Quran RAG (`quran_rag_engine.js`)**: Client-side TF-IDF + cosine similarity search in English & Arabic that grounds answers strictly in the verified local corpus and jumps straight to the matching 3D node.
- **Future YouTube Video Spec Export**: One-click export to JSON compatible with `animated-sticks-shorts`.
- **AI Expansion & Open-Data Ingestion**:
  - `generate_graph_node_with_gemini.py` + `.github/workflows/expand-quran-graph.yml`
  - `build_quran_rag.py` to ingest additional surahs from the public AlQuran Cloud API.

## Quick Start
Open `index.html` directly in any browser — zero build step required!
