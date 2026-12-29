// quoran-3d v2.0 knowledge graph — ALL 25 Prophets named in the Quran + verified anchor passages.
// Full Quran (114 surahs, 6,236 ayat) lives in data/surahs_index.json + data/surahs/001.json..114.json.
// Verified offline against data/surahs/XXX.json via verify_quran_text.py.
window.QURAN_GRAPH = {
  "nodes": [
    {
      "id": "quran",
      "level": 0,
      "type": "root",
      "col": 0.5,
      "title_en": "The Holy Quran",
      "title_ar": "القرآن الكريم",
      "sub_en": "25 Prophets • 114 Surahs • 6,236 Ayat",
      "sub_ar": "٢٥ نبياً • ١١٤ سورة • ٦٢٣٦ آية"
    },
    {
      "id": "p-prophets",
      "level": 1,
      "type": "pillar",
      "col": 0.16,
      "color": "#C084FC",
      "title_en": "Prophets (25)",
      "title_ar": "الأنبياء والرسل (٢٥)",
      "sub_en": "All 25 Prophets named in the Quran",
      "sub_ar": "جميع الأنبياء المذكورين في القرآن"
    },
    {
      "id": "p-iman",
      "level": 1,
      "type": "pillar",
      "col": 0.39,
      "color": "#38BDF8",
      "title_en": "Iman & Tawakkul",
      "title_ar": "الإيمان والتوكل",
      "sub_en": "Heart & certainty",
      "sub_ar": "اليقين بالله"
    },
    {
      "id": "p-deeds",
      "level": 1,
      "type": "pillar",
      "col": 0.62,
      "color": "#34D399",
      "title_en": "Good Deeds",
      "title_ar": "الأعمال الصالحة",
      "sub_en": "Akhlaq & parents",
      "sub_ar": "الأخلاق وبر الوالدين"
    },
    {
      "id": "p-charity",
      "level": 1,
      "type": "pillar",
      "col": 0.85,
      "color": "#F472B6",
      "title_en": "Charity & Shukr",
      "title_ar": "الصدقة والشكر",
      "sub_en": "Giving & patience",
      "sub_ar": "العطاء والصبر"
    },
    {
      "id": "t-adam",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.02,
      "title_en": "Adam (AS)",
      "title_ar": "آدم عليه السلام",
      "sub_en": "Repentance & new beginnings",
      "sub_ar": "التوبة وبداية الإنسان",
      "prophetOrder": 1
    },
    {
      "id": "t-idris",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.06,
      "title_en": "Idris (AS)",
      "title_ar": "إدريس عليه السلام",
      "sub_en": "Truthfulness & elevation",
      "sub_ar": "الصدق والرفعة",
      "prophetOrder": 2
    },
    {
      "id": "t-nuh",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.1,
      "title_en": "Nuh (AS)",
      "title_ar": "نوح عليه السلام",
      "sub_en": "Persistence & du'a",
      "sub_ar": "الصبر والدعوة",
      "prophetOrder": 3
    },
    {
      "id": "t-hud",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.14,
      "title_en": "Hud (AS)",
      "title_ar": "هود عليه السلام",
      "sub_en": "Reliance upon Allah",
      "sub_ar": "التوكل على الله",
      "prophetOrder": 4
    },
    {
      "id": "t-salih",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.18,
      "title_en": "Salih (AS)",
      "title_ar": "صالح عليه السلام",
      "sub_en": "Gratitude & fairness",
      "sub_ar": "الدعوة إلى التوحيد",
      "prophetOrder": 5
    },
    {
      "id": "t-ibrahim",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.22,
      "title_en": "Ibrahim (AS)",
      "title_ar": "إبراهيم عليه السلام",
      "sub_en": "Faith & sincerity",
      "sub_ar": "التوحيد والتسليم",
      "prophetOrder": 6
    },
    {
      "id": "t-lut",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.26,
      "title_en": "Lut (AS)",
      "title_ar": "لوط عليه السلام",
      "sub_en": "Purity & courage",
      "sub_ar": "العفة والثبات",
      "prophetOrder": 7
    },
    {
      "id": "t-ismail",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.3,
      "title_en": "Ismail (AS)",
      "title_ar": "إسماعيل عليه السلام",
      "sub_en": "Promise & patience",
      "sub_ar": "الصدق والوفاء",
      "prophetOrder": 8
    },
    {
      "id": "t-ishaq",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.34,
      "title_en": "Ishaq (AS)",
      "title_ar": "إسحاق عليه السلام",
      "sub_en": "Blessed lineage",
      "sub_ar": "نبوة مباركة",
      "prophetOrder": 9
    },
    {
      "id": "t-yaqub",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.38,
      "title_en": "Yaqub (AS)",
      "title_ar": "يعقوب عليه السلام",
      "sub_en": "Beautiful patience",
      "sub_ar": "الصبر الجميل",
      "prophetOrder": 10
    },
    {
      "id": "t-yusuf",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.42,
      "title_en": "Yusuf (AS)",
      "title_ar": "يوسف عليه السلام",
      "sub_en": "Forgiveness",
      "sub_ar": "العفو والإحسان",
      "prophetOrder": 11
    },
    {
      "id": "t-ayyub",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.46,
      "title_en": "Ayyub (AS)",
      "title_ar": "أيوب عليه السلام",
      "sub_en": "Sabr in illness",
      "sub_ar": "الصبر الجميل",
      "prophetOrder": 12
    },
    {
      "id": "t-shuayb",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.5,
      "title_en": "Shu'ayb (AS)",
      "title_ar": "شعيب عليه السلام",
      "sub_en": "Honest trade & justice",
      "sub_ar": "العدل والأمانة",
      "prophetOrder": 13
    },
    {
      "id": "t-musa",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.54,
      "title_en": "Musa (AS)",
      "title_ar": "موسى عليه السلام",
      "sub_en": "Trust & courage",
      "sub_ar": "الشجاعة والتوكل",
      "prophetOrder": 14
    },
    {
      "id": "t-harun",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.58,
      "title_en": "Harun (AS)",
      "title_ar": "هارون عليه السلام",
      "sub_en": "Brotherhood & support",
      "sub_ar": "الأخوة والعون",
      "prophetOrder": 15
    },
    {
      "id": "t-dhulkifl",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.62,
      "title_en": "Dhul-Kifl (AS)",
      "title_ar": "ذو الكفل عليه السلام",
      "sub_en": "Steadfast patience",
      "sub_ar": "الصبر والوفاء",
      "prophetOrder": 16
    },
    {
      "id": "t-dawud",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.66,
      "title_en": "Dawud (AS)",
      "title_ar": "داود عليه السلام",
      "sub_en": "Gratitude & justice",
      "sub_ar": "العدل والذكر",
      "prophetOrder": 17
    },
    {
      "id": "t-sulaiman",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.7,
      "title_en": "Sulaiman (AS)",
      "title_ar": "سليمان عليه السلام",
      "sub_en": "Thankful leadership",
      "sub_ar": "الشكر مع الملك",
      "prophetOrder": 18
    },
    {
      "id": "t-ilyas",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.74,
      "title_en": "Ilyas (AS)",
      "title_ar": "إلياس عليه السلام",
      "sub_en": "Standing for Tawhid",
      "sub_ar": "الثبات على التوحيد",
      "prophetOrder": 19
    },
    {
      "id": "t-alyasa",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.78,
      "title_en": "Al-Yasa (AS)",
      "title_ar": "اليسع عليه السلام",
      "sub_en": "Continuing goodness",
      "sub_ar": "من الأخيار",
      "prophetOrder": 20
    },
    {
      "id": "t-yunus",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.82,
      "title_en": "Yunus (AS)",
      "title_ar": "يونس عليه السلام",
      "sub_en": "Hope in darkness",
      "sub_ar": "التسبيح والفرج",
      "prophetOrder": 21
    },
    {
      "id": "t-zakariya",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.86,
      "title_en": "Zakariya (AS)",
      "title_ar": "زكريا عليه السلام",
      "sub_en": "Never lose hope",
      "sub_ar": "حسن الظن بالله",
      "prophetOrder": 22
    },
    {
      "id": "t-yahya",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.9,
      "title_en": "Yahya (AS)",
      "title_ar": "يحيى عليه السلام",
      "sub_en": "Gentleness & wisdom",
      "sub_ar": "الحنان والزكاة",
      "prophetOrder": 23
    },
    {
      "id": "t-isa",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.94,
      "title_en": "Isa (AS)",
      "title_ar": "عيسى عليه السلام",
      "sub_en": "Mercy & kindness",
      "sub_ar": "الرحمة وبر الأم",
      "prophetOrder": 24
    },
    {
      "id": "t-muhammad",
      "level": 2,
      "type": "topic",
      "isProphet": true,
      "col": 0.98,
      "title_en": "Muhammad (ﷺ)",
      "title_ar": "محمد ﷺ",
      "sub_en": "Mercy to all worlds",
      "sub_ar": "رحمة للعالمين",
      "prophetOrder": 25
    },
    {
      "id": "t-luqman",
      "level": 2,
      "type": "topic",
      "col": 0.87,
      "title_en": "Luqman's Wisdom",
      "title_ar": "وصايا لقمان",
      "sub_en": "Raising good hearts",
      "sub_ar": "تربية القلوب"
    },
    {
      "id": "t-parents",
      "level": 2,
      "type": "topic",
      "col": 0.92,
      "title_en": "Parents",
      "title_ar": "بر الوالدين",
      "sub_en": "Gentle speech",
      "sub_ar": "الرفق والإحسان"
    },
    {
      "id": "t-sadaqah",
      "level": 2,
      "type": "topic",
      "col": 0.97,
      "title_en": "Sadaqah & Shukr",
      "title_ar": "الصدقة والشكر",
      "sub_en": "700× reward",
      "sub_ar": "مضاعفة الأجر"
    },
    {
      "id": "v-11-41",
      "level": 3,
      "type": "passage",
      "col": 0.0179,
      "ref": "Hud 11:41",
      "title_en": "Board in the Name of Allah",
      "title_ar": "اركبوا فيها بسم الله",
      "arabic": "وَقَالَ ارْكَبُوا فِيهَا بِسْمِ اللَّهِ مَجْرَاهَا وَمُرْسَاهَا ۚ إِنَّ رَبِّي لَغَفُورٌ رَحِيمٌ",
      "translation": "And [Noah] said, \"Embark therein; in the name of Allah is its course and its anchorage. Indeed, my Lord is Forgiving and Merciful.\"",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Nuh reminded his family that safety comes from Allah's decree, not merely the strength of the wooden ship.",
          "note_ar": ""
        }
      ],
      "history_en": "Nuh (AS) lived among his people for 950 years calling them to Allah (29:14). When the flood came, he boarded the Ark with the believers, beginning with Allah's name.",
      "history_ar": "لبث نوح عليه السلام في قومه ألف سنة إلا خمسين عاماً يدعوهم إلى الله (العنكبوت ١٤)، ثم ركب السفينة مع المؤمنين مبتدئاً باسم الله.",
      "video_hook": "He built a giant ship on dry land—and boarded it saying 'Bismillah'!",
      "surah": 11,
      "ayah": 41,
      "highlight": "وَقَالَ ارْكَبُوا فِيهَا بِسْمِ اللَّهِ مَجْرَاهَا وَمُرْسَاهَا",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-2-127",
      "level": 3,
      "type": "passage",
      "col": 0.0536,
      "ref": "Al-Baqarah 2:127",
      "title_en": "Building the Ka'bah",
      "title_ar": "بناء الكعبة المشرفة",
      "arabic": "وَإِذْ يَرْفَعُ إِبْرَاهِيمُ الْقَوَاعِدَ مِنَ الْبَيْتِ وَإِسْمَاعِيلُ رَبَّنَا تَقَبَّلْ مِنَّا ۖ إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ",
      "translation": "And [mention] when Abraham was raising the foundations of the House and [with him] Ishmael, [saying], \"Our Lord, accept [this] from us. Indeed You are the Hearing, the Knowing.",
      "revelation": "Madinan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Even while building the most sacred house on Earth, they prayed humbly for acceptance.",
          "note_ar": ""
        }
      ],
      "history_en": "Part of a Madinan surah recalling the monotheistic roots of the Ka'bah, raised by Ibrahim and Ismail (AS).",
      "history_ar": "من سورة مدنية تذكّر بالأصل التوحيدي للكعبة التي رفع قواعدها إبراهيم وإسماعيل عليهما السلام.",
      "video_hook": "They built the Ka'bah—and STILL begged humbly: 'Please accept this from us!'",
      "surah": 2,
      "ayah": 127,
      "highlight": "وَإِذْ يَرْفَعُ إِبْرَاهِيمُ الْقَوَاعِدَ مِنَ الْبَيْتِ وَإِسْمَاعِيلُ رَبَّنَا تَقَبَّلْ مِنَّا",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-19-54",
      "level": 3,
      "type": "passage",
      "col": 0.0893,
      "ref": "Maryam 19:54",
      "title_en": "True to His Promise",
      "title_ar": "صادق الوعد",
      "arabic": "وَاذْكُرْ فِي الْكِتَابِ إِسْمَاعِيلَ ۚ إِنَّهُ كَانَ صَادِقَ الْوَعْدِ وَكَانَ رَسُولًا نَبِيًّا",
      "translation": "And mention in the Book, Ishmael. Indeed, he was true to his promise, and he was a messenger and a prophet.",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Ismail's hallmark virtue was keeping every single promise—big or small.",
          "note_ar": ""
        }
      ],
      "history_en": "Praises Ismail (AS) in Surah Maryam as a model of patience, prayer, and integrity.",
      "history_ar": "تُثني الآية على إسماعيل عليه السلام بصدق الوعد والصبر والمحافظة على الصلاة.",
      "video_hook": "One trait earned Ismail a permanent shout-out in the Quran: keeping his promises!",
      "surah": 19,
      "ayah": 54,
      "highlight": "إِنَّهُ كَانَ صَادِقَ الْوَعْدِ وَكَانَ رَسُولًا نَبِيًّا",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-12-92",
      "level": 3,
      "type": "passage",
      "col": 0.125,
      "ref": "Yusuf 12:92",
      "title_en": "No Blame Today",
      "title_ar": "لا تثريب عليكم اليوم",
      "arabic": "قَالَ لَا تَثْرِيبَ عَلَيْكُمُ الْيَوْمَ ۖ يَغْفِرُ اللَّهُ لَكُمْ ۖ وَهُوَ أَرْحَمُ الرَّاحِمِينَ",
      "translation": "He said, \"No blame will there be upon you today. Allah will forgive you; and He is the most merciful of the merciful.\"",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Forgiving at your moment of greatest power is the highest prophetic character.",
          "note_ar": ""
        }
      ],
      "history_en": "Seerah sources report that the Prophet ﷺ recalled Yusuf's words when he pardoned the Quraysh at the Conquest of Makkah.",
      "history_ar": "تذكر كتب السيرة أن النبي ﷺ استحضر قول يوسف عليه السلام حين عفا عن قريش يوم فتح مكة.",
      "video_hook": "His brothers threw him in a well—and when he became ruler, he forgave them instantly!",
      "surah": 12,
      "ayah": 92,
      "highlight": "قَالَ لَا تَثْرِيبَ عَلَيْكُمُ الْيَوْمَ ۖ يَغْفِرُ اللَّهُ لَكُمْ",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-21-83",
      "level": 3,
      "type": "passage",
      "col": 0.1607,
      "ref": "Al-Anbiya 21:83",
      "title_en": "Most Merciful of the Merciful",
      "title_ar": "أرحم الراحمين",
      "arabic": "وَأَيُّوبَ إِذْ نَادَىٰ رَبَّهُ أَنِّي مَسَّنِيَ الضُّرُّ وَأَنْتَ أَرْحَمُ الرَّاحِمِينَ",
      "translation": "And [mention] Job, when he called to his Lord, \"Indeed, adversity has touched me, and you are the Most Merciful of the merciful.\"",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Scholars point to the courtesy of Ayyub's du'a: he mentioned his hardship and praised Allah's mercy, without complaint against Allah.",
          "note_ar": ""
        }
      ],
      "history_en": "A timeless anchor for anyone facing sickness or long hardship.",
      "history_ar": "نموذج خالد للأدب مع الله والصبر الجميل في أوقات الابتلاء.",
      "video_hook": "Ayyub faced long illness and loss—and his du'a was one gentle, hopeful sentence!",
      "surah": 21,
      "ayah": 83,
      "highlight": "وَأَيُّوبَ إِذْ نَادَىٰ رَبَّهُ أَنِّي مَسَّنِيَ الضُّرُّ وَأَنْتَ أَرْحَمُ الرَّاحِمِينَ",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-26-62",
      "level": 3,
      "type": "passage",
      "col": 0.1964,
      "ref": "Ash-Shu'ara 26:62",
      "title_en": "My Lord Is With Me",
      "title_ar": "كلا إن معي ربي",
      "arabic": "قَالَ كَلَّا ۖ إِنَّ مَعِيَ رَبِّي سَيَهْدِينِ",
      "translation": "[Moses] said, \"No! Indeed, with me is my Lord; He will guide me.\"",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Certainty in Allah turns impossible moments into calm trust.",
          "note_ar": ""
        }
      ],
      "history_en": "Spoken at the sea when Pharaoh's army closed in and the people said 'We are surely overtaken!' (26:61). Allah then commanded Musa to strike the sea with his staff (26:63).",
      "history_ar": "قالها موسى عليه السلام عند البحر حين أدركهم جيش فرعون وقال أصحابه: إنا لمدركون (الشعراء ٦١)، فأمره الله أن يضرب بعصاه البحر (الشعراء ٦٣).",
      "video_hook": "Sea ahead. Army behind. Zero boats. Yet Musa answered with total calm!",
      "surah": 26,
      "ayah": 62,
      "highlight": "قَالَ كَلَّا ۖ إِنَّ مَعِيَ رَبِّي سَيَهْدِينِ",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-34-13",
      "level": 3,
      "type": "passage",
      "col": 0.2321,
      "ref": "Saba 34:13",
      "title_en": "Work in Gratitude",
      "title_ar": "اعملوا آل داود شكراً",
      "arabic": "يَعْمَلُونَ لَهُ مَا يَشَاءُ مِنْ مَحَارِيبَ وَتَمَاثِيلَ وَجِفَانٍ كَالْجَوَابِ وَقُدُورٍ رَاسِيَاتٍ ۚ اعْمَلُوا آلَ دَاوُودَ شُكْرًا ۚ وَقَلِيلٌ مِنْ عِبَادِيَ الشَّكُورُ",
      "translation": "They made for him what he willed of elevated chambers, statues, bowls like reservoirs, and stationary kettles. [We said], \"Work, O family of David, in gratitude.\" And few of My servants are grateful.",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "True gratitude isn't only words—it's active good work done in service to others.",
          "note_ar": ""
        }
      ],
      "history_en": "An authentic hadith (Sahih al-Bukhari) reports that Dawud (AS) ate only from the work of his own hands, even though he was a king.",
      "history_ar": "ورد في صحيح البخاري أن داود عليه السلام كان لا يأكل إلا من عمل يده مع أنه كان ملكاً.",
      "video_hook": "Gratitude isn't just saying 'thanks'—it's DOING good with your blessings!",
      "surah": 34,
      "ayah": 13,
      "highlight": "اعْمَلُوا آلَ دَاوُودَ شُكْرًا ۚ وَقَلِيلٌ مِنْ عِبَادِيَ الشَّكُورُ",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-27-19",
      "level": 3,
      "type": "passage",
      "col": 0.2679,
      "ref": "An-Naml 27:19",
      "title_en": "The Smiling King",
      "title_ar": "فتبسم ضاحكاً من قولها",
      "arabic": "فَتَبَسَّمَ ضَاحِكًا مِنْ قَوْلِهَا وَقَالَ رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَدْخِلْنِي بِرَحْمَتِكَ فِي عِبَادِكَ الصَّالِحِينَ",
      "translation": "So [Solomon] smiled, amused at her speech, and said, \"My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents and to do righteousness of which You approve. And admit me by Your mercy into [the ranks of] Your righteous servants.\"",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Sulaiman smiled on hearing a tiny ant warn her colony (27:18), and turned that moment into gratitude to Allah.",
          "note_ar": ""
        }
      ],
      "history_en": "Teaches kids that leadership means kindness, humility, and noticing the little ones.",
      "history_ar": "تُعلّمنا الآية أن القائد العظيم يرحم حتى أصغر المخلوقات ويشكر الله دائماً.",
      "video_hook": "The mightiest king heard ONE tiny ant—then smiled and thanked Allah!",
      "surah": 27,
      "ayah": 19,
      "highlight": "فَتَبَسَّمَ ضَاحِكًا مِنْ قَوْلِهَا وَقَالَ رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-21-87",
      "level": 3,
      "type": "passage",
      "col": 0.3036,
      "ref": "Al-Anbiya 21:87",
      "title_en": "Light in the Darkness",
      "title_ar": "لا إله إلا أنت سبحانك",
      "arabic": "وَذَا النُّونِ إِذْ ذَهَبَ مُغَاضِبًا فَظَنَّ أَنْ لَنْ نَقْدِرَ عَلَيْهِ فَنَادَىٰ فِي الظُّلُمَاتِ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
      "translation": "And [mention] the man of the fish, when he went off in anger and thought that We would not decree [anything] upon him. And he called out within the darknesses, \"There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.\"",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "A du'a combining tawhid, glorification and humble admission. The next ayah (21:88) says Allah answered him and saved him from distress—'and thus do We save the believers.'",
          "note_ar": ""
        }
      ],
      "history_en": "Spoken inside the belly of the whale, becoming one of the most beloved supplications in Islam.",
      "history_ar": "دعا بها يونس عليه السلام في الظلمات فنجّاه الله وجعلها فرجاً للمؤمنين.",
      "video_hook": "Trapped in THREE layers of darkness—and one humble du'a opened the sky!",
      "surah": 21,
      "ayah": 87,
      "highlight": "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-19-4",
      "level": 3,
      "type": "passage",
      "col": 0.3393,
      "ref": "Maryam 19:4",
      "title_en": "Never Disappointed in Du'a",
      "title_ar": "ولم أكن بدعائك رب شقيا",
      "arabic": "قَالَ رَبِّ إِنِّي وَهَنَ الْعَظْمُ مِنِّي وَاشْتَعَلَ الرَّأْسُ شَيْبًا وَلَمْ أَكُنْ بِدُعَائِكَ رَبِّ شَقِيًّا",
      "translation": "He said, \"My Lord, indeed my bones have weakened, and my head has filled with white, and never have I been in my supplication to You, my Lord, unhappy.",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Zakariya teaches us to keep praying with warm optimism even when things seem impossible.",
          "note_ar": ""
        }
      ],
      "history_en": "Allah answered his lifelong prayer by blessing him with Prophet Yahya (AS).",
      "history_ar": "استجاب الله دعاءه الصادق ورزقه يحيى عليه السلام على كبر سنه.",
      "video_hook": "Old, tired, and zero chances left—yet Zakariya refused to stop hoping!",
      "surah": 19,
      "ayah": 4,
      "highlight": "وَلَمْ أَكُنْ بِدُعَائِكَ رَبِّ شَقِيًّا",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-19-32",
      "level": 3,
      "type": "passage",
      "col": 0.375,
      "ref": "Maryam 19:32",
      "title_en": "Dutiful to My Mother",
      "title_ar": "وبراً بوالدتي",
      "arabic": "وَبَرًّا بِوَالِدَتِي وَلَمْ يَجْعَلْنِي جَبَّارًا شَقِيًّا",
      "translation": "And [made me] dutiful to my mother, and He has not made me a wretched tyrant.",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Miraculously speaking as an infant, Isa immediately highlighted kindness to his mother Maryam.",
          "note_ar": ""
        }
      ],
      "history_en": "Shows the elevated honor of mothers across prophetic tradition.",
      "history_ar": "من أول كلمات عيسى عليه السلام في المهد: برّ والدته مريم عليها السلام.",
      "video_hook": "His very first speech as a baby included a love letter to his mom!",
      "surah": 19,
      "ayah": 32,
      "highlight": "وَبَرًّا بِوَالِدَتِي وَلَمْ يَجْعَلْنِي جَبَّارًا شَقِيًّا",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-21-107",
      "level": 3,
      "type": "passage",
      "col": 0.4107,
      "ref": "Al-Anbiya 21:107",
      "title_en": "Mercy to the Worlds",
      "title_ar": "رحمة للعالمين",
      "arabic": "وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِلْعَالَمِينَ",
      "translation": "And We have not sent you, [O Muhammad], except as a mercy to the worlds.",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Prophet Muhammad's (peace be upon him) message brought mercy not only to believers, but to all humanity and creation.",
          "note_ar": ""
        }
      ],
      "history_en": "Summarizes the mission of the final Messenger ﷺ: a mercy to all the worlds.",
      "history_ar": "تلخّص رسالة النبي صلى الله عليه وسلم في خمس كلمات مشرقة: رحمة للعالمين.",
      "video_hook": "The whole mission of the final Prophet summed up in 5 unforgettable words!",
      "surah": 21,
      "ayah": 107,
      "highlight": "وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِلْعَالَمِينَ",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-31-17",
      "level": 3,
      "type": "passage",
      "col": 0.4464,
      "ref": "Luqman 31:17",
      "title_en": "Wisdom to a Child",
      "title_ar": "يا بني أقم الصلاة",
      "arabic": "يَا بُنَيَّ أَقِمِ الصَّلَاةَ وَأْمُرْ بِالْمَعْرُوفِ وَانْهَ عَنِ الْمُنْكَرِ وَاصْبِرْ عَلَىٰ مَا أَصَابَكَ ۖ إِنَّ ذَٰلِكَ مِنْ عَزْمِ الْأُمُورِ",
      "translation": "O my son, establish prayer, enjoin what is right, forbid what is wrong, and be patient over what befalls you. Indeed, [all] that is of the matters [requiring] determination.",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Warm parenting always starts with affection ('Ya Bunayya').",
          "note_ar": ""
        }
      ],
      "history_en": "A timeless ethical roadmap preserved for families and children.",
      "history_ar": "منهج تربوي خالد يجمع بين العبادة والشجاعة والصبر.",
      "video_hook": "The gentlest parenting lesson in history starts with 'O my dear son!'",
      "surah": 31,
      "ayah": 17,
      "highlight": "يَا بُنَيَّ أَقِمِ الصَّلَاةَ وَأْمُرْ بِالْمَعْرُوفِ وَانْهَ عَنِ الْمُنْكَرِ وَاصْبِرْ",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-17-23",
      "level": 3,
      "type": "passage",
      "col": 0.4821,
      "ref": "Al-Isra 17:23",
      "title_en": "Speak Gently to Parents",
      "title_ar": "وبالوالدين إحسانا",
      "arabic": "وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا ۚ إِمَّا يَبْلُغَنَّ عِنْدَكَ الْكِبَرَ أَحَدُهُمَا أَوْ كِلَاهُمَا فَلَا تَقُلْ لَهُمَا أُفٍّ وَلَا تَنْهَرْهُمَا وَقُلْ لَهُمَا قَوْلًا كَرِيمًا",
      "translation": "And your Lord has decreed that you not worship except Him, and to parents, good treatment. Whether one or both of them reach old age [while] with you, say not to them [so much as], \"uff,\" and do not repel them but speak to them a noble word.",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Placing kindness to parents right beside worship of Allah shows family mercy's rank.",
          "note_ar": ""
        }
      ],
      "history_en": "Reshaped family ethics in Arabia with lasting honor for mothers and fathers.",
      "history_ar": "رسّخت بر الوالدين مكانةً تاليةً لتوحيد الله.",
      "video_hook": "One tiny 2-letter sigh you should never say to Mom or Dad!",
      "surah": 17,
      "ayah": 23,
      "highlight": "وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-2-261",
      "level": 3,
      "type": "passage",
      "col": 0.5179,
      "ref": "Al-Baqarah 2:261",
      "title_en": "One Grain → 700!",
      "title_ar": "سبع سنابل",
      "arabic": "مَثَلُ الَّذِينَ يُنْفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنْبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنْبُلَةٍ مِائَةُ حَبَّةٍ ۗ وَاللَّهُ يُضَاعِفُ لِمَنْ يَشَاءُ ۗ وَاللَّهُ وَاسِعٌ عَلِيمٌ",
      "translation": "The example of those who spend their wealth in the way of Allah is like a seed [of grain] which grows seven spikes; in each spike is a hundred grains. And Allah multiplies [His reward] for whom He wills. And Allah is all-Encompassing and Knowing.",
      "revelation": "Madinan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Giving never shrinks your treasure—it plants a multiplied harvest!",
          "note_ar": ""
        }
      ],
      "history_en": "Often cited by scholars to encourage charity in the way of Allah, including waqf (endowments) and Sadaqah Jariyah.",
      "history_ar": "يستشهد بها العلماء في الحث على الإنفاق في سبيل الله، ومنه الوقف والصدقة الجارية.",
      "video_hook": "The only math where giving 1 coin turns into 700!",
      "surah": 2,
      "ayah": 261,
      "highlight": "كَمَثَلِ حَبَّةٍ أَنْبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنْبُلَةٍ مِائَةُ حَبَّةٍ",
      "translation_src": "Saheeh International",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud"
    },
    {
      "id": "v-2-37",
      "level": 3,
      "type": "passage",
      "col": 0.5536,
      "surah": 2,
      "ayah": 37,
      "ref": "Al-Baqara 2:37",
      "title_en": "Words of Repentance",
      "title_ar": "كلمات التوبة",
      "arabic": "فَتَلَقَّىٰ آدَمُ مِنْ رَبِّهِ كَلِمَاتٍ فَتَابَ عَلَيْهِ ۚ إِنَّهُ هُوَ التَّوَّابُ الرَّحِيمُ",
      "highlight": "فَتَلَقَّىٰ آدَمُ مِنْ رَبِّهِ كَلِمَاتٍ فَتَابَ عَلَيْهِ ۚ إِنَّهُ هُوَ التَّوَّابُ الرَّحِيمُ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "Then Adam received from his Lord [some] words, and He accepted his repentance. Indeed, it is He who is the Accepting of repentance, the Merciful.",
      "translation_src": "Saheeh International",
      "revelation": "Madinan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Allah Himself taught Adam words to ask forgiveness, showing that mercy always welcomes those who return.",
          "note_ar": ""
        }
      ],
      "history_en": "First human and prophet; honored by Allah and taught how to seek forgiveness humbly.",
      "history_ar": "أول البشر وأول الأنبياء؛ علّمه الله كلمات التوبة فتاب عليه وفتح باب الرحمة للناس.",
      "video_hook": "When Adam made a mistake, Allah didn't shut the door—He taught him how to ask for forgiveness!"
    },
    {
      "id": "v-19-56",
      "level": 3,
      "type": "passage",
      "col": 0.5893,
      "surah": 19,
      "ayah": 56,
      "ref": "Maryam 19:56",
      "title_en": "A Man of Truth",
      "title_ar": "صديقاً نبياً",
      "arabic": "وَاذْكُرْ فِي الْكِتَابِ إِدْرِيسَ ۚ إِنَّهُ كَانَ صِدِّيقًا نَبِيًّا",
      "highlight": "وَاذْكُرْ فِي الْكِتَابِ إِدْرِيسَ ۚ إِنَّهُ كَانَ صِدِّيقًا نَبِيًّا",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "And mention in the Book, Idrees. Indeed, he was a man of truth and a prophet.",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Being known as 'siddiq' (deeply truthful) highlights sincerity in speech and action.",
          "note_ar": ""
        }
      ],
      "history_en": "Praised in Surah Maryam (19:56–57) for truthfulness and being raised to a high station.",
      "history_ar": "أثنى الله عليه في سورة مريم بالصدق والنبوة ورفع مكانته.",
      "video_hook": "One word describes Prophet Idris in the Quran: deeply truthful!"
    },
    {
      "id": "v-11-56",
      "level": 3,
      "type": "passage",
      "col": 0.625,
      "surah": 11,
      "ayah": 56,
      "ref": "Hud 11:56",
      "title_en": "Complete Trust in Allah",
      "title_ar": "توكلت على الله",
      "arabic": "إِنِّي تَوَكَّلْتُ عَلَى اللَّهِ رَبِّي وَرَبِّكُمْ ۚ مَا مِنْ دَابَّةٍ إِلَّا هُوَ آخِذٌ بِنَاصِيَتِهَا ۚ إِنَّ رَبِّي عَلَىٰ صِرَاطٍ مُسْتَقِيمٍ",
      "highlight": "إِنِّي تَوَكَّلْتُ عَلَى اللَّهِ رَبِّي وَرَبِّكُمْ ۚ مَا مِنْ دَابَّةٍ إِلَّا هُوَ آخِذٌ بِنَاصِيَتِهَا ۚ إِنَّ رَبِّي عَلَىٰ صِرَاطٍ مُسْتَقِيمٍ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "Indeed, I have relied upon Allah, my Lord and your Lord. There is no creature but that He holds its forelock. Indeed, my Lord is on a path [that is] straight.\"",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Even when standing alone against a proud nation ('Ad), Hud relied calmly on Allah's wisdom and justice.",
          "note_ar": ""
        }
      ],
      "history_en": "Sent to the powerful people of 'Ad to call them to tawhid and humility.",
      "history_ar": "أُرسل إلى قوم عاد الأقوياء ليدعوهم إلى التوحيد والتواضع لله.",
      "video_hook": "He stood alone against a whole city of giants—with one unshakable shield: Tawakkul!"
    },
    {
      "id": "v-7-73",
      "level": 3,
      "type": "passage",
      "col": 0.6607,
      "surah": 7,
      "ayah": 73,
      "ref": "Al-A'raaf 7:73",
      "title_en": "Clear Proof to Thamud",
      "title_ar": "إلى ثمود",
      "arabic": "وَإِلَىٰ ثَمُودَ أَخَاهُمْ صَالِحًا ۗ قَالَ يَا قَوْمِ اعْبُدُوا اللَّهَ مَا لَكُمْ مِنْ إِلَٰهٍ غَيْرُهُ ۖ قَدْ جَاءَتْكُمْ بَيِّنَةٌ مِنْ رَبِّكُمْ ۖ هَٰذِهِ نَاقَةُ اللَّهِ لَكُمْ آيَةً ۖ فَذَرُوهَا تَأْكُلْ فِي أَرْضِ اللَّهِ ۖ وَلَا تَمَسُّوهَا بِسُوءٍ فَيَأْخُذَكُمْ عَذَابٌ أَلِيمٌ",
      "highlight": "وَإِلَىٰ ثَمُودَ أَخَاهُمْ صَالِحًا ۗ قَالَ يَا قَوْمِ اعْبُدُوا اللَّهَ مَا لَكُمْ مِنْ إِلَٰهٍ غَيْرُهُ ۖ قَدْ جَاءَتْكُمْ بَيِّنَةٌ مِنْ رَبِّكُمْ ۖ هَٰذِهِ نَاقَةُ اللَّهِ لَكُمْ آيَةً ۖ فَذَرُوهَا تَأْكُلْ فِي أَرْضِ اللَّهِ ۖ وَلَا تَمَسُّوهَا بِسُوءٍ فَيَأْخُذَكُمْ عَذَابٌ أَلِيمٌ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "And to the Thamud [We sent] their brother Salih. He said, \"O my people, worship Allah; you have no deity other than Him. There has come to you clear evidence from your Lord. This is the she-camel of Allah [sent] to you as a sign. So leave her to eat within Allah 's land and do not touch her with harm, lest there seize you a painful punishment.",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Salih called Thamud to worship Allah alone and treat His blessings—including the she-camel—with care.",
          "note_ar": ""
        }
      ],
      "history_en": "Sent to the stone-carving people of Thamud with the miraculous she-camel as a test of obedience.",
      "history_ar": "أُرسل إلى قوم ثمود الذين ينحتون الجبال بيوتاً، وكانت الناقة آية واضحة على صدقه.",
      "video_hook": "A people who carved houses in mountains—and a gentle sign that tested their hearts!"
    },
    {
      "id": "v-26-169",
      "level": 3,
      "type": "passage",
      "col": 0.6964,
      "surah": 26,
      "ayah": 169,
      "ref": "Ash-Shu'araa 26:169",
      "title_en": "Prayer for Safety",
      "title_ar": "رب نجني وأهلي",
      "arabic": "رَبِّ نَجِّنِي وَأَهْلِي مِمَّا يَعْمَلُونَ",
      "highlight": "رَبِّ نَجِّنِي وَأَهْلِي مِمَّا يَعْمَلُونَ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "My Lord, save me and my family from [the consequence of] what they do.\"",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "When surrounded by corruption, Lut kept preaching with patience and turned to Allah for protection.",
          "note_ar": ""
        }
      ],
      "history_en": "Nephew of Ibrahim (AS) who called his people toward goodness, dignity, and moral purity.",
      "history_ar": "دعا قومه إلى العفة والطهارة والاستقامة والتجأ إلى الله في الشدة.",
      "video_hook": "When everyone around him went the wrong way, Prophet Lut stood firm and prayed for safety!"
    },
    {
      "id": "v-37-112",
      "level": 3,
      "type": "passage",
      "col": 0.7321,
      "surah": 37,
      "ayah": 112,
      "ref": "As-Saaffaat 37:112",
      "title_en": "Glad Tidings of Ishaq",
      "title_ar": "وبشرناه بإسحاق",
      "arabic": "وَبَشَّرْنَاهُ بِإِسْحَاقَ نَبِيًّا مِنَ الصَّالِحِينَ",
      "highlight": "وَبَشَّرْنَاهُ بِإِسْحَاقَ نَبِيًّا مِنَ الصَّالِحِينَ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "And We gave him good tidings of Isaac, a prophet from among the righteous.",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Allah blessed Ibrahim (AS) with Ishaq—a prophet among the righteous whose line carried guidance forward.",
          "note_ar": ""
        }
      ],
      "history_en": "Son of Ibrahim and Sarah, father of Yaqub (AS), honored across the Quran as a righteous prophet.",
      "history_ar": "ابن إبراهيم وسارة عليهما السلام ووالد يعقوب، بشّر الله به نبياً من الصالحين.",
      "video_hook": "A joyful promise to an elderly couple: a righteous son who became a prophet!"
    },
    {
      "id": "v-12-86",
      "level": 3,
      "type": "passage",
      "col": 0.7679,
      "surah": 12,
      "ayah": 86,
      "ref": "Yusuf 12:86",
      "title_en": "Grief Shared With Allah",
      "title_ar": "أشكو بثي وحزني إلى الله",
      "arabic": "قَالَ إِنَّمَا أَشْكُو بَثِّي وَحُزْنِي إِلَى اللَّهِ وَأَعْلَمُ مِنَ اللَّهِ مَا لَا تَعْلَمُونَ",
      "highlight": "قَالَ إِنَّمَا أَشْكُو بَثِّي وَحُزْنِي إِلَى اللَّهِ وَأَعْلَمُ مِنَ اللَّهِ مَا لَا تَعْلَمُونَ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "He said, \"I only complain of my suffering and my grief to Allah, and I know from Allah that which you do not know.",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Beautiful patience (Sabr Jamil) doesn't mean hiding tears—it means taking your sorrow straight to Allah with hope.",
          "note_ar": ""
        }
      ],
      "history_en": "Father of Yusuf (AS), remembered for decades of tender hope and steadfast trust.",
      "history_ar": "والد يوسف عليه السلام، قدوة خالدة في الصبر الجميل وحسن الظن بالله.",
      "video_hook": "He cried for years missing his son—yet never lost hope in Allah for a single day!"
    },
    {
      "id": "v-11-88",
      "level": 3,
      "type": "passage",
      "col": 0.8036,
      "surah": 11,
      "ayah": 88,
      "ref": "Hud 11:88",
      "title_en": "Reform & Reliance",
      "title_ar": "وما توفيقي إلا بالله",
      "arabic": "قَالَ يَا قَوْمِ أَرَأَيْتُمْ إِنْ كُنْتُ عَلَىٰ بَيِّنَةٍ مِنْ رَبِّي وَرَزَقَنِي مِنْهُ رِزْقًا حَسَنًا ۚ وَمَا أُرِيدُ أَنْ أُخَالِفَكُمْ إِلَىٰ مَا أَنْهَاكُمْ عَنْهُ ۚ إِنْ أُرِيدُ إِلَّا الْإِصْلَاحَ مَا اسْتَطَعْتُ ۚ وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ ۚ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ",
      "highlight": "قَالَ يَا قَوْمِ أَرَأَيْتُمْ إِنْ كُنْتُ عَلَىٰ بَيِّنَةٍ مِنْ رَبِّي وَرَزَقَنِي مِنْهُ رِزْقًا حَسَنًا ۚ وَمَا أُرِيدُ أَنْ أُخَالِفَكُمْ إِلَىٰ مَا أَنْهَاكُمْ عَنْهُ ۚ إِنْ أُرِيدُ إِلَّا الْإِصْلَاحَ مَا اسْتَطَعْتُ ۚ وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ ۚ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "He said, \"O my people, have you considered: if I am upon clear evidence from my Lord and He has provided me with a good provision from Him...? And I do not intend to differ from you in that which I have forbidden you; I only intend reform as much as I am able. And my success is not but through Allah. Upon him I have relied, and to Him I return.",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Every sincere effort for fairness depends first and last on tawfiq (help and success) from Allah.",
          "note_ar": ""
        }
      ],
      "history_en": "Sent to Madyan to establish honest weights, fair business, and compassion in the marketplace.",
      "history_ar": "أُرسل إلى أهل مدين لإقامة العدل في الكيل والميزان والصدق في المعاملات.",
      "video_hook": "Before fixing the market, Prophet Shu'ayb taught the secret word of success: Tawfiq!"
    },
    {
      "id": "v-19-53",
      "level": 3,
      "type": "passage",
      "col": 0.8393,
      "surah": 19,
      "ayah": 53,
      "ref": "Maryam 19:53",
      "title_en": "A Brother as a Prophet",
      "title_ar": "أخاه هارون نبياً",
      "arabic": "وَوَهَبْنَا لَهُ مِنْ رَحْمَتِنَا أَخَاهُ هَارُونَ نَبِيًّا",
      "highlight": "وَوَهَبْنَا لَهُ مِنْ رَحْمَتِنَا أَخَاهُ هَارُونَ نَبِيًّا",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "And We gave him out of Our mercy his brother Aaron as a prophet.",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Musa prayed for his brother to share the mission, and Allah answered—showing the power of loving teamwork.",
          "note_ar": ""
        }
      ],
      "history_en": "Older brother of Musa (AS), gifted with clear, gentle speech to support the prophetic mission.",
      "history_ar": "أخو موسى عليه السلام، وهبه الله النبوة عوناً لأخيه بفصاحته ورفقه.",
      "video_hook": "Even a mighty prophet asked Allah for one helper: his own brother!"
    },
    {
      "id": "v-21-85",
      "level": 3,
      "type": "passage",
      "col": 0.875,
      "surah": 21,
      "ayah": 85,
      "ref": "Al-Anbiyaa 21:85",
      "title_en": "Among the Patient",
      "title_ar": "كل من الصابرين",
      "arabic": "وَإِسْمَاعِيلَ وَإِدْرِيسَ وَذَا الْكِفْلِ ۖ كُلٌّ مِنَ الصَّابِرِينَ",
      "highlight": "وَإِسْمَاعِيلَ وَإِدْرِيسَ وَذَا الْكِفْلِ ۖ كُلٌّ مِنَ الصَّابِرِينَ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "And [mention] Ishmael and Idrees and Dhul-Kifl; all were of the patient.",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Grouped directly with Ismail and Idris as models of patience and keeping responsibility.",
          "note_ar": ""
        }
      ],
      "history_en": "Honored in Surah Al-Anbiya and Surah Sad among the patient and righteous prophets.",
      "history_ar": "ذُكر في القرآن مع إسماعيل وإدريس عليهما السلام من الصابرين والأخيار.",
      "video_hook": "One golden badge unites Dhul-Kifl, Ismail, and Idris in the Quran: patience!"
    },
    {
      "id": "v-37-130",
      "level": 3,
      "type": "passage",
      "col": 0.9107,
      "surah": 37,
      "ayah": 130,
      "ref": "As-Saaffaat 37:130",
      "title_en": "Peace Upon Ilyas",
      "title_ar": "سلام على إل ياسين",
      "arabic": "سَلَامٌ عَلَىٰ إِلْ يَاسِينَ",
      "highlight": "سَلَامٌ عَلَىٰ إِلْ يَاسِينَ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "\"Peace upon Elias.\"",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "After calling his people back from false idols, Allah honored Ilyas with lasting peace and praise.",
          "note_ar": ""
        }
      ],
      "history_en": "A devoted messenger remembered in Surah As-Saffat for unwavering devotion to the One God.",
      "history_ar": "نبي كريم دعا قومه إلى عبادة الله وحده فخلّد الله ذكره بالسلام.",
      "video_hook": "He never bowed to false idols—and Allah answered with eternal peace upon his name!"
    },
    {
      "id": "v-38-48",
      "level": 3,
      "type": "passage",
      "col": 0.9464,
      "surah": 38,
      "ayah": 48,
      "ref": "Saad 38:48",
      "title_en": "Among the Best",
      "title_ar": "وكل من الأخيار",
      "arabic": "وَاذْكُرْ إِسْمَاعِيلَ وَالْيَسَعَ وَذَا الْكِفْلِ ۖ وَكُلٌّ مِنَ الْأَخْيَارِ",
      "highlight": "وَاذْكُرْ إِسْمَاعِيلَ وَالْيَسَعَ وَذَا الْكِفْلِ ۖ وَكُلٌّ مِنَ الْأَخْيَارِ",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "And remember Ishmael, Elisha and Dhul-Kifl, and all are among the outstanding.",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Listed alongside Ismail and Dhul-Kifl as 'among the best'—quiet faithfulness remembered forever.",
          "note_ar": ""
        }
      ],
      "history_en": "Honored in Surah Al-An'am and Surah Sad for continuing prophetic guidance with integrity.",
      "history_ar": "ذكره الله في القرآن من الأخيار الذين حملوا رسالة الهداية بثبات.",
      "video_hook": "You don't need a loud spotlight—Allah calls Al-Yasa 'among the very best'!"
    },
    {
      "id": "v-19-13",
      "level": 3,
      "type": "passage",
      "col": 0.9821,
      "surah": 19,
      "ayah": 13,
      "ref": "Maryam 19:13",
      "title_en": "Affection & Purity",
      "title_ar": "وحناناً من لدنا وزكاة",
      "arabic": "وَحَنَانًا مِنْ لَدُنَّا وَزَكَاةً ۖ وَكَانَ تَقِيًّا",
      "highlight": "وَحَنَانًا مِنْ لَدُنَّا وَزَكَاةً ۖ وَكَانَ تَقِيًّا",
      "arabic_src": "Tanzil quran-simple via AlQuran Cloud",
      "translation": "And affection from Us and purity, and he was fearing of Allah",
      "translation_src": "Saheeh International",
      "revelation": "Makkan surah",
      "scholars": [
        {
          "name": "Learner note",
          "note": "Allah granted Yahya wisdom from childhood along with tenderness of heart, purity, and kindness to parents.",
          "note_ar": ""
        }
      ],
      "history_en": "Son of Prophet Zakariyya (AS), blessed as a child with compassion, humility, and taqwa.",
      "history_ar": "ابن زكريا عليه السلام، آتاه الله الحكم صبياً وحناناً وطهارة وبراً بوالديه.",
      "video_hook": "What makes a heart truly special? The Quran highlights Yahya's tenderness and purity!"
    }
  ],
  "edges": [
    {
      "from": "quran",
      "to": "p-prophets",
      "kind": "tree"
    },
    {
      "from": "quran",
      "to": "p-iman",
      "kind": "tree"
    },
    {
      "from": "quran",
      "to": "p-deeds",
      "kind": "tree"
    },
    {
      "from": "quran",
      "to": "p-charity",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-nuh",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-ibrahim",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-ismail",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-yusuf",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-ayyub",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-musa",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-dawud",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-sulaiman",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-yunus",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-zakariya",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-isa",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-muhammad",
      "kind": "tree"
    },
    {
      "from": "p-iman",
      "to": "t-ibrahim",
      "kind": "cross"
    },
    {
      "from": "p-iman",
      "to": "t-musa",
      "kind": "cross"
    },
    {
      "from": "p-iman",
      "to": "t-yunus",
      "kind": "cross"
    },
    {
      "from": "p-iman",
      "to": "t-zakariya",
      "kind": "cross"
    },
    {
      "from": "p-deeds",
      "to": "t-luqman",
      "kind": "tree"
    },
    {
      "from": "p-deeds",
      "to": "t-parents",
      "kind": "tree"
    },
    {
      "from": "p-deeds",
      "to": "t-isa",
      "kind": "cross"
    },
    {
      "from": "p-deeds",
      "to": "t-muhammad",
      "kind": "cross"
    },
    {
      "from": "p-charity",
      "to": "t-sadaqah",
      "kind": "tree"
    },
    {
      "from": "p-charity",
      "to": "t-dawud",
      "kind": "cross"
    },
    {
      "from": "p-charity",
      "to": "t-sulaiman",
      "kind": "cross"
    },
    {
      "from": "t-nuh",
      "to": "v-11-41",
      "kind": "tree"
    },
    {
      "from": "t-ibrahim",
      "to": "v-2-127",
      "kind": "tree"
    },
    {
      "from": "t-ismail",
      "to": "v-19-54",
      "kind": "tree"
    },
    {
      "from": "t-yusuf",
      "to": "v-12-92",
      "kind": "tree"
    },
    {
      "from": "t-ayyub",
      "to": "v-21-83",
      "kind": "tree"
    },
    {
      "from": "t-musa",
      "to": "v-26-62",
      "kind": "tree"
    },
    {
      "from": "t-dawud",
      "to": "v-34-13",
      "kind": "tree"
    },
    {
      "from": "t-sulaiman",
      "to": "v-27-19",
      "kind": "tree"
    },
    {
      "from": "t-yunus",
      "to": "v-21-87",
      "kind": "tree"
    },
    {
      "from": "t-zakariya",
      "to": "v-19-4",
      "kind": "tree"
    },
    {
      "from": "t-isa",
      "to": "v-19-32",
      "kind": "tree"
    },
    {
      "from": "t-muhammad",
      "to": "v-21-107",
      "kind": "tree"
    },
    {
      "from": "t-luqman",
      "to": "v-31-17",
      "kind": "tree"
    },
    {
      "from": "t-parents",
      "to": "v-17-23",
      "kind": "tree"
    },
    {
      "from": "t-sadaqah",
      "to": "v-2-261",
      "kind": "tree"
    },
    {
      "from": "v-2-127",
      "to": "v-19-54",
      "kind": "cross"
    },
    {
      "from": "v-19-32",
      "to": "v-17-23",
      "kind": "cross"
    },
    {
      "from": "v-34-13",
      "to": "v-27-19",
      "kind": "cross"
    },
    {
      "from": "v-21-83",
      "to": "v-21-87",
      "kind": "cross"
    },
    {
      "from": "v-12-92",
      "to": "v-21-107",
      "kind": "cross"
    },
    {
      "from": "v-31-17",
      "to": "v-17-23",
      "kind": "cross"
    },
    {
      "from": "p-prophets",
      "to": "t-adam",
      "kind": "tree"
    },
    {
      "from": "p-iman",
      "to": "t-adam",
      "kind": "cross"
    },
    {
      "from": "t-adam",
      "to": "v-2-37",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-idris",
      "kind": "tree"
    },
    {
      "from": "p-deeds",
      "to": "t-idris",
      "kind": "cross"
    },
    {
      "from": "t-idris",
      "to": "v-19-56",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-hud",
      "kind": "tree"
    },
    {
      "from": "p-iman",
      "to": "t-hud",
      "kind": "cross"
    },
    {
      "from": "t-hud",
      "to": "v-11-56",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-salih",
      "kind": "tree"
    },
    {
      "from": "p-deeds",
      "to": "t-salih",
      "kind": "cross"
    },
    {
      "from": "t-salih",
      "to": "v-7-73",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-lut",
      "kind": "tree"
    },
    {
      "from": "p-deeds",
      "to": "t-lut",
      "kind": "cross"
    },
    {
      "from": "t-lut",
      "to": "v-26-169",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-ishaq",
      "kind": "tree"
    },
    {
      "from": "p-iman",
      "to": "t-ishaq",
      "kind": "cross"
    },
    {
      "from": "t-ishaq",
      "to": "v-37-112",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-yaqub",
      "kind": "tree"
    },
    {
      "from": "p-iman",
      "to": "t-yaqub",
      "kind": "cross"
    },
    {
      "from": "t-yaqub",
      "to": "v-12-86",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-shuayb",
      "kind": "tree"
    },
    {
      "from": "p-charity",
      "to": "t-shuayb",
      "kind": "cross"
    },
    {
      "from": "t-shuayb",
      "to": "v-11-88",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-harun",
      "kind": "tree"
    },
    {
      "from": "p-deeds",
      "to": "t-harun",
      "kind": "cross"
    },
    {
      "from": "t-harun",
      "to": "v-19-53",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-dhulkifl",
      "kind": "tree"
    },
    {
      "from": "p-iman",
      "to": "t-dhulkifl",
      "kind": "cross"
    },
    {
      "from": "t-dhulkifl",
      "to": "v-21-85",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-ilyas",
      "kind": "tree"
    },
    {
      "from": "p-iman",
      "to": "t-ilyas",
      "kind": "cross"
    },
    {
      "from": "t-ilyas",
      "to": "v-37-130",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-alyasa",
      "kind": "tree"
    },
    {
      "from": "p-deeds",
      "to": "t-alyasa",
      "kind": "cross"
    },
    {
      "from": "t-alyasa",
      "to": "v-38-48",
      "kind": "tree"
    },
    {
      "from": "p-prophets",
      "to": "t-yahya",
      "kind": "tree"
    },
    {
      "from": "p-deeds",
      "to": "t-yahya",
      "kind": "cross"
    },
    {
      "from": "t-yahya",
      "to": "v-19-13",
      "kind": "tree"
    },
    {
      "from": "t-ibrahim",
      "to": "t-ishaq",
      "kind": "cross"
    },
    {
      "from": "t-ishaq",
      "to": "t-yaqub",
      "kind": "cross"
    },
    {
      "from": "t-yaqub",
      "to": "t-yusuf",
      "kind": "cross"
    },
    {
      "from": "t-musa",
      "to": "t-harun",
      "kind": "cross"
    },
    {
      "from": "t-zakariya",
      "to": "t-yahya",
      "kind": "cross"
    },
    {
      "from": "t-ibrahim",
      "to": "t-lut",
      "kind": "cross"
    },
    {
      "from": "t-ilyas",
      "to": "t-alyasa",
      "kind": "cross"
    },
    {
      "from": "t-ayyub",
      "to": "t-dhulkifl",
      "kind": "cross"
    }
  ],
  "meta": {
    "version": "2.0.0",
    "prophets": 25,
    "surahs_index": "data/surahs_index.json",
    "surahs_dir": "data/surahs/",
    "total_surahs": 114,
    "total_ayat": 6236,
    "schema": "nodes[level 0 root | 1 pillar | 2 topic (25 prophets + 3 lessons) | 3 passage]; passage = {surah, ayah, arabic (full ayah, exact), highlight, translation (Saheeh International)}",
    "tafsir_note": "Scholar notes are simplified paraphrases for children (cf. = 'compare'), not direct quotations."
  }
};
