#!/usr/bin/env python3
"""Expand the Quran Knowledge Graph with a new verified passage node via Gemini."""

from __future__ import annotations

import argparse
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate a new Quran graph passage node with Gemini.")
    parser.add_argument("--surah-ref", required=True, help="e.g. 'Al-Kahf 18:10'")
    parser.add_argument("--topic-id", required=True, help="Parent topic node ID, e.g. 't-shukr' or 't-musa'")
    parser.add_argument("--model", default=os.environ.get("GEMINI_MODEL", "gemini-2.5-flash"))
    args = parser.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY environment variable is required.")

    from google import genai

    prompt = f"""Create ONE verified Quran Knowledge Graph passage node for: {args.surah_ref}
Connected to parent topic node ID: {args.topic_id}.

Return ONLY valid JSON matching this schema:
{{
  "node": {{
    "id": "v-short-ref",
    "level": 3,
    "type": "passage",
    "col": 0.5,
    "ref": "{args.surah_ref}",
    "title_en": "Short title",
    "title_ar": "عنوان قصير",
    "arabic": "Exact Arabic ayah text",
    "translation": "Accurate English translation",
    "revelation": "Makkan or Madinan Period",
    "scholars": [
      {{"name": "Tafsir Ibn Kathir", "note": "Accurate scholar summary"}},
      {{"name": "Tafsir as-Sa'di", "note": "Practical reflection"}}
    ],
    "history_en": "Historical context / Asbab al-Nuzul",
    "history_ar": "السياق التاريخي وأسباب النزول",
    "video_status": "Script ready — animated-sticks exportable",
    "video_hook": "OverSimplified-style curiosity hook for a future 15s YouTube Short"
  }},
  "edges": [
    {{"from": "{args.topic_id}", "to": "v-short-ref", "kind": "tree"}}
  ]
}}
"""
    client = genai.Client(api_key=api_key)
    resp = client.models.generate_content(
        model=args.model,
        contents=prompt,
        config={"response_mime_type": "application/json"},
    )
    data = json.loads(re.sub(r"^```(?:json)?\s*|\s*```$", "", resp.text.strip()))
    out_dir = ROOT / "generated_nodes"
    out_dir.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"[^a-z0-9]+", "-", args.surah_ref.lower()).strip("-")
    out_path = out_dir / f"{slug}.json"
    out_path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Saved graph expansion node: {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
