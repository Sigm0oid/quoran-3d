/* Quran Games Shell — Celestial Astrolabe Hub
 * Manages Solo / Pairs / Family (2–6 teams) scoreboard, turn state, EN/AR RTL,
 * sound toggle, shared verified data loaders, lobby cards, and 3D celebration overlay.
 */
(function (global) {
  'use strict';

  const STATE_KEY = 'q3d_games_state_v1';
  const TEAM_COLORS = ['#2FA8A0', '#E9C46A', '#C8643C', '#5C7AEA', '#8C5CE6', '#3CA66B'];
  const DEFAULT_TEAM_NAMES = {
    en: ['Team Noor', 'Team Hilal', 'Team Iman', 'Team Sabr', 'Team Hikmah', 'Team Rahmah'],
    ar: ['فريق النور', 'فريق الهلال', 'فريق الإيمان', 'فريق الصبر', 'فريق الحكمة', 'فريق الرحمة']
  };

  const dataCache = {
    quizBank: null,
    guessBank: null,
    surahsIndex: null,
    surahs: Object.create(null)
  };

  const state = loadState();
  let activeGame = null;
  let toastTimer = null;

  function makeTeam(idx, lang, score = 0, streak = 0) {
    const names = DEFAULT_TEAM_NAMES[lang] || DEFAULT_TEAM_NAMES.en;
    return {
      name: names[idx] || (lang === 'ar' ? `فريق ${idx + 1}` : `Team ${idx + 1}`),
      score,
      streak,
      color: TEAM_COLORS[idx % TEAM_COLORS.length]
    };
  }

  function defaultTeamsForMode(mode, lang) {
    if (mode === 'solo') {
      return [{ name: lang === 'ar' ? 'اللاعب' : 'Player', score: 0, streak: 0, color: TEAM_COLORS[0] }];
    }
    if (mode === 'pairs') {
      return [
        { name: lang === 'ar' ? 'اللاعب ١' : 'Player 1', score: 0, streak: 0, color: TEAM_COLORS[0] },
        { name: lang === 'ar' ? 'اللاعب ٢' : 'Player 2', score: 0, streak: 0, color: TEAM_COLORS[1] }
      ];
    }
    return [makeTeam(0, lang), makeTeam(1, lang), makeTeam(2, lang)];
  }

  function loadState() {
    const fallback = {
      lang: 'en',
      mode: 'solo',
      teams: defaultTeamsForMode('solo', 'en'),
      activeTeam: 0,
      stars: {},
      familyCount: 3
    };
    try {
      const raw = JSON.parse(localStorage.getItem(STATE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return fallback;
      const lang = raw.lang === 'ar' ? 'ar' : 'en';
      const mode = ['solo', 'pairs', 'family'].includes(raw.mode) ? raw.mode : 'solo';
      const teams = Array.isArray(raw.teams) && raw.teams.length
        ? raw.teams.slice(0, 6).map((tm, i) => ({
            name: String(tm.name || makeTeam(i, lang).name).slice(0, 28),
            score: Number.isFinite(tm.score) ? tm.score : 0,
            streak: Number.isFinite(tm.streak) ? tm.streak : 0,
            color: TEAM_COLORS[i % TEAM_COLORS.length]
          }))
        : defaultTeamsForMode(mode, lang);
      const activeTeam = Math.max(0, Math.min(teams.length - 1, Number(raw.activeTeam) || 0));
      return {
        lang,
        mode,
        teams,
        activeTeam,
        stars: raw.stars && typeof raw.stars === 'object' ? raw.stars : {},
        familyCount: Math.max(2, Math.min(6, Number(raw.familyCount) || 3))
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function t(en, ar) {
    return state.lang === 'ar' ? ar : en;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sfx() {
    return global.QuranGameSFX || {
      isMuted: () => true,
      toggleMute: () => true,
      click() {}, flip() {}, hint() {}, buzz() {}, correct() {}, wrong() {}, levelUp() {}, win() {}
    };
  }

  function showToast(text) {
    let el = document.getElementById('gameToast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  // Verified local data loaders
  async function loadJsonCached(key, url) {
    if (dataCache[key]) return dataCache[key];
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to load ${url} (${res.status})`);
    const json = await res.json();
    dataCache[key] = json;
    return json;
  }

  const dataAPI = {
    loadQuizBank: () => loadJsonCached('quizBank', 'data/quiz_bank.json'),
    loadGuessBank: () => loadJsonCached('guessBank', 'data/guess_bank.json'),
    loadSurahsIndex: () => loadJsonCached('surahsIndex', 'data/surahs_index.json'),
    async loadSurah(num) {
      const n = String(num).padStart(3, '0');
      if (dataCache.surahs[n]) return dataCache.surahs[n];
      const res = await fetch(`data/surahs/${n}.json`);
      if (!res.ok) throw new Error(`Failed to load surah ${n}`);
      const json = await res.json();
      dataCache.surahs[n] = json;
      return json;
    },
    getGraphData: () => global.QURAN_GRAPH || global.QURAN_GRAPH_DATA || null
  };

  // Catalog of all games
  function getCatalog() {
    const base = [
      {
        id: 'quiz',
        globalName: 'QuranQuizGame',
        icon: '🧠',
        titleEn: 'Quran Quiz Challenge',
        titleAr: 'تحدي الأسئلة القرآنية',
        descEn: '1,000+ verified bilingual questions computed from all 114 surahs, 6,236 ayat, and 25 Prophets across 5 escalating levels.',
        descAr: 'أكثر من ١٬٠٠٠ سؤال موثّق ثنائي اللغة من السور الـ ١١٤ والآيات الـ ٦٬٢٣٦ والأنبياء الـ ٢٥ عبر ٥ مستويات.',
        tagsEn: ['1,000+ Qs', 'Levels 1–5', 'Verified Counts'],
        tagsAr: ['+١٠٠٠ سؤال', 'مستويات ١–٥', 'إحصاءات دقيقة'],
        mount: (el, ctx) => global.QuranQuizGame && global.QuranQuizGame.mount(el, ctx)
      },
      {
        id: 'guess',
        globalName: 'QuranGuessGame',
        icon: '🔍',
        titleEn: 'Guess the Ayah, Prophet & Surah',
        titleAr: 'خمّن الآية أو النبي أو السورة',
        descEn: 'Host reveals progressive hints one by one (50 down to 10 pts) with a privacy cover so everyone can play together!',
        descAr: 'يكشف المقدّم التلميحات تدريجياً (من ٥٠ إلى ١٠ نقاط) مع ستار للخصوصية للعب الجماعي والعائلي!',
        tagsEn: ['5 Hints', 'Host Mode', '50→10 pts'],
        tagsAr: ['٥ تلميحات', 'وضع المقدّم', '٥٠←١٠ نقاط'],
        mount: (el, ctx) => global.QuranGuessGame && global.QuranGuessGame.mount(el, ctx)
      },
      {
        id: 'cards',
        globalName: 'QuranCardsGame',
        icon: '🃏',
        titleEn: '3D Flip Cards & Continue the Ayah',
        titleAr: 'البطاقات ثلاثية الأبعاد وأكمل الآية',
        descEn: 'Flip 3D cards to match Surahs & Prophets, continue real sequential ayat, spot ayah sources, and test exact word counts.',
        descAr: 'اقلب البطاقات ثلاثية الأبعاد لمطابقة السور والأنبياء، وأكمل الآيات، وحدّد موضع الآية وعدد الكلمات.',
        tagsEn: ['3D Flip', '4 Modes', 'Continue Ayah'],
        tagsAr: ['قلب ثلاثي الأبعاد', '٤ أوضاع', 'أكمل الآية'],
        mount: (el, ctx) => global.QuranCardsGame && global.QuranCardsGame.mount(el, ctx)
      },
      {
        id: 'surah-order',
        globalName: 'QuranExtraGames',
        icon: '📜',
        titleEn: 'Surah Order Scramble',
        titleAr: 'ترتيب السور',
        descEn: 'Arrange scrambled surahs in exact Mushaf order using smooth tap-to-swap controls — Levels 1 to 5!',
        descAr: 'رتّب السور المبعثرة وفق ترتيب المصحف الشريف بأزرار سهلة للهاتف — مستويات ١ إلى ٥!',
        tagsEn: ['Levels 1–5', 'Mobile Ready', 'Mushaf Order'],
        tagsAr: ['مستويات ١–٥', 'سهل للهاتف', 'ترتيب المصحف'],
        mount: (el, ctx) => global.QuranExtraGames && global.QuranExtraGames.mount(el, ctx, 'surah-order')
      },
      {
        id: 'word-duel',
        globalName: 'QuranExtraGames',
        icon: '⚔️',
        titleEn: 'Word Frequency Duel',
        titleAr: 'مبارزة تكرار الكلمات',
        descEn: 'Which verified Arabic word appears more often in the Quran? Guess, then reveal the exact token counts!',
        descAr: 'أي كلمة قرآنية تتكرر أكثر في المصحف؟ خمّن ثم شاهد العدد الدقيق برسم بياني!',
        tagsEn: ['Pairs & Family', 'Exact Counts', 'Bar Chart'],
        tagsAr: ['ثنائي وعائلي', 'إحصاء دقيق', 'رسم بياني'],
        mount: (el, ctx) => global.QuranExtraGames && global.QuranExtraGames.mount(el, ctx, 'word-duel')
      },
      {
        id: 'prophet-order',
        globalName: 'QuranExtraGames',
        icon: '🌟',
        titleEn: 'Prophet Timeline Scramble',
        titleAr: 'ترتيب الأنبياء زمنياً',
        descEn: 'Arrange 4–5 of the 25 Quranic Prophets in chronological order with tap-to-swap controls — Levels 1 to 5!',
        descAr: 'رتّب ٤ إلى ٥ من الأنبياء الـ ٢٥ في القرآن حسب التسلسل الزمني — مستويات ١ إلى ٥!',
        tagsEn: ['25 Prophets', 'Levels 1–5', 'Chronology'],
        tagsAr: ['٢٥ نبياً', 'مستويات ١–٥', 'تسلسل زمني'],
        mount: (el, ctx) => global.QuranExtraGames && global.QuranExtraGames.mount(el, ctx, 'prophet-order')
      }
    ];

    // Optional bonus games exposed dynamically by QuranExtraGames (e.g. prophet-order, lightning buzz)
    if (global.QuranExtraGames && typeof global.QuranExtraGames.getCatalog === 'function') {
      try {
        const extra = global.QuranExtraGames.getCatalog() || [];
        extra.forEach((item) => {
          if (item && item.id && !base.some((b) => b.id === item.id)) {
            base.push({
              id: item.id,
              globalName: 'QuranExtraGames',
              icon: item.icon || '✨',
              titleEn: item.titleEn || item.id,
              titleAr: item.titleAr || item.titleEn || item.id,
              descEn: item.descEn || '',
              descAr: item.descAr || '',
              tagsEn: item.tagsEn || ['Bonus'],
              tagsAr: item.tagsAr || ['إضافي'],
              mount: (el, ctx) => global.QuranExtraGames.mount(el, ctx, item.id)
            });
          }
        });
      } catch (_) {}
    } else if (global.QuranExtraGames && global.QuranExtraGames.hasProphetOrder) {
      base.push({
        id: 'prophet-order',
        globalName: 'QuranExtraGames',
        icon: '🌟',
        titleEn: 'Prophet Timeline Scramble',
        titleAr: 'ترتيب الأنبياء زمنياً',
        descEn: 'Order the 25 Quranic Prophets from earliest to final messenger.',
        descAr: 'رتّب الأنبياء عليهم السلام في القرآن حسب التسلسل الزمني.',
        tagsEn: ['25 Prophets', 'Bonus', 'Chronology'],
        tagsAr: ['٢٥ نبياً', 'إضافي', 'تسلسل زمني'],
        mount: (el, ctx) => global.QuranExtraGames.mount(el, ctx, 'prophet-order')
      });
    }

    return base;
  }

  function buildContext(gameId) {
    return {
      get lang() { return state.lang; },
      get isRTL() { return state.lang === 'ar'; },
      get mode() { return state.mode; },
      get teams() { return state.teams; },
      get activeTeam() { return state.activeTeam; },
      t,
      sfx: sfx(),
      data: dataAPI,
      getActiveTeam: () => state.activeTeam,
      setActiveTeam(idx) {
        if (idx >= 0 && idx < state.teams.length) {
          state.activeTeam = idx;
          saveState();
          renderScoreboard();
        }
      },
      nextTurn() {
        if (state.teams.length > 1) {
          state.activeTeam = (state.activeTeam + 1) % state.teams.length;
          saveState();
          renderScoreboard();
        }
        return state.activeTeam;
      },
      addScore(teamIdxOrPts, maybePts) {
        let idx = state.activeTeam;
        let pts = 0;
        if (typeof maybePts === 'number') {
          idx = Number(teamIdxOrPts);
          pts = maybePts;
        } else {
          pts = Number(teamIdxOrPts) || 0;
        }
        if (idx < 0 || idx >= state.teams.length) idx = state.activeTeam;
        const team = state.teams[idx];
        team.score = Math.max(0, (team.score || 0) + pts);
        if (pts > 0) {
          team.streak = (team.streak || 0) + 1;
          showToast(`+${pts} ${t('pts', 'نقطة')} · ${team.name}`);
        } else if (pts < 0) {
          team.streak = 0;
        }
        saveState();
        renderScoreboard();
        return team.score;
      },
      resetStreak(idx = state.activeTeam) {
        if (state.teams[idx]) {
          state.teams[idx].streak = 0;
          saveState();
          renderScoreboard();
        }
      },
      setStars(id, count) {
        const prev = Number(state.stars[id] || 0);
        if (count > prev) {
          state.stars[id] = Math.min(3, count);
          saveState();
        }
      },
      celebrate(opts = {}) {
        const stars = Math.max(1, Math.min(3, Number(opts.stars) || 3));
        if (gameId) this.setStars(gameId, stars);
        showCelebration({
          ...opts,
          stars,
          gameId
        });
      },
      win(opts = {}) {
        this.celebrate(opts);
      },
      backToLobby: () => openLobby(),
      openSource(surah, ayah = 1) {
        const url = `index.html#surah=${encodeURIComponent(surah)}&ayah=${encodeURIComponent(ayah)}`;
        global.open(url, '_blank', 'noopener');
      },
      onLangChange: null
    };
  }

  function applyDirection() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl', state.lang === 'ar');
  }

  function renderTopbar() {
    const titleEl = document.getElementById('brandName');
    const subEl = document.getElementById('brandSub');
    const mapLink = document.getElementById('nav3dMap');
    const langBtn = document.getElementById('langBtn');
    const muteBtn = document.getElementById('muteBtn');
    if (titleEl) titleEl.textContent = t('Quran Games Hub', 'ألعاب القرآن الكريم');
    if (subEl) subEl.textContent = t('Solo • Pairs • Family (2–6 Teams)', 'فردي • ثنائي • عائلي (٢–٦ فرق)');
    if (mapLink) mapLink.textContent = t('🌌 3D Graph', '🌌 خريطة القرآن');
    if (langBtn) langBtn.textContent = state.lang === 'ar' ? 'English' : 'العربية';
    if (muteBtn) {
      const muted = sfx().isMuted();
      muteBtn.textContent = muted ? '🔇' : '🔊';
      muteBtn.setAttribute('aria-label', muted ? t('Unmute sound', 'تشغيل الصوت') : t('Mute sound', 'كتم الصوت'));
      muteBtn.setAttribute('title', muted ? t('Sound Off', 'الصوت مكتوم') : t('Sound On', 'الصوت مفعّل'));
    }
  }

  function renderScoreboard() {
    const pillsEl = document.getElementById('modePills');
    const gridEl = document.getElementById('scoreboardGrid');
    const actionsEl = document.getElementById('scoreboardActions');
    if (!pillsEl || !gridEl || !actionsEl) return;

    const modes = [
      { id: 'solo', label: t('🧍 Solo', '🧍 فردي') },
      { id: 'pairs', label: t('👥 Pairs (2P)', '👥 ثنائي (٢)') },
      { id: 'family', label: t('👨‍👩‍👧‍👦 Family (2–6)', '👨‍👩‍👧‍👦 عائلي (٢–٦)') }
    ];
    pillsEl.innerHTML = modes.map((m) =>
      `<button type="button" class="mode-pill${state.mode === m.id ? ' active' : ''}" data-mode="${m.id}" aria-pressed="${state.mode === m.id}">${m.label}</button>`
    ).join('');

    pillsEl.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx().click();
        const nextMode = btn.getAttribute('data-mode');
        if (nextMode === state.mode) return;
        state.mode = nextMode;
        state.teams = defaultTeamsForMode(nextMode, state.lang);
        if (nextMode === 'family') {
          state.teams = Array.from({ length: state.familyCount }, (_, i) => makeTeam(i, state.lang));
        }
        state.activeTeam = 0;
        saveState();
        renderScoreboard();
      });
    });

    actionsEl.innerHTML = '';
    if (state.mode === 'family') {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'g-btn g-btn-sm';
      addBtn.textContent = t('+ Team', '+ فريق');
      addBtn.disabled = state.teams.length >= 6;
      addBtn.addEventListener('click', () => {
        if (state.teams.length >= 6) return;
        sfx().click();
        state.teams.push(makeTeam(state.teams.length, state.lang));
        state.familyCount = state.teams.length;
        saveState();
        renderScoreboard();
      });
      const remBtn = document.createElement('button');
      remBtn.type = 'button';
      remBtn.className = 'g-btn g-btn-sm';
      remBtn.textContent = t('− Team', '− فريق');
      remBtn.disabled = state.teams.length <= 2;
      remBtn.addEventListener('click', () => {
        if (state.teams.length <= 2) return;
        sfx().click();
        state.teams.pop();
        state.familyCount = state.teams.length;
        if (state.activeTeam >= state.teams.length) state.activeTeam = 0;
        saveState();
        renderScoreboard();
      });
      actionsEl.append(remBtn, addBtn);
    }

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'g-btn g-btn-sm';
    resetBtn.textContent = t('↺ Reset Scores', '↺ تصفير النقاط');
    resetBtn.addEventListener('click', () => {
      sfx().click();
      state.teams.forEach((tm) => { tm.score = 0; tm.streak = 0; });
      state.activeTeam = 0;
      saveState();
      renderScoreboard();
    });
    actionsEl.append(resetBtn);

    gridEl.innerHTML = state.teams.map((tm, idx) => {
      const active = idx === state.activeTeam;
      const turnLabel = state.teams.length > 1
        ? (active ? t('Active Turn', 'الدور الحالي') : t('Tap to select', 'اضغط للاختيار'))
        : t('Score', 'النقاط');
      return `
        <div class="team-chip${active ? ' is-active' : ''}" data-team-idx="${idx}" role="button" tabindex="0" aria-pressed="${active}">
          <span class="team-dot" style="background:${tm.color}"></span>
          <div class="team-chip-main">
            <div class="team-turn-badge">${turnLabel}</div>
            <input class="team-name-input" type="text" maxlength="28" value="${escapeHtml(tm.name)}" data-name-idx="${idx}" aria-label="${escapeHtml(t('Team name', 'اسم الفريق'))} ${idx + 1}" />
          </div>
          <div class="team-score-box">
            <div class="team-score">${tm.score}</div>
            <div class="team-streak">${tm.streak >= 2 ? `🔥 ${tm.streak}` : ''}</div>
          </div>
        </div>
      `;
    }).join('');

    gridEl.querySelectorAll('.team-chip').forEach((chip) => {
      const idx = Number(chip.getAttribute('data-team-idx'));
      chip.addEventListener('click', (e) => {
        if (e.target.classList.contains('team-name-input')) return;
        if (state.activeTeam !== idx) {
          sfx().click();
          state.activeTeam = idx;
          saveState();
          renderScoreboard();
        }
      });
      chip.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.classList.contains('team-name-input')) return;
          e.preventDefault();
          state.activeTeam = idx;
          saveState();
          renderScoreboard();
        }
      });
    });

    gridEl.querySelectorAll('.team-name-input').forEach((input) => {
      input.addEventListener('input', () => {
        const idx = Number(input.getAttribute('data-name-idx'));
        if (state.teams[idx]) {
          state.teams[idx].name = input.value.trim() || makeTeam(idx, state.lang).name;
          saveState();
        }
      });
      input.addEventListener('change', () => {
        const idx = Number(input.getAttribute('data-name-idx'));
        if (state.teams[idx]) input.value = state.teams[idx].name;
      });
    });
  }

  function renderLobby() {
    const view = document.getElementById('lobbyView');
    const stage = document.getElementById('stageView');
    if (!view || !stage) return;
    stage.hidden = true;
    view.hidden = false;

    const catalog = getCatalog();
    const cardsHtml = catalog.map((g) => {
      const earned = Math.min(3, Number(state.stars[g.id] || 0));
      const starsStr = '★'.repeat(earned) + '☆'.repeat(3 - earned);
      const tags = (state.lang === 'ar' ? g.tagsAr : g.tagsEn) || [];
      return `
        <button type="button" class="game-card" data-game-id="${escapeHtml(g.id)}">
          <div>
            <div class="game-card-top">
              <div class="game-icon" aria-hidden="true">${g.icon}</div>
              <div class="game-stars" aria-label="${earned} / 3 stars">${starsStr}</div>
            </div>
            <h2 class="game-card-title">${escapeHtml(t(g.titleEn, g.titleAr))}</h2>
            <div class="game-card-title-ar">${escapeHtml(state.lang === 'ar' ? g.titleEn : g.titleAr)}</div>
            <p class="game-card-desc">${escapeHtml(t(g.descEn, g.descAr))}</p>
            <div class="game-card-tags">
              ${tags.map((tag, i) => `<span class="g-tag${i === 0 ? ' g-tag-teal' : ''}">${escapeHtml(tag)}</span>`).join('')}
            </div>
          </div>
          <div class="game-card-cta">
            <span style="font-weight:800; color: var(--teal-deep);">${t('Play Now', 'العب الآن')}</span>
            <span class="g-btn g-btn-gold g-btn-sm" aria-hidden="true">${state.lang === 'ar' ? '← ابدأ' : 'Start →'}</span>
          </div>
        </button>
      `;
    }).join('');

    view.innerHTML = `
      <section class="lobby-hero">
        <h1>${t('Learn the Quran Through Play', 'تعلّم القرآن الكريم باللعب')}</h1>
        <p>${t(
          'Every question, ayah, prophet detail, and word count is verified directly from the full 114-surah Quran dataset (6,236 ayat). Play Solo, challenge a partner, or gather the whole family!',
          'جميع الأسئلة والآيات وقصص الأنبياء وإحصاءات الكلمات مستخرجة مباشرة من النص القرآني الموثّق (١١٤ سورة و٦٬٢٣٦ آية). العب بمفردك أو مع شريك أو مع العائلة!'
        )}</p>
        <div class="hero-stats">
          <span class="stat-pill">📖 ${t('114 Verified Surahs', '١١٤ سورة موثّقة')}</span>
          <span class="stat-pill">✨ ${t('6,236 Ayat', '٦٬٢٣٦ آية')}</span>
          <span class="stat-pill">🌟 ${t('25 Prophets', '٢٥ نبياً')}</span>
          <span class="stat-pill">🧠 ${t('1,000+ Quiz Qs', '+١٬٠٠٠ سؤال')}</span>
        </div>
      </section>
      <section class="lobby-grid" aria-label="${t('Game Library', 'مكتبة الألعاب')}">
        ${cardsHtml}
      </section>
    `;

    view.querySelectorAll('.game-card').forEach((card) => {
      card.addEventListener('click', () => {
        sfx().click();
        openGame(card.getAttribute('data-game-id'));
      });
    });
  }

  function openLobby() {
    activeGame = null;
    if (global.location.hash) {
      history.replaceState(null, '', global.location.pathname + global.location.search);
    }
    renderLobby();
  }

  function openGame(gameId) {
    const catalog = getCatalog();
    const item = catalog.find((g) => g.id === gameId);
    if (!item) {
      openLobby();
      return;
    }
    activeGame = gameId;
    history.replaceState(null, '', `#game=${encodeURIComponent(gameId)}`);

    const lobby = document.getElementById('lobbyView');
    const stage = document.getElementById('stageView');
    const stageTitle = document.getElementById('stageTitle');
    const stageIcon = document.getElementById('stageIcon');
    const stageBody = document.getElementById('stageBody');
    const backBtn = document.getElementById('backToLobbyBtn');

    lobby.hidden = true;
    stage.hidden = false;
    stageTitle.textContent = t(item.titleEn, item.titleAr);
    stageIcon.textContent = item.icon;
    backBtn.textContent = state.lang === 'ar' ? 'العودة للألعاب ←' : '← All Games';
    stageBody.innerHTML = '';

    const ctx = buildContext(gameId);
    global.__activeGameCtx = ctx;

    try {
      const mounted = item.mount(stageBody, ctx);
      if (mounted === undefined && !stageBody.innerHTML.trim()) {
        // Module script not loaded yet
        stageBody.innerHTML = `
          <div class="game-fallback">
            <div style="font-size:40px; margin-bottom:10px;">${item.icon}</div>
            <h3 style="margin:0 0 8px; color:var(--ink);">${escapeHtml(t(item.titleEn, item.titleAr))}</h3>
            <p>${t('This game module is still loading. Please try again in a moment.', 'جاري تحميل هذه اللعبة. يُرجى المحاولة بعد قليل.')}</p>
            <button type="button" class="g-btn g-btn-gold" id="fallbackLobbyBtn">${t('Back to Lobby', 'العودة للقائمة')}</button>
          </div>
        `;
        const btn = document.getElementById('fallbackLobbyBtn');
        if (btn) btn.addEventListener('click', openLobby);
      }
    } catch (err) {
      console.error('Error mounting game', gameId, err);
      stageBody.innerHTML = `
        <div class="game-fallback">
          <p>${t('Could not start this game right now.', 'تعذّر تشغيل هذه اللعبة الآن.')}</p>
          <p style="font-size:12px;">${escapeHtml(err && err.message ? err.message : String(err))}</p>
          <button type="button" class="g-btn g-btn-gold" id="errLobbyBtn">${t('Back to Lobby', 'العودة للقائمة')}</button>
        </div>
      `;
      const btn = document.getElementById('errLobbyBtn');
      if (btn) btn.addEventListener('click', openLobby);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function spawnConfetti() {
    const layer = document.getElementById('confettiLayer');
    if (!layer) return;
    layer.innerHTML = '';
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#E9C46A', '#2FA8A0', '#FBF7EC', '#C8643C', '#FDE047'];
    for (let i = 0; i < 48; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${(Math.random() * 0.8).toFixed(2)}s`;
      p.style.animationDuration = `${(2.2 + Math.random() * 1.4).toFixed(2)}s`;
      layer.appendChild(p);
    }
  }

  function showCelebration(opts = {}) {
    const overlay = document.getElementById('celebrationOverlay');
    if (!overlay) return;
    sfx().win();

    const sorted = [...state.teams].sort((a, b) => b.score - a.score);
    const topScore = sorted.length ? sorted[0].score : 0;
    const leaders = sorted.filter((tm) => tm.score === topScore);
    const explicitWinner = typeof opts.winnerIdx === 'number' && state.teams[opts.winnerIdx]
      ? state.teams[opts.winnerIdx]
      : null;

    const titleEl = document.getElementById('celebTitle');
    const subEl = document.getElementById('celebSub');
    const starsEl = document.getElementById('celebStars');
    const replayBtn = document.getElementById('celebReplayBtn');
    const lobbyBtn = document.getElementById('celebLobbyBtn');

    titleEl.textContent = opts.titleEn || opts.titleAr
      ? t(opts.titleEn || 'MashaAllah! Well Done!', opts.titleAr || 'ما شاء الله! أحسنتم!')
      : t('MashaAllah! Well Done!', 'ما شاء الله! أحسنتم!');
    if (opts.subtitleEn || opts.subtitleAr) {
      subEl.textContent = t(opts.subtitleEn || '', opts.subtitleAr || '');
    } else if (explicitWinner) {
      subEl.textContent = t(
        `Winner: ${explicitWinner.name} with ${explicitWinner.score} points!`,
        `الفائز: ${explicitWinner.name} بـ ${explicitWinner.score} نقطة!`
      );
    } else if (leaders.length > 1) {
      const namesEn = leaders.map((tm) => tm.name).join(' & ');
      const namesAr = leaders.map((tm) => tm.name).join(' و ');
      subEl.textContent = t(
        `Tie: ${namesEn} — ${topScore} pts!`,
        `تعادل: ${namesAr} — ${topScore} نقطة!`
      );
    } else if (leaders.length === 1) {
      subEl.textContent = t(
        `Leader: ${leaders[0].name} with ${leaders[0].score} points!`,
        `المتصدر: ${leaders[0].name} بـ ${leaders[0].score} نقطة!`
      );
    } else {
      subEl.textContent = t('Round complete!', 'انتهت الجولة!');
    }
    const count = Math.max(1, Math.min(3, Number(opts.stars) || 3));
    starsEl.textContent = '⭐'.repeat(count) + '☆'.repeat(3 - count);
    replayBtn.textContent = t('Play Again', 'العب مجدداً');
    lobbyBtn.textContent = t('All Games', 'جميع الألعاب');

    spawnConfetti();
    overlay.hidden = false;

    replayBtn.onclick = () => {
      sfx().click();
      overlay.hidden = true;
      if (typeof opts.onReplay === 'function') {
        opts.onReplay();
      } else if (opts.gameId) {
        openGame(opts.gameId);
      }
    };
    lobbyBtn.onclick = () => {
      sfx().click();
      overlay.hidden = true;
      if (typeof opts.onLobby === 'function') {
        opts.onLobby();
      } else {
        openLobby();
      }
    };
  }

  function bindGlobalEvents() {
    const langBtn = document.getElementById('langBtn');
    const muteBtn = document.getElementById('muteBtn');
    const backBtn = document.getElementById('backToLobbyBtn');
    const celebOverlay = document.getElementById('celebrationOverlay');

    if (langBtn) {
      langBtn.addEventListener('click', () => {
        sfx().click();
        state.lang = state.lang === 'ar' ? 'en' : 'ar';
        saveState();
        applyDirection();
        renderTopbar();
        renderScoreboard();
        if (activeGame) {
          if (global.__activeGameCtx && typeof global.__activeGameCtx.onLangChange === 'function') {
            const item = getCatalog().find((g) => g.id === activeGame);
            const stageTitle = document.getElementById('stageTitle');
            if (item && stageTitle) stageTitle.textContent = t(item.titleEn, item.titleAr);
            backBtn.textContent = state.lang === 'ar' ? 'العودة للألعاب ←' : '← All Games';
            global.__activeGameCtx.onLangChange(state.lang);
          } else {
            openGame(activeGame);
          }
        } else {
          renderLobby();
        }
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        const nextMuted = sfx().toggleMute();
        renderTopbar();
        if (!nextMuted) sfx().click();
      });
    }

    if (backBtn) {
      backBtn.addEventListener('click', () => {
        sfx().click();
        openLobby();
      });
    }

    if (celebOverlay) {
      celebOverlay.addEventListener('click', (e) => {
        if (e.target === celebOverlay) celebOverlay.hidden = true;
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !celebOverlay.hidden) {
          celebOverlay.hidden = true;
        }
      });
    }
  }

  function init() {
    applyDirection();
    renderTopbar();
    renderScoreboard();
    bindGlobalEvents();

    const m = /^#game=([^&]+)/.exec(global.location.hash || '');
    if (m) {
      openGame(decodeURIComponent(m[1]));
    } else {
      renderLobby();
    }
  }

  global.QuranGamesShell = {
    init,
    openLobby,
    openGame,
    showCelebration,
    getState: () => state,
    data: dataAPI
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
