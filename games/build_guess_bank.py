#!/usr/bin/env python3
"""Build data/guess_bank.json strictly from verified repo files:
  - graph_data.js (all 25 Prophets + 28 featured anchor passages)
  - data/surahs_index.json (all 114 Surahs metadata)
  - data/surahs/001.json..114.json (authoritative quran-simple Arabic + Saheeh EN)

Zero hallucinated text or counts. Run:
  python3 games/build_guess_bank.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GRAPH_PATH = ROOT / "graph_data.js"
INDEX_PATH = ROOT / "data" / "surahs_index.json"
SURAHS_DIR = ROOT / "data" / "surahs"
OUT_PATH = ROOT / "data" / "guess_bank.json"

POINTS_SCALE = [50, 40, 30, 20, 10]

# Arabic diacritics / tatweel removal for clean matching & unvocalized keywords
DIACRITICS_RE = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")

AR_STOPWORDS = {
    "في", "من", "على", "إلى", "الى", "عن", "مع", "هو", "هي", "هم", "هن", "أنا", "نحن",
    "أنت", "أنتم", "هذا", "هذه", "ذلك", "تلك", "الذي", "التي", "الذين", "ما", "لا", "لم",
    "لن", "إن", "ان", "أن", "كان", "كانت", "كانوا", "يكون", "قد", "ثم", "أو", "او", "بل",
    "كل", "بعض", "غير", "عند", "بين", "إلا", "الا", "يا", "أيها", "رب", "ربي", "الله",
    "لله", "بالله", "قال", "قالوا", "قل", "ولا", "وما", "ولا", "وإن", "فإن", "لهم", "لكم",
    "لنا", "بهم", "بكم", "بنا", "منهم", "منكم", "منا", "عليهم", "عليكم", "علينا", "فيه",
    "فيها", "فيهم", "منه", "منها", "إليه", "إليها", "إليهم", "عليه", "عليها", "أنه", "إنها",
    "إنه", "وهم", "وهو", "وهي", "إذا", "اذا", "حتى", "لمن", "بما", "عما", "فلا", "وقد",
    "ولم", "ولن", "والله", "فإذا", "ولقد", "أم", "هل", "كيف", "لو", "إذ", "اذ", "كلا",
}

# Known English/transliteration variants for redacting prophet names in early hints
PROPHET_ALIASES = {
    "t-adam": ["Adam", "آدم"],
    "t-idris": ["Idris", "إدريس", "ادريس"],
    "t-nuh": ["Nuh", "Noah", "نوح"],
    "t-hud": ["Hud", "هود"],
    "t-salih": ["Salih", "Saleh", "صالح"],
    "t-ibrahim": ["Ibrahim", "Abraham", "إبراهيم", "ابراهيم"],
    "t-lut": ["Lut", "Lot", "لوط"],
    "t-ismail": ["Ismail", "Ishmael", "إسماعيل", "اسماعيل"],
    "t-ishaq": ["Ishaq", "Isaac", "إسحاق", "اسحاق", "إسحق"],
    "t-yaqub": ["Yaqub", "Jacob", "يعقوب"],
    "t-yusuf": ["Yusuf", "Joseph", "يوسف"],
    "t-ayyub": ["Ayyub", "Job", "أيوب", "ايوب"],
    "t-shuayb": ["Shu'ayb", "Shuayb", "Shuaib", "شعيب"],
    "t-musa": ["Musa", "Moses", "موسى", "موسي"],
    "t-harun": ["Harun", "Aaron", "هارون"],
    "t-dhulkifl": ["Dhul-Kifl", "Dhul Kifl", "ذو الكفل", "ذا الكفل"],
    "t-dawud": ["Dawud", "David", "داود", "داوود"],
    "t-sulaiman": ["Sulaiman", "Solomon", "سليمان"],
    "t-ilyas": ["Ilyas", "Elijah", "إلياس", "الياس", "إلياسين"],
    "t-alyasa": ["Al-Yasa", "Elisha", "اليسع"],
    "t-yunus": ["Yunus", "Jonah", "Jonas", "يونس"],
    "t-zakariya": ["Zakariya", "Zechariah", "زكريا"],
    "t-yahya": ["Yahya", "John", "يحيى", "يحيي"],
    "t-isa": ["Isa", "Jesus", "عيسى", "عيسي"],
    "t-muhammad": ["Muhammad", "Mohammed", "محمد", "أحمد"],
}

# Clean Arabic meanings for surahs (for bilingual Hint display).
# Derived strictly from standard Arabic titles matching data/surahs_index.json names.
# Note: when shown as a hint, we keep Arabic surah name *masked* and use safe meaning/metadata.
REVELATION_AR = {"Makkan": "مكية", "Madinan": "مدنية"}

MUQATTAAT_WORDS = {
    "الم", "المص", "الر", "المر", "كهيعص", "طه", "طسم", "طس", "يس", "ص", "حم", "عسق", "ق", "ن"
}


def strip_diacritics(s: str) -> str:
    s = DIACRITICS_RE.sub("", s)
    s = s.replace("ٱ", "ا").replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ى", "ي")
    return s


def strip_diacritics_keep_hamza(s: str) -> str:
    return DIACRITICS_RE.sub("", s).replace("ٱ", "ا").strip()


def to_ar_digits(value: int | str) -> str:
    return str(value).translate(str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩"))


def clean_surah_name_ar(name_ar: str) -> str:
    # Remove "سُورَةُ " prefix for bare Arabic name checks
    return re.sub(r"^سُورَةُ\s+", "", name_ar).strip()


def load_graph() -> dict:
    txt = GRAPH_PATH.read_text(encoding="utf-8")
    m = re.search(r"window\.QURAN_GRAPH\s*=\s*(\{.*\})\s*;", txt, re.S)
    if not m:
        raise ValueError("Could not parse window.QURAN_GRAPH from graph_data.js")
    return json.loads(m.group(1))


def load_surahs():
    idx = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    surahs_meta = {s["number"]: s for s in idx["surahs"]}
    surahs_full = {}
    for num in range(1, 115):
        p = SURAHS_DIR / f"{num:03d}.json"
        surahs_full[num] = json.loads(p.read_text(encoding="utf-8"))
    return idx["meta"], surahs_meta, surahs_full


def mask_aliases(text: str, aliases: list[str], placeholder: str = "_____") -> str:
    if not text:
        return ""
    out = text
    # Sort longest first so "Dhul-Kifl" matches before partial tokens
    for alias in sorted(aliases, key=len, reverse=True):
        if re.search(r"[A-Za-z]", alias):
            out = re.sub(rf"\b{re.escape(alias)}(?:'s|s)?\b", placeholder, out, flags=re.IGNORECASE)
        else:
            # Arabic: consume any trailing diacritics/tatweel too so no orphaned haraka remains
            chars = [re.escape(ch) for ch in alias]
            ar_pat = r"(?:[\u064B-\u065F\u0670\u0640]*)".join(chars) + r"[\u064B-\u065F\u0670\u0640]*"
            out = re.sub(ar_pat, placeholder, out)
    return out


def strip_prophet_honorific_en(title_en: str) -> str:
    return re.sub(r"\s*\((?:AS|ﷺ)\)\s*$", "", title_en).strip()


def strip_prophet_honorific_ar(title_ar: str) -> str:
    return re.sub(r"\s*(?:عليه السلام|ﷺ)\s*$", "", title_ar).strip()


def extract_keywords_ar(ar_text: str, max_words: int = 3) -> list[str]:
    tokens = re.split(r"\s+", ar_text)
    picked = []
    seen = set()
    for tok in tokens:
        clean_tok = re.sub(r"[^\u0621-\u064A\u0671\u064B-\u065F\u0670]", "", tok)
        base = strip_diacritics_keep_hamza(clean_tok)
        norm = strip_diacritics(clean_tok)
        if len(base) < 4:
            continue
        if norm in AR_STOPWORDS or base in AR_STOPWORDS:
            continue
        if len(norm) > 2 and norm[0] in ("و", "ف") and norm[1:] in AR_STOPWORDS:
            continue
        if norm in seen:
            continue
        seen.add(norm)
        picked.append(base)
        if len(picked) >= max_words:
            break
    return picked


def band_label(num: int) -> tuple[str, str]:
    if num <= 10:
        return "Surah #1–10 (Opening section)", "السور من ١ إلى ١٠ (أوائل المصحف)"
    if num <= 25:
        return "Surah #11–25 (Early section)", "السور من ١١ إلى ٢٥"
    if num <= 50:
        return "Surah #26–50 (Middle section)", "السور من ٢٦ إلى ٥٠"
    if num <= 77:
        return "Surah #51–77 (Later section)", "السور من ٥١ إلى ٧٧"
    return "Surah #78–114 (Juz' Amma)", "السور من ٧٨ إلى ١١٤ (جزء عمّ)"


def length_label(ayah_count: int) -> tuple[str, str]:
    if ayah_count <= 15:
        return "Very short surah", "سورة قصيرة جداً"
    if ayah_count <= 40:
        return "Short surah", "سورة قصيرة"
    if ayah_count <= 100:
        return "Medium-length surah", "سورة متوسطة الطول"
    return "Long surah", "سورة طويلة"


def is_translit_same_as_meaning(name_en: str, meaning_en: str) -> bool:
    a = re.sub(r"[^a-z]", "", name_en.lower())
    b = re.sub(r"[^a-z]", "", meaning_en.lower())
    return a == b or (len(b) > 0 and b in a) or (len(a) > 0 and a in b)


def first_words(text: str, ratio: float = 0.52, min_words: int = 3) -> str:
    words = text.split()
    if len(words) <= min_words:
        return text
    take = max(min_words, int(round(len(words) * ratio)))
    take = min(take, len(words) - 1)
    return " ".join(words[:take]) + " …"


def build_prophets(graph: dict, surahs_meta: dict, surahs_full: dict) -> list[dict]:
    nodes = {n["id"]: n for n in graph["nodes"]}
    prophets = sorted(
        [n for n in graph["nodes"] if n.get("isProphet")],
        key=lambda x: x.get("prophetOrder", 99),
    )
    entries = []
    for p in prophets:
        pid = p["id"]
        order = int(p["prophetOrder"])
        name_en_bare = strip_prophet_honorific_en(p["title_en"])
        name_ar_bare = strip_prophet_honorific_ar(p["title_ar"])
        aliases = PROPHET_ALIASES.get(pid, [name_en_bare, name_ar_bare])

        # Linked anchor passage
        passage = None
        for e in graph["edges"]:
            other = e["to"] if e["from"] == pid else (e["from"] if e["to"] == pid else None)
            if other and nodes.get(other, {}).get("type") == "passage":
                passage = nodes[other]
                break
        if not passage:
            raise ValueError(f"Prophet {pid} has no linked anchor passage in graph_data.js")

        s_num = int(passage["surah"])
        a_num = int(passage["ayah"])
        s_meta = surahs_meta[s_num]
        s_full = surahs_full[s_num]
        ayah_obj = s_full["ayat"][a_num - 1]
        assert ayah_obj["n"] == a_num

        rev_en = s_meta["revelation"]
        rev_ar = REVELATION_AR[rev_en]

        # Mask surah name if it contains the prophet's name
        surah_name_masked_en = mask_aliases(s_meta["name_en"], aliases, "[named surah]")
        surah_name_masked_ar = mask_aliases(clean_surah_name_ar(s_meta["name_ar"]), aliases, "[سورة باسمه]")

        # Safe masked note / history for Hint 2 & Hint 3
        raw_hook = passage.get("video_hook", "")
        masked_hook = mask_aliases(raw_hook, aliases, "this prophet")
        learner_note = passage.get("scholars", [{}])[0].get("note", "")
        masked_note_en = mask_aliases(learner_note, aliases, "this prophet")
        if not masked_note_en:
            masked_note_en = masked_hook

        raw_hist_ar = passage.get("history_ar", "")
        masked_hist_ar = mask_aliases(raw_hist_ar, aliases, "هذا النبي")
        # Shorten Arabic history to first clause if long
        if len(masked_hist_ar) > 130:
            cut = masked_hist_ar.split("،")[0]
            if len(cut) >= 35:
                masked_hist_ar = cut + "…"

        # Masked ayah text for Hint 4
        masked_ayah_ar = mask_aliases(ayah_obj["ar"], aliases, "____")
        masked_ayah_en = mask_aliases(ayah_obj["en"], aliases, "_____")
        # Truncate very long ayat in Hint 4 preview
        if len(masked_ayah_en) > 170:
            masked_ayah_en = masked_ayah_en[:165].rsplit(" ", 1)[0] + " …"

        # Hint 5: First letter & length + anchor passage title (masked)
        en_letters_only = re.sub(r"[^A-Za-z]", "", name_en_bare)
        ar_letters_only = re.sub(r"[^\u0621-\u064A]", "", strip_diacritics_keep_hamza(name_ar_bare))
        masked_title_en = mask_aliases(passage["title_en"], aliases, "_____")
        masked_title_ar = mask_aliases(passage["title_ar"], aliases, "_____")

        hints = [
            {
                "level": 1,
                "pts": POINTS_SCALE[0],
                "label_en": "Chronology & Surah Type",
                "label_ar": "الترتيب الزمني ونوع السورة",
                "text_en": f"Prophet #{order} of 25 named in the Quran. Anchor ayah is in a {rev_en} surah ({s_meta['ayah_count']} ayat).",
                "text_ar": f"النبي رقم {to_ar_digits(order)} من بين ٢٥ نبياً مذكورين في القرآن الكريم. آيته المحورية في سورة {rev_ar} ({to_ar_digits(s_meta['ayah_count'])} آية).",
            },
            {
                "level": 2,
                "pts": POINTS_SCALE[1],
                "label_en": "Core Lesson & Theme",
                "label_ar": "الدرس والقيمة المحورية",
                "text_en": f"Core lesson: {p['sub_en']}.",
                "text_ar": f"الدرس المحوري: {p['sub_ar']}.",
            },
            {
                "level": 3,
                "pts": POINTS_SCALE[2],
                "label_en": "Story Clue & Reference",
                "label_ar": "إشارة من القصة والمرجع",
                "text_en": f"Surah #{s_num} ({surah_name_masked_en}), Ayah {a_num}. Clue: {masked_note_en}",
                "text_ar": f"سورة رقم {to_ar_digits(s_num)} ({surah_name_masked_ar})، الآية {to_ar_digits(a_num)}. تلميح: {masked_hist_ar or p['sub_ar']}",
            },
            {
                "level": 4,
                "pts": POINTS_SCALE[3],
                "label_en": "Anchor Ayah Excerpt",
                "label_ar": "مقتطف من الآية المحورية",
                "text_en": f"\"{masked_ayah_en}\"",
                "text_ar": masked_ayah_ar,
                "is_arabic_ayah": True,
            },
            {
                "level": 5,
                "pts": POINTS_SCALE[4],
                "label_en": "Letters & Passage Title",
                "label_ar": "الحرف الأول وعنوان الموقف",
                "text_en": f"Starts with \"{name_en_bare[0]}\" ({len(en_letters_only)} letters) • Passage: \"{masked_title_en}\".",
                "text_ar": f"يبدأ بحرف \"{ar_letters_only[0]}\" ({to_ar_digits(len(ar_letters_only))} أحرف) • عنوان الموقف: \"{masked_title_ar}\".",
            },
        ]

        entries.append({
            "id": f"prophet-{pid}",
            "category": "prophets",
            "difficulty": 1 if order in (1, 3, 6, 11, 14, 18, 21, 24, 25) else (2 if order in (8, 9, 10, 12, 15, 17, 22, 23) else 3),
            "answer_en": p["title_en"],
            "answer_ar": p["title_ar"],
            "subtitle_en": f"Prophet #{order} of 25 • {p['sub_en']}",
            "subtitle_ar": f"النبي رقم {to_ar_digits(order)} من ٢٥ • {p['sub_ar']}",
            "anchor_ref": passage["ref"],
            "anchor_ar": ayah_obj["ar"],
            "anchor_en": ayah_obj["en"],
            "extra_en": passage.get("history_en", ""),
            "extra_ar": passage.get("history_ar", ""),
            "surah": s_num,
            "ayah": a_num,
            "link": f"#surah={s_num}&ayah={a_num}",
            "hints": hints,
        })
    return entries


def build_surahs(surahs_meta: dict, surahs_full: dict) -> list[dict]:
    entries = []
    for num in range(1, 115):
        s_meta = surahs_meta[num]
        s_full = surahs_full[num]
        rev_en = s_meta["revelation"]
        rev_ar = REVELATION_AR[rev_en]
        count = int(s_meta["ayah_count"])
        name_en = s_meta["name_en"]
        name_ar = s_meta["name_ar"]
        bare_ar = clean_surah_name_ar(name_ar)
        meaning_en = s_meta["meaning_en"]
        has_basmala = bool(s_full.get("has_basmala", True))

        band_en, band_ar = band_label(num)
        len_en, len_ar = length_label(count)

        # Pick an opening ayah that isn't solely Muqatta'at (or Basmala in Al-Fatiha)
        a1 = s_full["ayat"][0]
        a1_stripped = strip_diacritics_keep_hamza(a1["ar"]).replace(" ", "")
        if num == 1 and len(s_full["ayat"]) > 1:
            preview_ayah = s_full["ayat"][1]
            preview_label_en = "Ayah 2 (right after the Basmala)"
            preview_label_ar = "الآية ٢ (بعد البسملة)"
        elif a1_stripped in MUQATTAAT_WORDS and len(s_full["ayat"]) > 1:
            preview_ayah = s_full["ayat"][1]
            preview_label_en = f"Ayah 2 (Ayah 1 is opening letters, {len(s_full['ayat'][0]['ar'].split())} word)"
            preview_label_ar = "الآية ٢ (الآية ١ حروف مقطعة)"
        else:
            preview_ayah = a1
            preview_label_en = "Opening ayah (Ayah 1)"
            preview_label_ar = "الآية الأولى"

        # Word count of opening ayah
        wc = len(a1["ar"].split())
        basmala_note_en = " Does NOT begin with Basmala." if not has_basmala and num == 9 else ""
        basmala_note_ar = " لا تبدأ بالبسملة." if not has_basmala and num == 9 else ""

        # Hint 2: Safe meaning (avoid spoiling if meaning == name)
        if is_translit_same_as_meaning(name_en, meaning_en):
            h2_en = f"{band_en}. Its English name shares a proper name/letter from the Quran. Opening ayah has {wc} word(s)."
            h2_ar = f"{band_ar}. عدد كلمات الآية الأولى: {to_ar_digits(wc)} كلمة."
        else:
            h2_en = f"{band_en}. English meaning: \"{meaning_en}\"."
            h2_ar = f"{band_ar}. المعنى بالإنجليزية: \"{meaning_en}\"."

        # Truncate long opening ayat cleanly
        open_en = preview_ayah["en"]
        if len(open_en) > 165:
            open_en = open_en[:160].rsplit(" ", 1)[0] + " …"
        open_ar = preview_ayah["ar"]
        if len(open_ar) > 180:
            open_ar = open_ar[:175].rsplit(" ", 1)[0] + " …"

        # Neighbors for Hint 5
        if num == 1:
            nb_en = f"First surah in the Mushaf; followed by Surah #2 ({surahs_meta[2]['name_en']})."
            nb_ar = f"أول سورة في المصحف؛ تليها سورة رقم ٢ ({clean_surah_name_ar(surahs_meta[2]['name_ar'])})."
        elif num == 114:
            nb_en = f"Last surah in the Mushaf; follows Surah #113 ({surahs_meta[113]['name_en']})."
            nb_ar = f"آخر سورة في المصحف؛ تسبقها سورة رقم ١١٣ ({clean_surah_name_ar(surahs_meta[113]['name_ar'])})."
        else:
            nb_en = f"Between Surah #{num-1} ({surahs_meta[num-1]['name_en']}) and Surah #{num+1} ({surahs_meta[num+1]['name_en']})."
            nb_ar = f"بين سورة رقم {to_ar_digits(num-1)} ({clean_surah_name_ar(surahs_meta[num-1]['name_ar'])}) وسورة رقم {to_ar_digits(num+1)} ({clean_surah_name_ar(surahs_meta[num+1]['name_ar'])})."

        # First letter hint: show prefix + meaningful first letter (e.g. "Al-F…" instead of just "Al…")
        if "-" in name_en and len(name_en.split("-", 1)[0]) <= 3:
            prefix, rest = name_en.split("-", 1)
            en_prefix_hint = f"{prefix}-{rest[0]}…"
        else:
            en_prefix_hint = f"{name_en[0]}…"

        bare_ar_clean = strip_diacritics_keep_hamza(bare_ar)
        if bare_ar_clean.startswith("ال") and len(bare_ar_clean) > 2:
            first_ar_hint = bare_ar_clean[:3]
        else:
            first_ar_hint = bare_ar_clean[0] if bare_ar_clean else bare_ar[0]

        hints = [
            {
                "level": 1,
                "pts": POINTS_SCALE[0],
                "label_en": "Revelation & Length",
                "label_ar": "نوع الوحي وعدد الآيات",
                "text_en": f"{rev_en} surah • {count} ayat ({len_en}).{basmala_note_en}",
                "text_ar": f"سورة {rev_ar} • {to_ar_digits(count)} آية ({len_ar}).{basmala_note_ar}",
            },
            {
                "level": 2,
                "pts": POINTS_SCALE[1],
                "label_en": "Section & Meaning",
                "label_ar": "الموضع والمعنى",
                "text_en": h2_en,
                "text_ar": h2_ar,
            },
            {
                "level": 3,
                "pts": POINTS_SCALE[2],
                "label_en": preview_label_en,
                "label_ar": preview_label_ar,
                "text_en": f"\"{open_en}\"",
                "text_ar": open_ar,
                "is_arabic_ayah": True,
            },
            {
                "level": 4,
                "pts": POINTS_SCALE[3],
                "label_en": "Mushaf Number & Translation",
                "label_ar": "رقم السورة في المصحف",
                "text_en": f"Surah #{num} of 114. Opening ayah means: \"{open_en}\"",
                "text_ar": f"السورة رقم {to_ar_digits(num)} من ١١٤. {preview_label_ar}: {first_words(open_ar, 0.65, 2)}",
            },
            {
                "level": 5,
                "pts": POINTS_SCALE[4],
                "label_en": "First Letter & Neighbors",
                "label_ar": "الحرف الأول والسور المجاورة",
                "text_en": f"Starts with \"{en_prefix_hint}\" ({len(name_en.replace('-', '').replace(' ', ''))} chars) • {nb_en}",
                "text_ar": f"تبدأ بـ \"{first_ar_hint}…\" • {nb_ar}",
            },
        ]

        # Difficulty buckets
        if num in (1, 2, 12, 18, 19, 36, 55, 67, 78, 93, 94, 95, 96, 97, 99, 102, 103, 105, 108, 109, 110, 112, 113, 114):
            diff = 1
        elif num <= 40 or num >= 78:
            diff = 2
        else:
            diff = 3

        entries.append({
            "id": f"surah-{num:03d}",
            "category": "surahs",
            "difficulty": diff,
            "answer_en": f"Surah {name_en} (#{num})",
            "answer_ar": f"{name_ar} ({to_ar_digits(num)})",
            "subtitle_en": f"{meaning_en} • {rev_en} • {count} ayat",
            "subtitle_ar": f"{rev_ar} • {to_ar_digits(count)} آية • المعنى: {meaning_en}",
            "anchor_ref": f"{name_en} {num}:1",
            "anchor_ar": preview_ayah["ar"],
            "anchor_en": preview_ayah["en"],
            "extra_en": f"Surah #{num} of 114 — {name_en} (\"{meaning_en}\"), {rev_en}, {count} ayat.",
            "extra_ar": f"السورة رقم {to_ar_digits(num)} من ١١٤ — {name_ar}، {rev_ar}، {to_ar_digits(count)} آية.",
            "surah": num,
            "ayah": preview_ayah["n"],
            "link": f"#surah={num}&ayah={preview_ayah['n']}",
            "hints": hints,
        })
    return entries


def build_ayat(graph: dict, surahs_meta: dict, surahs_full: dict) -> list[dict]:
    nodes = {n["id"]: n for n in graph["nodes"]}
    passages = [n for n in graph["nodes"] if n.get("type") == "passage"]
    entries = []

    for psg in passages:
        psg_id = psg["id"]
        s_num = int(psg["surah"])
        a_num = int(psg["ayah"])
        s_meta = surahs_meta[s_num]
        s_full = surahs_full[s_num]
        ayah_obj = s_full["ayat"][a_num - 1]
        assert ayah_obj["n"] == a_num

        rev_en = s_meta["revelation"]
        rev_ar = REVELATION_AR[rev_en]

        # Linked topic / prophet
        linked_topics = []
        for e in graph["edges"]:
            other = e["to"] if e["from"] == psg_id else (e["from"] if e["to"] == psg_id else None)
            if other and nodes.get(other, {}).get("type") == "topic":
                linked_topics.append(nodes[other])
        topic_en = ", ".join(t["title_en"] for t in linked_topics) if linked_topics else "Quranic wisdom"
        topic_ar = "، ".join(t["title_ar"] for t in linked_topics) if linked_topics else "حكمة قرآنية"

        learner_note = psg.get("scholars", [{}])[0].get("note", "")
        video_hook = psg.get("video_hook", "")
        history_ar = psg.get("history_ar", "")
        history_en = psg.get("history_en", "")
        keywords_ar = extract_keywords_ar(ayah_obj["ar"], max_words=3)
        kw_str_ar = " • ".join(keywords_ar) if keywords_ar else first_words(strip_diacritics_keep_hamza(ayah_obj["ar"]), 0.35, 2)

        # Split English & Arabic halves for Hint 4 and Hint 5
        en_first_half = first_words(ayah_obj["en"], 0.50, 4)
        ar_first_half = first_words(ayah_obj["ar"], 0.52, 3)

        hints = [
            {
                "level": 1,
                "pts": POINTS_SCALE[0],
                "label_en": "Surah Type & Theme",
                "label_ar": "نوع السورة والموضوع",
                "text_en": f"Found in a {rev_en} surah ({s_meta['ayah_count']} ayat). Connected to: {topic_en}.",
                "text_ar": f"آية في سورة {rev_ar} ({to_ar_digits(s_meta['ayah_count'])} آية). مرتبطة بـ: {topic_ar}.",
            },
            {
                "level": 2,
                "pts": POINTS_SCALE[1],
                "label_en": "Learner Reflection",
                "label_ar": "تأمل وفائدة",
                "text_en": learner_note or video_hook,
                "text_ar": history_ar or topic_ar,
            },
            {
                "level": 3,
                "pts": POINTS_SCALE[2],
                "label_en": "Story Hook & Keywords",
                "label_ar": "كلمات مفتاحية من الآية",
                "text_en": f"{video_hook} Keywords: {kw_str_ar}".strip(),
                "text_ar": f"كلمات مفتاحية من الآية: {kw_str_ar}",
            },
            {
                "level": 4,
                "pts": POINTS_SCALE[3],
                "label_en": "Exact Surah & Ayah Number",
                "label_ar": "اسم السورة ورقم الآية",
                "text_en": f"Reference: {s_meta['name_en']} {s_num}:{a_num} — begins: \"{en_first_half}\"",
                "text_ar": f"المرجع: {s_meta['name_ar']} ({to_ar_digits(s_num)}:{to_ar_digits(a_num)})",
            },
            {
                "level": 5,
                "pts": POINTS_SCALE[4],
                "label_en": "Opening Half of the Ayah",
                "label_ar": "بداية الآية الكريمة",
                "text_en": f"Complete the verse: \"{en_first_half}\" — \"{psg['title_en']}\"",
                "text_ar": ar_first_half,
                "is_arabic_ayah": True,
            },
        ]

        entries.append({
            "id": f"ayah-{s_num}-{a_num}",
            "category": "ayat",
            "difficulty": 2,
            "answer_en": f"{psg['title_en']} ({s_meta['name_en']} {s_num}:{a_num})",
            "answer_ar": f"{psg['title_ar']} ({clean_surah_name_ar(s_meta['name_ar'])} {to_ar_digits(s_num)}:{to_ar_digits(a_num)})",
            "subtitle_en": f"{rev_en} • {topic_en}",
            "subtitle_ar": f"{rev_ar} • {topic_ar}",
            "anchor_ref": psg["ref"],
            "anchor_ar": ayah_obj["ar"],
            "anchor_en": ayah_obj["en"],
            "extra_en": history_en or learner_note,
            "extra_ar": history_ar,
            "surah": s_num,
            "ayah": a_num,
            "link": f"#surah={s_num}&ayah={a_num}",
            "hints": hints,
        })
    return entries


def validate(entries: list[dict]) -> None:
    ids = set()
    for e in entries:
        assert e["id"] not in ids, f"Duplicate id: {e['id']}"
        ids.add(e["id"])
        assert e["answer_en"].strip(), f"Empty answer_en: {e['id']}"
        assert e["answer_ar"].strip(), f"Empty answer_ar: {e['id']}"
        assert e["anchor_ar"].strip(), f"Empty anchor_ar: {e['id']}"
        assert e["anchor_en"].strip(), f"Empty anchor_en: {e['id']}"
        assert 1 <= e["surah"] <= 114, f"Bad surah: {e['id']}"
        assert e["ayah"] >= 1, f"Bad ayah: {e['id']}"
        assert len(e["hints"]) == 5, f"Expected 5 hints for {e['id']}, got {len(e['hints'])}"
        for i, h in enumerate(e["hints"]):
            assert h["pts"] == POINTS_SCALE[i], f"Bad pts scale on {e['id']}"
            assert h["text_en"].strip(), f"Empty hint text_en on {e['id']} #{i+1}"
            assert h["text_ar"].strip(), f"Empty hint text_ar on {e['id']} #{i+1}"
            assert h["label_en"].strip() and h["label_ar"].strip(), f"Empty hint label on {e['id']} #{i+1}"


def main() -> None:
    graph = load_graph()
    idx_meta, surahs_meta, surahs_full = load_surahs()

    prophets = build_prophets(graph, surahs_meta, surahs_full)
    surahs = build_surahs(surahs_meta, surahs_full)
    ayat = build_ayat(graph, surahs_meta, surahs_full)

    all_entries = prophets + surahs + ayat
    validate(all_entries)

    payload = {
        "meta": {
            "total": len(all_entries),
            "counts": {
                "prophets": len(prophets),
                "surahs": len(surahs),
                "ayat": len(ayat),
            },
            "points_scale": POINTS_SCALE,
            "sources": {
                "arabic_src": idx_meta.get("arabic_src", "Tanzil quran-simple via AlQuran Cloud"),
                "translation_src": idx_meta.get("translation_src", "Saheeh International"),
                "graph_src": "graph_data.js",
            },
        },
        "entries": all_entries,
    }

    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {OUT_PATH}")
    print(f"Total entries: {len(all_entries)} (prophets={len(prophets)}, surahs={len(surahs)}, ayat={len(ayat)})")


if __name__ == "__main__":
    main()
