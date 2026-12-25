#!/usr/bin/env python3
"""Build an expanded Offline Quran RAG index from public verified APIs.

Example:
  python3 build_quran_rag.py --out quran_rag_index.json
Uses AlQuran Cloud (quran-uthmani + en.sahih) with zero proprietary lock-in.
"""

from __future__ import annotations

import argparse
import json
import urllib.request
from pathlib import Path

API_UTHMANI = "https://api.alquran.cloud/v1/surah/{num}/quran-uthmani"
API_EN = "https://api.alquran.cloud/v1/surah/{num}/en.sahih"

STARTER_SURAHS = [1, 14, 17, 31, 103, 112]  # Al-Fatihah, Ibrahim, Al-Isra, Luqman, Al-Asr, Al-Ikhlas


def fetch_json(url: str) -> dict:
    with urllib.request.urlopen(url, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(description="Build offline Quran RAG index from AlQuran Cloud.")
    parser.add_argument("--surahs", nargs="+", type=int, default=STARTER_SURAHS)
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parent / "quran_rag_index.json")
    args = parser.parse_args()

    records = []
    for num in args.surahs:
        ar_data = fetch_json(API_UTHMANI.format(num=num))["data"]
        en_data = fetch_json(API_EN.format(num=num))["data"]
        for ar_v, en_v in zip(ar_data["ayahs"], en_data["ayahs"]):
            records.append({
                "ref": f"{en_data['englishName']} {num}:{ar_v['numberInSurah']}",
                "surah_number": num,
                "ayah_number": ar_v["numberInSurah"],
                "revelation": ar_data.get("revelationType", ""),
                "arabic": ar_v["text"],
                "english": en_v["text"],
                "source": "AlQuran Cloud (quran-uthmani + Sahih International)",
            })
        print(f"Fetched Surah {num} ({en_data['englishName']}): {len(ar_data['ayahs'])} ayahs")

    args.out.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Saved {len(records)} verses to {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
