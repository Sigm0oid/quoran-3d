// Interconnected Top-to-Bottom Quran Knowledge Graph Data
// Levels: 0 = Root, 1 = Pillars, 2 = Topics (Prophets & Lessons), 3 = Exact Passages (with Tafsir, Context & Video Spec)

window.QURAN_GRAPH = {
  nodes: [
    // LEVEL 0: ROOT
    {
      id: "quran", level: 0, type: "root", col: 0.5,
      title_en: "The Holy Quran", title_ar: "القرآن الكريم",
      sub_en: "Click any pillar, topic, or passage to explore",
      sub_ar: "اضغط على أي محور أو موضوع أو آية للاستكشاف"
    },

    // LEVEL 1: PILLARS / MAJOR THEMES
    { id: "p-prophets", level: 1, type: "pillar", col: 0.14, color: "#9E484A",
      title_en: "Prophets", title_ar: "الأنبياء والرسل",
      sub_en: "Stories & role models", sub_ar: "قصص وقدوة" },
    { id: "p-iman", level: 1, type: "pillar", col: 0.38, color: "#3B6E8C",
      title_en: "Iman & Belief", title_ar: "الإيمان والتوحيد",
      sub_en: "Heart, trust & purpose", sub_ar: "القلب والتوكل" },
    { id: "p-deeds", level: 1, type: "pillar", col: 0.62, color: "#5E8C61",
      title_en: "Good Deeds", title_ar: "الأعمال الصالحة",
      sub_en: "Akhlaq, parents & kindness", sub_ar: "الأخلاق وبر الوالدين" },
    { id: "p-charity", level: 1, type: "pillar", col: 0.86, color: "#C58B2B",
      title_en: "Charity & Gratitude", title_ar: "الصدقة والشكر",
      sub_en: "Giving, Sabr & Shukr", sub_ar: "العطاء والصبر والشكر" },

    // LEVEL 2: TOPICS (Prophets + Core Lessons)
    { id: "t-ibrahim", level: 2, type: "topic", col: 0.08,
      title_en: "Ibrahim (AS)", title_ar: "إبراهيم عليه السلام",
      sub_en: "Faith & sincerity", sub_ar: "التوحيد والتسليم" },
    { id: "t-yusuf", level: 2, type: "topic", col: 0.22,
      title_en: "Yusuf (AS)", title_ar: "يوسف عليه السلام",
      sub_en: "Patience & forgiveness", sub_ar: "الصبر والعفو" },
    { id: "t-musa", level: 2, type: "topic", col: 0.36,
      title_en: "Musa (AS)", title_ar: "موسى عليه السلام",
      sub_en: "Courage & trust", sub_ar: "الشجاعة والتوكل" },
    { id: "t-luqman", level: 2, type: "topic", col: 0.50,
      title_en: "Luqman's Wisdom", title_ar: "وصايا لقمان",
      sub_en: "Raising good hearts", sub_ar: "تربية القلوب" },
    { id: "t-parents", level: 2, type: "topic", col: 0.64,
      title_en: "Kindness to Parents", title_ar: "بر الوالدين",
      sub_en: "Gentle speech & mercy", sub_ar: "الرفق والإحسان" },
    { id: "t-sadaqah", level: 2, type: "topic", col: 0.78,
      title_en: "Charity (Sadaqah)", title_ar: "الإنفاق والصدقة",
      sub_en: "Multiplied reward", sub_ar: "مضاعفة الأجر" },
    { id: "t-shukr", level: 2, type: "topic", col: 0.92,
      title_en: "Gratitude & Sabr", title_ar: "الشكر والصبر",
      sub_en: "Increase & peace", sub_ar: "زيادة النعم والسكينة" },

    // LEVEL 3: EXACT PASSAGES
    {
      id: "v-2-124", level: 3, type: "passage", col: 0.08,
      ref: "Al-Baqarah 2:124–127",
      title_en: "Building the Ka'bah", title_ar: "بناء الكعبة المشرفة",
      arabic: "وَإِذْ يَرْفَعُ إِبْرَاهِيمُ الْقَوَاعِدَ مِنَ الْبَيْتِ وَإِسْمَاعِيلُ رَبَّنَا تَقَبَّلْ مِنَّا",
      translation: "And when Ibrahim and Ismail raised the foundations of the House, praying: 'Our Lord, accept this from us.'",
      revelation: "Madinan Period (~2 AH)",
      scholars: [
        { name: "Tafsir Ibn Kathir", note: "Ibrahim and Ismail worked humbly with their own hands while still begging Allah to accept their deed—teaching that sincerity matters more than pride in big achievements." },
        { name: "Tafsir as-Sa'di", note: "Shows the ideal balance between hard effort (building) and deep humility (du'a for acceptance)." }
      ],
      history_en: "Revealed in Madinah as the qiblah shifted toward Makkah, reminding believers of the ancient monotheistic roots of the Ka'bah built by Prophet Ibrahim and his son Ismail.",
      history_ar: "نزلت في المدينة المنورة تذكيراً بالأصل التوحيدي العريق للكعبة المشرفة التي رفع قواعدها إبراهيم وإسماعيل عليهما السلام.",
      video_status: "Script ready — animated-sticks exportable",
      video_hook: "They built the most famous house on Earth... and STILL asked humbly: 'Please accept it from us!'"
    },
    {
      id: "v-12-92", level: 3, type: "passage", col: 0.22,
      ref: "Yusuf 12:92",
      title_en: "No Blame Today", title_ar: "لا تثريب عليكم اليوم",
      arabic: "قَالَ لَا تَثْرِيبَ عَلَيْكُمُ الْيَوْمَ ۖ يَغْفِرُ اللَّهُ لَكُمْ ۖ وَهُوَ أَرْحَمُ الرَّاحِمِينَ",
      translation: "He said: 'No blame will there be upon you today. Allah will forgive you; and He is the Most Merciful of the merciful.'",
      revelation: "Makkan Period (Year of Sorrow era)",
      scholars: [
        { name: "Tafsir al-Qurtubi", note: "After years of betrayal and hardship, Yusuf chose instant forgiveness at his moment of greatest power—one of the highest displays of prophetic character." },
        { name: "Tafsir Ibn Kathir", note: "He didn't even scold his brothers; instead he comforted them and prayed for Allah's mercy upon them." }
      ],
      history_en: "Surah Yusuf was revealed during a deeply difficult time in Makkah to comfort the Prophet (peace be upon him). Years later, at the Conquest of Makkah, the Prophet echoed these exact words to forgive his former enemies!",
      history_ar: "نزلت سورة يوسف في مكة تسلية للنبي صلى الله عليه وسلم، ثم ردّد هذه الآية الكريمة يوم فتح مكة عفواً عاماً.",
      video_status: "Script ready — animated-sticks exportable",
      video_hook: "His brothers threw him in a well... and when he became ruler, guess what he said?"
    },
    {
      id: "v-26-62", level: 3, type: "passage", col: 0.36,
      ref: "Ash-Shu'ara 26:62",
      title_en: "My Lord Is With Me", title_ar: "كلا إن معي ربي",
      arabic: "قَالَ كَلَّا ۖ إِنَّ مَعِيَ رَبِّي سَيَهْدِينِ",
      translation: "He said: 'No! Indeed, with me is my Lord; He will guide me.'",
      revelation: "Makkan Period",
      scholars: [
        { name: "Tafsir at-Tabari", note: "Surrounded by the sea ahead and Pharaoh's army behind, Musa's certainty in Allah never shook for a second." },
        { name: "Tafsir as-Sa'di", note: "Trust (tawakkul) gives calm clarity even when no human exit is visible." }
      ],
      history_en: "Delivered in Makkah when the early Muslim community felt outnumbered and cornered, teaching them that divine help does not depend on numbers.",
      history_ar: "نزلت في مكة حين كان المسلمون قلة مستضعفة، لتغرس اليقين بأن معية الله أقوى من كل الأسباب الظاهرة.",
      video_status: "Script ready — animated-sticks exportable",
      video_hook: "Ocean in front. Giant army behind. Zero boats. Yet Musa smiled and said ONE sentence!"
    },
    {
      id: "v-31-13", level: 3, type: "passage", col: 0.50,
      ref: "Luqman 31:13–19",
      title_en: "Advice to a Beloved Child", title_ar: "يا بنيّ لا تشرك بالله",
      arabic: "يَا بُنَيَّ أَقِمِ الصَّلَاةَ وَأْمُرْ بِالْمَعْرُوفِ وَانْهَ عَنِ الْمُنكَرِ وَاصْبِرْ عَلَىٰ مَا أَصَابَكَ",
      translation: "O my son, establish prayer, enjoin what is right, forbid what is wrong, and be patient over what befalls you.",
      revelation: "Makkan Period",
      scholars: [
        { name: "Tafsir Ibn Kathir", note: "Notice the gentle phrase 'Ya Bunayya' (O my dear little son)—showing that the best parenting advice always starts with warmth and love." },
        { name: "Tafsir al-Qurtubi", note: "Pairs spiritual worship (prayer) directly with social courage (standing for good) and emotional steadiness (patience)." }
      ],
      history_en: "Luqman was remembered across Arabia as a wise sage. The Quran preserved his gentle conversation with his son as a timeless blueprint for kids' ethics.",
      history_ar: "كان لقمان معروفاً بالحكمة في جزيرة العرب، فخلّد القرآن نصائحه اللطيفة لابنه لتبقى منهجاً للأخلاق والتربية.",
      video_status: "Script ready — animated-sticks exportable",
      video_hook: "The best parenting cheat-sheet in history starts with two gentle words: 'O my dear son!'"
    },
    {
      id: "v-17-23", level: 3, type: "passage", col: 0.64,
      ref: "Al-Isra 17:23–24",
      title_en: "Speak Gently to Parents", title_ar: "وبالوالدين إحسانا",
      arabic: "وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا",
      translation: "And your Lord has decreed that you not worship except Him, and to parents, good treatment.",
      revelation: "Makkan Period",
      scholars: [
        { name: "Tafsir Ibn Kathir", note: "Even a tiny sound of annoyance ('uff') is discouraged—teaching extraordinary respect, especially when parents grow older." },
        { name: "Tafsir as-Sa'di", note: "Placing kindness to parents right beside worship of Allah shows how central family mercy is in Islam." }
      ],
      history_en: "Revealed in Makkah as Islam reshaped family ethics, elevating respect and lifelong care for mothers and fathers to a sacred obligation.",
      history_ar: "نزلت في مكة لترسّخ قيمة بر الوالدين والإحسان إليهما مكانةً تاليةً لتوحيد الله مباشرة.",
      video_status: "Script ready — animated-sticks exportable",
      video_hook: "One tiny 2-letter word you should NEVER sigh at Mom or Dad!"
    },
    {
      id: "v-2-261", level: 3, type: "passage", col: 0.78,
      ref: "Al-Baqarah 2:261",
      title_en: "One Grain → 700!", title_ar: "مثل الذين ينفقون أموالهم",
      arabic: "مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ",
      translation: "The example of those who spend their wealth in the way of Allah is like a seed which grows seven spikes; in each spike is a hundred grains.",
      revelation: "Madinan Period",
      scholars: [
        { name: "Tafsir at-Tabari", note: "Allah uses a vivid farming image anyone can picture: giving never shrinks your treasure—it plants a harvest that multiplies up to 700 times and beyond!" },
        { name: "Tafsir Ibn Kathir", note: "Reminds believers that sincere charity should never be followed by bragging or hurting the receiver's feelings." }
      ],
      history_en: "Revealed in Madinah as the young community welcomed refugees (Muhajirun) and supported charitable endowments that later became hospitals, wells, and universities.",
      history_ar: "نزلت في المدينة المنورة لتشجيع التكافل ودعم المهاجرين، فكانت أساساً لثقافة الوقف والصدقة الجارية.",
      video_status: "Script ready — animated-sticks exportable",
      video_hook: "What's the only math where giving away 1 coin turns into 700?!"
    },
    {
      id: "v-14-7", level: 3, type: "passage", col: 0.92,
      ref: "Ibrahim 14:7",
      title_en: "Grateful = Even More!", title_ar: "لئن شكرتم لأزيدنكم",
      arabic: "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ",
      translation: "If you are grateful, I will surely increase you [in favor].",
      revelation: "Makkan Period",
      scholars: [
        { name: "Tafsir Ibn Kathir", note: "Gratitude isn't only saying 'Alhamdulillah'—scholars explain it includes loving blessings with the heart, praising with the tongue, and using them for good." },
        { name: "Tafsir as-Sa'di", note: "True gratitude preserves the blessings you already have and opens the door to new ones." }
      ],
      history_en: "Spoken in the context of Prophet Musa reminding his people of Allah's rescue from tyranny—teaching nations and individuals alike to stay thankful.",
      history_ar: "جاءت على لسان موسى عليه السلام مذكّراً قومه بنعم الله ونجاتهم، لتكون قانوناً خالداً في زيادة النعم.",
      video_status: "Script ready — animated-sticks exportable",
      video_hook: "Want a real-life cheat code for a happier heart? It's only 3 words!"
    }
  ],
  edges: [
    // Root -> Pillars
    { from: "quran", to: "p-prophets", kind: "tree" },
    { from: "quran", to: "p-iman", kind: "tree" },
    { from: "quran", to: "p-deeds", kind: "tree" },
    { from: "quran", to: "p-charity", kind: "tree" },

    // Pillars -> Topics (primary)
    { from: "p-prophets", to: "t-ibrahim", kind: "tree" },
    { from: "p-prophets", to: "t-yusuf", kind: "tree" },
    { from: "p-prophets", to: "t-musa", kind: "tree" },
    { from: "p-iman", to: "t-ibrahim", kind: "cross" },
    { from: "p-iman", to: "t-musa", kind: "cross" },
    { from: "p-deeds", to: "t-luqman", kind: "tree" },
    { from: "p-deeds", to: "t-parents", kind: "tree" },
    { from: "p-charity", to: "t-sadaqah", kind: "tree" },
    { from: "p-charity", to: "t-shukr", kind: "tree" },

    // Cross-connections (interconnected web!)
    { from: "t-yusuf", to: "t-shukr", kind: "cross" },
    { from: "t-luqman", to: "t-parents", kind: "cross" },
    { from: "t-ibrahim", to: "t-sadaqah", kind: "cross" },
    { from: "t-musa", to: "t-shukr", kind: "cross" },

    // Topics -> Passages
    { from: "t-ibrahim", to: "v-2-124", kind: "tree" },
    { from: "t-yusuf", to: "v-12-92", kind: "tree" },
    { from: "t-musa", to: "v-26-62", kind: "tree" },
    { from: "t-luqman", to: "v-31-13", kind: "tree" },
    { from: "t-parents", to: "v-17-23", kind: "tree" },
    { from: "t-sadaqah", to: "v-2-261", kind: "tree" },
    { from: "t-shukr", to: "v-14-7", kind: "tree" },

    // Passage cross-links
    { from: "v-31-13", to: "v-17-23", kind: "cross" },
    { from: "v-2-124", to: "v-2-261", kind: "cross" },
    { from: "v-12-92", to: "v-14-7", kind: "cross" }
  ]
};
