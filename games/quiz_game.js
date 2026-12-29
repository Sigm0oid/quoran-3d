/* games/quiz_game.js — Verified Bilingual Quran Quiz Challenge (Levels 1-5)
 * Exposes: window.QuranQuizGame.mount(container, ctx)
 * Data:    data/quiz_bank.json (1,700+ zero-hallucination questions from repo data)
 */
(function () {
  "use strict";

  const LEVEL_META = {
    1: {
      en: "Beginner",
      ar: "مبتدئ",
      desc_en: "Core facts, Makkan/Madinan, surah meanings & Prophet names",
      desc_ar: "حقائق أساسية، المكي والمدني، معاني السور وأسماء الأنبياء",
      basePts: 10,
      badge: "I",
    },
    2: {
      en: "Explorer",
      ar: "مستكشف",
      desc_en: "Ayah counts, surah numbers, Prophet order & first ayat",
      desc_ar: "عدد الآيات، أرقام السور، ترتيب الأنبياء وأول آية",
      basePts: 15,
      badge: "II",
    },
    3: {
      en: "Scholar",
      ar: "باحث",
      desc_en: "Identify surah from ayah excerpts & length comparisons",
      desc_ar: "تحديد السورة من مقطع آية ومقارنة أطوال السور",
      basePts: 20,
      badge: "III",
    },
    4: {
      en: "Hafiz",
      ar: "حافظ",
      desc_en: "Last & middle ayat, continue-the-ayah & surah neighbors",
      desc_ar: "خواتيم وأواسط الآيات، إكمال الآية وجوار السور",
      basePts: 25,
      badge: "IV",
    },
    5: {
      en: "Master",
      ar: "خبير",
      desc_en: "Exact token counts across all 6,236 ayat (quran-simple)",
      desc_ar: "إحصاء الكلمات الدقيق في جميع آيات القرآن (٦٬٢٣٦ آية)",
      basePts: 35,
      badge: "V",
    },
  };

  const STYLE_ID = "quran-quiz-game-styles";
  let activeKeyHandler = null;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .qq-root {
        width: 100%;
        max-width: 820px;
        margin: 0 auto;
        color: #FBF7EC;
        box-sizing: border-box;
      }
      .qq-root *, .qq-root *::before, .qq-root *::after {
        box-sizing: border-box;
      }
      .qq-card {
        background: #FBF7EC;
        color: #1A1F36;
        border-radius: 20px;
        padding: 22px;
        border: 2px solid rgba(233, 196, 106, 0.55);
        box-shadow: 0 18px 40px rgba(4, 8, 22, 0.45);
      }
      .qq-hero {
        text-align: center;
        margin-bottom: 18px;
      }
      .qq-hero h2 {
        margin: 0 0 6px;
        font-size: clamp(1.35rem, 3.6vw, 1.9rem);
        color: #E9C46A;
      }
      .qq-hero p {
        margin: 0;
        font-size: 0.96rem;
        color: rgba(251, 247, 236, 0.85);
      }
      .qq-levels {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
        gap: 12px;
        margin: 18px 0;
      }
      .qq-lvl-btn {
        min-height: 112px;
        padding: 14px 12px;
        border-radius: 16px;
        border: 1.5px solid rgba(233, 196, 106, 0.4);
        background: rgba(18, 26, 58, 0.88);
        color: #FBF7EC;
        cursor: pointer;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
        font: inherit;
      }
      .qq-lvl-btn:hover {
        transform: translateY(-3px);
        border-color: #E9C46A;
        background: rgba(29, 41, 86, 0.95);
      }
      .qq-lvl-btn.is-selected {
        border-color: #E9C46A;
        background: linear-gradient(145deg, rgba(233, 196, 106, 0.22), rgba(47, 168, 160, 0.18));
        box-shadow: 0 0 0 2px rgba(233, 196, 106, 0.35);
      }
      .qq-lvl-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: #E9C46A;
        color: #0B1026;
        font-weight: 800;
        font-size: 0.9rem;
      }
      .qq-lvl-title {
        font-weight: 700;
        font-size: 1rem;
      }
      .qq-lvl-meta {
        font-size: 0.78rem;
        color: rgba(251, 247, 236, 0.76);
      }
      .qq-lvl-stars {
        font-size: 0.85rem;
        color: #E9C46A;
        letter-spacing: 2px;
      }
      .qq-setup-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        align-items: center;
        justify-content: space-between;
        margin-top: 12px;
        padding: 14px 16px;
        border-radius: 14px;
        background: rgba(18, 26, 58, 0.75);
        border: 1px solid rgba(233, 196, 106, 0.28);
      }
      .qq-len-group {
        display: flex;
        gap: 8px;
        align-items: center;
        flex-wrap: wrap;
      }
      .qq-chip {
        min-height: 44px;
        min-width: 52px;
        padding: 0 14px;
        border-radius: 999px;
        border: 1.5px solid rgba(233, 196, 106, 0.45);
        background: transparent;
        color: #FBF7EC;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .qq-chip.is-active {
        background: #E9C46A;
        color: #0B1026;
        border-color: #E9C46A;
      }
      .qq-btn {
        min-height: 46px;
        padding: 10px 20px;
        border-radius: 12px;
        border: none;
        font: inherit;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.15s ease, opacity 0.15s ease;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }
      .qq-btn:active {
        transform: scale(0.98);
      }
      .qq-btn-primary {
        background: linear-gradient(135deg, #E9C46A, #D4A442);
        color: #0B1026;
      }
      .qq-btn-teal {
        background: #2FA8A0;
        color: #06211F;
      }
      .qq-btn-ghost {
        background: rgba(251, 247, 236, 0.1);
        color: #FBF7EC;
        border: 1.5px solid rgba(251, 247, 236, 0.25);
      }
      .qq-hud {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
        font-size: 0.9rem;
      }
      .qq-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(18, 26, 58, 0.85);
        border: 1px solid rgba(233, 196, 106, 0.35);
        color: #FBF7EC;
        font-weight: 600;
      }
      .qq-pill.is-streak {
        background: rgba(47, 168, 160, 0.22);
        border-color: #2FA8A0;
        color: #A8F0EA;
      }
      .qq-progress {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: rgba(251, 247, 236, 0.14);
        overflow: hidden;
        margin-bottom: 16px;
      }
      .qq-progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #2FA8A0, #E9C46A);
        border-radius: 999px;
        transition: width 0.28s ease;
      }
      .qq-q-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
        font-size: 0.82rem;
        color: #4A5568;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .qq-prompt {
        font-size: clamp(1.06rem, 2.8vw, 1.28rem);
        font-weight: 700;
        line-height: 1.5;
        margin: 0 0 14px;
        color: #0B1026;
      }
      .qq-quote {
        margin: 0 0 16px;
        padding: 16px;
        border-radius: 14px;
        background: #F1E9D4;
        border-inline-start: 4px solid #2FA8A0;
      }
      .qq-quote-ar {
        font-family: "Amiri", "Traditional Arabic", serif;
        font-size: clamp(1.3rem, 3.6vw, 1.75rem);
        line-height: 1.9;
        color: #0B1026;
        direction: rtl;
        text-align: right;
        margin: 0;
      }
      .qq-quote-en {
        margin: 8px 0 0;
        font-size: 0.92rem;
        color: #364152;
        font-style: italic;
        line-height: 1.45;
      }
      .qq-options {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 10px;
      }
      .qq-opt {
        min-height: 56px;
        padding: 12px 14px;
        border-radius: 14px;
        border: 2px solid #D9CFAF;
        background: #FFFFFF;
        color: #1A1F36;
        font: inherit;
        font-size: 0.98rem;
        font-weight: 600;
        line-height: 1.4;
        text-align: start;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 10px;
        transition: border-color 0.15s ease, background 0.15s ease, transform 0.12s ease;
        word-break: break-word;
      }
      .qq-opt:hover:not(:disabled) {
        border-color: #2FA8A0;
        background: #F4FBF9;
        transform: translateY(-1px);
      }
      .qq-opt:disabled {
        cursor: default;
      }
      .qq-opt-key {
        flex: 0 0 28px;
        height: 28px;
        border-radius: 8px;
        background: #EFE7D1;
        color: #0B1026;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.82rem;
        font-weight: 800;
      }
      .qq-opt.is-arabic-text .qq-opt-label {
        font-family: "Amiri", "Traditional Arabic", serif;
        font-size: 1.18rem;
        line-height: 1.7;
      }
      .qq-opt.is-correct {
        background: #E0F6F3;
        border-color: #1E8E86;
        color: #0B3A36;
      }
      .qq-opt.is-correct .qq-opt-key {
        background: #1E8E86;
        color: #FFFFFF;
      }
      .qq-opt.is-wrong {
        background: #FDECEA;
        border-color: #C94A3F;
        color: #5C1D17;
      }
      .qq-opt.is-wrong .qq-opt-key {
        background: #C94A3F;
        color: #FFFFFF;
      }
      .qq-opt.is-dim {
        opacity: 0.62;
      }
      .qq-feedback {
        margin-top: 16px;
        padding: 14px 16px;
        border-radius: 14px;
        border: 1.5px solid #D9CFAF;
        background: #F4EFE0;
      }
      .qq-feedback.is-ok {
        background: #E3F6F3;
        border-color: #2FA8A0;
      }
      .qq-feedback.is-bad {
        background: #FCEEEA;
        border-color: #C94A3F;
      }
      .qq-feedback-title {
        font-weight: 800;
        font-size: 1.02rem;
        margin-bottom: 4px;
      }
      .qq-feedback-explain {
        margin: 0;
        font-size: 0.94rem;
        line-height: 1.5;
        color: #1F2937;
      }
      .qq-feedback-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        justify-content: space-between;
        margin-top: 12px;
      }
      .qq-src-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 44px;
        padding: 0 12px;
        border-radius: 10px;
        color: #136F68;
        font-weight: 700;
        text-decoration: underline;
        font-size: 0.9rem;
      }
      .qq-summary-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
        gap: 10px;
        margin: 16px 0;
      }
      .qq-stat {
        background: #F1E9D4;
        border-radius: 14px;
        padding: 14px;
        text-align: center;
      }
      .qq-stat-val {
        font-size: 1.5rem;
        font-weight: 800;
        color: #0B1026;
      }
      .qq-stat-lbl {
        font-size: 0.8rem;
        color: #4B5563;
        font-weight: 600;
      }
      .qq-actions-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        justify-content: center;
        margin-top: 16px;
      }
      .qq-note {
        font-size: 0.8rem;
        color: rgba(251, 247, 236, 0.72);
        text-align: center;
        margin-top: 12px;
      }
      .qq-kbd-hint {
        font-size: 0.76rem;
        color: #64748B;
        margin-top: 10px;
        text-align: center;
      }
      @media (max-width: 520px) {
        .qq-card { padding: 16px; border-radius: 16px; }
        .qq-options { grid-template-columns: 1fr; }
        .qq-levels { grid-template-columns: repeat(2, 1fr); }
        .qq-setup-bar { flex-direction: column; align-items: stretch; }
        .qq-setup-bar .qq-btn { width: 100%; }
      }
      @media (prefers-reduced-motion: reduce) {
        .qq-lvl-btn, .qq-opt, .qq-btn, .qq-progress-fill { transition: none !important; }
      }
    `;
    document.head.appendChild(style);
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

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hasArabic(s) {
    return /[\u0600-\u06FF]/.test(String(s || ""));
  }

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem("quran_quiz_progress_v1") || "{}") || {};
    } catch {
      return {};
    }
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem("quran_quiz_progress_v1", JSON.stringify(prog));
    } catch {
      // ignore storage errors
    }
  }

  function starsText(n) {
    const clamped = Math.max(0, Math.min(3, n || 0));
    return "★".repeat(clamped) + "☆".repeat(3 - clamped);
  }

  async function fetchBank(ctx) {
    if (ctx && ctx.data && typeof ctx.data.loadQuizBank === "function") {
      return await ctx.data.loadQuizBank();
    }
    const res = await fetch("data/quiz_bank.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  function getActiveTeamIndex(ctx) {
    if (!ctx) return 0;
    if (typeof ctx.activeTeam === "number") return ctx.activeTeam;
    if (typeof ctx.getActiveTeam === "function") {
      const t = ctx.getActiveTeam();
      if (typeof t === "number") return t;
    }
    return 0;
  }

  function getTeamName(ctx, idx) {
    if (ctx && Array.isArray(ctx.teams) && ctx.teams[idx]) {
      const t = ctx.teams[idx];
      return typeof t === "string" ? t : t.name || `P${idx + 1}`;
    }
    return `Player ${idx + 1}`;
  }

  function callSfx(ctx, name) {
    if (ctx && ctx.sfx && typeof ctx.sfx[name] === "function") {
      try {
        ctx.sfx[name]();
      } catch {
        // ignore audio errors
      }
    }
  }

  function mount(container, ctx) {
    injectStyles();
    if (activeKeyHandler) {
      document.removeEventListener("keydown", activeKeyHandler);
      activeKeyHandler = null;
    }

    const t = (en, ar) => {
      if (ctx && typeof ctx.t === "function") return ctx.t(en, ar);
      return ctx && ctx.lang === "ar" ? ar : en;
    };
    const isAr = () => (ctx && ctx.lang === "ar") || (ctx && ctx.isRTL);

    const state = {
      bank: null,
      error: null,
      screen: "setup", // setup | play | summary
      selectedLevel: 1,
      roundLength: 10,
      questions: [],
      qIndex: 0,
      answered: false,
      chosenIdx: -1,
      correctCount: 0,
      roundPoints: 0,
      streak: 0,
      bestStreak: 0,
      progress: loadProgress(),
    };

    const root = document.createElement("div");
    root.className = "qq-root";
    container.innerHTML = "";
    container.appendChild(root);

    function renderLoading() {
      root.innerHTML = `
        <div class="qq-card" style="text-align:center; padding: 36px 20px;">
          <p style="font-size:1.1rem; font-weight:700; margin:0;">
            ${escapeHtml(t("Loading verified Quran quiz bank…", "جارٍ تحميل بنك الأسئلة القرآنية الموثّق…"))}
          </p>
        </div>
      `;
    }

    function renderError() {
      root.innerHTML = `
        <div class="qq-card" style="text-align:center;">
          <h3 style="margin-top:0; color:#C94A3F;">
            ${escapeHtml(t("Could not load quiz bank", "تعذر تحميل بنك الأسئلة"))}
          </h3>
          <p>${escapeHtml(state.error || "")}</p>
          <button type="button" class="qq-btn qq-btn-primary" data-action="retry">
            ${escapeHtml(t("Retry", "إعادة المحاولة"))}
          </button>
        </div>
      `;
      const btn = root.querySelector('[data-action="retry"]');
      if (btn) btn.addEventListener("click", init);
    }

    function renderSetup() {
      const counts = (state.bank && state.bank.meta && state.bank.meta.levels) || {};
      const totalQ = (state.bank && state.bank.questions && state.bank.questions.length) || 0;
      const lvlCards = [1, 2, 3, 4, 5]
        .map((lvl) => {
          const meta = LEVEL_META[lvl];
          const stars = state.progress[lvl] ? state.progress[lvl].stars : 0;
          const cnt = counts[String(lvl)] || 0;
          const sel = state.selectedLevel === lvl ? "is-selected" : "";
          return `
            <button type="button" class="qq-lvl-btn ${sel}" data-level="${lvl}">
              <span class="qq-lvl-badge">${meta.badge}</span>
              <span class="qq-lvl-title">${escapeHtml(t(`L${lvl} · ${meta.en}`, `م${lvl} · ${meta.ar}`))}</span>
              <span class="qq-lvl-meta">${escapeHtml(t(`${cnt} Qs · ${meta.basePts} pts`, `${cnt} سؤال · ${meta.basePts} ن`))}</span>
              <span class="qq-lvl-stars" aria-label="${stars} of 3 stars">${starsText(stars)}</span>
            </button>
          `;
        })
        .join("");

      const activeMeta = LEVEL_META[state.selectedLevel];
      const lenChips = [10, 15, 20]
        .map(
          (n) =>
            `<button type="button" class="qq-chip ${state.roundLength === n ? "is-active" : ""}" data-len="${n}">${n}</button>`
        )
        .join("");

      root.innerHTML = `
        <div class="qq-hero">
          <h2>${escapeHtml(t("Quran Quiz Challenge", "تحدي مسابقة القرآن"))}</h2>
          <p>${escapeHtml(
            t(
              `${totalQ.toLocaleString()} verified bilingual questions across 5 levels`,
              `${totalQ.toLocaleString()} سؤال موثّق باللغتين عبر ٥ مستويات`
            )
          )}</p>
        </div>

        <div class="qq-levels" role="radiogroup" aria-label="${escapeHtml(t("Select Level", "اختر المستوى"))}">
          ${lvlCards}
        </div>

        <div class="qq-setup-bar">
          <div>
            <div style="font-weight:700; margin-bottom:3px; color:#E9C46A;">
              ${escapeHtml(t(`Level ${state.selectedLevel}: ${activeMeta.en}`, `المستوى ${state.selectedLevel}: ${activeMeta.ar}`))}
            </div>
            <div style="font-size:0.86rem; color:rgba(251,247,236,0.82);">
              ${escapeHtml(t(activeMeta.desc_en, activeMeta.desc_ar))}
            </div>
          </div>
          <div class="qq-len-group">
            <span style="font-size:0.85rem; color:rgba(251,247,236,0.8);">${escapeHtml(t("Round:", "الجولة:"))}</span>
            ${lenChips}
            <button type="button" class="qq-btn qq-btn-primary" data-action="start">
              ${escapeHtml(t("Start Round ▶", "ابدأ الجولة ▶"))}
            </button>
          </div>
        </div>

        <p class="qq-note">
          ${escapeHtml(
            t(
              "100% verified against data/surahs_index.json, data/surahs/*.json (quran-simple), and graph_data.js.",
              "جميع الأسئلة موثقة ١٠٠٪ من فهرس السور ونص quran-simple ورسم المعرفة القرآنية."
            )
          )}
        </p>
      `;

      root.querySelectorAll("[data-level]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedLevel = Number(btn.getAttribute("data-level"));
          callSfx(ctx, "flip");
          renderSetup();
        });
      });
      root.querySelectorAll("[data-len]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.roundLength = Number(btn.getAttribute("data-len"));
          renderSetup();
        });
      });
      const startBtn = root.querySelector('[data-action="start"]');
      if (startBtn) startBtn.addEventListener("click", startRound);
    }

    function startRound() {
      const pool = state.bank.questions.filter((q) => q.level === state.selectedLevel);
      state.questions = shuffle(pool).slice(0, Math.min(state.roundLength, pool.length));
      state.qIndex = 0;
      state.answered = false;
      state.chosenIdx = -1;
      state.correctCount = 0;
      state.roundPoints = 0;
      state.streak = 0;
      state.bestStreak = 0;
      state.screen = "play";
      renderQuestion();
    }

    function renderQuestion() {
      const q = state.questions[state.qIndex];
      if (!q) {
        finishRound();
        return;
      }
      const meta = LEVEL_META[q.level];
      const total = state.questions.length;
      const pct = Math.round(((state.qIndex + (state.answered ? 1 : 0)) / total) * 100);
      const teamIdx = getActiveTeamIndex(ctx);
      const teamName = getTeamName(ctx, teamIdx);
      const prompt = isAr() ? q.prompt_ar : q.prompt_en;
      const options = isAr() ? q.options_ar : q.options_en;
      const explain = isAr() ? q.explain_ar : q.explain_en;
      const bonus = state.streak >= 5 ? 10 : state.streak >= 3 ? 5 : 0;

      const quoteHtml =
        q.quote_ar || q.quote_en
          ? `
            <div class="qq-quote">
              ${q.quote_ar ? `<p class="qq-quote-ar">${escapeHtml(q.quote_ar)}</p>` : ""}
              ${q.quote_en && !isAr() ? `<p class="qq-quote-en">${escapeHtml(q.quote_en)}</p>` : ""}
            </div>
          `
          : "";

      const optsHtml = options
        .map((opt, idx) => {
          let cls = "qq-opt";
          if (hasArabic(opt)) cls += " is-arabic-text";
          if (state.answered) {
            if (idx === q.answer) cls += " is-correct";
            else if (idx === state.chosenIdx) cls += " is-wrong";
            else cls += " is-dim";
          }
          return `
            <button type="button" class="${cls}" data-opt="${idx}" ${state.answered ? "disabled" : ""}>
              <span class="qq-opt-key">${idx + 1}</span>
              <span class="qq-opt-label">${escapeHtml(opt)}</span>
            </button>
          `;
        })
        .join("");

      let feedbackHtml = "";
      if (state.answered) {
        const isCorrect = state.chosenIdx === q.answer;
        const src = q.source;
        const srcHash = src
          ? src.ayah
            ? `index.html#surah=${src.surah}&ayah=${src.ayah}`
            : `index.html#surah=${src.surah}`
          : "";
        const srcLabel = src
          ? src.ayah
            ? t(`Verify ${src.surah}:${src.ayah} ↗`, `تحقق من المصدر ${src.surah}:${src.ayah} ↗`)
            : t(`Open Surah ${src.surah} ↗`, `افتح السورة ${src.surah} ↗`)
          : "";
        const earned = isCorrect ? meta.basePts + bonus : 0;
        feedbackHtml = `
          <div class="qq-feedback ${isCorrect ? "is-ok" : "is-bad"}">
            <div class="qq-feedback-title">
              ${
                isCorrect
                  ? escapeHtml(
                      t(
                        `✓ Correct! +${earned} pts${bonus ? ` (incl. +${bonus} streak bonus)` : ""}`,
                        `✓ إجابة صحيحة! +${earned} نقطة${bonus ? ` (منها +${bonus} مكافأة تتابع)` : ""}`
                      )
                    )
                  : escapeHtml(t("✗ Not quite — here is the verified answer:", "✗ ليست الإجابة الصحيحة — إليك التوضيح الموثّق:"))
              }
            </div>
            <p class="qq-feedback-explain">${escapeHtml(explain)}</p>
            <div class="qq-feedback-actions">
              ${
                src
                  ? `<a class="qq-src-link" href="${escapeHtml(srcHash)}" data-src-surah="${src.surah}" data-src-ayah="${src.ayah || ""}">${escapeHtml(srcLabel)}</a>`
                  : `<span></span>`
              }
              <button type="button" class="qq-btn qq-btn-teal" data-action="next">
                ${escapeHtml(
                  state.qIndex + 1 < total
                    ? t("Next Question →", "السؤال التالي ←")
                    : t("See Results ★", "عرض النتائج ★")
                )}
              </button>
            </div>
          </div>
        `;
      }

      root.innerHTML = `
        <div class="qq-hud">
          <span class="qq-pill">${escapeHtml(t(`L${q.level} · ${meta.en}`, `م${q.level} · ${meta.ar}`))}</span>
          <span class="qq-pill">${escapeHtml(t(`Turn: ${teamName}`, `الدور: ${teamName}`))}</span>
          <span class="qq-pill">${escapeHtml(t(`Q ${state.qIndex + 1} / ${total}`, `سؤال ${state.qIndex + 1} / ${total}`))}</span>
          ${
            state.streak >= 2
              ? `<span class="qq-pill is-streak">🔥 ${escapeHtml(t(`Streak ${state.streak}`, `تتابع ${state.streak}`))}</span>`
              : ""
          }
          <button type="button" class="qq-btn qq-btn-ghost" style="min-height:36px; padding:4px 12px; font-size:0.82rem;" data-action="levels">
            ${escapeHtml(t("Levels", "المستويات"))}
          </button>
        </div>

        <div class="qq-progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="qq-progress-fill" style="width:${pct}%"></div>
        </div>

        <div class="qq-card">
          <div class="qq-q-meta">
            <span>${escapeHtml(q.category.replace(/-/g, " "))}</span>
            <span>+${meta.basePts} ${escapeHtml(t("pts", "نقطة"))}</span>
          </div>
          <h3 class="qq-prompt">${escapeHtml(prompt)}</h3>
          ${quoteHtml}
          <div class="qq-options">
            ${optsHtml}
          </div>
          ${feedbackHtml}
          <div class="qq-kbd-hint">
            ${escapeHtml(t("Keyboard: 1–4 to answer · Enter for next", "لوحة المفاتيح: ١–٤ للاختيار · Enter للتالي"))}
          </div>
        </div>
      `;

      root.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => handleAnswer(Number(btn.getAttribute("data-opt"))));
      });
      const nextBtn = root.querySelector('[data-action="next"]');
      if (nextBtn) nextBtn.addEventListener("click", goNext);
      const levelsBtn = root.querySelector('[data-action="levels"]');
      if (levelsBtn) {
        levelsBtn.addEventListener("click", () => {
          state.screen = "setup";
          renderSetup();
        });
      }
      const srcLink = root.querySelector(".qq-src-link");
      if (srcLink && ctx && typeof ctx.openSource === "function") {
        srcLink.addEventListener("click", (e) => {
          const s = Number(srcLink.getAttribute("data-src-surah"));
          const aAttr = srcLink.getAttribute("data-src-ayah");
          const a = aAttr ? Number(aAttr) : undefined;
          if (s) {
            e.preventDefault();
            ctx.openSource(s, a);
          }
        });
      }
    }

    function handleAnswer(idx) {
      if (state.answered) return;
      const q = state.questions[state.qIndex];
      if (!q || idx < 0 || idx >= q.options_en.length) return;
      state.answered = true;
      state.chosenIdx = idx;
      const teamIdx = getActiveTeamIndex(ctx);
      const meta = LEVEL_META[q.level];

      if (idx === q.answer) {
        state.correctCount += 1;
        state.streak += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
        const bonus = state.streak >= 5 ? 10 : state.streak >= 3 ? 5 : 0;
        const pts = meta.basePts + bonus;
        state.roundPoints += pts;
        if (ctx && typeof ctx.addScore === "function") {
          ctx.addScore(teamIdx, pts);
        }
        callSfx(ctx, "correct");
      } else {
        state.streak = 0;
        if (ctx && typeof ctx.resetStreak === "function") {
          ctx.resetStreak(teamIdx);
        }
        callSfx(ctx, "wrong");
      }
      renderQuestion();
    }

    function goNext() {
      if (!state.answered) return;
      if (ctx && typeof ctx.nextTurn === "function") {
        ctx.nextTurn();
      }
      state.qIndex += 1;
      state.answered = false;
      state.chosenIdx = -1;
      if (state.qIndex >= state.questions.length) {
        finishRound();
      } else {
        renderQuestion();
      }
    }

    function finishRound() {
      state.screen = "summary";
      const total = state.questions.length || 1;
      const pct = Math.round((state.correctCount / total) * 100);
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;

      const prev = state.progress[state.selectedLevel] || { stars: 0, bestPct: 0 };
      state.progress[state.selectedLevel] = {
        stars: Math.max(prev.stars || 0, stars),
        bestPct: Math.max(prev.bestPct || 0, pct),
      };
      saveProgress(state.progress);

      const totalStars = Object.values(state.progress).reduce((acc, v) => acc + (v.stars || 0), 0);
      const overallStars = Math.min(3, Math.floor(totalStars / 3));
      if (ctx && typeof ctx.setStars === "function") {
        ctx.setStars("quiz", Math.max(stars, overallStars));
      }

      if (stars >= 2) callSfx(ctx, "win");
      else callSfx(ctx, "levelUp");

      if (ctx && typeof ctx.celebrate === "function" && stars >= 1) {
        ctx.celebrate({
          title_en: `Level ${state.selectedLevel} Complete!`,
          title_ar: `أتممت المستوى ${state.selectedLevel}!`,
          sub_en: `${state.correctCount}/${total} (${pct}%) · +${state.roundPoints} pts`,
          sub_ar: `${state.correctCount}/${total} (${pct}%) · +${state.roundPoints} نقطة`,
          stars,
        });
      }

      const nextLvl = state.selectedLevel < 5 ? state.selectedLevel + 1 : null;
      root.innerHTML = `
        <div class="qq-card" style="text-align:center;">
          <div style="font-size:2rem; color:#D4A442; letter-spacing:6px; margin-bottom:6px;">
            ${starsText(stars)}
          </div>
          <h2 style="margin:0 0 6px; color:#0B1026;">
            ${escapeHtml(t(`Level ${state.selectedLevel} Complete!`, `أتممت المستوى ${state.selectedLevel}!`))}
          </h2>
          <p style="margin:0; color:#4B5563;">
            ${escapeHtml(
              t(
                `Accuracy: ${pct}% · Keep building your knowledge step by step.`,
                `الدقة: ${pct}% · واصل تنمية معرفتك بالقرآن خطوةً بخطوة.`
              )
            )}
          </p>

          <div class="qq-summary-stats">
            <div class="qq-stat">
              <div class="qq-stat-val">${state.correctCount}/${total}</div>
              <div class="qq-stat-lbl">${escapeHtml(t("Correct", "صحيح"))}</div>
            </div>
            <div class="qq-stat">
              <div class="qq-stat-val">+${state.roundPoints}</div>
              <div class="qq-stat-lbl">${escapeHtml(t("Points", "نقاط"))}</div>
            </div>
            <div class="qq-stat">
              <div class="qq-stat-val">${state.bestStreak}</div>
              <div class="qq-stat-lbl">${escapeHtml(t("Best Streak", "أفضل تتابع"))}</div>
            </div>
          </div>

          <div class="qq-actions-row">
            <button type="button" class="qq-btn qq-btn-ghost" style="color:#0B1026; border-color:#C7BB98;" data-action="setup">
              ${escapeHtml(t("All Levels", "جميع المستويات"))}
            </button>
            <button type="button" class="qq-btn qq-btn-teal" data-action="replay">
              ${escapeHtml(t("Play Again", "العب مجدداً"))}
            </button>
            ${
              nextLvl
                ? `<button type="button" class="qq-btn qq-btn-primary" data-action="next-level">
                    ${escapeHtml(t(`Level ${nextLvl} →`, `المستوى ${nextLvl} ←`))}
                  </button>`
                : ""
            }
          </div>
        </div>
      `;

      const setupBtn = root.querySelector('[data-action="setup"]');
      if (setupBtn) setupBtn.addEventListener("click", () => { state.screen = "setup"; renderSetup(); });
      const replayBtn = root.querySelector('[data-action="replay"]');
      if (replayBtn) replayBtn.addEventListener("click", startRound);
      const nextLvlBtn = root.querySelector('[data-action="next-level"]');
      if (nextLvlBtn && nextLvl) {
        nextLvlBtn.addEventListener("click", () => {
          state.selectedLevel = nextLvl;
          startRound();
        });
      }
    }

    function render() {
      if (state.error) return renderError();
      if (!state.bank) return renderLoading();
      if (state.screen === "play") return renderQuestion();
      if (state.screen === "summary") return finishRound();
      return renderSetup();
    }

    activeKeyHandler = function (e) {
      if (!document.body.contains(root)) return;
      if (state.screen !== "play") return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!state.answered && e.key >= "1" && e.key <= "4") {
        const idx = Number(e.key) - 1;
        const q = state.questions[state.qIndex];
        if (q && idx < q.options_en.length) {
          e.preventDefault();
          handleAnswer(idx);
        }
      } else if (state.answered && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        goNext();
      }
    };
    document.addEventListener("keydown", activeKeyHandler);

    if (ctx && typeof ctx.onLangChange === "function") {
      try {
        ctx.onLangChange(() => {
          if (document.body.contains(root)) render();
        });
      } catch {
        // shell may pass a plain property instead of registrar
      }
    }

    async function init() {
      state.error = null;
      renderLoading();
      try {
        state.bank = await fetchBank(ctx);
        renderSetup();
      } catch (err) {
        state.error = err && err.message ? err.message : String(err);
        renderError();
      }
    }

    init();
  }

  window.QuranQuizGame = { mount };
})();
