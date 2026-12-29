/* Guess the Ayah / Prophet / Surah — Host Mode & Solo Self-Guess
 * Mount contract: window.QuranGuessGame.mount(container, ctx)
 * Data source:    data/guess_bank.json (167 verified entries: 25 Prophets, 114 Surahs, 28 Story Ayat)
 * Points scale:   1 hint = 50, 2 = 40, 3 = 30, 4 = 20, 5 = 10
 */
(function () {
  "use strict";

  const POINTS_SCALE = [50, 40, 30, 20, 10];
  const STYLE_ID = "qg-guess-game-styles";

  const I18N = {
    en: {
      title: "Guess the Mystery",
      subtitle: "Progressive hints from hardest (50 pts) to easiest (10 pts)",
      loading: "Loading verified Quran clues…",
      loadError: "Could not load clue bank.",
      retry: "Try Again",
      all: "All",
      prophets: "Prophets",
      surahs: "Surahs",
      ayat: "Story Ayat",
      roundLabel: "Round",
      of: "of",
      endless: "Endless",
      roundsLabel: "Rounds:",
      hostTurn: "Host:",
      guessersTurn: "Guessers:",
      soloMode: "Solo Self-Guess",
      everyoneGuesses: "Everyone guesses!",
      passToHost: "Privacy Cover Active",
      passToHostSub: "Pass the screen to the Host before peeking so guessers don't see the answer!",
      peekBtn: "Peek Answer (Host Only)",
      hideBtn: "Hide Answer",
      revealSoloBtn: "Reveal Answer",
      revealNext: "Reveal Hint",
      forPts: "pts",
      hint: "Hint",
      hardest: "Hardest",
      hard: "Hard",
      medium: "Medium",
      easy: "Easy",
      easiest: "Easiest",
      tapToReveal: "Reveal next hint to unlock",
      allHintsShown: "All 5 hints revealed — worth 10 pts!",
      currentValue: "Current Value:",
      awardTitle: "Who guessed correctly?",
      awardTitleSolo: "Did you guess it?",
      awardFirstHint: "Reveal Hint 1 to start guessing!",
      iGotIt: "I Got It!",
      missed: "I Missed / Reveal",
      noOne: "No one guessed (0 pts)",
      correctBanner: "Awarded",
      missedBanner: "Round skipped — no points awarded",
      toTeam: "to",
      openReader: "Open in Quran Reader ↗",
      nextRound: "Next Round →",
      finishRound: "See Winners",
      verifiedNote: "Verified offline from Tanzil quran-simple & graph_data.js",
      summaryTitle: "Guess Challenge Complete!",
      summarySub: "Great teamwork and reflection on the Quran.",
      guessedLabel: "Rounds Won",
      changeCat: "Reset Session",
      sourceRef: "Source",
      answerLabel: "Secret Answer",
    },
    ar: {
      title: "خمّن الشخصية أو السورة أو الآية",
      subtitle: "تلميحات متدرجة من الأصعب (٥٠ نقطة) إلى الأسهل (١٠ نقاط)",
      loading: "جارٍ تحميل بنك التلميحات الموثّق…",
      loadError: "تعذّر تحميل ملف التلميحات.",
      retry: "إعادة المحاولة",
      all: "الكل",
      prophets: "الأنبياء",
      surahs: "السور",
      ayat: "آيات القصص",
      roundLabel: "الجولة",
      of: "من",
      endless: "مفتوح",
      roundsLabel: "الجولات:",
      hostTurn: "المُقدِّم:",
      guessersTurn: "المُخمِّنون:",
      soloMode: "تخمين فردي",
      everyoneGuesses: "الجميع يخمن!",
      passToHost: "غطاء الخصوصية مُفعّل",
      passToHostSub: "سلّم الشاشة للمُقدِّم قبل كشف الإجابة حتى لا يراها المتسابقون!",
      peekBtn: "كشف الإجابة للمُقدِّم فقط",
      hideBtn: "إخفاء الإجابة",
      revealSoloBtn: "إظهار الإجابة",
      revealNext: "كشف التلميح",
      forPts: "نقطة",
      hint: "تلميح",
      hardest: "الأصعب",
      hard: "صعب",
      medium: "متوسط",
      easy: "سهل",
      easiest: "الأسهل",
      tapToReveal: "اكشف التلميح التالي لفتحه",
      allHintsShown: "تم كشف التلميحات الخمسة — ١٠ نقاط!",
      currentValue: "قيمة الإجابة:",
      awardTitle: "من خمّن الإجابة الصحيحة؟",
      awardTitleSolo: "هل عرفت الإجابة؟",
      awardFirstHint: "اكشف التلميح الأول لبدء التخمين!",
      iGotIt: "عرفتها!",
      missed: "لم أعرفها / أظهر الإجابة",
      noOne: "لم يخمن أحد (٠ نقطة)",
      correctBanner: "تم منح",
      missedBanner: "انتهت الجولة دون نقاط",
      toTeam: "إلى",
      openReader: "افتح في قارئ القرآن ↗",
      nextRound: "الجولة التالية ←",
      finishRound: "عرض الفائزين",
      verifiedNote: "موثّق محلياً من نص Tanzil quran-simple وبيانات graph_data.js",
      summaryTitle: "اكتملت جولة التخمين!",
      summarySub: "أداء رائع وتدبّر مبارك في آيات القرآن الكريم.",
      guessedLabel: "الجولات الناجحة",
      changeCat: "إعادة الجولة",
      sourceRef: "المرجع",
      answerLabel: "الإجابة السرية",
    },
  };

  function toArDigits(v) {
    return String(v).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  }

  function fmtNum(v, lang) {
    return lang === "ar" ? toArDigits(v) : String(v);
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .qg-wrap {
        max-width: 920px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
        color: #FBF7EC;
      }
      .qg-panel {
        background: rgba(16, 23, 52, 0.88);
        border: 1px solid rgba(233, 196, 106, 0.28);
        border-radius: 18px;
        padding: 16px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
      }
      .qg-top-row {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        align-items: center;
        justify-content: space-between;
      }
      .qg-title-block h2 {
        margin: 0 0 4px;
        font-size: 1.35rem;
        color: #E9C46A;
        letter-spacing: 0.01em;
      }
      .qg-title-block p {
        margin: 0;
        font-size: 0.9rem;
        color: #D7D9E4;
      }
      .qg-cat-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
      .qg-chip {
        min-height: 44px;
        padding: 8px 14px;
        border-radius: 999px;
        border: 1px solid rgba(233, 196, 106, 0.35);
        background: rgba(11, 16, 38, 0.72);
        color: #FBF7EC;
        font-size: 0.92rem;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .qg-chip:hover {
        border-color: #E9C46A;
        background: rgba(233, 196, 106, 0.14);
      }
      .qg-chip.active {
        background: #E9C46A;
        color: #0B1026;
        border-color: #E9C46A;
      }
      .qg-chip-count {
        font-size: 0.78rem;
        opacity: 0.82;
        font-weight: 700;
      }
      .qg-controls-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        justify-content: space-between;
        padding-top: 12px;
        margin-top: 12px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }
      .qg-round-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
        font-size: 0.88rem;
        color: #D7D9E4;
      }
      .qg-mini-btn {
        min-height: 44px;
        min-width: 44px;
        padding: 6px 12px;
        border-radius: 10px;
        border: 1px solid rgba(47, 168, 160, 0.45);
        background: rgba(47, 168, 160, 0.12);
        color: #FBF7EC;
        font-weight: 600;
        font-size: 0.88rem;
        cursor: pointer;
      }
      .qg-mini-btn.active {
        background: #2FA8A0;
        color: #0B1026;
        border-color: #2FA8A0;
      }
      .qg-status-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        justify-content: space-between;
        background: rgba(11, 16, 38, 0.72);
        border: 1px solid rgba(47, 168, 160, 0.35);
        border-radius: 14px;
        padding: 12px 14px;
      }
      .qg-turn-badge {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        font-size: 0.94rem;
        font-weight: 600;
      }
      .qg-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        display: inline-block;
        flex-shrink: 0;
      }
      .qg-pts-meter {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .qg-pts-step {
        min-width: 38px;
        padding: 4px 8px;
        border-radius: 8px;
        font-size: 0.8rem;
        font-weight: 700;
        text-align: center;
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #A8B0C8;
        background: rgba(255, 255, 255, 0.04);
        transition: all 0.2s ease;
      }
      .qg-pts-step.used {
        text-decoration: line-through;
        opacity: 0.42;
      }
      .qg-pts-step.current {
        background: #E9C46A;
        color: #0B1026;
        border-color: #E9C46A;
        transform: scale(1.08);
        box-shadow: 0 0 12px rgba(233, 196, 106, 0.45);
      }

      /* Privacy Cover / Host Answer Card */
      .qg-host-card {
        position: relative;
        border-radius: 18px;
        overflow: hidden;
        border: 1px solid rgba(233, 196, 106, 0.42);
        background: #FBF7EC;
        color: #1A1D2E;
        min-height: 138px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
      }
      .qg-host-inner {
        padding: 18px 20px;
        transition: filter 0.28s ease, opacity 0.28s ease;
      }
      .qg-host-card.covered .qg-host-inner {
        filter: blur(14px);
        opacity: 0.22;
        user-select: none;
        pointer-events: none;
      }
      .qg-host-header {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      .qg-secret-tag {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #0B1026;
        color: #E9C46A;
        font-size: 0.78rem;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
      }
      .qg-answer-ar {
        font-family: "Amiri", "Traditional Arabic", serif;
        font-size: 1.75rem;
        font-weight: 700;
        color: #0B1026;
        margin: 4px 0;
        line-height: 1.5;
      }
      .qg-answer-en {
        font-size: 1.15rem;
        font-weight: 700;
        color: #1A1D2E;
        margin: 0 0 6px;
      }
      .qg-answer-sub {
        font-size: 0.92rem;
        color: #464B63;
        margin: 0;
      }
      .qg-cover-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 16px;
        text-align: center;
        background: radial-gradient(circle at center, rgba(16, 23, 52, 0.88) 0%, rgba(11, 16, 38, 0.96) 100%);
        color: #FBF7EC;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        transition: opacity 0.24s ease, visibility 0.24s ease;
      }
      .qg-host-card:not(.covered) .qg-cover-overlay {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
      .qg-cover-title {
        font-weight: 800;
        font-size: 1.08rem;
        color: #E9C46A;
        margin: 0;
      }
      .qg-cover-sub {
        font-size: 0.88rem;
        color: #D7D9E4;
        margin: 0;
        max-width: 440px;
      }
      .qg-btn {
        min-height: 46px;
        padding: 10px 18px;
        border-radius: 12px;
        border: none;
        font-size: 0.96rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        transition: transform 0.14s ease, filter 0.14s ease, box-shadow 0.14s ease;
      }
      .qg-btn:active {
        transform: translateY(1px) scale(0.99);
      }
      .qg-btn-gold {
        background: linear-gradient(135deg, #F0CF7A 0%, #D9AC4B 100%);
        color: #0B1026;
        box-shadow: 0 6px 18px rgba(233, 196, 106, 0.28);
      }
      .qg-btn-gold:hover {
        filter: brightness(1.06);
      }
      .qg-btn-teal {
        background: #2FA8A0;
        color: #0B1026;
      }
      .qg-btn-emerald {
        background: #2E8B6E;
        color: #FBF7EC;
      }
      .qg-btn-ghost {
        background: rgba(11, 16, 38, 0.78);
        color: #FBF7EC;
        border: 1px solid rgba(255, 255, 255, 0.22);
      }
      .qg-btn-light-ghost {
        background: rgba(11, 16, 38, 0.08);
        color: #1A1D2E;
        border: 1px solid rgba(11, 16, 38, 0.2);
      }
      .qg-btn-rose {
        background: rgba(201, 91, 110, 0.2);
        color: #FBF7EC;
        border: 1px solid rgba(201, 91, 110, 0.65);
      }
      .qg-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
        transform: none;
      }

      /* 3D Progressive Hint Cards */
      .qg-hints-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .qg-hint-slot {
        perspective: 1100px;
        min-height: 76px;
      }
      .qg-hint-flipper {
        position: relative;
        width: 100%;
        min-height: 76px;
        transform-style: preserve-3d;
        transition: transform 0.56s cubic-bezier(0.22, 0.85, 0.34, 1);
      }
      .qg-hint-slot.revealed .qg-hint-flipper {
        transform: rotateX(180deg);
      }
      .qg-hint-face {
        width: 100%;
        min-height: 76px;
        border-radius: 14px;
        padding: 14px 16px;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        box-sizing: border-box;
      }
      .qg-hint-front {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background: linear-gradient(135deg, #131B3A 0%, #0E1530 100%);
        border: 1px dashed rgba(233, 196, 106, 0.35);
        color: #D7D9E4;
      }
      .qg-hint-slot.next-up .qg-hint-front {
        border: 1.5px solid #E9C46A;
        background: linear-gradient(135deg, #1B2752 0%, #131C3E 100%);
        color: #FBF7EC;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(233, 196, 106, 0.16);
      }
      .qg-hint-slot.next-up .qg-hint-front:hover {
        border-color: #F4DA92;
      }
      .qg-hint-back {
        position: absolute;
        inset: 0;
        transform: rotateX(180deg);
        background: #FBF7EC;
        color: #1A1D2E;
        border: 1.5px solid #E9C46A;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 6px;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
        overflow-y: auto;
      }
      .qg-hint-slot.revealed .qg-hint-front {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .qg-hint-slot.revealed .qg-hint-back {
        position: relative;
      }
      .qg-hint-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .qg-hint-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 0.78rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: #0B1026;
        background: #E9C46A;
        padding: 3px 9px;
        border-radius: 999px;
      }
      .qg-hint-front .qg-hint-badge {
        background: rgba(233, 196, 106, 0.18);
        color: #E9C46A;
        border: 1px solid rgba(233, 196, 106, 0.35);
      }
      .qg-hint-diff {
        font-size: 0.82rem;
        color: #A8B0C8;
        font-weight: 600;
      }
      .qg-hint-label {
        font-size: 0.82rem;
        font-weight: 700;
        color: #2FA8A0;
      }
      .qg-hint-text {
        font-size: 1rem;
        line-height: 1.55;
        color: #1A1D2E;
        margin: 0;
      }
      .qg-hint-text.ar-ayah {
        font-family: "Amiri", "Traditional Arabic", serif;
        font-size: 1.45rem;
        line-height: 1.85;
        direction: rtl;
        text-align: right;
        color: #0B1026;
      }
      .qg-reveal-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        justify-content: space-between;
      }
      .qg-award-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 10px;
      }
      .qg-team-btn {
        min-height: 48px;
        padding: 10px 16px;
        border-radius: 12px;
        border: 2px solid transparent;
        background: #0B1026;
        color: #FBF7EC;
        font-size: 0.95rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex: 1 1 140px;
        justify-content: center;
        transition: transform 0.14s ease, filter 0.14s ease;
      }
      .qg-team-btn:hover {
        filter: brightness(1.18);
        transform: translateY(-1px);
      }
      .qg-result-card {
        background: #FBF7EC;
        color: #1A1D2E;
        border: 2px solid #2E8B6E;
        border-radius: 18px;
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .qg-result-card.missed {
        border-color: #C95B6E;
      }
      .qg-result-banner {
        font-weight: 800;
        font-size: 1rem;
        color: #2E8B6E;
      }
      .qg-result-card.missed .qg-result-banner {
        color: #A63C50;
      }
      .qg-ayah-box {
        background: #F3EDE0;
        border-inline-start: 4px solid #E9C46A;
        border-radius: 10px;
        padding: 12px 14px;
      }
      .qg-ayah-ar {
        font-family: "Amiri", "Traditional Arabic", serif;
        font-size: 1.55rem;
        line-height: 1.9;
        color: #0B1026;
        direction: rtl;
        text-align: right;
        margin: 0 0 6px;
      }
      .qg-ayah-en {
        font-size: 0.94rem;
        line-height: 1.55;
        color: #2B3048;
        margin: 0;
      }
      .qg-source-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        justify-content: space-between;
        font-size: 0.85rem;
        color: #4D536B;
      }
      .qg-source-link {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        padding: 6px 14px;
        border-radius: 10px;
        background: #0B1026;
        color: #E9C46A;
        text-decoration: none;
        font-weight: 700;
      }
      .qg-source-link:hover {
        background: #1B254A;
      }
      .qg-footer-note {
        font-size: 0.78rem;
        color: #9FA8C4;
        text-align: center;
        margin: 2px 0 0;
      }
      .qg-empty-box {
        text-align: center;
        padding: 36px 20px;
      }
      .qg-sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
      }
      @media (prefers-reduced-motion: reduce) {
        .qg-hint-flipper {
          transition: none;
        }
        .qg-hint-slot.revealed .qg-hint-flipper {
          transform: none;
        }
        .qg-hint-back {
          transform: none;
        }
        .qg-hint-slot:not(.revealed) .qg-hint-back {
          display: none;
        }
        .qg-hint-slot.revealed .qg-hint-front {
          display: none;
        }
        .qg-host-inner,
        .qg-cover-overlay,
        .qg-pts-step,
        .qg-btn {
          transition: none;
        }
      }
      @media (max-width: 520px) {
        .qg-panel { padding: 12px; }
        .qg-hint-face { padding: 12px; }
        .qg-answer-ar { font-size: 1.5rem; }
        .qg-ayah-ar { font-size: 1.38rem; }
        .qg-btn { width: 100%; }
        .qg-reveal-bar .qg-btn { width: 100%; }
      }
    `;
    document.head.appendChild(style);
  }

  function loadBank() {
    if (window.__GUESS_BANK_CACHE__) {
      return Promise.resolve(window.__GUESS_BANK_CACHE__);
    }
    return fetch("data/guess_bank.json")
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data) => {
        window.__GUESS_BANK_CACHE__ = data;
        return data;
      });
  }

  function safeSfx(ctx, name) {
    try {
      if (ctx && ctx.sfx && typeof ctx.sfx[name] === "function") {
        ctx.sfx[name]();
      }
    } catch (_) {
      // Ignore audio errors gracefully
    }
  }

  function mount(container, ctx) {
    injectStyles();

    const lang = ctx && ctx.lang === "ar" ? "ar" : "en";
    const t = I18N[lang];
    const mode = (ctx && ctx.mode) || "solo";
    const isSolo = mode === "solo";
    const teams =
      ctx && Array.isArray(ctx.teams) && ctx.teams.length
        ? ctx.teams
        : [{ name: lang === "ar" ? "اللاعب ١" : "Player 1", score: 0, color: "#E9C46A" }];

    let destroyed = false;
    let bank = null;
    let category = "all"; // 'all' | 'prophets' | 'surahs' | 'ayat'
    let roundLimit = 5; // 5 | 10 | 0 (endless)
    let deck = [];
    let deckIdx = 0;
    let roundNum = 1;
    let roundsWon = 0;
    let hostIdx = ctx && typeof ctx.activeTeam === "number" ? ctx.activeTeam % teams.length : 0;

    let hintsRevealed = 0;
    let peekOpen = false;
    let roundOutcome = null; // null | { type: 'awarded'|'missed', teamName?, pts? }

    function diffLabel(lvl) {
      return [t.hardest, t.hard, t.medium, t.easy, t.easiest][lvl - 1] || "";
    }

    function catCount(cat) {
      if (!bank || !bank.meta || !bank.meta.counts) return 0;
      if (cat === "all") return bank.meta.total || 0;
      return bank.meta.counts[cat] || 0;
    }

    function buildDeck() {
      const pool =
        category === "all"
          ? bank.entries
          : bank.entries.filter((e) => e.category === category);
      deck = shuffle(pool);
      deckIdx = 0;
      roundNum = 1;
      roundsWon = 0;
      resetRoundState();
    }

    function resetRoundState() {
      hintsRevealed = 0;
      peekOpen = false;
      roundOutcome = null;
    }

    function currentEntry() {
      if (!deck.length) return null;
      if (deckIdx >= deck.length) {
        deck = shuffle(deck);
        deckIdx = 0;
      }
      return deck[deckIdx];
    }

    function currentPts() {
      if (hintsRevealed <= 0) return POINTS_SCALE[0];
      return POINTS_SCALE[Math.min(hintsRevealed - 1, POINTS_SCALE.length - 1)];
    }

    function finishSession() {
      const total = roundLimit || roundNum;
      const pct = total > 0 ? Math.round((roundsWon / total) * 100) : 0;
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      safeSfx(ctx, "win");
      if (ctx && typeof ctx.setStars === "function") {
        ctx.setStars("guess", stars);
      } else if (ctx && typeof ctx.recordProgress === "function") {
        ctx.recordProgress("guess", category === "all" ? 1 : category === "prophets" ? 2 : category === "surahs" ? 3 : 4, stars);
      }
      const winOpts = {
        title: t.summaryTitle,
        subtitle: t.summarySub,
        gameKey: "guess",
        stars,
        stats: [
          { label: t.guessedLabel, value: `${fmtNum(roundsWon, lang)} / ${fmtNum(total, lang)}` },
        ],
        onReplay: () => {
          if (destroyed) return;
          buildDeck();
          render();
        },
      };
      if (ctx && typeof ctx.celebrate === "function") {
        ctx.celebrate(winOpts);
      } else if (ctx && typeof ctx.win === "function") {
        ctx.win(winOpts);
      } else if (ctx && typeof ctx.showWinner === "function") {
        ctx.showWinner(winOpts);
      }
    }

    function renderLoading() {
      container.innerHTML = `
        <div class="qg-wrap" dir="${lang === "ar" ? "rtl" : "ltr"}">
          <div class="qg-panel qg-empty-box">
            <p style="font-size:1.05rem;margin:0;color:#E9C46A;">${esc(t.loading)}</p>
          </div>
        </div>
      `;
    }

    function renderError() {
      container.innerHTML = `
        <div class="qg-wrap" dir="${lang === "ar" ? "rtl" : "ltr"}">
          <div class="qg-panel qg-empty-box">
            <p style="margin:0 0 12px;">${esc(t.loadError)}</p>
            <button type="button" class="qg-btn qg-btn-gold" id="qg-retry-btn">${esc(t.retry)}</button>
          </div>
        </div>
      `;
      const btn = container.querySelector("#qg-retry-btn");
      if (btn) btn.addEventListener("click", init);
    }

    function render() {
      if (destroyed || !bank) return;
      const entry = currentEntry();
      if (!entry) return;

      const hostTeam = teams[hostIdx % teams.length];
      const ptsNow = currentPts();
      const totalRoundsLabel = roundLimit === 0 ? t.endless : fmtNum(roundLimit, lang);
      const ansMain = lang === "ar" ? entry.answer_ar : entry.answer_en;
      const ansAlt = lang === "ar" ? entry.answer_en : entry.answer_ar;
      const ansSub = lang === "ar" ? entry.subtitle_ar : entry.subtitle_en;

      const catButtons = [
        { id: "all", label: t.all },
        { id: "prophets", label: t.prophets },
        { id: "surahs", label: t.surahs },
        { id: "ayat", label: t.ayat },
      ]
        .map(
          (c) => `
          <button type="button" class="qg-chip ${category === c.id ? "active" : ""}" data-cat="${c.id}">
            <span>${esc(c.label)}</span>
            <span class="qg-chip-count">(${fmtNum(catCount(c.id), lang)})</span>
          </button>`
        )
        .join("");

      const roundOptions = [5, 10, 0]
        .map(
          (r) => `
          <button type="button" class="qg-mini-btn ${roundLimit === r ? "active" : ""}" data-rounds="${r}">
            ${r === 0 ? esc(t.endless) : fmtNum(r, lang)}
          </button>`
        )
        .join("");

      const ptsMeter = POINTS_SCALE.map((p, idx) => {
        const cls =
          hintsRevealed === 0
            ? idx === 0
              ? "current"
              : ""
            : idx < hintsRevealed - 1
            ? "used"
            : idx === hintsRevealed - 1
            ? "current"
            : "";
        return `<span class="qg-pts-step ${cls}">${fmtNum(p, lang)}</span>`;
      }).join("");

      const hintsHtml = entry.hints
        .map((h, idx) => {
          const revealed = idx < hintsRevealed;
          const isNext = idx === hintsRevealed && !roundOutcome;
          const hText = lang === "ar" ? h.text_ar : h.text_en;
          const hLabel = lang === "ar" ? h.label_ar : h.label_en;
          const isArabicAyah = Boolean(h.is_arabic_ayah && lang === "ar");
          const showArabicExtra = Boolean(h.is_arabic_ayah && lang === "en");

          return `
            <div class="qg-hint-slot ${revealed ? "revealed" : ""} ${isNext ? "next-up" : ""}"
                 data-hint-idx="${idx}"
                 ${isNext ? 'role="button" tabindex="0" aria-label="' + esc(t.revealNext + " " + (idx + 1)) + '"' : ""}>
              <div class="qg-hint-flipper">
                <div class="qg-hint-face qg-hint-front">
                  <div>
                    <span class="qg-hint-badge">${esc(t.hint)} ${fmtNum(h.level, lang)} · ${fmtNum(h.pts, lang)} ${esc(t.forPts)}</span>
                    <div class="qg-hint-diff" style="margin-top:6px;">
                      ${esc(diffLabel(h.level))} ${isNext ? "• " + esc(t.revealNext) : ""}
                    </div>
                  </div>
                  <div style="font-size:1.3rem;" aria-hidden="true">${isNext ? "✨" : "🔒"}</div>
                </div>
                <div class="qg-hint-face qg-hint-back">
                  <div class="qg-hint-meta">
                    <span class="qg-hint-badge">${esc(t.hint)} ${fmtNum(h.level, lang)} · ${fmtNum(h.pts, lang)} ${esc(t.forPts)}</span>
                    <span class="qg-hint-label">${esc(hLabel)}</span>
                  </div>
                  <p class="qg-hint-text ${isArabicAyah ? "ar-ayah" : ""}">${esc(hText)}</p>
                  ${
                    showArabicExtra
                      ? `<p class="qg-hint-text ar-ayah" style="font-size:1.25rem;margin-top:2px;">${esc(h.text_ar)}</p>`
                      : ""
                  }
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      const turnHtml = isSolo
        ? `<span class="qg-turn-badge">🌟 ${esc(t.soloMode)} • ${esc(t.roundLabel)} ${fmtNum(roundNum, lang)} ${esc(t.of)} ${totalRoundsLabel}</span>`
        : `
          <span class="qg-turn-badge">
            <span class="qg-dot" style="background:${esc(hostTeam.color || "#E9C46A")};"></span>
            <span>${esc(t.hostTurn)} <strong>${esc(hostTeam.name)}</strong></span>
            <span style="opacity:0.6;">•</span>
            <span>${esc(t.roundLabel)} ${fmtNum(roundNum, lang)} ${esc(t.of)} ${totalRoundsLabel}</span>
          </span>`;

      let actionAreaHtml = "";
      if (roundOutcome) {
        const isMiss = roundOutcome.type === "missed";
        const bannerText = isMiss
          ? t.missedBanner
          : isSolo
          ? `${t.correctBanner} +${fmtNum(roundOutcome.pts, lang)} ${t.forPts}!`
          : `${t.correctBanner} +${fmtNum(roundOutcome.pts, lang)} ${t.forPts} ${t.toTeam} ${roundOutcome.teamName}!`;
        const isLast = roundLimit > 0 && roundNum >= roundLimit;
        actionAreaHtml = `
          <div class="qg-result-card ${isMiss ? "missed" : ""}">
            <div class="qg-result-banner">${isMiss ? "✦" : "🏆"} ${esc(bannerText)}</div>
            <div>
              <div class="qg-answer-ar">${esc(entry.answer_ar)}</div>
              <div class="qg-answer-en">${esc(entry.answer_en)}</div>
              <p class="qg-answer-sub">${esc(ansSub)}</p>
            </div>
            <div class="qg-ayah-box">
              <p class="qg-ayah-ar">${esc(entry.anchor_ar)}</p>
              <p class="qg-ayah-en">${esc(entry.anchor_en)}</p>
            </div>
            ${
              entry.extra_en || entry.extra_ar
                ? `<p class="qg-answer-sub" style="line-height:1.55;">${esc(lang === "ar" ? entry.extra_ar || entry.extra_en : entry.extra_en)}</p>`
                : ""
            }
            <div class="qg-source-row">
              <span>${esc(t.sourceRef)}: <strong>${esc(entry.anchor_ref)}</strong></span>
              <a class="qg-source-link" href="index.html${esc(entry.link)}">${esc(t.openReader)}</a>
            </div>
            <button type="button" class="qg-btn qg-btn-gold" id="qg-next-round-btn">
              ${esc(isLast ? t.finishRound : t.nextRound)}
            </button>
          </div>
        `;
      } else {
        const nextBtn =
          hintsRevealed < 5
            ? `<button type="button" class="qg-btn qg-btn-gold" id="qg-reveal-hint-btn">
                ${esc(t.revealNext)} ${fmtNum(hintsRevealed + 1, lang)} (${fmtNum(POINTS_SCALE[hintsRevealed], lang)} ${esc(t.forPts)})
              </button>`
            : `<span style="color:#E9C46A;font-weight:700;font-size:0.92rem;">${esc(t.allHintsShown)}</span>`;

        const awardSection =
          hintsRevealed === 0
            ? `<p style="margin:0;color:#A8B0C8;font-size:0.9rem;">${esc(t.awardFirstHint)}</p>`
            : isSolo
            ? `
              <div class="qg-award-grid">
                <button type="button" class="qg-btn qg-btn-emerald" id="qg-solo-yes" style="flex:1 1 180px;">
                  ✓ ${esc(t.iGotIt)} (+${fmtNum(ptsNow, lang)} ${esc(t.forPts)})
                </button>
                <button type="button" class="qg-btn qg-btn-rose" id="qg-miss-btn" style="flex:1 1 180px;">
                  ${esc(t.missed)}
                </button>
              </div>`
            : `
              <div style="font-size:0.92rem;font-weight:700;color:#E9C46A;margin-bottom:4px;">
                ${esc(t.awardTitle)} <span style="color:#FBF7EC;font-weight:500;">(+${fmtNum(ptsNow, lang)} ${esc(t.forPts)})</span>
              </div>
              <div class="qg-award-grid">
                ${teams
                  .map(
                    (tm, i) => `
                  <button type="button" class="qg-team-btn" data-award-team="${i}" style="border-color:${esc(tm.color || "#E9C46A")};">
                    <span class="qg-dot" style="background:${esc(tm.color || "#E9C46A")};"></span>
                    <span>${esc(tm.name)}</span>
                    <span style="color:#E9C46A;">+${fmtNum(ptsNow, lang)}</span>
                  </button>`
                  )
                  .join("")}
                <button type="button" class="qg-btn qg-btn-rose" id="qg-miss-btn" style="flex:1 1 160px;">
                  ${esc(t.noOne)}
                </button>
              </div>`;

        actionAreaHtml = `
          <div class="qg-panel">
            <div class="qg-reveal-bar">
              ${nextBtn}
              <div style="font-size:0.92rem;color:#D7D9E4;">
                ${esc(t.currentValue)} <strong style="color:#E9C46A;font-size:1.05rem;">${fmtNum(ptsNow, lang)} ${esc(t.forPts)}</strong>
              </div>
            </div>
            <div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);">
              ${awardSection}
            </div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="qg-wrap" dir="${lang === "ar" ? "rtl" : "ltr"}">
          <div class="qg-panel">
            <div class="qg-top-row">
              <div class="qg-title-block">
                <h2>${esc(t.title)}</h2>
                <p>${esc(t.subtitle)}</p>
              </div>
            </div>
            <div class="qg-controls-row">
              <div class="qg-cat-bar" role="group" aria-label="Category filter">
                ${catButtons}
              </div>
              <div class="qg-round-pills" role="group" aria-label="Rounds">
                <span>${esc(t.roundsLabel)}</span>
                ${roundOptions}
              </div>
            </div>
          </div>

          <div class="qg-status-strip">
            ${turnHtml}
            <div class="qg-pts-meter" aria-label="Points scale">
              ${ptsMeter}
            </div>
          </div>

          ${
            !roundOutcome
              ? `
            <div class="qg-host-card ${peekOpen ? "" : "covered"}" id="qg-host-card">
              <div class="qg-host-inner">
                <div class="qg-host-header">
                  <span class="qg-secret-tag">👁 ${esc(t.answerLabel)}</span>
                  <button type="button" class="qg-btn qg-btn-light-ghost" id="qg-hide-btn" style="min-height:44px;padding:6px 12px;font-size:0.86rem;">
                    ${esc(t.hideBtn)}
                  </button>
                </div>
                <div class="qg-answer-ar">${esc(ansMain)}</div>
                <div class="qg-answer-en">${esc(ansAlt)}</div>
                <p class="qg-answer-sub">${esc(ansSub)} • ${esc(entry.anchor_ref)}</p>
              </div>
              <div class="qg-cover-overlay">
                <p class="qg-cover-title">🔒 ${esc(t.passToHost)}</p>
                <p class="qg-cover-sub">${esc(isSolo ? t.subtitle : t.passToHostSub)}</p>
                <button type="button" class="qg-btn qg-btn-gold" id="qg-peek-btn">
                  👁 ${esc(isSolo ? t.revealSoloBtn : t.peekBtn)}
                </button>
              </div>
            </div>`
              : ""
          }

          <div class="qg-hints-list" aria-live="polite">
            ${hintsHtml}
          </div>

          ${actionAreaHtml}

          <p class="qg-footer-note">${esc(t.verifiedNote)}</p>
        </div>
      `;

      bindEvents(entry);
    }

    function revealNextHint() {
      if (hintsRevealed >= 5 || roundOutcome) return;
      hintsRevealed += 1;
      safeSfx(ctx, "flip");
      render();
    }

    function awardTeam(teamIdx) {
      if (roundOutcome || hintsRevealed === 0) return;
      const pts = currentPts();
      const targetTeam = teams[teamIdx] || teams[0];
      roundsWon += 1;
      roundOutcome = { type: "awarded", teamName: targetTeam.name, pts };
      peekOpen = false;
      safeSfx(ctx, "correct");
      if (ctx && typeof ctx.addScore === "function") {
        ctx.addScore(teamIdx, pts);
      }
      render();
    }

    function skipRound() {
      if (roundOutcome) return;
      roundOutcome = { type: "missed" };
      peekOpen = false;
      safeSfx(ctx, "wrong");
      render();
    }

    function advanceRound() {
      if (roundLimit > 0 && roundNum >= roundLimit) {
        finishSession();
        return;
      }
      roundNum += 1;
      deckIdx += 1;
      if (!isSolo) {
        hostIdx = (hostIdx + 1) % teams.length;
        if (ctx && typeof ctx.nextTurn === "function") {
          ctx.nextTurn();
        }
      }
      resetRoundState();
      render();
    }

    function bindEvents() {
      container.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.getAttribute("data-cat");
          if (next === category) return;
          category = next;
          safeSfx(ctx, "tick");
          buildDeck();
          render();
        });
      });

      container.querySelectorAll("[data-rounds]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = Number(btn.getAttribute("data-rounds"));
          if (next === roundLimit) return;
          roundLimit = next;
          safeSfx(ctx, "tick");
          buildDeck();
          render();
        });
      });

      const peekBtn = container.querySelector("#qg-peek-btn");
      if (peekBtn) {
        peekBtn.addEventListener("click", () => {
          peekOpen = true;
          safeSfx(ctx, "flip");
          render();
        });
      }

      const hideBtn = container.querySelector("#qg-hide-btn");
      if (hideBtn) {
        hideBtn.addEventListener("click", () => {
          peekOpen = false;
          safeSfx(ctx, "tick");
          render();
        });
      }

      const revealHintBtn = container.querySelector("#qg-reveal-hint-btn");
      if (revealHintBtn) {
        revealHintBtn.addEventListener("click", revealNextHint);
      }

      const nextCard = container.querySelector(".qg-hint-slot.next-up");
      if (nextCard) {
        nextCard.addEventListener("click", revealNextHint);
        nextCard.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            revealNextHint();
          }
        });
      }

      const soloYes = container.querySelector("#qg-solo-yes");
      if (soloYes) {
        soloYes.addEventListener("click", () => awardTeam(0));
      }

      container.querySelectorAll("[data-award-team]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-award-team"));
          awardTeam(idx);
        });
      });

      const missBtn = container.querySelector("#qg-miss-btn");
      if (missBtn) {
        missBtn.addEventListener("click", skipRound);
      }

      const nextRoundBtn = container.querySelector("#qg-next-round-btn");
      if (nextRoundBtn) {
        nextRoundBtn.addEventListener("click", advanceRound);
      }
    }

    function init() {
      renderLoading();
      const loader =
        ctx && ctx.data && typeof ctx.data.loadGuessBank === "function"
          ? ctx.data.loadGuessBank()
          : loadBank();
      loader
        .then((data) => {
          if (destroyed) return;
          bank = data;
          buildDeck();
          render();
        })
        .catch(() => {
          if (destroyed) return;
          renderError();
        });
    }

    init();

    return {
      unmount() {
        destroyed = true;
      },
    };
  }

  window.QuranGuessGame = { mount };
})();
