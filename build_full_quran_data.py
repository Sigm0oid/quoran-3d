#!/usr/bin/env python3
"""Fetch the complete verified Holy Quran (114 surahs, 6,236 ayat) from AlQuran Cloud
into tiered, lazy-loaded JSON files for static hosting (Cloudflare Pages).

Outputs:
  data/surahs_index.json         — lightweight metadata for all 114 surahs
  data/surahs/001.json..114.json — full Arabic (quran-simple) + English (en.sahih) ayat

Uses just 2 bulk API requests instead of 228 per-surah requests.
"""

from __future__ import annotations

import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
SURAHS_DIR = DATA_DIR / "surahs"

URL_AR = "https://api.alquran.cloud/v1/quran/quran-simple"
URL_EN = "https://api.alquran.cloud/v1/quran/en.sahih"


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "quoran-3d/2.0 (Sadaqah Jariyah)"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def clean_ar(text: str) -> str:
    return text.replace("۞ ", "").strip()


def main() -> int:
    SURAHS_DIR.mkdir(parents=True, exist_ok=True)
    print("Fetching quran-simple (Arabic)...")
    ar_surahs = fetch_json(URL_AR)["data"]["surahs"]
    print("Fetching en.sahih (Saheeh International)...")
    en_surahs = fetch_json(URL_EN)["data"]["surahs"]

    assert len(ar_surahs) == 114 and len(en_surahs) == 114, "Expected 114 surahs"

    index = []
    total_ayat = 0
    for ar_s, en_s in zip(ar_surahs, en_surahs):
        num = int(ar_s["number"])
        assert num == int(en_s["number"])
        ar_ayahs = ar_s["ayahs"]
        en_ayahs = en_s["ayahs"]
        assert len(ar_ayahs) == len(en_ayahs), f"Surah {num} length mismatch"

        ayat = []
        for a, e in zip(ar_ayahs, en_ayahs):
            ayat.append({
                "n": int(a["numberInSurah"]),
                "ar": clean_ar(a["text"]),
                "en": e["text"].strip(),
            })
        total_ayat += len(ayat)

        surah_payload = {
            "number": num,
            "name_en": en_s["englishName"],
            "name_ar": ar_s["name"],
            "meaning_en": en_s["englishNameTranslation"],
            "revelation": "Makkan" if ar_s["revelationType"] == "Meccan" else "Madinan",
            "ayah_count": len(ayat),
            "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
            "translation_src": "Saheeh International",
            "ayat": ayat,
        }
        (SURAHS_DIR / f"{num:03d}.json").write_text(
            json.dumps(surah_payload, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
        index.append({
            "number": num,
            "name_en": en_s["englishName"],
            "name_ar": ar_s["name"],
            "meaning_en": en_s["englishNameTranslation"],
            "revelation": surah_payload["revelation"],
            "ayah_count": len(ayat),
        })

    (DATA_DIR / "surahs_index.json").write_text(
        json.dumps({
            "meta": {
                "surahs": len(index),
                "ayat": total_ayat,
                "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
                "translation_src": "Saheeh International",
            },
            "surahs": index,
        }, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Done: {len(index)} surahs, {total_ayat} ayat written to {DATA_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
