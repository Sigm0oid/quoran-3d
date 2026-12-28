#!/usr/bin/env python3
"""Verify every passage node in graph_data.js against AlQuran Cloud API.

Checks that:
  1. Each passage's `arabic` matches `quran-simple` exactly (ignoring optional ۞ rub' mark).
  2. Each passage's `highlight` is an exact substring of `arabic`.
  3. Each passage's `translation` matches `en.sahih` (Saheeh International) exactly.

Usage:
  python3 verify_quran_text.py
"""

from __future__ import annotations

import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "graph_data.js"
API = "https://api.alquran.cloud/v1/ayah/{surah}:{ayah}/editions/quran-simple,en.sahih"


def load_graph() -> dict:
    raw = DATA.read_text(encoding="utf-8")
    idx = raw.index("window.QURAN_GRAPH = ") + len("window.QURAN_GRAPH = ")
    body = raw[idx:].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


def main() -> int:
    graph = load_graph()
    passages = [n for n in graph.get("nodes", []) if n.get("type") == "passage"]
    errors = 0
    for p in passages:
        surah, ayah = p["surah"], p["ayah"]
        url = API.format(surah=surah, ayah=ayah)
        with urllib.request.urlopen(url, timeout=20) as resp:
            payload = json.loads(resp.read().decode("utf-8"))["data"]
        api_ar = payload[0]["text"].replace("۞ ", "").strip()
        api_en = payload[1]["text"].strip()
        ok = True
        if p["arabic"].strip() != api_ar:
            print(f"[FAIL] {p['id']} ({surah}:{ayah}) Arabic mismatch")
            ok = False
        if p.get("highlight") and p["highlight"] not in p["arabic"]:
            print(f"[FAIL] {p['id']} ({surah}:{ayah}) highlight not a substring of arabic")
            ok = False
        if p["translation"].strip() != api_en:
            print(f"[FAIL] {p['id']} ({surah}:{ayah}) translation mismatch")
            ok = False
        if ok:
            print(f"[OK]   {p['id']} ({surah}:{ayah}) verified")
        else:
            errors += 1
    print(f"\nChecked {len(passages)} passages: {len(passages) - errors} OK, {errors} failed.")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
