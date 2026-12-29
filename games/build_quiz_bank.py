#!/usr/bin/env python3
"""Build data/quiz_bank.json — 1,000+ verified, zero-hallucination bilingual (EN+AR)
Quran quiz questions generated strictly from:
  - data/surahs_index.json
  - data/surahs/001.json .. 114.json
  - graph_data.js

Normalization rule for Level 5 exact token counts (100% reproducible):
  Strip Arabic diacritics/tatweel/quranic marks:
    [\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]
  Normalize alif variants:
    \\u0671, أ, إ, آ  ->  ا
  Split on whitespace; exact token match.
  Every Level 5 question explicitly labels this rule so counts are verifiable.

Usage:
  python3 games/build_quiz_bank.py
"""

from __future__ import annotations

import json
import random
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX_JSON = ROOT / "data" / "surahs_index.json"
SURAHS_DIR = ROOT / "data" / "surahs"
GRAPH_JS = ROOT / "graph_data.js"
OUT_JSON = ROOT / "data" / "quiz_bank.json"

RNG = random.Random(20250101)  # deterministic for reproducible builds

DIACRITICS_RE = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")
WS_RE = re.compile(r"\s+")
SURAH_PREFIX_RE = re.compile(r"^سُورَةُ\s+")


def normalize_ar(text: str) -> str:
    s = DIACRITICS_RE.sub("", text)
    s = s.replace("\u0671", "ا").replace("أ", "ا").replace("إ", "ا").replace("آ", "ا")
    return s


def short_ar_name(name_ar: str) -> str:
    return SURAH_PREFIX_RE.sub("", name_ar.strip()).strip()


def load_graph() -> dict:
    raw = GRAPH_JS.read_text(encoding="utf-8")
    idx = raw.index("window.QURAN_GRAPH = ") + len("window.QURAN_GRAPH = ")
    body = raw[idx:].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


def make_unique_options(correct_en: str, correct_ar: str, pool: list[tuple[str, str]], count: int = 4):
    """Build `count` unique (en, ar) options containing the correct pair, shuffled."""
    seen_en = {correct_en}
    seen_ar = {correct_ar}
    distractors: list[tuple[str, str]] = []
    candidates = pool[:]
    RNG.shuffle(candidates)
    for en, ar in candidates:
        if not en or not ar:
            continue
        if en in seen_en or ar in seen_ar:
            continue
        seen_en.add(en)
        seen_ar.add(ar)
        distractors.append((en, ar))
        if len(distractors) == count - 1:
            break
    if len(distractors) < count - 1:
        return None
    opts = [(correct_en, correct_ar)] + distractors
    RNG.shuffle(opts)
    ans_idx = next(i for i, o in enumerate(opts) if o[0] == correct_en and o[1] == correct_ar)
    return [o[0] for o in opts], [o[1] for o in opts], ans_idx


def numeric_distractors(val: int, lo: int, hi: int, count: int = 3) -> list[int]:
    """Generate plausible distinct integer distractors near `val`."""
    candidates = set()
    # Try close offsets scaled to magnitude
    span = max(3, int(val * 0.45))
    offsets = list(range(-span, span + 1))
    RNG.shuffle(offsets)
    for d in offsets:
        if d == 0:
            continue
        c = val + d
        if lo <= c <= hi and c != val:
            candidates.add(c)
        if len(candidates) >= count * 3:
            break
    # Fallback wider scan
    for step in range(1, max(hi - lo, 20) + 1):
        if len(candidates) >= count:
            break
        if val + step <= hi:
            candidates.add(val + step)
        if val - step >= lo:
            candidates.add(val - step)
    picked = sorted(RNG.sample(list(candidates), count))
    return picked


def truncate_words(text: str, max_words: int = 18) -> str:
    words = text.split()
    if len(words) <= max_words:
        return text
    return " ".join(words[:max_words]) + "…"


# Curated Arabic tokens for Level 5 exact token counts (all verified > 0 against quran-simple).
WORD_LIST: list[tuple[str, str, str]] = [
    ("الله", "Allah", "لفظ الجلالة «الله»"),
    ("رب", "Lord (rabb)", "«رب»"),
    ("الجنة", "Paradise (al-jannah)", "«الجنة»"),
    ("النار", "the Fire (an-nar)", "«النار»"),
    ("الصلاة", "the prayer (as-salah)", "«الصلاة»"),
    ("الزكاة", "the zakah (az-zakah)", "«الزكاة»"),
    ("الرحمن", "the Entirely Merciful (ar-Rahman)", "«الرحمن»"),
    ("الرحمة", "the mercy (ar-rahmah)", "«الرحمة»"),
    ("رحمة", "mercy (rahmah)", "«رحمة»"),
    ("صبروا", "they were patient (sabaru)", "«صبروا»"),
    ("فاصبر", "so be patient (fasbir)", "«فاصبر»"),
    ("تشكرون", "you are grateful (tashkurun)", "«تشكرون»"),
    ("موسى", "Musa (Moses)", "«موسى»"),
    ("إبراهيم", "Ibrahim (Abraham)", "«إبراهيم»"),
    ("نوح", "Nuh (Noah)", "«نوح»"),
    ("عيسى", "Isa (Jesus)", "«عيسى»"),
    ("يوسف", "Yusuf (Joseph)", "«يوسف»"),
    ("محمد", "Muhammad", "«محمد»"),
    ("آدم", "Adam", "«آدم»"),
    ("فرعون", "Pharaoh (Fir'awn)", "«فرعون»"),
    ("داوود", "Dawud (David, spelled داوود in quran-simple)", "«داوود»"),
    ("سليمان", "Sulaiman (Solomon)", "«سليمان»"),
    ("هارون", "Harun (Aaron)", "«هارون»"),
    ("إسماعيل", "Ismail (Ishmael)", "«إسماعيل»"),
    ("إسحاق", "Ishaq (Isaac)", "«إسحاق»"),
    ("يعقوب", "Yaqub (Jacob)", "«يعقوب»"),
    ("يونس", "Yunus (Jonah)", "«يونس»"),
    ("زكريا", "Zakariya (Zechariah)", "«زكريا»"),
    ("يحيى", "Yahya (John)", "«يحيى»"),
    ("لوط", "Lut (Lot)", "«لوط»"),
    ("هود", "Hud", "«هود»"),
    ("صالح", "Salih", "«صالح»"),
    ("شعيب", "Shu'ayb", "«شعيب»"),
    ("أيوب", "Ayyub (Job)", "«أيوب»"),
    ("مريم", "Maryam (Mary)", "«مريم»"),
    ("القرآن", "the Quran (al-qur'an)", "«القرآن»"),
    ("الكتاب", "the Book (al-kitab)", "«الكتاب»"),
    ("الرسول", "the Messenger (ar-rasul)", "«الرسول»"),
    ("النبي", "the Prophet (an-nabi)", "«النبي»"),
    ("الدنيا", "the worldly life (ad-dunya)", "«الدنيا»"),
    ("الآخرة", "the Hereafter (al-akhirah)", "«الآخرة»"),
    ("الليل", "the night (al-layl)", "«الليل»"),
    ("النهار", "the day (an-nahar)", "«النهار»"),
    ("الشمس", "the sun (ash-shams)", "«الشمس»"),
    ("القمر", "the moon (al-qamar)", "«القمر»"),
    ("السماء", "the sky/heaven (as-sama')", "«السماء»"),
    ("الأرض", "the earth (al-ard)", "«الأرض»"),
    ("الماء", "the water (al-ma')", "«الماء»"),
    ("الموت", "death (al-mawt)", "«الموت»"),
    ("الحياة", "life (al-hayah)", "«الحياة»"),
    ("الملائكة", "the angels (al-mala'ikah)", "«الملائكة»"),
    ("الشيطان", "Satan (ash-shaytan)", "«الشيطان»"),
    ("الحق", "the truth (al-haqq)", "«الحق»"),
    ("الباطل", "falsehood (al-batil)", "«الباطل»"),
    ("الإيمان", "faith (al-iman)", "«الإيمان»"),
    ("الكفر", "disbelief (al-kufr)", "«الكفر»"),
    ("التقوى", "piety (at-taqwa)", "«التقوى»"),
    ("الهدى", "guidance (al-huda)", "«الهدى»"),
    ("النور", "the light (an-nur)", "«النور»"),
    ("الظلمات", "the darknesses (az-zulumat)", "«الظلمات»"),
    ("الجبال", "the mountains (al-jibal)", "«الجبال»"),
    ("البحر", "the sea (al-bahr)", "«البحر»"),
    ("اليوم", "the day (al-yawm)", "«اليوم»"),
    ("الشهر", "the month (ash-shahr)", "«الشهر»"),
    ("الحساب", "the reckoning (al-hisab)", "«الحساب»"),
    ("العلم", "knowledge (al-ilm)", "«العلم»"),
]


def main() -> int:
    idx_data = json.loads(INDEX_JSON.read_text(encoding="utf-8"))
    surahs_meta: list[dict] = idx_data["surahs"]
    graph = load_graph()

    surahs_full: dict[int, dict] = {}
    for m in surahs_meta:
        num = m["number"]
        sdata = json.loads((SURAHS_DIR / f"{num:03d}.json").read_text(encoding="utf-8"))
        surahs_full[num] = sdata

    prophets = sorted(
        [n for n in graph["nodes"] if n.get("type") == "topic" and n.get("isProphet")],
        key=lambda n: n["prophetOrder"],
    )
    passages = [n for n in graph["nodes"] if n.get("type") == "passage"]

    makkan_surahs = [s for s in surahs_meta if s["revelation"] == "Makkan"]
    madinan_surahs = [s for s in surahs_meta if s["revelation"] == "Madinan"]
    total_ayat = sum(s["ayah_count"] for s in surahs_meta)
    assert len(surahs_meta) == 114
    assert total_ayat == 6236
    assert len(prophets) == 25

    surah_label_en = lambda s: f"{s['name_en']}"
    surah_label_ar = lambda s: short_ar_name(s["name_ar"])
    surah_pool = [(surah_label_en(s), surah_label_ar(s)) for s in surahs_meta]

    # Exact unvocalized token counts across ALL 6,236 ayat
    global_counts: Counter[str] = Counter()
    surah_ayah_word_counts: dict[str, dict[int, int]] = {}
    tracked_norm = {normalize_ar(w[0]): w[0] for w in WORD_LIST}
    for norm_w in tracked_norm:
        surah_ayah_word_counts[norm_w] = {}

    for num, sdata in surahs_full.items():
        for ayah in sdata["ayat"]:
            norm = normalize_ar(ayah["ar"])
            tokens = [t for t in WS_RE.split(norm) if t]
            global_counts.update(tokens)
            tset = set(tokens)
            for norm_w in tracked_norm:
                if norm_w in tset:
                    surah_ayah_word_counts[norm_w][num] = (
                        surah_ayah_word_counts[norm_w].get(num, 0) + 1
                    )

    word_counts_out: list[dict] = []
    for raw_w, gloss_en, label_ar in WORD_LIST:
        nw = normalize_ar(raw_w)
        cnt = int(global_counts[nw])
        if cnt <= 0:
            continue
        word_counts_out.append({
            "word": raw_w,
            "normalized": nw,
            "gloss_en": gloss_en,
            "label_ar": label_ar,
            "count": cnt,
            "method": "exact_token_match_quran_simple",
        })
    word_counts_out.sort(key=lambda x: x["count"], reverse=True)
    wc_map = {w["word"]: w for w in word_counts_out}

    questions: list[dict] = []
    qid_counter = [0]

    def add_q(
        level: int,
        category: str,
        prompt_en: str,
        prompt_ar: str,
        options_en: list[str],
        options_ar: list[str],
        answer: int,
        explain_en: str,
        explain_ar: str,
        quote_ar: str = "",
        quote_en: str = "",
        source: dict | None = None,
    ) -> None:
        qid_counter[0] += 1
        q: dict = {
            "id": f"l{level}-{category}-{qid_counter[0]:04d}",
            "level": level,
            "category": category,
            "prompt_en": prompt_en.strip(),
            "prompt_ar": prompt_ar.strip(),
            "options_en": [str(o).strip() for o in options_en],
            "options_ar": [str(o).strip() for o in options_ar],
            "answer": int(answer),
            "explain_en": explain_en.strip(),
            "explain_ar": explain_ar.strip(),
        }
        if quote_ar:
            q["quote_ar"] = quote_ar.strip()
        if quote_en:
            q["quote_en"] = quote_en.strip()
        if source:
            q["source"] = source
        questions.append(q)

    # =========================================================================
    # LEVEL 1: Beginner — Core facts, Makkan/Madinan, meanings, Prophet names
    # =========================================================================
    core_facts = [
        (
            "How many surahs (chapters) are in the Holy Quran?",
            "كم عدد سور القرآن الكريم؟",
            ["114", "110", "120", "99"],
            ["١١٤", "١١٠", "١٢٠", "٩٩"],
            0,
            "The Quran contains exactly 114 surahs.",
            "يتكون القرآن الكريم من ١١٤ سورة.",
            {"surah": 1, "ayah": 1},
        ),
        (
            "How many total ayat (verses) are in the Quran dataset (quran-simple)?",
            "كم عدد آيات القرآن الكريم؟",
            ["6,236", "6,000", "6,666", "5,420"],
            ["٦٬٢٣٦", "٦٬٠٠٠", "٦٬٦٦٦", "٥٬٤٢٠"],
            0,
            "Verified across all 114 surahs in quran-simple: 6,236 ayat.",
            "عدد آيات القرآن الكريم في نص quran-simple المعتمد هو ٦٬٢٣٦ آية.",
            {"surah": 1, "ayah": 1},
        ),
        (
            "How many surahs are classified as Makkan in this dataset?",
            "كم عدد السور المكية في فهرس السور؟",
            [str(len(makkan_surahs)), "74", "92", "68"],
            [str(len(makkan_surahs)), "74", "92", "68"],
            0,
            f"There are {len(makkan_surahs)} Makkan surahs and {len(madinan_surahs)} Madinan surahs (total 114).",
            f"يضم الفهرس {len(makkan_surahs)} سورة مكية و{len(madinan_surahs)} سورة مدنية (المجموع ١١٤).",
            {"surah": 1},
        ),
        (
            "How many surahs are classified as Madinan in this dataset?",
            "كم عدد السور المدنية في فهرس السور؟",
            [str(len(madinan_surahs)), "20", "38", "44"],
            [str(len(madinan_surahs)), "20", "38", "44"],
            0,
            f"There are {len(madinan_surahs)} Madinan surahs and {len(makkan_surahs)} Makkan surahs (total 114).",
            f"يضم الفهرس {len(madinan_surahs)} سورة مدنية و{len(makkan_surahs)} سورة مكية (المجموع ١١٤).",
            {"surah": 2},
        ),
        (
            "How many Prophets are named in the Quran knowledge graph?",
            "كم عدد الأنبياء المذكورين في القرآن الكريم؟",
            ["25", "18", "30", "12"],
            ["٢٥", "١٨", "٣٠", "١٢"],
            0,
            "The Quran knowledge graph documents all 25 Prophets named in the Quran.",
            "يوثق رسم المعرفة القرآنية جميع الأنبياء الـ ٢٥ المذكورين في القرآن الكريم.",
            None,
        ),
        (
            "Which surah is the very first chapter of the Quran?",
            "ما هي أول سورة في ترتيب المصحف الشريف؟",
            ["Al-Faatiha (1)", "Al-Baqara (2)", "Al-Ikhlaas (112)", "Yaseen (36)"],
            ["الفاتحة (١)", "البقرة (٢)", "الإخلاص (١١٢)", "يس (٣٦)"],
            0,
            "Surah Al-Faatiha ('The Opening') is Surah #1 with 7 ayat.",
            "سورة الفاتحة هي السورة رقم ١ وعدد آياتها ٧ آيات.",
            {"surah": 1, "ayah": 1},
        ),
        (
            "Which surah is the very last chapter of the Quran?",
            "ما هي آخر سورة في ترتيب المصحف الشريف؟",
            ["An-Naas (114)", "Al-Falaq (113)", "Al-Ikhlaas (112)", "Al-Kawthar (108)"],
            ["الناس (١١٤)", "الفلق (١١٣)", "الإخلاص (١١٢)", "الكوثر (١٠٨)"],
            0,
            "Surah An-Naas ('Mankind') is Surah #114 with 6 ayat.",
            "سورة الناس هي السورة رقم ١١٤ وعدد آياتها ٦ آيات.",
            {"surah": 114, "ayah": 1},
        ),
        (
            "Which surah has the MOST ayat in the Quran (286 ayat)?",
            "ما هي أطول سورة في القرآن من حيث عدد الآيات (٢٨٦ آية)؟",
            ["Al-Baqara", "Aal-i-Imraan", "An-Nisaa", "Al-A'raaf"],
            ["البقرة", "آل عمران", "النساء", "الأعراف"],
            0,
            "Surah Al-Baqara (#2) has 286 ayat, the highest count of any surah.",
            "سورة البقرة (رقم ٢) هي أطول سورة بعدد ٢٨٦ آية.",
            {"surah": 2, "ayah": 1},
        ),
        (
            "How many ayat does Surah Al-Kawthar (#108), one of the shortest surahs, have?",
            "كم عدد آيات سورة الكوثر (رقم ١٠٨)؟",
            ["3", "4", "5", "6"],
            ["٣", "٤", "٥", "٦"],
            0,
            "Surah Al-Kawthar (#108) has 3 ayat (tied with Al-Asr and An-Nasr).",
            "سورة الكوثر (١٠٨) عدد آياتها ٣ آيات، مثل العصر والنصر.",
            {"surah": 108, "ayah": 1},
        ),
        (
            "How many ayat does Surah Al-Faatiha (#1) have?",
            "كم عدد آيات سورة الفاتحة (رقم ١)؟",
            ["7", "6", "5", "8"],
            ["٧", "٦", "٥", "٨"],
            0,
            "Surah Al-Faatiha has 7 ayat.",
            "سورة الفاتحة عدد آياتها ٧ آيات.",
            {"surah": 1, "ayah": 1},
        ),
    ]
    for p_en, p_ar, o_en, o_ar, ans, ex_en, ex_ar, src in core_facts:
        order = list(range(len(o_en)))
        RNG.shuffle(order)
        add_q(
            1,
            "quran-basics",
            p_en,
            p_ar,
            [o_en[i] for i in order],
            [o_ar[i] for i in order],
            order.index(ans),
            ex_en,
            ex_ar,
            source=src,
        )

    # Makkan vs Madinan classification — all 114 surahs
    for s in surahs_meta:
        ar_name = short_ar_name(s["name_ar"])
        is_makkan = s["revelation"] == "Makkan"
        opts_en = ["Makkan", "Madinan"]
        opts_ar = ["مكية", "مدنية"]
        ans = 0 if is_makkan else 1
        add_q(
            1,
            "revelation",
            f"Is Surah {s['name_en']} ({s['number']}) classified as Makkan or Madinan?",
            f"هل سورة {ar_name} (رقم {s['number']}) مكية أم مدنية؟",
            opts_en,
            opts_ar,
            ans,
            f"Surah {s['name_en']} (#{s['number']}, meaning '{s['meaning_en']}') is {s['revelation']} with {s['ayah_count']} ayat.",
            f"سورة {ar_name} (رقم {s['number']}) سورة {opts_ar[ans]} وعدد آياتها {s['ayah_count']} آية.",
            quote_ar=f"سورة {ar_name}",
            source={"surah": s["number"]},
        )

    # Surah English meaning — all 114 surahs
    meaning_pool = [(s["meaning_en"], s["meaning_en"]) for s in surahs_meta]
    for s in surahs_meta:
        ar_name = short_ar_name(s["name_ar"])
        built = make_unique_options(s["meaning_en"], s["meaning_en"], meaning_pool, 4)
        if not built:
            continue
        o_en, o_ar, ans = built
        add_q(
            1,
            "surah-meaning",
            f"What is the English meaning of Surah {s['name_en']} ({ar_name})?",
            f"ما المعنى الإنجليزي لاسم سورة {ar_name} ({s['name_en']})؟",
            o_en,
            o_ar,
            ans,
            f"Surah {s['name_en']} (#{s['number']}) means '{s['meaning_en']}'.",
            f"سورة {ar_name} ({s['name_en']}) معناها بالإنجليزية: «{s['meaning_en']}».",
            quote_ar=f"سورة {ar_name}",
            source={"surah": s["number"]},
        )

    # Prophet Arabic <-> English names — all 25 (50 Qs)
    prophet_pool = [(p["title_en"], p["title_ar"]) for p in prophets]
    for p in prophets:
        built = make_unique_options(p["title_en"], p["title_ar"], prophet_pool, 4)
        if not built:
            continue
        o_en, o_ar, ans = built
        add_q(
            1,
            "prophet-name",
            f"Which Prophet is written in Arabic as «{p['title_ar']}»?",
            f"أي نبي يُكتب اسمه بالعربية «{p['title_ar']}»؟",
            o_en,
            o_ar,
            ans,
            f"{p['title_ar']} is {p['title_en']} — Prophet #{p['prophetOrder']} in chronological order ({p['sub_en']}).",
            f"«{p['title_ar']}» هو {p['title_en']} — ترتيبه #{p['prophetOrder']} ({p['sub_ar']}).",
            quote_ar=p["title_ar"],
        )
        # Reverse: English -> Arabic
        built_rev = make_unique_options(p["title_ar"], p["title_ar"], [(x["title_ar"], x["title_ar"]) for x in prophets], 4)
        if not built_rev:
            continue
        ro_en, ro_ar, rans = built_rev
        add_q(
            1,
            "prophet-name-ar",
            f"How is Prophet {p['title_en']} written in Arabic?",
            f"كيف يُكتب اسم النبي {p['title_en']} باللغة العربية؟",
            ro_en,
            ro_ar,
            rans,
            f"{p['title_en']} is written «{p['title_ar']}».",
            f"يُكتب {p['title_en']} بالعربية: «{p['title_ar']}».",
            quote_en=p["title_en"],
        )

    # =========================================================================
    # LEVEL 2: Explorer — Ayah counts, surah numbers, prophet order, first ayah
    # =========================================================================
    # Exact ayah count per surah — all 114
    for s in surahs_meta:
        ar_name = short_ar_name(s["name_ar"])
        cnt = s["ayah_count"]
        dists = numeric_distractors(cnt, 3, 286, 3)
        opts = [cnt] + dists
        RNG.shuffle(opts)
        ans = opts.index(cnt)
        add_q(
            2,
            "ayah-count",
            f"How many ayat does Surah {s['name_en']} ({s['number']}) have?",
            f"كم عدد آيات سورة {ar_name} (رقم {s['number']})؟",
            [str(x) for x in opts],
            [str(x) for x in opts],
            ans,
            f"Surah {s['name_en']} (#{s['number']}, {s['revelation']}) has exactly {cnt} ayat.",
            f"سورة {ar_name} (رقم {s['number']}) عدد آياتها {cnt} آية بالضبط.",
            quote_ar=f"سورة {ar_name}",
            source={"surah": s["number"]},
        )

    # Surah number -> name — all 114
    for s in surahs_meta:
        ar_name = short_ar_name(s["name_ar"])
        built = make_unique_options(s["name_en"], ar_name, surah_pool, 4)
        if not built:
            continue
        o_en, o_ar, ans = built
        add_q(
            2,
            "number-to-surah",
            f"Which surah is number {s['number']} in the Quran?",
            f"ما هي السورة رقم {s['number']} في ترتيب المصحف؟",
            o_en,
            o_ar,
            ans,
            f"Surah #{s['number']} is {s['name_en']} ({ar_name}) — '{s['meaning_en']}', {s['ayah_count']} ayat.",
            f"السورة رقم {s['number']} هي سورة {ar_name} ({s['name_en']})، وعدد آياتها {s['ayah_count']} آية.",
            source={"surah": s["number"]},
        )

    # Surah name -> number — all 114
    for s in surahs_meta:
        ar_name = short_ar_name(s["name_ar"])
        num = s["number"]
        dists = numeric_distractors(num, 1, 114, 3)
        opts = [num] + dists
        RNG.shuffle(opts)
        ans = opts.index(num)
        add_q(
            2,
            "surah-to-number",
            f"What is the Mushaf number of Surah {s['name_en']} ({ar_name})?",
            f"ما هو رقم سورة {ar_name} ({s['name_en']}) في المصحف؟",
            [str(x) for x in opts],
            [str(x) for x in opts],
            ans,
            f"Surah {s['name_en']} ({ar_name}) is Surah #{num}.",
            f"سورة {ar_name} ({s['name_en']}) هي السورة رقم {num}.",
            quote_ar=f"سورة {ar_name}",
            source={"surah": num},
        )

    # Chronological Prophet order (immediately after & before) — 48 Qs
    for i in range(len(prophets) - 1):
        p_cur = prophets[i]
        p_nxt = prophets[i + 1]
        # After
        built = make_unique_options(p_nxt["title_en"], p_nxt["title_ar"], prophet_pool, 4)
        if built:
            o_en, o_ar, ans = built
            add_q(
                2,
                "prophet-order",
                f"In the knowledge graph's chronological order, which Prophet comes right AFTER {p_cur['title_en']} (#{p_cur['prophetOrder']})?",
                f"حسب الترتيب الزمني للأنبياء، أي نبي يأتي مباشرةً بعد {p_cur['title_ar']} (#{p_cur['prophetOrder']})؟",
                o_en,
                o_ar,
                ans,
                f"{p_nxt['title_en']} (#{p_nxt['prophetOrder']}) comes immediately after {p_cur['title_en']} (#{p_cur['prophetOrder']}).",
                f"يأتي {p_nxt['title_ar']} (#{p_nxt['prophetOrder']}) مباشرةً بعد {p_cur['title_ar']} (#{p_cur['prophetOrder']}).",
            )
        # Before
        built_b = make_unique_options(p_cur["title_en"], p_cur["title_ar"], prophet_pool, 4)
        if built_b:
            o_en, o_ar, ans = built_b
            add_q(
                2,
                "prophet-order",
                f"In the knowledge graph's chronological order, which Prophet comes right BEFORE {p_nxt['title_en']} (#{p_nxt['prophetOrder']})?",
                f"حسب الترتيب الزمني للأنبياء، أي نبي يأتي مباشرةً قبل {p_nxt['title_ar']} (#{p_nxt['prophetOrder']})؟",
                o_en,
                o_ar,
                ans,
                f"{p_cur['title_en']} (#{p_cur['prophetOrder']}) comes immediately before {p_nxt['title_en']} (#{p_nxt['prophetOrder']}).",
                f"يأتي {p_cur['title_ar']} (#{p_cur['prophetOrder']}) مباشرةً قبل {p_nxt['title_ar']} (#{p_nxt['prophetOrder']}).",
            )

    # First ayah identification (only unambiguous normalized first ayat!)
    first_ayah_norm_count: Counter[str] = Counter()
    first_ayah_map: dict[int, dict] = {}
    for s in surahs_meta:
        sdata = surahs_full[s["number"]]
        a1 = sdata["ayat"][0]
        key = normalize_ar(a1["ar"]).strip()
        first_ayah_norm_count[key] += 1
        first_ayah_map[s["number"]] = a1

    for s in surahs_meta:
        a1 = first_ayah_map[s["number"]]
        key = normalize_ar(a1["ar"]).strip()
        if first_ayah_norm_count[key] != 1:
            continue
        ar_name = short_ar_name(s["name_ar"])
        built = make_unique_options(s["name_en"], ar_name, surah_pool, 4)
        if not built:
            continue
        o_en, o_ar, ans = built
        add_q(
            2,
            "first-ayah",
            "Which surah opens with this first ayah?",
            "ما هي السورة التي تبدأ بهذه الآية الأولى؟",
            o_en,
            o_ar,
            ans,
            f"This is {s['name_en']} {s['number']}:1 ({s['meaning_en']}).",
            f"هذه الآية هي الأولى من سورة {ar_name} ({s['number']}:١).",
            quote_ar=truncate_words(a1["ar"], 16),
            quote_en=truncate_words(a1["en"], 16),
            source={"surah": s["number"], "ayah": 1},
        )

    # =========================================================================
    # LEVEL 3: Scholar — Ayah excerpt identification + Comparisons
    # =========================================================================
    # First include ALL 28 featured passages from graph_data.js!
    used_ayah_refs: set[tuple[int, int]] = set()
    for p in passages:
        snum = int(p["surah"])
        anum = int(p["ayah"])
        used_ayah_refs.add((snum, anum))
        s = surahs_meta[snum - 1]
        ar_name = short_ar_name(s["name_ar"])
        built = make_unique_options(s["name_en"], ar_name, surah_pool, 4)
        if not built:
            continue
        o_en, o_ar, ans = built
        add_q(
            3,
            "ayah-excerpt",
            "Which surah contains this featured ayah?",
            "في أي سورة وردت هذه الآية؟",
            o_en,
            o_ar,
            ans,
            f"Verified reference: Surah {s['name_en']} {snum}:{anum} — {p['title_en']}.",
            f"المرجع الموثق: سورة {ar_name} ({snum}:{anum}) — {p['title_ar']}.",
            quote_ar=truncate_words(p["arabic"], 22),
            quote_en=truncate_words(p["translation"], 22),
            source={"surah": snum, "ayah": anum},
        )

    # Additional unique verified ayah excerpts across all surahs (middle-ish memorable length)
    ayah_norm_freq: Counter[str] = Counter()
    for sdata in surahs_full.values():
        for a in sdata["ayat"]:
            ayah_norm_freq[normalize_ar(a["ar"]).strip()] += 1

    # Pick up to 2 unique ayat per surah across the Quran (target ~190 more Qs)
    surah_numbers_shuffled = list(range(1, 115))
    RNG.shuffle(surah_numbers_shuffled)
    excerpt_added = 0
    for snum in surah_numbers_shuffled:
        sdata = surahs_full[snum]
        s = surahs_meta[snum - 1]
        ar_name = short_ar_name(s["name_ar"])
        candidates = [
            a for a in sdata["ayat"]
            if (snum, a["n"]) not in used_ayah_refs
            and ayah_norm_freq[normalize_ar(a["ar"]).strip()] == 1
            and 5 <= len(a["ar"].split()) <= 20
        ]
        if not candidates:
            continue
        RNG.shuffle(candidates)
        for a in candidates[:2]:
            used_ayah_refs.add((snum, a["n"]))
            built = make_unique_options(s["name_en"], ar_name, surah_pool, 4)
            if not built:
                continue
            o_en, o_ar, ans = built
            add_q(
                3,
                "ayah-excerpt",
                "Which surah contains this ayah excerpt?",
                "في أي سورة تقع هذه الآية؟",
                o_en,
                o_ar,
                ans,
                f"This is Surah {s['name_en']} {snum}:{a['n']}.",
                f"هذه الآية من سورة {ar_name} ({snum}:{a['n']}).",
                quote_ar=a["ar"],
                quote_en=truncate_words(a["en"], 20),
                source={"surah": snum, "ayah": a["n"]},
            )
            excerpt_added += 1
            if excerpt_added >= 190:
                break
        if excerpt_added >= 190:
            break

    # "Which surah has MORE ayat?" — 100 distinct pairs
    seen_pairs: set[tuple[int, int]] = set()
    attempts = 0
    while len(seen_pairs) < 100 and attempts < 2000:
        attempts += 1
        a, b = RNG.sample(surahs_meta, 2)
        if a["ayah_count"] == b["ayah_count"]:
            continue
        key = (min(a["number"], b["number"]), max(a["number"], b["number"]))
        if key in seen_pairs:
            continue
        seen_pairs.add(key)
        winner = a if a["ayah_count"] > b["ayah_count"] else b
        opts = [a, b]
        RNG.shuffle(opts)
        ans = 0 if opts[0]["number"] == winner["number"] else 1
        add_q(
            3,
            "compare-length",
            "Which of these two surahs has MORE ayat?",
            "أيٌّ من هاتين السورتين أكثر عدداً في الآيات؟",
            [f"{o['name_en']} ({o['number']})" for o in opts],
            [f"{short_ar_name(o['name_ar'])} ({o['number']})" for o in opts],
            ans,
            f"{winner['name_en']} has {winner['ayah_count']} ayat, while { (b if winner is a else a)['name_en'] } has {(b if winner is a else a)['ayah_count']} ayat.",
            f"سورة {short_ar_name(winner['name_ar'])} فيها {winner['ayah_count']} آية، بينما {(b if winner is a else a)['name_en']} فيها {(b if winner is a else a)['ayah_count']} آية.",
            source={"surah": winner["number"]},
        )

    # Revelation + 4-way classification ("Which of these is Madinan / Makkan?") — 60 Qs
    for i in range(60):
        want_madinan = (i % 2 == 0)
        correct_s = RNG.choice(madinan_surahs if want_madinan else makkan_surahs)
        wrong_pool = makkan_surahs if want_madinan else madinan_surahs
        wrongs = RNG.sample(wrong_pool, 3)
        opts = [correct_s] + wrongs
        RNG.shuffle(opts)
        ans = next(idx for idx, o in enumerate(opts) if o["number"] == correct_s["number"])
        target_en = "Madinan" if want_madinan else "Makkan"
        target_ar = "مدنية" if want_madinan else "مكية"
        add_q(
            3,
            "revelation-pick",
            f"Which ONE of these four surahs is classified as {target_en}?",
            f"أيٌّ من هذه السور الأربع سورة {target_ar}؟",
            [f"{o['name_en']} ({o['number']})" for o in opts],
            [f"{short_ar_name(o['name_ar'])} ({o['number']})" for o in opts],
            ans,
            f"Surah {correct_s['name_en']} (#{correct_s['number']}) is {target_en} ({correct_s['ayah_count']} ayat).",
            f"سورة {short_ar_name(correct_s['name_ar'])} (رقم {correct_s['number']}) هي السورة ال{target_ar} الوحيدة بين الخيارات.",
            source={"surah": correct_s["number"]},
        )

    # =========================================================================
    # LEVEL 4: Hafiz — Last ayah, Middle ayah, Continue the ayah, Neighbors
    # =========================================================================
    # Last ayah identification (unique last ayat)
    last_norm_freq: Counter[str] = Counter()
    for sdata in surahs_full.values():
        last_norm_freq[normalize_ar(sdata["ayat"][-1]["ar"]).strip()] += 1
    for s in surahs_meta:
        sdata = surahs_full[s["number"]]
        last_a = sdata["ayat"][-1]
        if last_norm_freq[normalize_ar(last_a["ar"]).strip()] != 1:
            continue
        ar_name = short_ar_name(s["name_ar"])
        built = make_unique_options(s["name_en"], ar_name, surah_pool, 4)
        if not built:
            continue
        o_en, o_ar, ans = built
        add_q(
            4,
            "last-ayah",
            "Which surah ENDS with this final ayah?",
            "بأي سورة تُختم هذه الآية الأخيرة؟",
            o_en,
            o_ar,
            ans,
            f"This is the final ayah of Surah {s['name_en']} ({s['number']}:{last_a['n']}).",
            f"هذه هي الآية الأخيرة من سورة {ar_name} ({s['number']}:{last_a['n']}).",
            quote_ar=truncate_words(last_a["ar"], 18),
            quote_en=truncate_words(last_a["en"], 18),
            source={"surah": s["number"], "ayah": last_a["n"]},
        )

    # Middle ayah identification
    for s in surahs_meta:
        sdata = surahs_full[s["number"]]
        if len(sdata["ayat"]) < 5:
            continue
        mid_idx = len(sdata["ayat"]) // 2
        mid_a = sdata["ayat"][mid_idx]
        if ayah_norm_freq[normalize_ar(mid_a["ar"]).strip()] != 1:
            continue
        ar_name = short_ar_name(s["name_ar"])
        built = make_unique_options(s["name_en"], ar_name, surah_pool, 4)
        if not built:
            continue
        o_en, o_ar, ans = built
        add_q(
            4,
            "middle-ayah",
            "Which surah contains this middle ayah?",
            "في أي سورة تقع هذه الآية من منتصف السورة؟",
            o_en,
            o_ar,
            ans,
            f"This is Surah {s['name_en']} {s['number']}:{mid_a['n']} (of {s['ayah_count']} ayat).",
            f"هذه الآية رقم {mid_a['n']} من سورة {ar_name} ({s['ayah_count']} آية).",
            quote_ar=truncate_words(mid_a["ar"], 18),
            quote_en=truncate_words(mid_a["en"], 18),
            source={"surah": s["number"], "ayah": mid_a["n"]},
        )

    # Continue the ayah (real sequential Ayah N -> pick Ayah N+1 from the same surah!) — ~120 Qs
    cont_added = 0
    for snum in surah_numbers_shuffled:
        sdata = surahs_full[snum]
        ayat = sdata["ayat"]
        if len(ayat) < 6:
            continue
        s = surahs_meta[snum - 1]
        ar_name = short_ar_name(s["name_ar"])
        # pick up to 2 start indices
        possible_starts = list(range(0, len(ayat) - 1))
        RNG.shuffle(possible_starts)
        for st in possible_starts:
            cur_a = ayat[st]
            nxt_a = ayat[st + 1]
            # distractors: other ayat in same surah != cur_a, != nxt_a, distinct text
            other_ayat = [
                a for a in ayat
                if a["n"] != cur_a["n"]
                and a["n"] != nxt_a["n"]
                and normalize_ar(a["ar"]) != normalize_ar(nxt_a["ar"])
            ]
            if len(other_ayat) < 3:
                continue
            wrongs = RNG.sample(other_ayat, 3)
            opts = [nxt_a] + wrongs
            # Ensure all 4 rendered texts are unique
            rendered_ar = [truncate_words(o["ar"], 14) for o in opts]
            if len(set(rendered_ar)) < 4:
                continue
            RNG.shuffle(opts)
            ans = next(idx for idx, o in enumerate(opts) if o["n"] == nxt_a["n"])
            add_q(
                4,
                "continue-ayah",
                f"In Surah {s['name_en']} ({snum}:{cur_a['n']}), which ayah comes immediately next?",
                f"في سورة {ar_name} ({snum}:{cur_a['n']})، ما هي الآية التالية مباشرةً؟",
                [truncate_words(o["ar"], 14) for o in opts],
                [truncate_words(o["ar"], 14) for o in opts],
                ans,
                f"Ayah {snum}:{nxt_a['n']} directly follows {snum}:{cur_a['n']} in Surah {s['name_en']}.",
                f"الآية {snum}:{nxt_a['n']} تتبع الآية {snum}:{cur_a['n']} مباشرةً في سورة {ar_name}.",
                quote_ar=truncate_words(cur_a["ar"], 18),
                quote_en=truncate_words(cur_a["en"], 16),
                source={"surah": snum, "ayah": nxt_a["n"]},
            )
            cont_added += 1
            if cont_added >= 120:
                break
            break  # 1-2 per surah; break after 1 so spread across Quran
        if cont_added >= 120:
            break

    # Exact surah neighbors (before / after) — 110 Qs
    neighbor_indices = list(range(1, 113))
    RNG.shuffle(neighbor_indices)
    for idx in neighbor_indices[:55]:
        s_prev = surahs_meta[idx - 1]
        s_cur = surahs_meta[idx]
        s_next = surahs_meta[idx + 1]
        ar_cur = short_ar_name(s_cur["name_ar"])
        # After
        b_after = make_unique_options(s_next["name_en"], short_ar_name(s_next["name_ar"]), surah_pool, 4)
        if b_after:
            o_en, o_ar, ans = b_after
            add_q(
                4,
                "surah-neighbor",
                f"Which surah comes immediately AFTER Surah {s_cur['name_en']} (#{s_cur['number']})?",
                f"أي سورة تأتي مباشرةً بعد سورة {ar_cur} (رقم {s_cur['number']})؟",
                o_en,
                o_ar,
                ans,
                f"Surah {s_next['name_en']} (#{s_next['number']}) follows Surah {s_cur['name_en']} (#{s_cur['number']}).",
                f"تأتي سورة {short_ar_name(s_next['name_ar'])} (رقم {s_next['number']}) بعد سورة {ar_cur}.",
                source={"surah": s_next["number"]},
            )
        # Before
        b_before = make_unique_options(s_prev["name_en"], short_ar_name(s_prev["name_ar"]), surah_pool, 4)
        if b_before:
            o_en, o_ar, ans = b_before
            add_q(
                4,
                "surah-neighbor",
                f"Which surah comes immediately BEFORE Surah {s_cur['name_en']} (#{s_cur['number']})?",
                f"أي سورة تأتي مباشرةً قبل سورة {ar_cur} (رقم {s_cur['number']})؟",
                o_en,
                o_ar,
                ans,
                f"Surah {s_prev['name_en']} (#{s_prev['number']}) precedes Surah {s_cur['name_en']} (#{s_cur['number']}).",
                f"تسبق سورة {short_ar_name(s_prev['name_ar'])} (رقم {s_prev['number']}) سورة {ar_cur}.",
                source={"surah": s_prev["number"]},
            )

    # =========================================================================
    # LEVEL 5: Master — Programmatically computed exact token counts
    # =========================================================================
    METHOD_NOTE_EN = "(Exact token match in quran-simple text after removing diacritics and normalizing alif)"
    METHOD_NOTE_AR = "(مطابقة لفظية دقيقة في نص quran-simple بعد إزالة التشكيل وتوحيد الألف)"

    # 1) Direct exact count question for every tracked word
    for wc in word_counts_out:
        w = wc["word"]
        cnt = wc["count"]
        dists = numeric_distractors(cnt, max(1, cnt - max(5, int(cnt * 0.6))), max(cnt + 10, int(cnt * 1.8)), 3)
        opts = [cnt] + dists
        RNG.shuffle(opts)
        ans = opts.index(cnt)
        add_q(
            5,
            "word-count-exact",
            f"How many times does the exact token «{w}» ({wc['gloss_en']}) appear across all 6,236 ayat? {METHOD_NOTE_EN}",
            f"كم مرة ترد الكلمة {wc['label_ar']} تطابقاً تاماً في جميع آيات القرآن (٦٬٢٣٦ آية)؟ {METHOD_NOTE_AR}",
            [str(x) for x in opts],
            [str(x) for x in opts],
            ans,
            f"Exact token count in quran-simple for «{w}» ({wc['gloss_en']}) is {cnt}. Note: prefixed/suffixed forms (like و/ب/ل) are separate tokens.",
            f"العدد الدقيق للكلمة {wc['label_ar']} في نص quran-simple هو {cnt} مرة. (الصيغ المتصلة بحروف مثل و/ب/ل تُعدّ رموزاً مستقلة).",
            quote_ar=w,
        )

    # 2) Head-to-head word frequency comparison — 70 distinct pairs
    wc_pairs: set[tuple[str, str]] = set()
    # Include classic meaningful pairs first!
    classic_pairs = [
        ("الجنة", "النار"),
        ("الدنيا", "الآخرة"),
        ("الليل", "النهار"),
        ("الشمس", "القمر"),
        ("السماء", "الأرض"),
        ("الموت", "الحياة"),
        ("الحق", "الباطل"),
        ("الإيمان", "الكفر"),
        ("الصلاة", "الزكاة"),
        ("موسى", "إبراهيم"),
        ("موسى", "عيسى"),
        ("إبراهيم", "نوح"),
        ("يوسف", "محمد"),
        ("موسى", "فرعون"),
        ("الملائكة", "الشيطان"),
        ("القرآن", "الكتاب"),
        ("الرسول", "النبي"),
        ("النور", "الظلمات"),
    ]
    for w1, w2 in classic_pairs:
        if w1 in wc_map and w2 in wc_map and wc_map[w1]["count"] != wc_map[w2]["count"]:
            wc_pairs.add(tuple(sorted([w1, w2])))

    attempts = 0
    while len(wc_pairs) < 70 and attempts < 2000:
        attempts += 1
        a, b = RNG.sample(word_counts_out, 2)
        if a["count"] == b["count"]:
            continue
        key = tuple(sorted([a["word"], b["word"]]))
        wc_pairs.add(key)

    for w1, w2 in sorted(wc_pairs):
        a, b = wc_map[w1], wc_map[w2]
        winner = a if a["count"] > b["count"] else b
        loser = b if winner is a else a
        opts = [a, b]
        RNG.shuffle(opts)
        ans = 0 if opts[0]["word"] == winner["word"] else 1
        add_q(
            5,
            "word-count-compare",
            f"Which exact token appears MORE times in the Quran? {METHOD_NOTE_EN}",
            f"أيٌّ من الكلمتين ترد أكثر في القرآن؟ {METHOD_NOTE_AR}",
            [f"{o['word']} — {o['gloss_en']}" for o in opts],
            [f"{o['label_ar']}" for o in opts],
            ans,
            f"«{winner['word']}» appears {winner['count']} times vs. «{loser['word']}» {loser['count']} times (exact token match in quran-simple).",
            f"ترد {winner['label_ar']} {winner['count']} مرة مقابل {loser['count']} مرة لـ {loser['label_ar']} (مطابقة لفظية دقيقة في quran-simple).",
        )

    # 3) Reverse lookup: Which word appears EXACTLY N times? (only unique counts!)
    count_freq: Counter[int] = Counter(w["count"] for w in word_counts_out)
    unique_wc = [w for w in word_counts_out if count_freq[w["count"]] == 1]
    RNG.shuffle(unique_wc)
    for target in unique_wc[:35]:
        others = [w for w in word_counts_out if w["count"] != target["count"]]
        wrongs = RNG.sample(others, 3)
        opts = [target] + wrongs
        RNG.shuffle(opts)
        ans = next(i for i, o in enumerate(opts) if o["word"] == target["word"])
        add_q(
            5,
            "word-count-reverse",
            f"Which of these exact tokens appears {target['count']} times in the Quran? {METHOD_NOTE_EN}",
            f"أيٌّ من هذه الكلمات ترد {target['count']} مرة بالضبط في القرآن؟ {METHOD_NOTE_AR}",
            [f"{o['word']} — {o['gloss_en']}" for o in opts],
            [f"{o['label_ar']}" for o in opts],
            ans,
            f"Exact token count in quran-simple: «{target['word']}» = {target['count']} times.",
            f"العدد الدقيق لـ {target['label_ar']} في نص quran-simple هو {target['count']} مرة.",
        )

    # 4) Which surah has the MOST ayat containing a given exact token?
    top_words = [
        ("موسى", "Musa (Moses)"),
        ("إبراهيم", "Ibrahim (Abraham)"),
        ("نوح", "Nuh (Noah)"),
        ("يوسف", "Yusuf (Joseph)"),
        ("فرعون", "Pharaoh (Fir'awn)"),
        ("عيسى", "Isa (Jesus)"),
        ("مريم", "Maryam (Mary)"),
        ("آدم", "Adam"),
        ("الجنة", "Paradise (al-jannah)"),
        ("النار", "the Fire (an-nar)"),
        ("الصلاة", "the prayer (as-salah)"),
        ("الزكاة", "the zakah (az-zakah)"),
        ("الدنيا", "the worldly life (ad-dunya)"),
        ("الآخرة", "the Hereafter (al-akhirah)"),
        ("الليل", "the night (al-layl)"),
        ("النهار", "the day (an-nahar)"),
        ("الشيطان", "Satan (ash-shaytan)"),
        ("الملائكة", "the angels (al-mala'ikah)"),
        ("الكتاب", "the Book (al-kitab)"),
        ("القرآن", "the Quran (al-qur'an)"),
    ]
    for raw_w, gloss_en in top_words:
        nw = normalize_ar(raw_w)
        smap = surah_ayah_word_counts.get(nw, {})
        if len(smap) < 4:
            continue
        ranked = sorted(smap.items(), key=lambda kv: (-kv[1], kv[0]))
        top_snum, top_cnt = ranked[0]
        if ranked[1][1] == top_cnt:
            continue  # skip ties so answer is uniquely correct
        winner_s = surahs_meta[top_snum - 1]
        # pick 3 other surahs with strictly fewer occurrences
        lower = [surahs_meta[sn - 1] for sn, c in ranked[1:] if c < top_cnt]
        if len(lower) < 3:
            continue
        wrongs = RNG.sample(lower[:12], 3)
        opts = [winner_s] + wrongs
        RNG.shuffle(opts)
        ans = next(i for i, o in enumerate(opts) if o["number"] == top_snum)
        add_q(
            5,
            "word-top-surah",
            f"Which surah has the MOST ayat containing the exact token «{raw_w}» ({gloss_en})? {METHOD_NOTE_EN}",
            f"في أي سورة يرد أكبر عدد من الآيات التي تحتوي الكلمة «{raw_w}» تطابقاً تاماً؟ {METHOD_NOTE_AR}",
            [f"{o['name_en']} ({o['number']})" for o in opts],
            [f"{short_ar_name(o['name_ar'])} ({o['number']})" for o in opts],
            ans,
            f"Surah {winner_s['name_en']} (#{top_snum}) contains «{raw_w}» in {top_cnt} ayat (exact token match in quran-simple).",
            f"تحتوي سورة {short_ar_name(winner_s['name_ar'])} (رقم {top_snum}) على «{raw_w}» في {top_cnt} آية.",
            quote_ar=raw_w,
            source={"surah": top_snum},
        )

    # Validate everything strictly before writing
    errors = 0
    seen_ids: set[str] = set()
    for q in questions:
        if q["id"] in seen_ids:
            print(f"[FAIL] Duplicate id: {q['id']}")
            errors += 1
        seen_ids.add(q["id"])
        for field in ("prompt_en", "prompt_ar", "explain_en", "explain_ar"):
            if not q.get(field):
                print(f"[FAIL] Empty {field} in {q['id']}")
                errors += 1
        if len(q["options_en"]) < 2 or len(q["options_en"]) != len(q["options_ar"]):
            print(f"[FAIL] Option length mismatch in {q['id']}")
            errors += 1
        if not (0 <= q["answer"] < len(q["options_en"])):
            print(f"[FAIL] Out-of-range answer in {q['id']}")
            errors += 1
        if any(not o for o in q["options_en"]) or any(not o for o in q["options_ar"]):
            print(f"[FAIL] Empty option in {q['id']}")
            errors += 1
        if len(set(q["options_en"])) != len(q["options_en"]):
            print(f"[FAIL] Duplicate option_en in {q['id']}: {q['options_en']}")
            errors += 1

    if errors:
        print(f"[ABORT] {errors} validation errors.")
        return 1

    level_counts = Counter(q["level"] for q in questions)
    cat_counts = Counter(q["category"] for q in questions)

    out = {
        "meta": {
            "version": "1.0.0",
            "source_text": "Tanzil quran-simple via AlQuran Cloud (data/surahs/001.json..114.json)",
            "source_index": "data/surahs_index.json",
            "source_graph": "graph_data.js",
            "total_surahs": 114,
            "total_ayat": 6236,
            "total_questions": len(questions),
            "levels": {str(k): level_counts[k] for k in sorted(level_counts)},
            "categories": dict(sorted(cat_counts.items())),
            "word_count_method": (
                "Exact whitespace-delimited token match in quran-simple text after "
                "stripping diacritics/tatweel [\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640] "
                "and normalizing alif variants (\\u0671, أ, إ, آ -> ا). "
                "Prefixed/suffixed forms count as separate tokens."
            ),
            "unverified_excluded": [
                "Last surah revealed (not present in repo data — excluded to keep 100% repo-verified facts)."
            ],
        },
        "word_counts": word_counts_out,
        "questions": questions,
    }

    OUT_JSON.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"[OK] Wrote {OUT_JSON} ({OUT_JSON.stat().st_size:,} bytes)")
    print(f"[OK] Total questions: {len(questions)}")
    for lvl in sorted(level_counts):
        print(f"     Level {lvl}: {level_counts[lvl]}")
    print(f"[OK] Word counts exported: {len(word_counts_out)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
