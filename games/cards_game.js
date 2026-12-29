/* games/cards_game.js — 3D Flip Cards & Progressive Quran Challenges
 * Part of Sigm0oid/quoran-3d (Celestial Astrolabe Theme)
 *
 * Exposes: window.QuranCardsGame.mount(container, ctx)
 *   Returns: { destroy(), setLang(lang), setMode(mode) }
 *
 * 4 Escalating Modes (all strictly verified against local Quran JSON & graph_data.js):
 *   1. match    (Easy)   — 3D Flip & Match grid (Surah EN ↔ AR/Meaning & Prophet EN ↔ AR) + Flashcard Study
 *   2. continue (Medium) — Continue the Ayah (live sequential ayat from data/surahs/XXX.json)
 *   3. where    (Hard)   — Where Does This Ayah Appear? (real excerpts → exact Surah & Ayah #)
 *   4. count    (Master) — Exact Word Count Challenge (reads data/quiz_bank.json or scans live quran-simple)
 */
(function () {
  'use strict';

  const STYLE_ID = 'quran-cards-styles';
  const ROUND_LENGTH = 8; // questions per round in challenge modes (continue / where / count)
  const MATCH_PAIRS = 6;  // 6 pairs = 12 3D cards

  const WORD_GLOSSES = [
    { ar: 'موسى', en: 'Musa (Moses)' },
    { ar: 'إبراهيم', en: 'Ibrahim (Abraham)' },
    { ar: 'نوح', en: 'Nuh (Noah)' },
    { ar: 'عيسى', en: 'Isa (Jesus)' },
    { ar: 'يوسف', en: 'Yusuf (Joseph)' },
    { ar: 'آدم', en: 'Adam' },
    { ar: 'محمد', en: 'Muhammad ﷺ' },
    { ar: 'فرعون', en: 'Pharaoh (Fir\'awn)' },
    { ar: 'مريم', en: 'Maryam (Mary)' },
    { ar: 'الجنة', en: 'Paradise (Al-Jannah)' },
    { ar: 'النار', en: 'The Fire (An-Nar)' },
    { ar: 'الصلاة', en: 'The Prayer (As-Salah)' },
    { ar: 'الزكاة', en: 'Charity (Az-Zakah)' },
    { ar: 'الرحمة', en: 'Mercy (Ar-Rahmah)' },
    { ar: 'الرحمن', en: 'The Most Merciful (Ar-Rahman)' },
    { ar: 'الرحيم', en: 'The Especially Merciful (Ar-Rahim)' },
    { ar: 'الدنيا', en: 'The Worldly Life (Ad-Dunya)' },
    { ar: 'الآخرة', en: 'The Hereafter (Al-Akhirah)' },
    { ar: 'الملائكة', en: 'The Angels (Al-Mala\'ikah)' },
    { ar: 'الشمس', en: 'The Sun (Ash-Shams)' },
    { ar: 'الليل', en: 'The Night (Al-Layl)' },
    { ar: 'النهار', en: 'The Day (An-Nahar)' },
    { ar: 'سليمان', en: 'Sulaiman (Solomon)' },
    { ar: 'داوود', en: 'Dawud (David)' },
    { ar: 'التقوى', en: 'God-consciousness (At-Taqwa)' },
    { ar: 'القرآن', en: 'The Quran (Al-Quran)' }
  ];

  // Rich well-known surahs to mix with random picks in Continue/Where modes
  const FEATURED_SURAHS = [1, 2, 3, 12, 18, 19, 20, 24, 31, 36, 55, 56, 67, 78, 87, 93, 94, 96, 97, 103, 108, 112, 113, 114];

  const I18N = {
    en: {
      title: '3D Flip Cards & Challenges',
      subtitle: 'Flip, match & test your Quran mastery across 4 escalating modes.',
      modes: {
        match: { label: 'Match & Flip', level: 'Easy', pts: 15, desc: '3D flip pairs: Surahs & Prophets EN ↔ AR' },
        continue: { label: 'Continue the Ayah', level: 'Medium', pts: 20, desc: 'Pick & flip the verified next ayah (N+1)' },
        where: { label: 'Where Is This Ayah?', level: 'Hard', pts: 30, desc: 'Identify exact Surah & ayah number' },
        count: { label: 'Exact Word Count', level: 'Master', pts: 40, desc: 'Verified quran-simple token counts' }
      },
      decks: { mixed: 'Mixed', surahs: 'Surahs', prophets: 'Prophets' },
      subViews: { grid: 'Memory Grid', study: 'Flashcard Study' },
      turn: 'Turn',
      score: 'Score',
      pairsFound: 'Pairs',
      moves: 'Moves',
      question: 'Card',
      streak: 'Streak',
      newBoard: 'New Board',
      shuffle: 'Shuffle',
      prev: 'Prev',
      next: 'Next',
      flipCard: 'Flip Card',
      flipReveal: 'Flip to Reveal',
      nextCard: 'Next Card',
      showHint: 'Show Translation',
      hideHint: 'Hide Translation',
      pickNextAyah: 'Choose the exact next ayah (N+1):',
      pickSurah: 'Which surah does this ayah belong to?',
      pickCount: 'How many times does this exact word appear?',
      tokenNote: 'Exact unvocalized token match in quran-simple text across all 114 surahs / 6,236 ayat.',
      correct: 'MashaAllah! Verified match',
      wrong: 'Not quite — flip & learn!',
      revealed: 'Verified answer revealed',
      matchedPair: 'Matched! Go again',
      openSource: 'Open in Quran Explorer ↗',
      loading: 'Loading verified Quran data…',
      scanning: 'Computing exact word counts across 114 surahs',
      fileWarningTitle: 'Local HTTP server needed for full 114-surah modes',
      fileWarningBody: 'Your browser blocked local JSON fetch (file:// CORS). Match & Flip and anchor ayat still work! Run: python3 -m http.server in this folder for all 6,236 ayat.',
      roundComplete: 'Round Complete!',
      roundScore: 'Round Points',
      accuracy: 'Accuracy',
      playAgain: 'Play Again',
      nextMode: 'Try Next Mode →',
      tapToFlip: 'Tap card to flip',
      samples: 'Sample Verified Occurrences',
      ayahLabel: 'Ayah',
      surahLabel: 'Surah',
      makkan: 'Makkan',
      madinan: 'Madinan',
      answerLabel: 'Verified Answer',
      nextAyahLabel: 'Next Ayah',
      noData: 'Unable to load surah data for this mode.',
      solo: 'Solo',
      keyboardHint: 'Keys: 1–4 pick • Space flip/next'
    },
    ar: {
      title: 'بطاقات القلب ثلاثية الأبعاد والتحديات',
      subtitle: 'اقلب البطاقات وطابق واختبر حفظك للقرآن عبر ٤ مستويات متدرجة.',
      modes: {
        match: { label: 'طابق واقلب', level: 'سهل', pts: 15, desc: 'بطاقات ٣D: السور والأنبياء بالعربية والإنجليزية' },
        continue: { label: 'أكمل الآية', level: 'متوسط', pts: 20, desc: 'اختر واقلب الآية التالية الموثّقة' },
        where: { label: 'أين توجد هذه الآية؟', level: 'صعب', pts: 30, desc: 'حدّد السورة ورقم الآية بدقة' },
        count: { label: 'تحدّي عدد الكلمات', level: 'خبير', pts: 40, desc: 'إحصاء دقيق من نص المصحف المبسط' }
      },
      decks: { mixed: 'مختلط', surahs: 'السور', prophets: 'الأنبياء' },
      subViews: { grid: 'لعبة المطابقة', study: 'بطاقات المراجعة' },
      turn: 'الدور',
      score: 'النقاط',
      pairsFound: 'الأزواج',
      moves: 'المحاولات',
      question: 'بطاقة',
      streak: 'سلسلة',
      newBoard: 'لوحة جديدة',
      shuffle: 'خلط',
      prev: 'السابقة',
      next: 'التالية',
      flipCard: 'اقلب البطاقة',
      flipReveal: 'اقلب لإظهار الجواب',
      nextCard: 'البطاقة التالية',
      showHint: 'إظهار الترجمة',
      hideHint: 'إخفاء الترجمة',
      pickNextAyah: 'اختر الآية التالية الصحيحة:',
      pickSurah: 'في أي سورة وردت هذه الآية؟',
      pickCount: 'كم مرة وردت هذه الكلمة مطابقة تامة؟',
      tokenNote: 'مطابقة تامة للكلمة (دون تشكيل) في نص quran-simple عبر جميع السور الـ ١١٤ والآيات الـ ٦٢٣٦.',
      correct: 'ما شاء الله! إجابة صحيحة موثّقة',
      wrong: 'حاول مرة أخرى — اقلب وتعلّم!',
      revealed: 'تم كشف الإجابة الموثّقة',
      matchedPair: 'تطابق ممتاز! دورك مجدداً',
      openSource: 'افتح في مستكشف القرآن ↗',
      loading: 'جارٍ تحميل بيانات القرآن الموثّقة…',
      scanning: 'جارٍ حساب عدد الكلمات بدقة عبر ١١٤ سورة',
      fileWarningTitle: 'يلزم خادم HTTP محلي للأوضاع الكاملة',
      fileWarningBody: 'حجب المتصفح قراءة ملفات JSON محلياً (file://). وضع المطابقة والآيات المختارة يعملان! شغّل: python3 -m http.server للوصول لجميع الآيات الـ ٦٢٣٦.',
      roundComplete: 'اكتملت الجولة!',
      roundScore: 'نقاط الجولة',
      accuracy: 'الدقة',
      playAgain: 'العب مجدداً',
      nextMode: 'المستوى التالي ←',
      tapToFlip: 'اضغط على البطاقة لقلبها',
      samples: 'أمثلة من المواضع الموثّقة',
      ayahLabel: 'آية',
      surahLabel: 'سورة',
      makkan: 'مكية',
      madinan: 'مدنية',
      answerLabel: 'الإجابة الموثّقة',
      nextAyahLabel: 'الآية التالية',
      noData: 'تعذّر تحميل بيانات السورة لهذا الوضع.',
      solo: 'فردي',
      keyboardHint: 'اختصارات: ١–٤ للاختيار • المسافة للقلب/التالي'
    }
  };

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .qc-root {
        --qc-indigo: #0B1026;
        --qc-indigo-2: #16204A;
        --qc-paper: #FBF7EC;
        --qc-paper-2: #F3ECDA;
        --qc-ink: #0B1026;
        --qc-muted: #334155;
        --qc-gold: #E9C46A;
        --qc-gold-deep: #B58724;
        --qc-teal: #2FA8A0;
        --qc-emerald: #0F766E;
        --qc-ok: #10B981;
        --qc-bad: #C8643C;
        width: 100%;
        max-width: 980px;
        margin: 0 auto;
        color: var(--qc-paper);
        font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Geeza Pro", sans-serif;
        box-sizing: border-box;
        padding: 4px 0 18px;
      }
      .qc-root *, .qc-root *::before, .qc-root *::after { box-sizing: border-box; }
      .qc-ar {
        font-family: "Amiri", "Traditional Arabic", "Geeza Pro", serif;
        direction: rtl;
        unicode-bidi: isolate;
        line-height: 1.9;
      }

      /* Header & Mode Tabs */
      .qc-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 14px;
      }
      .qc-title {
        margin: 0;
        font-size: clamp(20px, 3vw, 26px);
        font-weight: 800;
        color: var(--qc-gold);
        letter-spacing: 0.2px;
      }
      .qc-subtitle {
        margin: 3px 0 0;
        font-size: 13.5px;
        color: #CBD5E1;
      }
      .qc-status-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
      .qc-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 12px;
        border-radius: 999px;
        background: rgba(19, 27, 62, 0.9);
        border: 1px solid rgba(233, 196, 106, 0.36);
        font-size: 13px;
        font-weight: 700;
        color: var(--qc-paper);
      }
      .qc-pill strong { color: var(--qc-gold); }
      .qc-pill-turn {
        border-color: var(--qc-teal);
        background: rgba(47, 168, 160, 0.18);
      }

      .qc-modes {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 14px;
      }
      @media (max-width: 780px) {
        .qc-modes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      .qc-mode-btn {
        min-height: 58px;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        gap: 2px;
        padding: 10px 12px;
        border-radius: 14px;
        border: 1px solid rgba(233, 196, 106, 0.28);
        background: rgba(19, 27, 62, 0.78);
        color: var(--qc-paper);
        cursor: pointer;
        text-align: start;
        font: inherit;
        transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
      }
      .qc-mode-btn:hover { border-color: var(--qc-gold); transform: translateY(-1px); }
      .qc-mode-btn:focus-visible { outline: 2px solid var(--qc-gold); outline-offset: 2px; }
      .qc-mode-btn.is-active {
        background: linear-gradient(135deg, rgba(233, 196, 106, 0.22), rgba(47, 168, 160, 0.2));
        border-color: var(--qc-gold);
        box-shadow: 0 6px 20px rgba(233, 196, 106, 0.18);
      }
      .qc-mode-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        gap: 6px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.4px;
      }
      .qc-lvl-badge {
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(47, 168, 160, 0.24);
        color: #99F6E4;
        font-size: 10.5px;
      }
      .qc-pts-badge { color: var(--qc-gold); }
      .qc-mode-name { font-size: 14px; font-weight: 800; line-height: 1.25; }

      /* Sub toolbar */
      .qc-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 14px;
      }
      .qc-seg {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .qc-btn {
        min-height: 44px;
        padding: 8px 14px;
        border-radius: 999px;
        border: 1px solid rgba(233, 196, 106, 0.4);
        background: rgba(19, 27, 62, 0.85);
        color: var(--qc-paper);
        font: inherit;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        text-decoration: none;
        transition: background 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
      }
      .qc-btn:hover { background: rgba(233, 196, 106, 0.18); border-color: var(--qc-gold); }
      .qc-btn:focus-visible { outline: 2px solid var(--qc-gold); outline-offset: 2px; }
      .qc-btn:disabled { opacity: 0.48; cursor: not-allowed; }
      .qc-btn.is-active {
        background: rgba(47, 168, 160, 0.28);
        border-color: var(--qc-teal);
        color: #FFFFFF;
      }
      .qc-btn-gold {
        background: linear-gradient(135deg, #E9C46A, #D4A442);
        border-color: #F4D88A;
        color: #0B1026;
      }
      .qc-btn-gold:hover {
        background: linear-gradient(135deg, #F2D384, #E0B24F);
        color: #0B1026;
      }
      .qc-btn-paper {
        background: var(--qc-paper);
        border-color: rgba(11, 16, 38, 0.22);
        color: var(--qc-ink);
      }
      .qc-btn-paper:hover { background: #FFFDF7; border-color: var(--qc-gold-deep); }

      /* === Real CSS 3D Flip Core === */
      .qc-perspective {
        perspective: 1200px;
        -webkit-perspective: 1200px;
      }
      .qc-flipper {
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        -webkit-transform-style: preserve-3d;
        transition: transform 0.62s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .qc-flipper.is-flipped {
        transform: rotateY(180deg);
      }
      .qc-face {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        border-radius: 18px;
        overflow: hidden;
      }
      .qc-face-back {
        transform: rotateY(180deg);
      }

      /* Astrolabe Indigo Card Back */
      .qc-theme-indigo {
        background:
          radial-gradient(circle at 50% 42%, rgba(233, 196, 106, 0.16), transparent 62%),
          linear-gradient(155deg, #0B1026 0%, #16204A 52%, #090E22 100%);
        color: var(--qc-gold);
        border: 2px solid rgba(233, 196, 106, 0.72);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.38), inset 0 0 0 5px rgba(233, 196, 106, 0.12);
      }
      /* Warm Paper Card Front */
      .qc-theme-paper {
        background:
          radial-gradient(circle at 85% 15%, rgba(233, 196, 106, 0.16), transparent 45%),
          linear-gradient(180deg, #FBF7EC 0%, #F4ECDA 100%);
        color: var(--qc-ink);
        border: 2px solid rgba(233, 196, 106, 0.85);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.34), inset 0 0 0 4px rgba(181, 135, 36, 0.1);
      }

      /* Mode 1: Memory Match 3D Grid */
      .qc-match-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }
      @media (max-width: 680px) {
        .qc-match-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
      }
      @media (max-width: 420px) {
        .qc-match-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
      }
      .qc-tile {
        height: 138px;
        background: transparent;
        border: none;
        padding: 0;
        cursor: pointer;
        font: inherit;
        text-align: center;
      }
      .qc-tile:focus-visible .qc-flipper {
        outline: 3px solid var(--qc-gold);
        outline-offset: 3px;
        border-radius: 18px;
      }
      .qc-tile-back-inner, .qc-tile-front-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 10px 8px;
        height: 100%;
        width: 100%;
      }
      .qc-astrolabe-star {
        font-size: 28px;
        color: var(--qc-gold);
        text-shadow: 0 0 16px rgba(233, 196, 106, 0.45);
        line-height: 1;
      }
      .qc-tile-back-label {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.6px;
        text-transform: uppercase;
        color: rgba(233, 196, 106, 0.85);
      }
      .qc-tile-kind {
        font-size: 10.5px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: var(--qc-emerald);
        background: rgba(47, 168, 160, 0.14);
        padding: 2px 8px;
        border-radius: 999px;
      }
      .qc-tile-main {
        font-size: 15px;
        font-weight: 800;
        color: var(--qc-ink);
        line-height: 1.25;
      }
      .qc-tile-main.qc-ar {
        font-size: 21px;
        font-weight: 700;
        line-height: 1.45;
      }
      .qc-tile-sub {
        font-size: 11.5px;
        color: var(--qc-muted);
        line-height: 1.25;
        font-weight: 600;
      }
      .qc-tile.is-matched .qc-theme-paper {
        border-color: var(--qc-ok);
        background: linear-gradient(180deg, #F0FDF4 0%, #DCFCE7 100%);
        box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.35), 0 8px 22px rgba(16, 185, 129, 0.22);
      }

      /* Large Stage Flip Card (Flashcard Study & Modes 2, 3, 4) */
      .qc-stage-wrap {
        width: 100%;
        max-width: 760px;
        margin: 0 auto;
      }
      .qc-big-card {
        width: 100%;
        min-height: 290px;
        display: grid;
      }
      /* CSS grid stacking lets the 3D card auto-grow cleanly without fixed clipping */
      .qc-big-card .qc-flipper {
        display: grid;
        min-height: 290px;
      }
      .qc-big-card .qc-face {
        position: relative;
        grid-area: 1 / 1;
        height: auto;
        min-height: 290px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 20px 22px;
        gap: 14px;
      }
      @media (max-width: 520px) {
        .qc-big-card .qc-face { padding: 16px 15px; min-height: 260px; }
      }
      .qc-card-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .qc-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
      }
      .qc-chip-indigo {
        background: rgba(11, 16, 38, 0.08);
        color: var(--qc-ink);
        border: 1px solid rgba(11, 16, 38, 0.14);
      }
      .qc-chip-teal {
        background: rgba(47, 168, 160, 0.16);
        color: #0F5E59;
        border: 1px solid rgba(47, 168, 160, 0.38);
      }
      .qc-chip-gold {
        background: rgba(233, 196, 106, 0.2);
        color: var(--qc-gold);
        border: 1px solid rgba(233, 196, 106, 0.55);
      }
      .qc-card-body {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 10px;
        flex: 1;
      }
      .qc-ayah-ar {
        font-size: clamp(22px, 3.6vw, 31px);
        color: var(--qc-ink);
        line-height: 1.95;
        font-weight: 700;
        max-width: 100%;
        word-break: break-word;
      }
      .qc-ayah-ar-light {
        font-size: clamp(21px, 3.3vw, 29px);
        color: var(--qc-paper);
        line-height: 1.95;
        font-weight: 700;
      }
      .qc-word-hero {
        font-size: clamp(44px, 8vw, 66px);
        color: var(--qc-ink);
        line-height: 1.4;
        font-weight: 700;
      }
      .qc-count-hero {
        font-size: clamp(48px, 9vw, 72px);
        font-weight: 900;
        color: var(--qc-gold);
        line-height: 1;
        text-shadow: 0 4px 24px rgba(233, 196, 106, 0.35);
      }
      .qc-en-text {
        font-size: 15.5px;
        line-height: 1.55;
        color: var(--qc-muted);
        max-width: 640px;
        margin: 0;
      }
      .qc-en-text-light {
        font-size: 15px;
        line-height: 1.55;
        color: #E2E8F0;
        max-width: 640px;
        margin: 0;
      }
      .qc-prompt-q {
        margin: 14px 0 8px;
        font-size: 14.5px;
        font-weight: 700;
        color: #E2E8F0;
        text-align: center;
      }
      .qc-choices {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-top: 8px;
      }
      @media (max-width: 620px) {
        .qc-choices { grid-template-columns: 1fr; }
      }
      .qc-choice {
        min-height: 56px;
        padding: 11px 14px;
        border-radius: 14px;
        border: 1.5px solid rgba(233, 196, 106, 0.36);
        background: rgba(19, 27, 62, 0.88);
        color: var(--qc-paper);
        font: inherit;
        font-size: 14.5px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        transition: transform 0.12s ease, border-color 0.15s ease, background 0.15s ease;
      }
      .qc-choice:hover:not(:disabled) {
        border-color: var(--qc-gold);
        background: rgba(233, 196, 106, 0.16);
        transform: translateY(-1px);
      }
      .qc-choice:focus-visible { outline: 2px solid var(--qc-gold); outline-offset: 2px; }
      .qc-choice:disabled { cursor: default; }
      .qc-choice .qc-ar {
        font-size: 19px;
        line-height: 1.6;
        font-weight: 700;
      }
      .qc-choice.is-correct {
        background: rgba(16, 185, 129, 0.24);
        border-color: #34D399;
        color: #ECFDF5;
      }
      .qc-choice.is-wrong {
        background: rgba(200, 100, 60, 0.24);
        border-color: #FB923C;
        color: #FFF7ED;
      }
      .qc-choice-key {
        display: inline-block;
        font-size: 10.5px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 6px;
        background: rgba(233, 196, 106, 0.18);
        color: var(--qc-gold);
        margin-inline-end: 6px;
      }

      .qc-result-banner {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 800;
      }
      .qc-result-ok { background: rgba(16, 185, 129, 0.22); color: #A7F3D0; border: 1px solid rgba(52, 211, 153, 0.55); }
      .qc-result-bad { background: rgba(200, 100, 60, 0.24); color: #FED7AA; border: 1px solid rgba(251, 146, 60, 0.55); }
      .qc-result-neutral { background: rgba(233, 196, 106, 0.2); color: var(--qc-gold); border: 1px solid rgba(233, 196, 106, 0.5); }

      .qc-samples {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        justify-content: center;
        margin-top: 6px;
      }
      .qc-sample-link {
        min-height: 36px;
        padding: 5px 11px;
        border-radius: 999px;
        background: rgba(47, 168, 160, 0.2);
        border: 1px solid rgba(47, 168, 160, 0.5);
        color: #CCFBF1;
        text-decoration: none;
        font-size: 12px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
      }
      .qc-sample-link:hover { background: rgba(47, 168, 160, 0.34); }

      .qc-actions-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-top: 14px;
      }
      .qc-feedback-toast {
        text-align: center;
        font-size: 14px;
        font-weight: 700;
        min-height: 22px;
        margin-top: 10px;
        color: var(--qc-gold);
      }
      .qc-kbd-hint {
        text-align: center;
        font-size: 11.5px;
        color: #94A3B8;
        margin-top: 8px;
      }

      /* Progress & Notice */
      .qc-progress-box {
        background: rgba(19, 27, 62, 0.85);
        border: 1px solid rgba(233, 196, 106, 0.38);
        border-radius: 18px;
        padding: 28px 20px;
        text-align: center;
        color: var(--qc-paper);
      }
      .qc-bar-track {
        width: min(380px, 100%);
        height: 10px;
        margin: 14px auto 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.1);
        overflow: hidden;
      }
      .qc-bar-fill {
        height: 100%;
        background: linear-gradient(90deg, var(--qc-teal), var(--qc-gold));
        transition: width 0.18s ease;
      }
      .qc-notice {
        background: rgba(200, 100, 60, 0.16);
        border: 1px solid rgba(233, 196, 106, 0.45);
        border-radius: 16px;
        padding: 18px 20px;
        text-align: center;
        color: #FBF7EC;
      }
      .qc-notice h3 { margin: 0 0 6px; color: var(--qc-gold); font-size: 16px; }
      .qc-notice p { margin: 0; font-size: 13.5px; line-height: 1.5; color: #E2E8F0; }

      /* Summary Card */
      .qc-summary {
        background: linear-gradient(160deg, #FBF7EC 0%, #F2E9D3 100%);
        color: var(--qc-ink);
        border: 2px solid var(--qc-gold);
        border-radius: 20px;
        padding: 28px 22px;
        text-align: center;
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
      }
      .qc-summary h3 { margin: 0 0 8px; font-size: 24px; color: var(--qc-ink); }
      .qc-summary-stats {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 12px;
        margin: 16px 0 20px;
      }
      .qc-stat {
        min-width: 110px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(11, 16, 38, 0.06);
        border: 1px solid rgba(181, 135, 36, 0.35);
      }
      .qc-stat-val { font-size: 24px; font-weight: 900; color: var(--qc-emerald); }
      .qc-stat-lbl { font-size: 12px; font-weight: 700; color: var(--qc-muted); }

      /* Accessibility: Respect reduced motion */
      @media (prefers-reduced-motion: reduce) {
        .qc-flipper {
          transition: none !important;
          transform: none !important;
        }
        .qc-face-back {
          transform: none !important;
          display: none !important;
        }
        .qc-flipper.is-flipped .qc-face-front {
          display: none !important;
        }
        .qc-flipper.is-flipped .qc-face-back {
          display: flex !important;
        }
        .qc-tile .qc-flipper.is-flipped .qc-face-back {
          display: flex !important;
        }
        .qc-mode-btn, .qc-btn, .qc-choice {
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function pad3(n) {
    return String(n).padStart(3, '0');
  }

  // Transparent unvocalized Arabic normalization matching quran-simple tokens
  function normalizeArabic(text) {
    return String(text || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[ٱأإآ]/g, 'ا')
      .replace(/[^\u0621-\u064A\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function truncate(str, maxLen) {
    const s = String(str || '').trim();
    if (s.length <= maxLen) return s;
    return s.slice(0, maxLen).replace(/\s+\S*$/, '') + '…';
  }

  function getActiveTeamIndex(ctx, fallbackIdx) {
    if (typeof ctx?.getActiveTeam === 'function') {
      const v = ctx.getActiveTeam();
      if (Number.isInteger(v)) return v;
    }
    if (Number.isInteger(ctx?.activeTeamIndex)) return ctx.activeTeamIndex;
    if (Number.isInteger(ctx?.activeTeamIdx)) return ctx.activeTeamIdx;
    if (Number.isInteger(ctx?.activeTeam)) return ctx.activeTeam;
    if (Number.isInteger(ctx?.currentTeam)) return ctx.currentTeam;
    return fallbackIdx || 0;
  }

  function getTeamList(ctx) {
    if (Array.isArray(ctx?.teams) && ctx.teams.length > 0) return ctx.teams;
    return [{ name: 'Solo', score: 0 }];
  }

  function getTeamLabel(team, idx, t) {
    if (!team) return t.solo;
    if (typeof team === 'string') return team;
    return team.name || team.label || (idx === 0 ? t.solo : `P${idx + 1}`);
  }

  // Module-level caches so switching modes/restarting is instant
  const dataCache = {
    surahsIndex: null,
    surahMap: new Map(), // num -> json
    wordCounts: null,    // Array<{ ar, en, count, samples: [{surah, ayah, ar}], source }>
    quizBankTried: false
  };

  async function loadSurahsIndex() {
    if (dataCache.surahsIndex) return dataCache.surahsIndex;
    const res = await fetch('data/surahs_index.json');
    if (!res.ok) throw new Error('surahs_index HTTP ' + res.status);
    const json = await res.json();
    dataCache.surahsIndex = Array.isArray(json.surahs) ? json.surahs : [];
    return dataCache.surahsIndex;
  }

  async function loadSurah(num) {
    const n = Number(num);
    if (dataCache.surahMap.has(n)) return dataCache.surahMap.get(n);
    const res = await fetch(`data/surahs/${pad3(n)}.json`);
    if (!res.ok) throw new Error(`surah ${n} HTTP ${res.status}`);
    const json = await res.json();
    dataCache.surahMap.set(n, json);
    return json;
  }

  function getProphetsFromGraph() {
    const nodes = window.QURAN_GRAPH?.nodes || [];
    return nodes
      .filter((n) => n && n.isProphet)
      .sort((a, b) => (a.prophetOrder || 99) - (b.prophetOrder || 99))
      .map((n) => ({
        id: n.id,
        order: n.prophetOrder || 0,
        en: n.title_en || '',
        ar: n.title_ar || '',
        sub_en: n.sub_en || '',
        sub_ar: n.sub_ar || ''
      }));
  }

  function getAnchorPassagesFromGraph() {
    const nodes = window.QURAN_GRAPH?.nodes || [];
    return nodes
      .filter((n) => n && n.type === 'passage' && n.surah && n.ayah && n.arabic)
      .map((n) => ({
        id: n.id,
        surah: n.surah,
        ayah: n.ayah,
        ref: n.ref || `${n.surah}:${n.ayah}`,
        ar: n.arabic,
        en: n.translation || '',
        revelation: (n.revelation || '').toLowerCase().includes('madin') ? 'Madinan' : 'Makkan',
        title_en: n.title_en || '',
        title_ar: n.title_ar || ''
      }));
  }

  function extractWordCountsFromQuizBank(json) {
    const found = [];
    const seen = new Set();

    // Fast path: direct word_counts table from data/quiz_bank.json (66 exact verified tokens)
    if (Array.isArray(json?.word_counts) && json.word_counts.length > 0) {
      for (const wc of json.word_counts) {
        if (!wc || !wc.word || !Number.isFinite(wc.count) || wc.count <= 0) continue;
        const norm = normalizeArabic(wc.normalized || wc.word);
        if (seen.has(norm)) continue;
        seen.add(norm);
        const gloss = WORD_GLOSSES.find((w) => normalizeArabic(w.ar) === norm);
        found.push({
          ar: wc.word,
          en: wc.gloss_en || gloss?.en || wc.word,
          count: wc.count,
          samples: Array.isArray(wc.samples) ? wc.samples : [],
          source: 'data/quiz_bank.json'
        });
      }
      if (found.length >= 6) return found;
    }

    const list = Array.isArray(json) ? json : (Array.isArray(json?.questions) ? json.questions : []);
    for (const q of list) {
      if (!q) continue;
      const cat = String(q.category || q.type || '').toLowerCase();
      const prompt = String(q.question_en || q.prompt_en || q.q_en || q.question || '');
      const isCount =
        q.level === 5 &&
        (cat.includes('count') || cat.includes('word') || cat.includes('freq') || /how many times/i.test(prompt));
      if (!isCount) continue;

      const meta = q.meta || {};
      const wordAr = meta.word || meta.token || q.word || (prompt.match(/[\u0621-\u064A]{2,}/) || [])[0];
      let exactCount = null;
      if (Number.isFinite(meta.count)) exactCount = meta.count;
      else if (Number.isFinite(q.count)) exactCount = q.count;
      else if (Array.isArray(q.choices) && Number.isInteger(q.answer)) {
        const parsed = parseInt(String(q.choices[q.answer]).replace(/[^0-9]/g, ''), 10);
        if (Number.isFinite(parsed)) exactCount = parsed;
      } else if (Array.isArray(q.options_en) && Number.isInteger(q.answerIndex)) {
        const parsed = parseInt(String(q.options_en[q.answerIndex]).replace(/[^0-9]/g, ''), 10);
        if (Number.isFinite(parsed)) exactCount = parsed;
      }

      if (!wordAr || exactCount == null || exactCount < 0) continue;
      const norm = normalizeArabic(wordAr);
      if (seen.has(norm)) continue;
      seen.add(norm);

      const gloss = WORD_GLOSSES.find((w) => normalizeArabic(w.ar) === norm);
      const samples = Array.isArray(meta.samples) ? meta.samples : [];
      if (q.source && q.source.surah && q.source.ayah && samples.length === 0) {
        samples.push({ surah: q.source.surah, ayah: q.source.ayah });
      }
      found.push({
        ar: gloss ? gloss.ar : wordAr,
        en: meta.label_en || gloss?.en || wordAr,
        count: exactCount,
        samples,
        source: 'data/quiz_bank.json'
      });
    }
    return found;
  }

  async function computeWordCountsLive(onProgress) {
    // Prepare normalized targets
    const targets = WORD_GLOSSES.map((w) => ({
      ar: w.ar,
      en: w.en,
      norm: normalizeArabic(w.ar),
      count: 0,
      samples: [],
      source: 'live quran-simple scan'
    }));
    const targetMap = new Map(targets.map((t) => [t.norm, t]));

    const batchSize = 12;
    let done = 0;
    for (let start = 1; start <= 114; start += batchSize) {
      const nums = [];
      for (let n = start; n < start + batchSize && n <= 114; n++) nums.push(n);
      const surahs = await Promise.all(nums.map((n) => loadSurah(n)));
      for (const surah of surahs) {
        const ayat = Array.isArray(surah.ayat) ? surah.ayat : [];
        for (const a of ayat) {
          const tokens = normalizeArabic(a.ar).split(' ');
          for (const tok of tokens) {
            const hit = targetMap.get(tok);
            if (hit) {
              hit.count += 1;
              if (hit.samples.length < 3) {
                hit.samples.push({ surah: surah.number, ayah: a.n });
              }
            }
          }
        }
        done += 1;
      }
      if (typeof onProgress === 'function') onProgress(done, 114);
    }
    return targets.filter((t) => t.count > 0);
  }

  async function ensureWordCounts(onProgress) {
    if (dataCache.wordCounts && dataCache.wordCounts.length >= 6) {
      return dataCache.wordCounts;
    }
    if (!dataCache.quizBankTried) {
      dataCache.quizBankTried = true;
      try {
        const res = await fetch('data/quiz_bank.json');
        if (res.ok) {
          const json = await res.json();
          const extracted = extractWordCountsFromQuizBank(json);
          if (extracted.length >= 6) {
            dataCache.wordCounts = extracted;
            return extracted;
          }
        }
      } catch (_e) {
        // Fallback to live scan of data/surahs/001..114.json
      }
    }
    const live = await computeWordCountsLive(onProgress);
    dataCache.wordCounts = live;
    return live;
  }

  function buildNumericChoices(exact) {
    const vals = new Set([exact]);
    const step = exact <= 12 ? 2 : exact <= 40 ? 5 : exact <= 100 ? 11 : 17;
    const offsets = shuffle([
      -step * 2, -step, step, step * 2,
      -Math.max(3, Math.round(exact * 0.25)),
      Math.max(4, Math.round(exact * 0.28)),
      Math.max(7, Math.round(exact * 0.42))
    ]);
    for (const off of offsets) {
      if (vals.size >= 4) break;
      const cand = exact + off;
      if (cand > 0 && cand !== exact) vals.add(cand);
    }
    let fallback = 1;
    while (vals.size < 4) {
      const cand = exact + fallback * 3;
      if (cand > 0) vals.add(cand);
      fallback += 1;
    }
    return shuffle(Array.from(vals));
  }

  function mount(container, ctx) {
    if (!container) return { destroy() {}, setLang() {}, setMode() {} };
    injectStyles();

    const safeCtx = ctx || {};
    const sfx = {
      flip: () => { try { safeCtx.sfx?.flip?.(); } catch (_e) {} },
      correct: () => { try { safeCtx.sfx?.correct?.(); } catch (_e) {} },
      wrong: () => { try { safeCtx.sfx?.wrong?.(); } catch (_e) {} },
      win: () => { try { safeCtx.sfx?.win?.(); } catch (_e) {} }
    };

    const state = {
      destroyed: false,
      lang: (safeCtx.lang === 'ar' || document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl') ? 'ar' : 'en',
      mode: 'match', // 'match' | 'continue' | 'where' | 'count'
      matchDeck: 'mixed', // 'mixed' | 'surahs' | 'prophets'
      matchSubView: 'grid', // 'grid' | 'study'
      localTurn: 0,
      roundScore: 0,
      streak: 0,
      answeredCount: 0,
      correctCount: 0,
      feedback: '',
      fileCorsWarn: false,
      loading: false,
      scanProgress: { done: 0, total: 114 },
      // Mode 1 state
      matchCards: [],
      flippedIds: [],
      matchedPairIds: new Set(),
      matchLock: false,
      matchMoves: 0,
      studyDeck: [],
      studyIdx: 0,
      studyFlipped: false,
      // Challenge modes (2, 3, 4) state
      questions: [],
      qIdx: 0,
      qFlipped: false,
      qPicked: null, // index of choice picked
      qRevealedOnly: false,
      qShowHint: false,
      roundDone: false
    };

    let flipBackTimer = null;
    let modeToken = 0;

    function t() {
      return I18N[state.lang] || I18N.en;
    }

    function currentTeamIdx() {
      return getActiveTeamIndex(safeCtx, state.localTurn);
    }

    function awardPoints(pts) {
      state.roundScore += pts;
      const idx = currentTeamIdx();
      try {
        if (typeof safeCtx.addScore === 'function') safeCtx.addScore(idx, pts);
      } catch (_e) {}
    }

    function advanceTurn() {
      const teams = getTeamList(safeCtx);
      if (teams.length <= 1) return;
      if (typeof safeCtx.nextTurn === 'function') {
        try { safeCtx.nextTurn(); } catch (_e) {}
      } else {
        state.localTurn = (state.localTurn + 1) % teams.length;
      }
    }

    function notifyRoundComplete(modeKey) {
      sfx.win();
      const total = state.answeredCount || state.questions.length || state.studyDeck.length || MATCH_PAIRS;
      const pct = total > 0 ? state.correctCount / total : 1;
      const stars = pct >= 0.85 ? 3 : pct >= 0.5 ? 2 : 1;
      try {
        safeCtx.setStars?.('cards', stars);
      } catch (_e) {}
      try {
        safeCtx.celebrate?.({
          title: t().roundComplete,
          subtitle: t().modes[modeKey]?.label || '',
          score: state.roundScore,
          stars
        });
      } catch (_e) {}
      try {
        safeCtx.onRoundComplete?.({
          game: 'cards',
          mode: modeKey,
          score: state.roundScore,
          correct: state.correctCount,
          total,
          stars
        });
      } catch (_e) {}
    }

    function clearTimer() {
      if (flipBackTimer) {
        clearTimeout(flipBackTimer);
        flipBackTimer = null;
      }
    }

    function buildMatchPairs() {
      const prophets = getProphetsFromGraph();
      const surahs = dataCache.surahsIndex || [];

      const makeSurahPair = (s) => ({
        pairId: `s-${s.number}`,
        kind: state.lang === 'ar' ? `سورة ${s.number}` : `Surah ${s.number}`,
        a: { main: s.name_en, sub: s.meaning_en, isAr: false },
        b: { main: s.name_ar, sub: `${s.revelation === 'Madinan' ? (state.lang === 'ar' ? 'مدنية' : 'Madinan') : (state.lang === 'ar' ? 'مكية' : 'Makkan')} • ${s.ayah_count} ${state.lang === 'ar' ? 'آية' : 'ayat'}`, isAr: true }
      });

      const makeProphetPair = (p) => ({
        pairId: `p-${p.id}`,
        kind: state.lang === 'ar' ? `نبي #${p.order}` : `Prophet #${p.order}`,
        a: { main: p.en, sub: p.sub_en, isAr: false },
        b: { main: p.ar, sub: p.sub_ar || p.sub_en, isAr: true }
      });

      let pool = [];
      if (state.matchDeck === 'prophets' || (state.matchDeck === 'surahs' && surahs.length === 0)) {
        pool = shuffle(prophets).slice(0, MATCH_PAIRS).map(makeProphetPair);
      } else if (state.matchDeck === 'surahs') {
        pool = shuffle(surahs).slice(0, MATCH_PAIRS).map(makeSurahPair);
      } else {
        const pPick = shuffle(prophets).slice(0, surahs.length > 0 ? 3 : MATCH_PAIRS).map(makeProphetPair);
        const sPick = surahs.length > 0 ? shuffle(surahs).slice(0, MATCH_PAIRS - pPick.length).map(makeSurahPair) : [];
        pool = shuffle([...pPick, ...sPick]);
      }
      return pool;
    }

    async function initMatchMode(token) {
      clearTimer();
      state.loading = !dataCache.surahsIndex;
      state.feedback = '';
      state.roundDone = false;
      state.roundScore = 0;
      state.streak = 0;
      state.matchedPairIds = new Set();
      state.flippedIds = [];
      state.matchLock = false;
      state.matchMoves = 0;
      state.studyIdx = 0;
      state.studyFlipped = false;

      if (!dataCache.surahsIndex) {
        try {
          await loadSurahsIndex();
        } catch (_e) {
          state.fileCorsWarn = true;
        }
      }
      if (state.destroyed || token !== modeToken) return;
      state.loading = false;

      const pairs = buildMatchPairs();
      state.studyDeck = pairs;
      const cards = [];
      for (const p of pairs) {
        cards.push({ id: `${p.pairId}-a`, pairId: p.pairId, kind: p.kind, ...p.a });
        cards.push({ id: `${p.pairId}-b`, pairId: p.pairId, kind: p.kind, ...p.b });
      }
      state.matchCards = shuffle(cards);
      render();
    }

    async function initContinueMode(token) {
      state.loading = true;
      state.feedback = '';
      state.roundDone = false;
      state.roundScore = 0;
      state.streak = 0;
      state.correctCount = 0;
      state.answeredCount = 0;
      state.qIdx = 0;
      state.qFlipped = false;
      state.qPicked = null;
      state.qRevealedOnly = false;
      render();

      try {
        const index = await loadSurahsIndex();
        const eligible = index.filter((s) => s.ayah_count >= 5);
        const featured = eligible.filter((s) => FEATURED_SURAHS.includes(s.number));
        const pickNums = [];
        const pool = shuffle([...featured, ...shuffle(eligible).slice(0, 8)]);
        for (const s of pool) {
          if (pickNums.length >= ROUND_LENGTH) break;
          if (!pickNums.includes(s.number)) pickNums.push(s.number);
        }
        const loadedSurahs = await Promise.all(pickNums.map((n) => loadSurah(n)));
        if (state.destroyed || token !== modeToken) return;

        const questions = [];
        for (const surah of loadedSurahs) {
          const ayat = Array.isArray(surah.ayat) ? surah.ayat : [];
          if (ayat.length < 4) continue;
          const idx = Math.floor(Math.random() * (ayat.length - 1));
          const cur = ayat[idx];
          const nxt = ayat[idx + 1];

          // Gather 3 distinct real distractors from the same surah
          const others = shuffle(ayat.filter((a) => a.n !== cur.n && a.n !== nxt.n));
          const distractors = [];
          const seenText = new Set([nxt.ar]);
          for (const d of others) {
            if (distractors.length >= 3) break;
            if (!seenText.has(d.ar)) {
              seenText.add(d.ar);
              distractors.push(d);
            }
          }
          if (distractors.length < 3) continue;

          const choices = shuffle([nxt, ...distractors]).map((a) => ({
            ar: truncate(a.ar, 120),
            en: truncate(a.en, 110),
            n: a.n,
            isCorrect: a.n === nxt.n
          }));
          questions.push({
            type: 'continue',
            surah: surah.number,
            name_en: surah.name_en,
            name_ar: surah.name_ar,
            meaning_en: surah.meaning_en,
            revelation: surah.revelation,
            promptAyah: cur,
            answerAyah: nxt,
            choices,
            correctIdx: choices.findIndex((c) => c.isCorrect)
          });
        }
        state.questions = questions;
        state.loading = false;
        state.fileCorsWarn = false;
        render();
      } catch (_e) {
        if (state.destroyed || token !== modeToken) return;
        state.loading = false;
        state.fileCorsWarn = true;
        state.questions = [];
        render();
      }
    }

    async function initWhereMode(token) {
      state.loading = true;
      state.feedback = '';
      state.roundDone = false;
      state.roundScore = 0;
      state.streak = 0;
      state.correctCount = 0;
      state.answeredCount = 0;
      state.qIdx = 0;
      state.qFlipped = false;
      state.qPicked = null;
      state.qRevealedOnly = false;
      state.qShowHint = false;
      render();

      const anchors = getAnchorPassagesFromGraph();
      let surahIndex = [];
      try {
        surahIndex = await loadSurahsIndex();
        state.fileCorsWarn = false;
      } catch (_e) {
        state.fileCorsWarn = true;
      }
      if (state.destroyed || token !== modeToken) return;

      const surahByNum = new Map(surahIndex.map((s) => [s.number, s]));
      const fallbackMeta = new Map();
      for (const a of anchors) {
        if (!fallbackMeta.has(a.surah)) {
          const nameFromRef = a.ref.replace(/\s+\d+:\d+.*$/, '').trim();
          fallbackMeta.set(a.surah, {
            number: a.surah,
            name_en: nameFromRef || `Surah ${a.surah}`,
            name_ar: `سورة ${a.surah}`,
            revelation: a.revelation || 'Makkan',
            meaning_en: ''
          });
        }
      }

      const items = [];
      const chosenAnchors = shuffle(anchors).slice(0, surahIndex.length > 0 ? 5 : ROUND_LENGTH);
      for (const a of chosenAnchors) {
        const meta = surahByNum.get(a.surah) || fallbackMeta.get(a.surah);
        if (!meta) continue;
        items.push({ surah: a.surah, ayah: a.ayah, ar: a.ar, en: a.en, meta });
      }

      // Mix in live ayat from random surahs when HTTP fetch is available
      if (surahIndex.length > 0 && items.length < ROUND_LENGTH) {
        const usedSurahs = new Set(items.map((i) => i.surah));
        const extraPool = shuffle(surahIndex.filter((s) => !usedSurahs.has(s.number) && s.ayah_count >= 3)).slice(0, ROUND_LENGTH - items.length);
        try {
          const extraLoaded = await Promise.all(extraPool.map((s) => loadSurah(s.number)));
          for (const sr of extraLoaded) {
            const ayat = Array.isArray(sr.ayat) ? sr.ayat : [];
            if (!ayat.length) continue;
            // Skip Basmalah-only or 1-word opening ayat like الم / يس
            const good = ayat.filter((x) => x.ar && x.ar.length >= 26);
            const pick = good.length ? good[Math.floor(Math.random() * good.length)] : ayat[Math.min(1, ayat.length - 1)];
            items.push({
              surah: sr.number,
              ayah: pick.n,
              ar: pick.ar,
              en: pick.en,
              meta: surahByNum.get(sr.number) || sr
            });
          }
        } catch (_e) {
          // Keep anchor passages
        }
      }

      if (state.destroyed || token !== modeToken) return;

      const allDistractorPool = surahIndex.length > 0 ? surahIndex : Array.from(fallbackMeta.values());
      const questions = shuffle(items).map((it) => {
        const dist = shuffle(allDistractorPool.filter((s) => s.number !== it.surah)).slice(0, 3);
        const choices = shuffle([it.meta, ...dist]).map((m) => ({
          number: m.number,
          name_en: m.name_en,
          name_ar: m.name_ar,
          revelation: m.revelation,
          isCorrect: m.number === it.surah
        }));
        return {
          type: 'where',
          surah: it.surah,
          ayah: it.ayah,
          ar: it.ar,
          en: it.en,
          meta: it.meta,
          choices,
          correctIdx: choices.findIndex((c) => c.isCorrect)
        };
      });

      state.questions = questions;
      state.loading = false;
      render();
    }

    async function initCountMode(token) {
      state.loading = true;
      state.feedback = '';
      state.roundDone = false;
      state.roundScore = 0;
      state.streak = 0;
      state.correctCount = 0;
      state.answeredCount = 0;
      state.qIdx = 0;
      state.qFlipped = false;
      state.qPicked = null;
      state.qRevealedOnly = false;
      state.scanProgress = { done: 0, total: 114 };
      render();

      try {
        const counts = await ensureWordCounts((done, total) => {
          if (state.destroyed || token !== modeToken) return;
          state.scanProgress = { done, total };
          const bar = container.querySelector('.qc-bar-fill');
          const lbl = container.querySelector('.qc-scan-num');
          if (bar) bar.style.width = `${Math.round((done / total) * 100)}%`;
          if (lbl) lbl.textContent = `${done} / ${total}`;
        });
        if (state.destroyed || token !== modeToken) return;

        const chosen = shuffle(counts).slice(0, Math.min(ROUND_LENGTH, counts.length));
        const questions = chosen.map((item) => {
          const vals = buildNumericChoices(item.count);
          const choices = vals.map((v) => ({ value: v, isCorrect: v === item.count }));
          return {
            type: 'count',
            ar: item.ar,
            en: item.en,
            count: item.count,
            samples: item.samples || [],
            source: item.source,
            choices,
            correctIdx: choices.findIndex((c) => c.isCorrect)
          };
        });
        state.questions = questions;
        state.loading = false;
        state.fileCorsWarn = false;
        render();
      } catch (_e) {
        if (state.destroyed || token !== modeToken) return;
        state.loading = false;
        state.fileCorsWarn = true;
        state.questions = [];
        render();
      }
    }

    function setMode(mode) {
      if (!['match', 'continue', 'where', 'count'].includes(mode)) return;
      state.mode = mode;
      modeToken += 1;
      const tok = modeToken;
      if (mode === 'match') initMatchMode(tok);
      else if (mode === 'continue') initContinueMode(tok);
      else if (mode === 'where') initWhereMode(tok);
      else if (mode === 'count') initCountMode(tok);
    }

    function handleMatchTileClick(cardId) {
      if (state.matchLock) return;
      const card = state.matchCards.find((c) => c.id === cardId);
      if (!card) return;
      if (state.matchedPairIds.has(card.pairId)) return;
      if (state.flippedIds.includes(cardId)) return;

      sfx.flip();
      state.flippedIds.push(cardId);
      render();

      if (state.flippedIds.length === 2) {
        state.matchMoves += 1;
        const [id1, id2] = state.flippedIds;
        const c1 = state.matchCards.find((c) => c.id === id1);
        const c2 = state.matchCards.find((c) => c.id === id2);
        const loc = t();

        if (c1 && c2 && c1.pairId === c2.pairId) {
          state.matchedPairIds.add(c1.pairId);
          state.flippedIds = [];
          state.streak += 1;
          awardPoints(15);
          sfx.correct();
          state.feedback = `${loc.matchedPair} (+15)`;

          if (state.matchedPairIds.size >= state.studyDeck.length) {
            state.roundDone = true;
            state.answeredCount = state.studyDeck.length;
            state.correctCount = state.studyDeck.length;
            notifyRoundComplete('match');
          }
          render();
        } else {
          state.matchLock = true;
          state.streak = 0;
          sfx.wrong();
          state.feedback = loc.wrong;
          render();
          flipBackTimer = setTimeout(() => {
            if (state.destroyed) return;
            state.flippedIds = [];
            state.matchLock = false;
            advanceTurn();
            render();
          }, 880);
        }
      }
    }

    function handleChoicePick(choiceIdx) {
      const q = state.questions[state.qIdx];
      if (!q || state.qPicked !== null || state.qFlipped) return;

      const loc = t();
      const pts = loc.modes[state.mode]?.pts || 20;
      const isRight = choiceIdx === q.correctIdx;

      state.qPicked = choiceIdx;
      state.qRevealedOnly = false;
      state.answeredCount += 1;

      if (isRight) {
        state.correctCount += 1;
        state.streak += 1;
        const bonus = state.streak >= 3 ? 5 : 0;
        awardPoints(pts + bonus);
        sfx.correct();
        state.feedback = `${loc.correct} (+${pts + bonus})`;
      } else {
        state.streak = 0;
        sfx.wrong();
        state.feedback = loc.wrong;
      }

      sfx.flip();
      state.qFlipped = true;
      render();
    }

    function handleFlipReveal() {
      const q = state.questions[state.qIdx];
      if (!q) return;
      sfx.flip();
      if (state.qPicked === null && !state.qFlipped) {
        state.qRevealedOnly = true;
        state.feedback = t().revealed;
      }
      state.qFlipped = !state.qFlipped;
      render();
    }

    function handleNextQuestion() {
      if (state.qIdx + 1 >= state.questions.length) {
        state.roundDone = true;
        notifyRoundComplete(state.mode);
        render();
        return;
      }
      state.qIdx += 1;
      state.qFlipped = false;
      state.qPicked = null;
      state.qRevealedOnly = false;
      state.qShowHint = false;
      state.feedback = '';
      advanceTurn();
      render();
    }

    function renderModeTabs(loc) {
      const keys = ['match', 'continue', 'where', 'count'];
      return `
        <div class="qc-modes" role="tablist" aria-label="${escapeHtml(loc.title)}">
          ${keys.map((k) => {
            const m = loc.modes[k];
            const active = state.mode === k;
            return `
              <button type="button" class="qc-mode-btn ${active ? 'is-active' : ''}" role="tab" aria-selected="${active}" data-qc-mode="${k}">
                <span class="qc-mode-top">
                  <span class="qc-lvl-badge">${escapeHtml(m.level)}</span>
                  <span class="qc-pts-badge">+${m.pts}</span>
                </span>
                <span class="qc-mode-name">${escapeHtml(m.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    }

    function renderMatchView(loc) {
      const toolbar = `
        <div class="qc-toolbar">
          <div class="qc-seg">
            ${['mixed', 'surahs', 'prophets'].map((d) => `
              <button type="button" class="qc-btn ${state.matchDeck === d ? 'is-active' : ''}" data-qc-deck="${d}">${escapeHtml(loc.decks[d])}</button>
            `).join('')}
          </div>
          <div class="qc-seg">
            <button type="button" class="qc-btn ${state.matchSubView === 'grid' ? 'is-active' : ''}" data-qc-subview="grid">${escapeHtml(loc.subViews.grid)}</button>
            <button type="button" class="qc-btn ${state.matchSubView === 'study' ? 'is-active' : ''}" data-qc-subview="study">${escapeHtml(loc.subViews.study)}</button>
            <button type="button" class="qc-btn qc-btn-gold" data-qc-newboard="1">${escapeHtml(loc.newBoard)}</button>
          </div>
        </div>
      `;

      if (state.fileCorsWarn && state.matchDeck === 'surahs') {
        // Auto-note while still showing Prophet cards
      }

      if (state.matchSubView === 'study') {
        const pair = state.studyDeck[state.studyIdx] || state.studyDeck[0];
        if (!pair) return toolbar + `<div class="qc-notice"><p>${escapeHtml(loc.noData)}</p></div>`;
        return toolbar + `
          <div class="qc-stage-wrap">
            <div class="qc-big-card qc-perspective" data-qc-study-flip="1" role="button" tabindex="0" aria-label="${escapeHtml(loc.flipCard)}">
              <div class="qc-flipper ${state.studyFlipped ? 'is-flipped' : ''}">
                <div class="qc-face qc-face-front qc-theme-paper">
                  <div class="qc-card-top">
                    <span class="qc-chip qc-chip-teal">${escapeHtml(pair.kind)}</span>
                    <span class="qc-chip qc-chip-indigo">${state.studyIdx + 1} / ${state.studyDeck.length}</span>
                  </div>
                  <div class="qc-card-body">
                    <div class="qc-title" style="color:var(--qc-ink);font-size:clamp(26px,5vw,38px);">${escapeHtml(pair.a.main)}</div>
                    <p class="qc-en-text">${escapeHtml(pair.a.sub)}</p>
                  </div>
                  <div class="qc-card-top" style="justify-content:center;">
                    <span class="qc-chip qc-chip-indigo">${escapeHtml(loc.tapToFlip)}</span>
                  </div>
                </div>
                <div class="qc-face qc-face-back qc-theme-indigo">
                  <div class="qc-card-top">
                    <span class="qc-chip qc-chip-gold">${escapeHtml(pair.kind)}</span>
                    <span class="qc-chip qc-chip-gold">${state.studyIdx + 1} / ${state.studyDeck.length}</span>
                  </div>
                  <div class="qc-card-body">
                    <div class="qc-ayah-ar-light qc-ar" style="font-size:clamp(32px,6vw,46px);">${escapeHtml(pair.b.main)}</div>
                    <p class="qc-en-text-light">${escapeHtml(pair.b.sub)}</p>
                  </div>
                  <div class="qc-card-top" style="justify-content:center;">
                    <span class="qc-chip qc-chip-gold">${escapeHtml(pair.a.main)}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="qc-actions-row">
              <button type="button" class="qc-btn" data-qc-study-nav="-1">${escapeHtml(loc.prev)}</button>
              <button type="button" class="qc-btn qc-btn-gold" data-qc-study-flip="1">${escapeHtml(loc.flipCard)}</button>
              <button type="button" class="qc-btn" data-qc-study-nav="1">${escapeHtml(loc.next)}</button>
            </div>
          </div>
        `;
      }

      if (state.roundDone) {
        return toolbar + renderSummary(loc, 'continue');
      }

      const gridHtml = state.matchCards.map((c) => {
        const isMatched = state.matchedPairIds.has(c.pairId);
        const isFlipped = isMatched || state.flippedIds.includes(c.id);
        return `
          <button type="button" class="qc-tile qc-perspective ${isMatched ? 'is-matched' : ''}" data-qc-tile="${escapeHtml(c.id)}" aria-pressed="${isFlipped}" aria-label="${escapeHtml(isFlipped ? c.main : loc.tapToFlip)}">
            <div class="qc-flipper ${isFlipped ? 'is-flipped' : ''}">
              <div class="qc-face qc-face-front qc-theme-indigo">
                <div class="qc-tile-back-inner">
                  <span class="qc-astrolabe-star" aria-hidden="true">✦</span>
                  <span class="qc-tile-back-label">${state.lang === 'ar' ? 'اقلب' : 'FLIP'}</span>
                </div>
              </div>
              <div class="qc-face qc-face-back qc-theme-paper">
                <div class="qc-tile-front-inner">
                  <span class="qc-tile-kind">${escapeHtml(c.kind)}</span>
                  <div class="qc-tile-main ${c.isAr ? 'qc-ar' : ''}">${escapeHtml(c.main)}</div>
                  <div class="qc-tile-sub ${c.isAr ? 'qc-ar' : ''}" style="font-size:${c.isAr ? '13.5px' : '11.5px'};line-height:1.3;">${escapeHtml(truncate(c.sub, 38))}</div>
                </div>
              </div>
            </div>
          </button>
        `;
      }).join('');

      return toolbar + `
        <div class="qc-match-grid">${gridHtml}</div>
        <div class="qc-feedback-toast" aria-live="polite">${escapeHtml(state.feedback)}</div>
      `;
    }

    function renderSummary(loc, nextModeKey) {
      const total = state.answeredCount || state.questions.length || state.studyDeck.length || 1;
      const pct = Math.round((state.correctCount / total) * 100);
      return `
        <div class="qc-summary">
          <h3>✦ ${escapeHtml(loc.roundComplete)}</h3>
          <p class="qc-en-text" style="margin:0 auto;">${escapeHtml(loc.modes[state.mode].label)}</p>
          <div class="qc-summary-stats">
            <div class="qc-stat">
              <div class="qc-stat-val">+${state.roundScore}</div>
              <div class="qc-stat-lbl">${escapeHtml(loc.roundScore)}</div>
            </div>
            <div class="qc-stat">
              <div class="qc-stat-val">${state.correctCount}/${total}</div>
              <div class="qc-stat-lbl">${escapeHtml(loc.accuracy)} (${pct}%)</div>
            </div>
          </div>
          <div class="qc-actions-row">
            <button type="button" class="qc-btn qc-btn-paper" data-qc-replay="1">${escapeHtml(loc.playAgain)}</button>
            ${nextModeKey ? `<button type="button" class="qc-btn qc-btn-gold" data-qc-mode="${nextModeKey}">${escapeHtml(loc.nextMode)}</button>` : ''}
          </div>
        </div>
      `;
    }

    function renderChallengeBanner(loc, q) {
      if (state.qRevealedOnly) return `<span class="qc-result-banner qc-result-neutral">${escapeHtml(loc.revealed)}</span>`;
      if (state.qPicked === q.correctIdx) return `<span class="qc-result-banner qc-result-ok">✓ ${escapeHtml(loc.correct)}</span>`;
      return `<span class="qc-result-banner qc-result-bad">✗ ${escapeHtml(loc.wrong)}</span>`;
    }

    function renderChallengeView(loc) {
      if (state.loading) {
        const pct = Math.round((state.scanProgress.done / state.scanProgress.total) * 100);
        return `
          <div class="qc-progress-box">
            <div style="font-weight:800;font-size:15px;color:var(--qc-gold);">
              ${escapeHtml(state.mode === 'count' ? loc.scanning : loc.loading)}
            </div>
            ${state.mode === 'count' ? `
              <div class="qc-bar-track"><div class="qc-bar-fill" style="width:${pct}%"></div></div>
              <div class="qc-scan-num" style="font-size:12.5px;color:#CBD5E1;">${state.scanProgress.done} / ${state.scanProgress.total}</div>
            ` : ''}
          </div>
        `;
      }

      if (state.questions.length === 0) {
        return `
          <div class="qc-notice">
            <h3>${escapeHtml(state.fileCorsWarn ? loc.fileWarningTitle : loc.noData)}</h3>
            <p>${escapeHtml(state.fileCorsWarn ? loc.fileWarningBody : '')}</p>
            <div class="qc-actions-row">
              <button type="button" class="qc-btn qc-btn-gold" data-qc-mode="match">${escapeHtml(loc.modes.match.label)}</button>
            </div>
          </div>
        `;
      }

      const nextModeMap = { continue: 'where', where: 'count', count: 'match' };
      if (state.roundDone) {
        return renderSummary(loc, nextModeMap[state.mode]);
      }

      const q = state.questions[state.qIdx];
      let frontHtml = '';
      let backHtml = '';
      let promptText = '';
      let choicesHtml = '';

      if (q.type === 'continue') {
        const revLabel = q.revelation === 'Madinan' ? loc.madinan : loc.makkan;
        frontHtml = `
          <div class="qc-card-top">
            <span class="qc-chip qc-chip-teal">${escapeHtml(state.lang === 'ar' ? q.name_ar : q.name_en)} • ${escapeHtml(loc.ayahLabel)} ${q.promptAyah.n}</span>
            <span class="qc-chip qc-chip-indigo">${escapeHtml(revLabel)} • ${state.qIdx + 1}/${state.questions.length}</span>
          </div>
          <div class="qc-card-body">
            <div class="qc-ayah-ar qc-ar">${escapeHtml(q.promptAyah.ar)}</div>
            <p class="qc-en-text">${escapeHtml(q.promptAyah.en)}</p>
          </div>
          <div class="qc-card-top" style="justify-content:center;">
            <span class="qc-chip qc-chip-indigo">${escapeHtml(loc.ayahLabel)} ${q.promptAyah.n} → ${q.answerAyah.n} ?</span>
          </div>
        `;
        backHtml = `
          <div class="qc-card-top">
            ${renderChallengeBanner(loc, q)}
            <span class="qc-chip qc-chip-gold">${escapeHtml(loc.nextAyahLabel)} • ${q.surah}:${q.answerAyah.n}</span>
          </div>
          <div class="qc-card-body">
            <div class="qc-ayah-ar-light qc-ar">${escapeHtml(q.answerAyah.ar)}</div>
            <p class="qc-en-text-light">${escapeHtml(q.answerAyah.en)}</p>
          </div>
          <div class="qc-card-top" style="justify-content:center;">
            <a class="qc-sample-link" href="index.html#surah=${q.surah}&ayah=${q.answerAyah.n}" target="_blank" rel="noopener">${escapeHtml(loc.openSource)} (${q.surah}:${q.answerAyah.n})</a>
          </div>
        `;
        promptText = loc.pickNextAyah;
        choicesHtml = q.choices.map((c, idx) => {
          let cls = 'qc-choice';
          if (state.qPicked !== null) {
            if (idx === q.correctIdx) cls += ' is-correct';
            else if (idx === state.qPicked) cls += ' is-wrong';
          }
          return `
            <button type="button" class="${cls}" data-qc-choice="${idx}" ${state.qPicked !== null ? 'disabled' : ''}>
              <span class="qc-ar" style="width:100%;"><span class="qc-choice-key">${idx + 1}</span>${escapeHtml(c.ar)}</span>
              ${state.lang === 'en' ? `<span style="font-size:12px;color:#CBD5E1;font-weight:500;">${escapeHtml(truncate(c.en, 72))}</span>` : ''}
            </button>
          `;
        }).join('');
      } else if (q.type === 'where') {
        const revLabel = q.meta.revelation === 'Madinan' ? loc.madinan : loc.makkan;
        frontHtml = `
          <div class="qc-card-top">
            <span class="qc-chip qc-chip-teal">${escapeHtml(loc.modes.where.level)}</span>
            <span class="qc-chip qc-chip-indigo">${state.qIdx + 1}/${state.questions.length}</span>
          </div>
          <div class="qc-card-body">
            <div class="qc-ayah-ar qc-ar">${escapeHtml(q.ar)}</div>
            ${state.qShowHint ? `<p class="qc-en-text">${escapeHtml(q.en)}</p>` : ''}
            <button type="button" class="qc-btn qc-btn-paper" style="min-height:38px;padding:5px 12px;font-size:12.5px;" data-qc-hint="1">
              ${escapeHtml(state.qShowHint ? loc.hideHint : loc.showHint)}
            </button>
          </div>
        `;
        backHtml = `
          <div class="qc-card-top">
            ${renderChallengeBanner(loc, q)}
            <span class="qc-chip qc-chip-gold">${escapeHtml(revLabel)}</span>
          </div>
          <div class="qc-card-body">
            <div class="qc-ayah-ar-light qc-ar" style="font-size:clamp(30px,5.5vw,44px);color:var(--qc-gold);line-height:1.4;">${escapeHtml(q.meta.name_ar)}</div>
            <div style="font-size:20px;font-weight:800;color:#FBF7EC;">${escapeHtml(q.meta.name_en)} — ${q.surah}:${q.ayah}</div>
            ${q.meta.meaning_en ? `<div style="font-size:13.5px;color:#99F6E4;font-weight:700;">"${escapeHtml(q.meta.meaning_en)}"</div>` : ''}
            <p class="qc-en-text-light" style="font-size:14px;">${escapeHtml(q.en)}</p>
          </div>
          <div class="qc-card-top" style="justify-content:center;">
            <a class="qc-sample-link" href="index.html#surah=${q.surah}&ayah=${q.ayah}" target="_blank" rel="noopener">${escapeHtml(loc.openSource)} (${q.surah}:${q.ayah})</a>
          </div>
        `;
        promptText = loc.pickSurah;
        choicesHtml = q.choices.map((c, idx) => {
          let cls = 'qc-choice';
          if (state.qPicked !== null) {
            if (idx === q.correctIdx) cls += ' is-correct';
            else if (idx === state.qPicked) cls += ' is-wrong';
          }
          return `
            <button type="button" class="${cls}" data-qc-choice="${idx}" ${state.qPicked !== null ? 'disabled' : ''}>
              <span><span class="qc-choice-key">${idx + 1}</span>${escapeHtml(c.name_en)} (#${c.number})</span>
              <span class="qc-ar" style="font-size:18px;color:var(--qc-gold);line-height:1.3;">${escapeHtml(c.name_ar)}</span>
            </button>
          `;
        }).join('');
      } else if (q.type === 'count') {
        frontHtml = `
          <div class="qc-card-top">
            <span class="qc-chip qc-chip-teal">${escapeHtml(loc.modes.count.level)}</span>
            <span class="qc-chip qc-chip-indigo">${state.qIdx + 1}/${state.questions.length}</span>
          </div>
          <div class="qc-card-body">
            <div class="qc-word-hero qc-ar">${escapeHtml(q.ar)}</div>
            <div style="font-size:18px;font-weight:800;color:var(--qc-ink);">${escapeHtml(q.en)}</div>
            <p class="qc-en-text" style="font-size:12.5px;">${escapeHtml(loc.tokenNote)}</p>
          </div>
        `;
        const samplesHtml = (q.samples || []).slice(0, 3).map((s) => `
          <a class="qc-sample-link" href="index.html#surah=${s.surah}&ayah=${s.ayah}" target="_blank" rel="noopener">${escapeHtml(loc.surahLabel)} ${s.surah}:${s.ayah} ↗</a>
        `).join('');
        backHtml = `
          <div class="qc-card-top">
            ${renderChallengeBanner(loc, q)}
            <span class="qc-chip qc-chip-gold">${escapeHtml(q.en)}</span>
          </div>
          <div class="qc-card-body">
            <div class="qc-count-hero">${q.count}</div>
            <div class="qc-ayah-ar-light qc-ar" style="font-size:30px;">${escapeHtml(q.ar)}</div>
            <p class="qc-en-text-light" style="font-size:12.5px;">${escapeHtml(loc.tokenNote)}</p>
            ${samplesHtml ? `<div style="font-size:11.5px;color:var(--qc-gold);font-weight:700;margin-top:2px;">${escapeHtml(loc.samples)}</div><div class="qc-samples">${samplesHtml}</div>` : ''}
          </div>
        `;
        promptText = loc.pickCount;
        choicesHtml = q.choices.map((c, idx) => {
          let cls = 'qc-choice';
          if (state.qPicked !== null) {
            if (idx === q.correctIdx) cls += ' is-correct';
            else if (idx === state.qPicked) cls += ' is-wrong';
          }
          return `
            <button type="button" class="${cls}" data-qc-choice="${idx}" ${state.qPicked !== null ? 'disabled' : ''} style="font-size:20px;">
              <span><span class="qc-choice-key">${idx + 1}</span>${c.value}</span>
            </button>
          `;
        }).join('');
      }

      return `
        <div class="qc-stage-wrap">
          <div class="qc-big-card qc-perspective">
            <div class="qc-flipper ${state.qFlipped ? 'is-flipped' : ''}">
              <div class="qc-face qc-face-front qc-theme-paper">${frontHtml}</div>
              <div class="qc-face qc-face-back qc-theme-indigo">${backHtml}</div>
            </div>
          </div>

          <div class="qc-prompt-q">${escapeHtml(promptText)}</div>
          <div class="qc-choices">${choicesHtml}</div>

          <div class="qc-actions-row">
            <button type="button" class="qc-btn" data-qc-flip="1">${escapeHtml(loc.flipReveal)}</button>
            ${(state.qPicked !== null || state.qFlipped) ? `
              <button type="button" class="qc-btn qc-btn-gold" data-qc-next="1">
                ${escapeHtml(state.qIdx + 1 >= state.questions.length ? loc.roundComplete : loc.nextCard)}
              </button>
            ` : ''}
          </div>
          <div class="qc-feedback-toast" aria-live="polite">${escapeHtml(state.feedback)}</div>
          <div class="qc-kbd-hint">${escapeHtml(loc.keyboardHint)}</div>
        </div>
      `;
    }

    function render() {
      if (state.destroyed) return;
      const loc = t();
      const teams = getTeamList(safeCtx);
      const tIdx = currentTeamIdx();
      const activeLabel = getTeamLabel(teams[tIdx], tIdx, loc);

      const statusHtml = state.mode === 'match'
        ? `
          <span class="qc-pill">${escapeHtml(loc.pairsFound)}: <strong>${state.matchedPairIds.size}/${state.studyDeck.length || MATCH_PAIRS}</strong></span>
          <span class="qc-pill">${escapeHtml(loc.moves)}: <strong>${state.matchMoves}</strong></span>
        `
        : `
          <span class="qc-pill">${escapeHtml(loc.question)}: <strong>${Math.min(state.qIdx + 1, Math.max(1, state.questions.length))}/${state.questions.length || ROUND_LENGTH}</strong></span>
          <span class="qc-pill">${escapeHtml(loc.streak)}: <strong>${state.streak}</strong></span>
        `;

      container.innerHTML = `
        <div class="qc-root" dir="${state.lang === 'ar' ? 'rtl' : 'ltr'}" lang="${state.lang}">
          <div class="qc-head">
            <div>
              <h2 class="qc-title">${escapeHtml(loc.title)}</h2>
              <p class="qc-subtitle">${escapeHtml(loc.subtitle)}</p>
            </div>
            <div class="qc-status-strip">
              ${teams.length > 1 ? `<span class="qc-pill qc-pill-turn">${escapeHtml(loc.turn)}: <strong>${escapeHtml(activeLabel)}</strong></span>` : ''}
              ${statusHtml}
            </div>
          </div>
          ${renderModeTabs(loc)}
          ${state.mode === 'match' ? renderMatchView(loc) : renderChallengeView(loc)}
        </div>
      `;
    }

    function onClick(e) {
      const target = e.target.closest('button, [data-qc-study-flip]');
      if (!target || !container.contains(target)) return;

      if (target.dataset.qcMode) {
        setMode(target.dataset.qcMode);
        return;
      }
      if (target.dataset.qcDeck) {
        state.matchDeck = target.dataset.qcDeck;
        modeToken += 1;
        initMatchMode(modeToken);
        return;
      }
      if (target.dataset.qcSubview) {
        state.matchSubView = target.dataset.qcSubview;
        render();
        return;
      }
      if (target.dataset.qcNewboard) {
        modeToken += 1;
        initMatchMode(modeToken);
        return;
      }
      if (target.dataset.qcTile) {
        handleMatchTileClick(target.dataset.qcTile);
        return;
      }
      if (target.dataset.qcStudyFlip) {
        sfx.flip();
        state.studyFlipped = !state.studyFlipped;
        render();
        return;
      }
      if (target.dataset.qcStudyNav) {
        const delta = parseInt(target.dataset.qcStudyNav, 10);
        const len = state.studyDeck.length || 1;
        state.studyIdx = (state.studyIdx + delta + len) % len;
        state.studyFlipped = false;
        sfx.flip();
        render();
        return;
      }
      if (target.dataset.qcChoice !== undefined) {
        handleChoicePick(parseInt(target.dataset.qcChoice, 10));
        return;
      }
      if (target.dataset.qcFlip) {
        handleFlipReveal();
        return;
      }
      if (target.dataset.qcNext) {
        handleNextQuestion();
        return;
      }
      if (target.dataset.qcHint) {
        state.qShowHint = !state.qShowHint;
        render();
        return;
      }
      if (target.dataset.qcReplay) {
        setMode(state.mode);
      }
    }

    function onKeyDown(e) {
      if (state.destroyed) return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (state.mode === 'match' && state.matchSubView === 'study') {
        if (e.key === ' ' || e.key === 'Enter') {
          if (tag === 'button') return;
          e.preventDefault();
          sfx.flip();
          state.studyFlipped = !state.studyFlipped;
          render();
        } else if (e.key === 'ArrowRight') {
          state.studyIdx = (state.studyIdx + 1) % (state.studyDeck.length || 1);
          state.studyFlipped = false;
          render();
        } else if (e.key === 'ArrowLeft') {
          state.studyIdx = (state.studyIdx - 1 + (state.studyDeck.length || 1)) % (state.studyDeck.length || 1);
          state.studyFlipped = false;
          render();
        }
        return;
      }

      if (state.mode !== 'match' && !state.roundDone && !state.loading && state.questions.length > 0) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const idx = parseInt(e.key, 10) - 1;
          handleChoicePick(idx);
        } else if (e.key === ' ') {
          if (tag === 'button' || tag === 'a') return;
          e.preventDefault();
          if (state.qPicked !== null || state.qFlipped) handleNextQuestion();
          else handleFlipReveal();
        }
      }
    }

    // Stay synced with shell language toggle via MutationObserver on <html>
    const mo = new MutationObserver(() => {
      const isAr = document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl';
      const nextLang = isAr ? 'ar' : 'en';
      if (nextLang !== state.lang) {
        state.lang = nextLang;
        render();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });

    container.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeyDown);

    // Boot into Mode 1
    setMode('match');

    return {
      setLang(lang) {
        state.lang = lang === 'ar' ? 'ar' : 'en';
        render();
      },
      setMode,
      destroy() {
        state.destroyed = true;
        clearTimer();
        mo.disconnect();
        container.removeEventListener('click', onClick);
        document.removeEventListener('keydown', onKeyDown);
      }
    };
  }

  window.QuranCardsGame = { mount };
})();
