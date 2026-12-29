#!/usr/bin/env python3
"""Verify quoran-3d's complete Quran dataset & knowledge graph.

Checks:
  1. data/surahs_index.json lists exactly 114 surahs totaling 6,236 ayat.
  2. data/surahs/001.json..114.json all exist, have valid sequential numbering,
     and contain ZERO empty Arabic or English ayat.
  3. graph_data.js contains ALL 25 Prophets named in the Quran (with Arabic names).
  4. Every passage node in graph_data.js matches its exact ayah in data/surahs/XXX.json
     (Arabic text, highlight substring, and Saheeh International translation).

Usage:
  python3 verify_quran_text.py            # fast offline verification (all 6,236 ayat)
  python3 verify_quran_text.py --online   # also spot-check 5 passages via AlQuran Cloud API
"""

from __future__ import annotations

import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA_JS = ROOT / "graph_data.js"
INDEX_JSON = ROOT / "data" / "surahs_index.json"
SURAHS_DIR = ROOT / "data" / "surahs"
API = "https://api.alquran.cloud/v1/ayah/{surah}:{ayah}/editions/quran-simple,en.sahih"
BASMALA = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"

EXPECTED_PROPHET_IDS = {
    "t-adam", "t-idris", "t-nuh", "t-hud", "t-salih", "t-ibrahim", "t-lut", "t-ismail",
    "t-ishaq", "t-yaqub", "t-yusuf", "t-ayyub", "t-shuayb", "t-musa", "t-harun",
    "t-dhulkifl", "t-dawud", "t-sulaiman", "t-ilyas", "t-alyasa", "t-yunus",
    "t-zakariya", "t-yahya", "t-isa", "t-muhammad",
}


def load_graph() -> dict:
    raw = DATA_JS.read_text(encoding="utf-8")
    idx = raw.index("window.QURAN_GRAPH = ") + len("window.QURAN_GRAPH = ")
    body = raw[idx:].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


def main() -> int:
    errors = 0

    # 1. Verify full Quran lazy-loaded JSON files
    idx_data = json.loads(INDEX_JSON.read_text(encoding="utf-8"))
    surahs_meta = idx_data["surahs"]
    if len(surahs_meta) != 114:
        print(f"[FAIL] Expected 114 surahs in index, got {len(surahs_meta)}")
        errors += 1

    ayah_lookup: dict[tuple[int, int], dict] = {}
    total_ayat = 0
    empty_ayat = 0
    for s in surahs_meta:
        num = s["number"]
        path = SURAHS_DIR / f"{num:03d}.json"
        if not path.exists():
            print(f"[FAIL] Missing {path}")
            errors += 1
            continue
        sd = json.loads(path.read_text(encoding="utf-8"))
        if len(sd["ayat"]) != s["ayah_count"]:
            print(f"[FAIL] Surah {num}: index count {s['ayah_count']} != file count {len(sd['ayat'])}")
            errors += 1
        for expected_n, rec in enumerate(sd["ayat"], start=1):
            if rec["n"] != expected_n:
                print(f"[FAIL] Surah {num}: expected ayah {expected_n}, got {rec['n']}")
                errors += 1
            if rec["ar"].startswith("\ufeff"):
                print(f"[FAIL] Leading BOM found at {num}:{rec['n']}")
                errors += 1
            if not rec.get("ar", "").strip() or not rec.get("en", "").strip():
                print(f"[FAIL] Empty ayah text at {num}:{rec['n']}")
                empty_ayat += 1
                errors += 1
            ayah_lookup[(num, rec["n"])] = rec
            total_ayat += 1
        a1 = sd["ayat"][0]["ar"].strip()
        if num == 1:
            if a1 != BASMALA or sd.get("has_basmala") is not False:
                print(f"[FAIL] Surah 1 ayah 1 must BE the basmala (has_basmala=false)")
                errors += 1
        elif num == 9:
            if a1.startswith(BASMALA) or sd.get("has_basmala") is not False:
                print(f"[FAIL] Surah 9 (At-Tawbah) must have no basmala")
                errors += 1
        else:
            if a1.startswith(BASMALA) or sd.get("has_basmala") is not True:
                print(f"[FAIL] Surah {num}: ayah 1 must not start with basmala and has_basmala must be true")
                errors += 1

    if total_ayat != 6236:
        print(f"[FAIL] Expected 6236 total ayat, got {total_ayat}")
        errors += 1
    else:
        print(f"[OK]   Full Quran verified: {len(surahs_meta)} surahs, {total_ayat} ayat, {empty_ayat} empty")

    # 2. Verify all 25 prophets
    graph = load_graph()
    prophets = [n for n in graph["nodes"] if n.get("isProphet")]
    prophet_ids = {n["id"] for n in prophets}
    missing = EXPECTED_PROPHET_IDS - prophet_ids
    extra = prophet_ids - EXPECTED_PROPHET_IDS
    if missing or extra or len(prophets) != 25:
        print(f"[FAIL] Prophets check: count={len(prophets)}, missing={missing}, extra={extra}")
        errors += 1
    else:
        bad_ar = [n["id"] for n in prophets if not n.get("title_ar", "").strip()]
        if bad_ar:
            print(f"[FAIL] Prophets missing Arabic name: {bad_ar}")
            errors += 1
        else:
            print(f"[OK]   All 25 Quranic Prophets present with Arabic names")

    # 3. Verify every graph passage matches data/surahs/XXX.json exactly
    passages = [n for n in graph["nodes"] if n.get("type") == "passage"]
    p_ok = 0
    for p in passages:
        key = (p["surah"], p["ayah"])
        rec = ayah_lookup.get(key)
        if not rec:
            print(f"[FAIL] {p['id']} ({key[0]}:{key[1]}) missing from data/surahs/")
            errors += 1
            continue
        ok = True
        if p["arabic"].strip() != rec["ar"].strip():
            print(f"[FAIL] {p['id']} ({key[0]}:{key[1]}) Arabic mismatch vs data/surahs/")
            ok = False
        if p.get("highlight") and p["highlight"] not in p["arabic"]:
            print(f"[FAIL] {p['id']} ({key[0]}:{key[1]}) highlight not substring of arabic")
            ok = False
        if p["translation"].strip() != rec["en"].strip():
            print(f"[FAIL] {p['id']} ({key[0]}:{key[1]}) translation mismatch vs data/surahs/")
            ok = False
        if ok:
            p_ok += 1
        else:
            errors += 1
    print(f"[OK]   Anchor passages verified against local Quran JSON: {p_ok}/{len(passages)}")

    # 4. Optional online spot-check
    if "--online" in sys.argv:
        sample = passages[:5]
        for p in sample:
            url = API.format(surah=p["surah"], ayah=p["ayah"])
            with urllib.request.urlopen(url, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))["data"]
            api_ar = data[0]["text"].replace("۞ ", "").strip()
            api_en = data[1]["text"].strip()
            if p["arabic"].strip() != api_ar or p["translation"].strip() != api_en:
                print(f"[FAIL] Online mismatch for {p['id']} ({p['surah']}:{p['ayah']})")
                errors += 1
            else:
                print(f"[OK]   Online spot-check {p['id']} ({p['surah']}:{p['ayah']})")

    print(f"\nSUMMARY: {'PASS' if errors == 0 else 'FAIL'} ({errors} error(s))")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
