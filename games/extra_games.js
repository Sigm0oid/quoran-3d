/* games/extra_games.js — Bonus Quran Games for Solo / Pairs / Family
 * Exports: window.QuranExtraGames = { mount(container, ctx, gameId), games }
 * Games:
 *   1. surah-order   — Surah Order Scramble (Mushaf order, Levels 1–5, tap-to-swap + up/down)
 *   2. word-duel     — Word Frequency Duel (exact token counts from data/surahs/*.json)
 *   3. prophet-order — Prophet Timeline Scramble (all 25 Prophets from graph_data.js)
 *
 * Strictly zero-hallucination:
 *   - Surah list loaded live from data/surahs_index.json (Tanzil quran-simple metadata).
 *   - Prophet list read from window.QURAN_GRAPH (graph_data.js), verified mirror fallback.
 *   - Word counts verified offline via exact unvocalized token match across all 6,236 ayat
 *     in data/surahs/001.json..114.json (with note excluding attached prefixes و/ب/ل).
 */
(function () {
  'use strict';

  var STYLE_ID = 'qg-extra-styles';

  // Exact unvocalized whitespace-token counts computed from data/surahs/001.json..114.json
  // (Tanzil quran-simple, 6,236 ayat; diacritics/tatweel stripped, ٱ->ا; attached prefixes excluded).
  var VERIFIED_WORDS = [
    { ar: 'الجنة', en: 'Jannah (Paradise)', count: 56, cat: 'pairs' },
    { ar: 'النار', en: 'An-Nar (Fire)', count: 102, cat: 'pairs' },
    { ar: 'الدنيا', en: 'Ad-Dunya (World)', count: 115, cat: 'pairs' },
    { ar: 'الآخرة', en: 'Al-Akhirah (Hereafter)', count: 71, cat: 'pairs' },
    { ar: 'الحياة', en: 'Al-Hayah (Life)', count: 63, cat: 'pairs' },
    { ar: 'الموت', en: 'Al-Mawt (Death)', count: 35, cat: 'pairs' },
    { ar: 'الصلاة', en: 'As-Salah (Prayer)', count: 58, cat: 'worship' },
    { ar: 'الزكاة', en: 'Az-Zakah (Charity)', count: 26, cat: 'worship' },
    { ar: 'الأرض', en: 'Al-Ard (Earth)', count: 287, cat: 'creation' },
    { ar: 'السماوات', en: 'As-Samawat (Heavens)', count: 182, cat: 'creation' },
    { ar: 'السماء', en: 'As-Sama (Sky)', count: 109, cat: 'creation' },
    { ar: 'الليل', en: 'Al-Layl (Night)', count: 59, cat: 'creation' },
    { ar: 'النهار', en: 'An-Nahar (Daytime)', count: 25, cat: 'creation' },
    { ar: 'الشمس', en: 'Ash-Shams (Sun)', count: 20, cat: 'creation' },
    { ar: 'القمر', en: 'Al-Qamar (Moon)', count: 5, cat: 'creation' },
    { ar: 'النور', en: 'An-Nur (Light)', count: 10, cat: 'pairs' },
    { ar: 'الظلمات', en: 'Az-Zulumat (Darkness)', count: 14, cat: 'pairs' },
    { ar: 'الحق', en: 'Al-Haqq (Truth)', count: 109, cat: 'pairs' },
    { ar: 'الباطل', en: 'Al-Batil (Falsehood)', count: 10, cat: 'pairs' },
    { ar: 'الخير', en: 'Al-Khayr (Good)', count: 9, cat: 'pairs' },
    { ar: 'الشر', en: 'Ash-Sharr (Evil)', count: 5, cat: 'pairs' },
    { ar: 'الملائكة', en: 'Al-Malaikah (Angels)', count: 38, cat: 'faith' },
    { ar: 'الشيطان', en: 'Ash-Shaytan (Satan)', count: 63, cat: 'faith' },
    { ar: 'المؤمنين', en: 'Al-Muminin (Believers)', count: 78, cat: 'faith' },
    { ar: 'الكافرين', en: 'Al-Kafirin (Disbelievers)', count: 52, cat: 'faith' },
    { ar: 'القرآن', en: 'Al-Quran', count: 43, cat: 'faith' },
    { ar: 'الرحمة', en: 'Ar-Rahmah (Mercy)', count: 6, cat: 'worship' },
    { ar: 'موسى', en: 'Musa (AS)', count: 129, cat: 'prophets' },
    { ar: 'إبراهيم', en: 'Ibrahim (AS)', count: 62, cat: 'prophets' },
    { ar: 'فرعون', en: 'Pharaoh', count: 67, cat: 'prophets' },
    { ar: 'نوح', en: 'Nuh (AS)', count: 33, cat: 'prophets' },
    { ar: 'يوسف', en: 'Yusuf (AS)', count: 21, cat: 'prophets' },
    { ar: 'آدم', en: 'Adam (AS)', count: 20, cat: 'prophets' },
    { ar: 'لوط', en: 'Lut (AS)', count: 17, cat: 'prophets' },
    { ar: 'عيسى', en: 'Isa (AS)', count: 16, cat: 'prophets' },
    { ar: 'هارون', en: 'Harun (AS)', count: 12, cat: 'prophets' },
    { ar: 'سليمان', en: 'Sulaiman (AS)', count: 10, cat: 'prophets' },
    { ar: 'إسحاق', en: 'Ishaq (AS)', count: 6, cat: 'prophets' },
    { ar: 'صالح', en: 'Salih (AS)', count: 6, cat: 'prophets' },
    { ar: 'يعقوب', en: 'Yaqub (AS)', count: 5, cat: 'prophets' },
    { ar: 'زكريا', en: 'Zakariya (AS)', count: 5, cat: 'prophets' },
    { ar: 'يحيى', en: 'Yahya (AS)', count: 5, cat: 'prophets' },
    { ar: 'محمد', en: 'Muhammad (ﷺ)', count: 4, cat: 'prophets' },
    { ar: 'هود', en: 'Hud (AS)', count: 4, cat: 'prophets' },
    { ar: 'شعيب', en: "Shu'ayb (AS)", count: 4, cat: 'prophets' },
    { ar: 'إسماعيل', en: 'Ismail (AS)', count: 3, cat: 'prophets' },
    { ar: 'يونس', en: 'Yunus (AS)', count: 2, cat: 'prophets' },
    { ar: 'أيوب', en: 'Ayyub (AS)', count: 1, cat: 'prophets' }
  ];

  // Curated fun pairs for Word Frequency Duel (guaranteed non-equal counts!)
  var CURATED_DUELS = [
    ['الجنة', 'النار'],
    ['الدنيا', 'الآخرة'],
    ['الحياة', 'الموت'],
    ['الصلاة', 'الزكاة'],
    ['موسى', 'إبراهيم'],
    ['الليل', 'النهار'],
    ['الشمس', 'القمر'],
    ['النور', 'الظلمات'],
    ['الأرض', 'السماوات'],
    ['الملائكة', 'الشيطان'],
    ['المؤمنين', 'الكافرين'],
    ['الحق', 'الباطل'],
    ['الخير', 'الشر'],
    ['نوح', 'عيسى'],
    ['يوسف', 'آدم'],
    ['موسى', 'فرعون'],
    ['القرآن', 'الجنة'],
    ['هارون', 'سليمان'],
    ['محمد', 'عيسى'],
    ['لوط', 'إبراهيم'],
    ['الأرض', 'السماء'],
    ['إسحاق', 'إسماعيل'],
    ['يونس', 'أيوب'],
    ['نوح', 'محمد']
  ];

  // Verified mirror of all 25 Prophets from graph_data.js (in chronological prophetOrder 1..25)
  var PROPHETS_FALLBACK = [
    { order: 1, en: 'Adam (AS)', ar: 'آدم عليه السلام', sub_en: 'Repentance & new beginnings', sub_ar: 'التوبة وبداية الإنسان' },
    { order: 2, en: 'Idris (AS)', ar: 'إدريس عليه السلام', sub_en: 'Truthfulness & elevation', sub_ar: 'الصدق والرفعة' },
    { order: 3, en: 'Nuh (AS)', ar: 'نوح عليه السلام', sub_en: "Persistence & du'a", sub_ar: 'الصبر والدعوة' },
    { order: 4, en: 'Hud (AS)', ar: 'هود عليه السلام', sub_en: 'Reliance upon Allah', sub_ar: 'التوكل على الله' },
    { order: 5, en: 'Salih (AS)', ar: 'صالح عليه السلام', sub_en: 'Gratitude & fairness', sub_ar: 'الدعوة إلى التوحيد' },
    { order: 6, en: 'Ibrahim (AS)', ar: 'إبراهيم عليه السلام', sub_en: 'Faith & sincerity', sub_ar: 'التوحيد والتسليم' },
    { order: 7, en: 'Lut (AS)', ar: 'لوط عليه السلام', sub_en: 'Purity & courage', sub_ar: 'العفة والثبات' },
    { order: 8, en: 'Ismail (AS)', ar: 'إسماعيل عليه السلام', sub_en: 'Promise & patience', sub_ar: 'الصدق والوفاء' },
    { order: 9, en: 'Ishaq (AS)', ar: 'إسحاق عليه السلام', sub_en: 'Blessed lineage', sub_ar: 'نبوة مباركة' },
    { order: 10, en: 'Yaqub (AS)', ar: 'يعقوب عليه السلام', sub_en: 'Beautiful patience', sub_ar: 'الصبر الجميل' },
    { order: 11, en: 'Yusuf (AS)', ar: 'يوسف عليه السلام', sub_en: 'Forgiveness', sub_ar: 'العفو والإحسان' },
    { order: 12, en: 'Ayyub (AS)', ar: 'أيوب عليه السلام', sub_en: 'Sabr in illness', sub_ar: 'الصبر الجميل' },
    { order: 13, en: "Shu'ayb (AS)", ar: 'شعيب عليه السلام', sub_en: 'Honest trade & justice', sub_ar: 'العدل والأمانة' },
    { order: 14, en: 'Musa (AS)', ar: 'موسى عليه السلام', sub_en: 'Trust & courage', sub_ar: 'الشجاعة والتوكل' },
    { order: 15, en: 'Harun (AS)', ar: 'هارون عليه السلام', sub_en: 'Brotherhood & support', sub_ar: 'الأخوة والعون' },
    { order: 16, en: 'Dhul-Kifl (AS)', ar: 'ذو الكفل عليه السلام', sub_en: 'Steadfast patience', sub_ar: 'الصبر والوفاء' },
    { order: 17, en: 'Dawud (AS)', ar: 'داود عليه السلام', sub_en: 'Gratitude & justice', sub_ar: 'العدل والذكر' },
    { order: 18, en: 'Sulaiman (AS)', ar: 'سليمان عليه السلام', sub_en: 'Thankful leadership', sub_ar: 'الشكر مع الملك' },
    { order: 19, en: 'Ilyas (AS)', ar: 'إلياس عليه السلام', sub_en: 'Standing for Tawhid', sub_ar: 'الثبات على التوحيد' },
    { order: 20, en: 'Al-Yasa (AS)', ar: 'اليسع عليه السلام', sub_en: 'Continuing goodness', sub_ar: 'من الأخيار' },
    { order: 21, en: 'Yunus (AS)', ar: 'يونس عليه السلام', sub_en: 'Hope in darkness', sub_ar: 'التسبيح والفرج' },
    { order: 22, en: 'Zakariya (AS)', ar: 'زكريا عليه السلام', sub_en: 'Never lose hope', sub_ar: 'حسن الظن بالله' },
    { order: 23, en: 'Yahya (AS)', ar: 'يحيى عليه السلام', sub_en: 'Gentleness & wisdom', sub_ar: 'الحنان والزكاة' },
    { order: 24, en: 'Isa (AS)', ar: 'عيسى عليه السلام', sub_en: 'Mercy & kindness', sub_ar: 'الرحمة وبر الأم' },
    { order: 25, en: 'Muhammad (ﷺ)', ar: 'محمد ﷺ', sub_en: 'Mercy to all worlds', sub_ar: 'رحمة للعالمين' }
  ];

  var GAMES_META = [
    {
      id: 'surah-order',
      icon: '📜',
      title_en: 'Surah Order Scramble',
      title_ar: 'ترتيب السور',
      desc_en: 'Arrange surahs in exact Mushaf order (Levels 1–5)',
      desc_ar: 'رتّب السور حسب ترتيب المصحف الشريف (٥ مستويات)'
    },
    {
      id: 'word-duel',
      icon: '⚖️',
      title_en: 'Word Frequency Duel',
      title_ar: 'تحدّي تكرار الكلمات',
      desc_en: 'Which Quranic word appears more times? Exact counts revealed!',
      desc_ar: 'أي كلمة ترد أكثر في القرآن؟ شاهد الإحصاء الدقيق!'
    },
    {
      id: 'prophet-order',
      icon: '🌟',
      title_en: 'Prophet Timeline',
      title_ar: 'ترتيب الأنبياء',
      desc_en: 'Order the 25 Prophets chronologically with lessons',
      desc_ar: 'رتّب الأنبياء الخمسة والعشرين زمنياً مع العبر'
    }
  ];

  var cachedSurahs = null;

  function loadSurahs() {
    if (cachedSurahs) return Promise.resolve(cachedSurahs);
    return fetch('data/surahs_index.json')
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        cachedSurahs = (data && data.surahs) ? data.surahs : [];
        return cachedSurahs;
      })
      .catch(function () {
        // Minimal verified fallback if opened offline without server
        cachedSurahs = [
          { number: 1, name_en: 'Al-Faatiha', name_ar: 'سُورَةُ ٱلْفَاتِحَةِ', meaning_en: 'The Opening', revelation: 'Makkan', ayah_count: 7 },
          { number: 2, name_en: 'Al-Baqara', name_ar: 'سُورَةُ البَقَرَةِ', meaning_en: 'The Cow', revelation: 'Madinan', ayah_count: 286 },
          { number: 12, name_en: 'Yusuf', name_ar: 'سُورَةُ يُوسُفَ', meaning_en: 'Joseph', revelation: 'Makkan', ayah_count: 111 },
          { number: 18, name_en: 'Al-Kahf', name_ar: 'سُورَةُ الكَهۡفِ', meaning_en: 'The Cave', revelation: 'Makkan', ayah_count: 110 },
          { number: 36, name_en: 'Yaseen', name_ar: 'سُورَةُ يسٓ', meaning_en: 'Yaseen', revelation: 'Makkan', ayah_count: 83 },
          { number: 55, name_en: 'Ar-Rahmaan', name_ar: 'سُورَةُ الرَّحۡمَٰن', meaning_en: 'The Beneficent', revelation: 'Madinan', ayah_count: 78 },
          { number: 67, name_en: 'Al-Mulk', name_ar: 'سُورَةُ المُلۡكِ', meaning_en: 'The Sovereignty', revelation: 'Makkan', ayah_count: 30 },
          { number: 103, name_en: 'Al-Asr', name_ar: 'سُورَةُ العَصۡرِ', meaning_en: 'The Declining Day, Epoch', revelation: 'Makkan', ayah_count: 3 },
          { number: 105, name_en: 'Al-Fil', name_ar: 'سُورَةُ الفِيلِ', meaning_en: 'The Elephant', revelation: 'Makkan', ayah_count: 5 },
          { number: 108, name_en: 'Al-Kawthar', name_ar: 'سُورَةُ الكَوۡثَرِ', meaning_en: 'Abundance', revelation: 'Makkan', ayah_count: 3 },
          { number: 110, name_en: 'An-Nasr', name_ar: 'سُورَةُ النَّصۡرِ', meaning_en: 'Divine Support', revelation: 'Madinan', ayah_count: 3 },
          { number: 112, name_en: 'Al-Ikhlaas', name_ar: 'سُورَةُ الإِخۡلَاصِ', meaning_en: 'Sincerity', revelation: 'Makkan', ayah_count: 4 },
          { number: 113, name_en: 'Al-Falaq', name_ar: 'سُورَةُ الفَلَقِ', meaning_en: 'The Dawn', revelation: 'Makkan', ayah_count: 5 },
          { number: 114, name_en: 'An-Naas', name_ar: 'سُورَةُ النَّاسِ', meaning_en: 'Mankind', revelation: 'Makkan', ayah_count: 6 }
        ];
        return cachedSurahs;
      });
  }

  function getProphets() {
    try {
      if (window.QURAN_GRAPH && Array.isArray(window.QURAN_GRAPH.nodes)) {
        var list = window.QURAN_GRAPH.nodes
          .filter(function (n) { return n && n.isProphet && typeof n.prophetOrder === 'number'; })
          .sort(function (a, b) { return a.prophetOrder - b.prophetOrder; })
          .map(function (n) {
            return {
              order: n.prophetOrder,
              en: n.title_en,
              ar: n.title_ar,
              sub_en: n.sub_en || '',
              sub_ar: n.sub_ar || ''
            };
          });
        if (list.length === 25) return list;
      }
    } catch (_) {}
    return PROPHETS_FALLBACK.slice();
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = [
      '.qex-wrap{font-family:inherit;color:#FBF7EC;max-width:860px;margin:0 auto;padding:8px 0 24px;box-sizing:border-box}',
      '.qex-wrap *{box-sizing:border-box}',
      '.qex-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;justify-content:center}',
      '.qex-tab{min-height:44px;padding:10px 16px;border-radius:999px;border:1px solid rgba(233,196,106,.35);background:rgba(20,28,58,.82);color:#FBF7EC;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px;transition:transform .16s ease,background .18s ease,border-color .18s ease}',
      '.qex-tab:hover{border-color:#E9C46A;background:rgba(233,196,106,.16)}',
      '.qex-tab.is-active{background:linear-gradient(135deg,#E9C46A,#D4A843);color:#0B1026;border-color:#E9C46A;box-shadow:0 6px 18px rgba(233,196,106,.28)}',
      '.qex-panel{background:linear-gradient(165deg,rgba(20,28,58,.94),rgba(11,16,38,.96));border:1px solid rgba(233,196,106,.28);border-radius:22px;padding:20px;box-shadow:0 18px 42px rgba(0,0,0,.38)}',
      '.qex-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}',
      '.qex-title{margin:0;font-size:clamp(1.15rem,2.6vw,1.5rem);color:#E9C46A;display:flex;align-items:center;gap:8px}',
      '.qex-meta{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px;color:rgba(251,247,236,.82)}',
      '.qex-pill{padding:5px 11px;border-radius:999px;background:rgba(47,168,160,.18);border:1px solid rgba(47,168,160,.45);color:#A8F0EA;font-weight:600;font-size:12px}',
      '.qex-pill.gold{background:rgba(233,196,106,.14);border-color:rgba(233,196,106,.45);color:#F7DFA0}',
      '.qex-levels{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}',
      '.qex-lvl{min-height:44px;min-width:44px;padding:6px 12px;border-radius:12px;border:1px solid rgba(251,247,236,.2);background:rgba(255,255,255,.04);color:#FBF7EC;font-weight:600;font-size:13px;cursor:pointer;transition:background .15s,border-color .15s}',
      '.qex-lvl:hover{border-color:#E9C46A}',
      '.qex-lvl.is-active{background:#2FA8A0;color:#08161C;border-color:#2FA8A0}',
      '.qex-prompt{margin:0 0 14px;font-size:15px;line-height:1.5;color:rgba(251,247,236,.92)}',
      '.qex-turn-banner{margin-bottom:12px;padding:8px 14px;border-radius:12px;background:rgba(233,196,106,.12);border:1px solid rgba(233,196,106,.3);font-size:13px;color:#F7DFA0;display:flex;align-items:center;justify-content:space-between;gap:8px}',
      /* Scramble list */
      '.qex-list{display:flex;flex-direction:column;gap:10px;margin:0 0 16px;padding:0;list-style:none}',
      '.qex-item{background:#FBF7EC;color:#141C3A;border-radius:16px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;border:2px solid transparent;box-shadow:0 6px 16px rgba(0,0,0,.22);cursor:pointer;transition:transform .16s ease,border-color .16s ease,background .18s ease}',
      '.qex-item:hover{transform:translateY(-1px);border-color:#E9C46A}',
      '.qex-item.is-selected{border-color:#2FA8A0;background:#ECFBF9;box-shadow:0 0 0 3px rgba(47,168,160,.35)}',
      '.qex-item.is-correct{border-color:#16A34A;background:#EDFDF3}',
      '.qex-item.is-wrong{border-color:#DC2626;background:#FEF2F2}',
      '.qex-item-left{display:flex;align-items:center;gap:12px;min-width:0;flex:1}',
      '.qex-slot{width:34px;height:34px;min-width:34px;border-radius:10px;background:#0B1026;color:#E9C46A;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}',
      '.qex-item-text{min-width:0;flex:1}',
      '.qex-item-ar{font-family:"Amiri",Georgia,serif;font-size:20px;font-weight:700;color:#0B1026;line-height:1.35}',
      '.qex-item-en{font-size:13px;color:#475569;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.qex-item-sub{font-size:12px;color:#2FA8A0;font-weight:600;margin-top:2px}',
      '.qex-badge{font-size:12px;font-weight:700;padding:4px 9px;border-radius:999px;background:#0B1026;color:#E9C46A;white-space:nowrap}',
      '.qex-arrows{display:flex;gap:4px;flex-shrink:0}',
      '.qex-arrow{min-width:44px;min-height:44px;border-radius:10px;border:1px solid rgba(11,16,38,.18);background:#FFFFFF;color:#0B1026;font-size:16px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}',
      '.qex-arrow:hover:not(:disabled){background:#E9C46A;border-color:#D4A843}',
      '.qex-arrow:disabled{opacity:.3;cursor:not-allowed}',
      /* Actions */
      '.qex-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:12px}',
      '.qex-btn{min-height:46px;padding:11px 22px;border-radius:14px;border:none;font-size:15px;font-weight:700;cursor:pointer;transition:transform .14s ease,opacity .15s ease;display:inline-flex;align-items:center;justify-content:center;gap:8px}',
      '.qex-btn:active{transform:scale(.98)}',
      '.qex-btn-primary{background:linear-gradient(135deg,#E9C46A,#D4A843);color:#0B1026;box-shadow:0 8px 20px rgba(233,196,106,.26)}',
      '.qex-btn-secondary{background:rgba(255,255,255,.08);color:#FBF7EC;border:1px solid rgba(251,247,236,.24)}',
      '.qex-btn-teal{background:linear-gradient(135deg,#2FA8A0,#1F7E78);color:#FFFFFF}',
      '.qex-btn:disabled{opacity:.45;cursor:not-allowed}',
      '.qex-feedback{margin-top:12px;padding:12px 15px;border-radius:14px;font-size:14px;line-height:1.45;font-weight:600}',
      '.qex-feedback.ok{background:rgba(22,163,74,.2);border:1px solid rgba(74,222,128,.5);color:#DCFCE7}',
      '.qex-feedback.warn{background:rgba(233,196,106,.16);border:1px solid rgba(233,196,106,.5);color:#FEF3C7}',
      '.qex-feedback.err{background:rgba(220,38,38,.2);border:1px solid rgba(248,113,113,.5);color:#FEE2E2}',
      /* Word Duel */
      '.qex-duel-grid{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:stretch;margin:12px 0 16px}',
      '.qex-duel-card{background:#FBF7EC;color:#0B1026;border:3px solid rgba(233,196,106,.35);border-radius:20px;padding:20px 14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:170px;text-align:center;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}',
      '.qex-duel-card:hover:not(:disabled){transform:translateY(-3px);border-color:#2FA8A0;box-shadow:0 14px 28px rgba(0,0,0,.3)}',
      '.qex-duel-card:disabled{cursor:default}',
      '.qex-duel-card.is-winner{border-color:#16A34A;background:#ECFDF5;box-shadow:0 0 0 3px rgba(22,163,74,.28)}',
      '.qex-duel-card.is-loser{border-color:#CBD5E1;opacity:.85}',
      '.qex-duel-card.is-picked-wrong{border-color:#DC2626;background:#FEF2F2}',
      '.qex-duel-word{font-family:"Amiri",Georgia,serif;font-size:clamp(2rem,6vw,3rem);font-weight:700;color:#0B1026;line-height:1.25}',
      '.qex-duel-en{font-size:14px;font-weight:600;color:#334155}',
      '.qex-duel-count{font-size:28px;font-weight:800;color:#0B1026;margin-top:4px}',
      '.qex-duel-vs{display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:#E9C46A;padding:0 4px}',
      /* Bar chart reveal */
      '.qex-bars{display:flex;flex-direction:column;gap:10px;margin:14px 0}',
      '.qex-bar-row{display:flex;flex-direction:column;gap:5px}',
      '.qex-bar-label{display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:#FBF7EC}',
      '.qex-bar-track{width:100%;height:22px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}',
      '.qex-bar-fill{height:100%;border-radius:999px;width:0%;transition:width .7s cubic-bezier(.22,1,.36,1)}',
      '.qex-bar-fill.win{background:linear-gradient(90deg,#2FA8A0,#E9C46A)}',
      '.qex-bar-fill.lose{background:rgba(251,247,236,.35)}',
      '.qex-note{font-size:12px;color:rgba(251,247,236,.68);margin-top:8px;line-height:1.45}',
      /* Mobile */
      '@media(max-width:600px){',
      '  .qex-panel{padding:14px;border-radius:18px}',
      '  .qex-duel-grid{grid-template-columns:1fr;gap:8px}',
      '  .qex-duel-vs{padding:2px 0}',
      '  .qex-duel-card{min-height:132px;padding:16px 12px}',
      '  .qex-item{padding:10px 10px;gap:8px}',
      '  .qex-item-ar{font-size:18px}',
      '}',
      '@media(prefers-reduced-motion:reduce){',
      '  .qex-tab,.qex-item,.qex-duel-card,.qex-bar-fill,.qex-btn{transition:none !important}',
      '}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function isSortedBy(arr, key) {
    for (var i = 1; i < arr.length; i++) {
      if (arr[i][key] < arr[i - 1][key]) return false;
    }
    return true;
  }

  function getLang(ctx) {
    var l = (ctx && ctx.lang) || document.documentElement.lang || 'en';
    return String(l).toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  }

  function getTeamInfo(ctx) {
    var teams = (ctx && Array.isArray(ctx.teams) && ctx.teams.length)
      ? ctx.teams
      : [{ name: 'Solo' }];
    var idx = (ctx && typeof ctx.activeTeam === 'number') ? ctx.activeTeam : 0;
    if (idx < 0 || idx >= teams.length) idx = 0;
    var label = typeof teams[idx] === 'string' ? teams[idx] : (teams[idx].name || ('Team ' + (idx + 1)));
    return { idx: idx, label: label, count: teams.length };
  }

  function callSfx(ctx, name) {
    try {
      if (ctx && ctx.sfx && typeof ctx.sfx[name] === 'function') ctx.sfx[name]();
    } catch (_) {}
  }

  function awardScore(ctx, pts) {
    var t = getTeamInfo(ctx);
    try {
      if (ctx && typeof ctx.addScore === 'function') ctx.addScore(t.idx, pts);
    } catch (_) {}
    return t;
  }

  function advanceTurn(ctx) {
    try {
      if (ctx && typeof ctx.nextTurn === 'function') ctx.nextTurn();
    } catch (_) {}
  }

  function triggerWin(ctx, payload) {
    callSfx(ctx, 'win');
    try {
      if (ctx && typeof ctx.celebrate === 'function') {
        ctx.celebrate(payload);
      } else if (ctx && typeof ctx.win === 'function') {
        ctx.win(payload);
      } else if (ctx && typeof ctx.onWin === 'function') {
        ctx.onWin(payload);
      }
    } catch (_) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pickSurahPool(all, level) {
    var byNum = function (nums) {
      var set = {};
      nums.forEach(function (n) { set[n] = true; });
      return all.filter(function (s) { return set[s.number]; });
    };
    if (level === 1) {
      // L1: famous 4
      var p1 = byNum([1, 103, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114]);
      return p1.length >= 4 ? { pool: p1, count: 4 } : { pool: all, count: Math.min(4, all.length) };
    }
    if (level === 2) {
      // L2: mixed Makkan/Madinan 4
      var mak = all.filter(function (s) { return s.revelation === 'Makkan'; });
      var mad = all.filter(function (s) { return s.revelation === 'Madinan'; });
      if (mak.length >= 2 && mad.length >= 2) {
        return { pool: shuffle(mak).slice(0, 2).concat(shuffle(mad).slice(0, 2)), count: 4 };
      }
      return { pool: all, count: Math.min(4, all.length) };
    }
    if (level === 3) {
      // L3: mid 5 (surahs 20..85)
      var p3 = all.filter(function (s) { return s.number >= 20 && s.number <= 85; });
      return p3.length >= 5 ? { pool: p3, count: 5 } : { pool: all, count: Math.min(5, all.length) };
    }
    if (level === 4) {
      // L4: neighboring 5 (tight window of 10 surahs)
      if (all.length >= 10) {
        var start4 = Math.floor(Math.random() * (all.length - 10));
        return { pool: all.slice(start4, start4 + 10), count: 5 };
      }
      return { pool: all, count: Math.min(5, all.length) };
    }
    // L5: narrow-gap 5 (contiguous window of 5..6 surahs)
    if (all.length >= 6) {
      var start5 = Math.floor(Math.random() * (all.length - 6));
      return { pool: all.slice(start5, start5 + 6), count: 5 };
    }
    return { pool: all, count: Math.min(5, all.length) };
  }

  function pickProphetPool(all, level) {
    if (level === 1) {
      // L1: far apart (4 iconic prophets)
      return { pool: all.filter(function (p) { return [1, 3, 6, 11, 14, 24, 25].indexOf(p.order) >= 0; }), count: 4 };
    }
    if (level === 2) {
      // L2: 4 prophets spanning whole timeline
      return { pool: all, count: 4 };
    }
    if (level === 3) {
      // L3: 5 prophets medium spread
      return { pool: all, count: 5 };
    }
    if (level === 4) {
      // L4: 5 prophets within a spread <= 12
      var win4 = Math.min(12, all.length);
      var s4 = Math.floor(Math.random() * Math.max(1, all.length - win4 + 1));
      return { pool: all.slice(s4, s4 + win4), count: 5 };
    }
    // L5: 5 prophets within a spread <= 8
    var win5 = Math.min(8, all.length);
    var s5 = Math.floor(Math.random() * Math.max(1, all.length - win5 + 1));
    return { pool: all.slice(s5, s5 + win5), count: 5 };
  }

  function buildScramble(pool, count, key) {
    var chosen = shuffle(pool).slice(0, count);
    var mixed = shuffle(chosen);
    var tries = 0;
    while (mixed.length > 1 && isSortedBy(mixed, key) && tries < 8) {
      mixed = shuffle(chosen);
      tries++;
    }
    return mixed;
  }

  function mount(container, ctx, initialGameId) {
    if (!container) return;
    injectStyles();
    ctx = ctx || {};

    var state = {
      gameId: (initialGameId && GAMES_META.some(function (g) { return g.id === initialGameId; }))
        ? initialGameId
        : 'surah-order',
      level: 1,
      round: 1,
      maxRounds: 3,
      score: 0,
      streak: 0,
      // Scramble state
      items: [],
      selectedIdx: -1,
      checked: false,
      surahs: null,
      // Word duel state
      duelQueue: [],
      duelIdx: 0,
      duelPicked: null,
      duelRevealed: false
    };

    function t(en, ar) {
      return getLang(ctx) === 'ar' ? ar : en;
    }

    function applyDir() {
      var lang = getLang(ctx);
      wrap.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    }

    var wrap = document.createElement('div');
    wrap.className = 'qex-wrap';
    container.innerHTML = '';
    container.appendChild(wrap);

    function prepareDuelQueue() {
      var byAr = {};
      VERIFIED_WORDS.forEach(function (w) { byAr[w.ar] = w; });
      var pairs = CURATED_DUELS.map(function (pair) {
        return [byAr[pair[0]], byAr[pair[1]]];
      }).filter(function (p) { return p[0] && p[1] && p[0].count !== p[1].count; });
      state.duelQueue = shuffle(pairs);
      state.duelIdx = 0;
      state.duelPicked = null;
      state.duelRevealed = false;
      state.round = 1;
      state.maxRounds = 5;
    }

    function startScrambleRound() {
      state.selectedIdx = -1;
      state.checked = false;
      if (state.gameId === 'surah-order') {
        if (!state.surahs) {
          renderLoading();
          loadSurahs().then(function (list) {
            state.surahs = list;
            var cfg = pickSurahPool(list, state.level);
            state.items = buildScramble(cfg.pool, cfg.count, 'number');
            render();
          });
          return;
        }
        var cfg = pickSurahPool(state.surahs, state.level);
        state.items = buildScramble(cfg.pool, cfg.count, 'number');
      } else {
        var prophets = getProphets();
        var pcfg = pickProphetPool(prophets, state.level);
        state.items = buildScramble(pcfg.pool, pcfg.count, 'order');
      }
      render();
    }

    function switchGame(id) {
      callSfx(ctx, 'click');
      state.gameId = id;
      state.round = 1;
      state.score = 0;
      state.streak = 0;
      if (id === 'word-duel') {
        prepareDuelQueue();
        render();
      } else {
        state.maxRounds = 3;
        startScrambleRound();
      }
    }

    function renderLoading() {
      applyDir();
      wrap.innerHTML = renderTabsHtml() +
        '<div class="qex-panel"><p class="qex-prompt">' +
        t('Loading verified Quran surah index…', 'جارٍ تحميل فهرس السور الموثق…') +
        '</p></div>';
      bindTabs();
    }

    function renderTabsHtml() {
      return '<div class="qex-tabs" role="tablist" aria-label="' + t('Bonus Quran Games', 'الألعاب الإضافية') + '">' +
        GAMES_META.map(function (g) {
          var active = g.id === state.gameId ? ' is-active' : '';
          return '<button type="button" role="tab" aria-selected="' + (g.id === state.gameId) +
            '" class="qex-tab' + active + '" data-qex-game="' + g.id + '">' +
            '<span>' + g.icon + '</span><span>' + esc(t(g.title_en, g.title_ar)) + '</span></button>';
        }).join('') +
      '</div>';
    }

    function bindTabs() {
      wrap.querySelectorAll('[data-qex-game]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-qex-game');
          if (id && id !== state.gameId) switchGame(id);
        });
      });
    }

    function renderTurnBanner() {
      var info = getTeamInfo(ctx);
      if (info.count <= 1) return '';
      return '<div class="qex-turn-banner">' +
        '<span>' + t('Active Turn:', 'الدور الآن:') + ' <strong>' + esc(info.label) + '</strong></span>' +
        '<span>' + t('Round', 'الجولة') + ' ' + state.round + '/' + state.maxRounds + '</span>' +
      '</div>';
    }

    function renderScramble() {
      var isSurah = state.gameId === 'surah-order';
      var key = isSurah ? 'number' : 'order';
      var sortedIds = state.items.slice().sort(function (a, b) { return a[key] - b[key]; }).map(function (x) { return x[key]; });
      var lang = getLang(ctx);

      var levelBar = '<div class="qex-levels" role="group" aria-label="' + t('Difficulty Level', 'المستوى') + '">' +
        [1, 2, 3, 4, 5].map(function (lv) {
          return '<button type="button" class="qex-lvl' + (state.level === lv ? ' is-active' : '') +
            '" data-qex-lvl="' + lv + '">' + t('Lv ', 'م') + lv + '</button>';
        }).join('') +
      '</div>';

      var listHtml = state.items.map(function (item, idx) {
        var isSel = state.selectedIdx === idx && !state.checked;
        var cls = 'qex-item';
        var badge = '';
        if (isSel) cls += ' is-selected';
        if (state.checked) {
          var ok = item[key] === sortedIds[idx];
          cls += ok ? ' is-correct' : ' is-wrong';
          badge = '<span class="qex-badge">' + (ok ? '✓ ' : '✗ ') + '#' + item[key] + '</span>';
        }
        var mainAr = isSurah ? item.name_ar : item.ar;
        var mainEn = isSurah ? (item.name_en + ' — ' + item.meaning_en) : item.en;
        var subText = isSurah
          ? (item.revelation === 'Makkan' ? t('Makkan', 'مكية') : t('Madinan', 'مدنية')) + ' · ' + item.ayah_count + ' ' + t('ayat', 'آية')
          : (lang === 'ar' ? item.sub_ar : item.sub_en);

        return '<li class="' + cls + '" data-qex-idx="' + idx + '" tabindex="0" role="button" aria-label="' + esc(mainEn) + '">' +
          '<div class="qex-item-left">' +
            '<div class="qex-slot">' + (idx + 1) + '</div>' +
            '<div class="qex-item-text">' +
              '<div class="qex-item-ar">' + esc(mainAr) + '</div>' +
              '<div class="qex-item-en">' + esc(mainEn) + '</div>' +
              (state.checked ? '<div class="qex-item-sub">' + esc(subText) + '</div>' : '') +
            '</div>' +
          '</div>' +
          (state.checked
            ? badge
            : '<div class="qex-arrows">' +
                '<button type="button" class="qex-arrow" data-qex-move="up" data-qex-idx="' + idx + '" ' + (idx === 0 ? 'disabled' : '') + ' aria-label="' + t('Move up', 'لأعلى') + '">▲</button>' +
                '<button type="button" class="qex-arrow" data-qex-move="down" data-qex-idx="' + idx + '" ' + (idx === state.items.length - 1 ? 'disabled' : '') + ' aria-label="' + t('Move down', 'لأسفل') + '">▼</button>' +
              '</div>') +
        '</li>';
      }).join('');

      var feedbackHtml = '';
      if (state.checked) {
        var exactCount = state.items.reduce(function (acc, it, i) {
          return acc + (it[key] === sortedIds[i] ? 1 : 0);
        }, 0);
        var perfect = exactCount === state.items.length;
        var earnedPts = perfect ? (10 * state.items.length) : (exactCount * 5);
        var fbCls = perfect ? 'ok' : (exactCount >= 2 ? 'warn' : 'err');
        var msg = perfect
          ? t('MashaAllah! Perfect order! +' + earnedPts + ' pts', 'ما شاء الله! ترتيب صحيح تماماً! +' + earnedPts + ' نقطة')
          : t(exactCount + ' of ' + state.items.length + ' in exact position (+' + earnedPts + ' pts). Correct order #' + sortedIds.join(' → #'),
              exactCount + ' من ' + state.items.length + ' في الموضع الصحيح (+' + earnedPts + ' نقطة). الترتيب الصحيح: #' + sortedIds.join(' ← #'));
        feedbackHtml = '<div class="qex-feedback ' + fbCls + '" role="status">' + msg + '</div>';
      }

      var primaryBtn = state.checked
        ? '<button type="button" class="qex-btn qex-btn-teal" data-qex-next>' +
            (state.round >= state.maxRounds
              ? t('Finish & Celebrate 🎉', 'إنهاء واحتفال 🎉')
              : t('Next Round →', 'الجولة التالية ←')) +
          '</button>'
        : '<button type="button" class="qex-btn qex-btn-primary" data-qex-check>' + t('Check Order ✓', 'تحقّق من الترتيب ✓') + '</button>';

      wrap.innerHTML = renderTabsHtml() +
        '<div class="qex-panel">' +
          '<div class="qex-head">' +
            '<h2 class="qex-title">' + (isSurah ? '📜 ' + t('Surah Order Scramble', 'ترتيب السور') : '🌟 ' + t('Prophet Timeline Scramble', 'ترتيب الأنبياء')) + '</h2>' +
            '<div class="qex-meta">' +
              '<span class="qex-pill gold">' + t('Score', 'النقاط') + ': ' + state.score + '</span>' +
              '<span class="qex-pill">' + t('Round', 'الجولة') + ' ' + state.round + '/' + state.maxRounds + '</span>' +
            '</div>' +
          '</div>' +
          renderTurnBanner() +
          levelBar +
          '<p class="qex-prompt">' + (isSurah
            ? t('Arrange these surahs from FIRST to LAST in the Mushaf. Tap two cards to swap, or use ▲ / ▼.', 'رتّب هذه السور من الأولى إلى الأخيرة في المصحف. اضغط على بطاقتين للتبديل أو استخدم ▲ / ▼.')
            : t('Arrange these Prophets in chronological order (1 Adam AS → 25 Muhammad ﷺ). Tap two cards to swap, or use ▲ / ▼.', 'رتّب هؤلاء الأنبياء حسب تسلسلهم الزمني (١ آدم ← ٢٥ محمد ﷺ). اضغط للتبديل أو استخدم ▲ / ▼.')) +
          '</p>' +
          '<ul class="qex-list">' + listHtml + '</ul>' +
          feedbackHtml +
          '<div class="qex-actions">' +
            '<button type="button" class="qex-btn qex-btn-secondary" data-qex-shuffle>' + t('Shuffle ↻', 'خلط ↻') + '</button>' +
            primaryBtn +
          '</div>' +
        '</div>';

      bindTabs();
      bindScrambleEvents(key);
    }

    function bindScrambleEvents(key) {
      wrap.querySelectorAll('[data-qex-lvl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.level = parseInt(btn.getAttribute('data-qex-lvl'), 10) || 1;
          state.round = 1;
          callSfx(ctx, 'click');
          startScrambleRound();
        });
      });

      wrap.querySelectorAll('[data-qex-move]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          if (state.checked) return;
          var idx = parseInt(btn.getAttribute('data-qex-idx'), 10);
          var dir = btn.getAttribute('data-qex-move');
          var target = dir === 'up' ? idx - 1 : idx + 1;
          if (target < 0 || target >= state.items.length) return;
          var tmp = state.items[idx];
          state.items[idx] = state.items[target];
          state.items[target] = tmp;
          state.selectedIdx = -1;
          callSfx(ctx, 'flip');
          render();
        });
      });

      wrap.querySelectorAll('.qex-item').forEach(function (row) {
        var onPick = function () {
          if (state.checked) return;
          var idx = parseInt(row.getAttribute('data-qex-idx'), 10);
          if (state.selectedIdx === -1) {
            state.selectedIdx = idx;
            callSfx(ctx, 'click');
          } else if (state.selectedIdx === idx) {
            state.selectedIdx = -1;
          } else {
            var tmp = state.items[state.selectedIdx];
            state.items[state.selectedIdx] = state.items[idx];
            state.items[idx] = tmp;
            state.selectedIdx = -1;
            callSfx(ctx, 'flip');
          }
          render();
        };
        row.addEventListener('click', onPick);
        row.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPick();
          }
        });
      });

      var shufBtn = wrap.querySelector('[data-qex-shuffle]');
      if (shufBtn) {
        shufBtn.addEventListener('click', function () {
          if (state.checked) {
            startScrambleRound();
            return;
          }
          state.items = shuffle(state.items);
          state.selectedIdx = -1;
          callSfx(ctx, 'flip');
          render();
        });
      }

      var checkBtn = wrap.querySelector('[data-qex-check]');
      if (checkBtn) {
        checkBtn.addEventListener('click', function () {
          if (state.checked) return;
          state.checked = true;
          var sortedIds = state.items.slice().sort(function (a, b) { return a[key] - b[key]; }).map(function (x) { return x[key]; });
          var exactCount = state.items.reduce(function (acc, it, i) {
            return acc + (it[key] === sortedIds[i] ? 1 : 0);
          }, 0);
          var perfect = exactCount === state.items.length;
          var pts = perfect ? (10 * state.items.length) : (exactCount * 5);
          state.score += pts;
          awardScore(ctx, pts);
          if (perfect) {
            state.streak++;
            callSfx(ctx, 'correct');
          } else {
            state.streak = 0;
            callSfx(ctx, exactCount >= 2 ? 'flip' : 'wrong');
          }
          render();
        });
      }

      var nextBtn = wrap.querySelector('[data-qex-next]');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          if (state.round >= state.maxRounds) {
            triggerWin(ctx, { game: state.gameId, score: state.score, level: state.level });
            state.round = 1;
            state.score = 0;
          } else {
            state.round++;
          }
          advanceTurn(ctx);
          startScrambleRound();
        });
      }
    }

    function renderWordDuel() {
      if (!state.duelQueue.length) prepareDuelQueue();
      var pair = state.duelQueue[state.duelIdx % state.duelQueue.length];
      var left = pair[0];
      var right = pair[1];
      var maxCount = Math.max(left.count, right.count, 1);
      var winnerSide = left.count > right.count ? 0 : 1;

      function cardCls(side) {
        if (!state.duelRevealed) return 'qex-duel-card';
        if (side === winnerSide) return 'qex-duel-card is-winner';
        if (state.duelPicked === side) return 'qex-duel-card is-picked-wrong';
        return 'qex-duel-card is-loser';
      }

      var barsHtml = '';
      var fbHtml = '';
      if (state.duelRevealed) {
        var rightPick = state.duelPicked === winnerSide;
        var winWord = winnerSide === 0 ? left : right;
        var loseWord = winnerSide === 0 ? right : left;
        var pts = rightPick ? (20 + (state.streak >= 3 ? 5 : 0)) : 0;
        fbHtml = '<div class="qex-feedback ' + (rightPick ? 'ok' : 'err') + '" role="status">' +
          (rightPick
            ? t('Correct! «' + winWord.ar + '» appears ' + winWord.count + ' times vs ' + loseWord.count + ' (+' + pts + ' pts)',
                'إجابة صحيحة! كلمة «' + winWord.ar + '» ترد ' + winWord.count + ' مرة مقابل ' + loseWord.count + ' (+' + pts + ' نقطة)')
            : t('Not quite! «' + winWord.ar + '» appears more often (' + winWord.count + ' vs ' + loseWord.count + ').',
                'ليست هذه! كلمة «' + winWord.ar + '» ترد أكثر (' + winWord.count + ' مقابل ' + loseWord.count + ').')) +
          '</div>';

        barsHtml = '<div class="qex-bars" aria-label="' + t('Frequency comparison chart', 'مخطط مقارنة التكرار') + '">' +
          [left, right].map(function (w, idx) {
            var pct = Math.max(4, Math.round((w.count / maxCount) * 100));
            return '<div class="qex-bar-row">' +
              '<div class="qex-bar-label"><span>' + esc(w.ar) + ' · ' + esc(w.en) + '</span><span>' + w.count + '</span></div>' +
              '<div class="qex-bar-track"><div class="qex-bar-fill ' + (idx === winnerSide ? 'win' : 'lose') + '" data-target-w="' + pct + '%"></div></div>' +
            '</div>';
          }).join('') +
        '</div>';
      }

      wrap.innerHTML = renderTabsHtml() +
        '<div class="qex-panel">' +
          '<div class="qex-head">' +
            '<h2 class="qex-title">⚖️ ' + t('Word Frequency Duel', 'تحدّي تكرار الكلمات') + '</h2>' +
            '<div class="qex-meta">' +
              '<span class="qex-pill gold">' + t('Score', 'النقاط') + ': ' + state.score + '</span>' +
              '<span class="qex-pill">' + t('Round', 'الجولة') + ' ' + state.round + '/' + state.maxRounds + '</span>' +
            '</div>' +
          '</div>' +
          renderTurnBanner() +
          '<p class="qex-prompt">' + t('Which Arabic word appears MORE times as an exact token in the Quran?', 'أي كلمة عربية ترد أكثر كتطابق تام في القرآن الكريم؟') + '</p>' +
          '<div class="qex-duel-grid">' +
            '<button type="button" class="' + cardCls(0) + '" data-qex-duel="0" ' + (state.duelRevealed ? 'disabled' : '') + '>' +
              '<div class="qex-duel-word">' + esc(left.ar) + '</div>' +
              '<div class="qex-duel-en">' + esc(left.en) + '</div>' +
              (state.duelRevealed ? '<div class="qex-duel-count">' + left.count + '×</div>' : '') +
            '</button>' +
            '<div class="qex-duel-vs">' + t('VS', 'ضد') + '</div>' +
            '<button type="button" class="' + cardCls(1) + '" data-qex-duel="1" ' + (state.duelRevealed ? 'disabled' : '') + '>' +
              '<div class="qex-duel-word">' + esc(right.ar) + '</div>' +
              '<div class="qex-duel-en">' + esc(right.en) + '</div>' +
              (state.duelRevealed ? '<div class="qex-duel-count">' + right.count + '×</div>' : '') +
            '</button>' +
          '</div>' +
          fbHtml +
          barsHtml +
          '<div class="qex-actions">' +
            '<span class="qex-note">' + t('Exact token match in quran-simple text (6,236 ayat, attached prefixes و/ب/ل excluded).', 'تطابق تام للكلمة في نص quran-simple (٦٢٣٦ آية، دون السوابق المتصلة).') + '</span>' +
            (state.duelRevealed
              ? '<button type="button" class="qex-btn qex-btn-teal" data-qex-duel-next>' +
                  (state.round >= state.maxRounds ? t('Finish & Celebrate 🎉', 'إنهاء واحتفال 🎉') : t('Next Duel →', 'المواجهة التالية ←')) +
                '</button>'
              : '') +
          '</div>' +
        '</div>';

      bindTabs();

      if (state.duelRevealed) {
        requestAnimationFrame(function () {
          wrap.querySelectorAll('.qex-bar-fill[data-target-w]').forEach(function (el) {
            el.style.width = el.getAttribute('data-target-w');
          });
        });
      }

      wrap.querySelectorAll('[data-qex-duel]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (state.duelRevealed) return;
          var pick = parseInt(btn.getAttribute('data-qex-duel'), 10);
          state.duelPicked = pick;
          state.duelRevealed = true;
          var winSide = left.count > right.count ? 0 : 1;
          if (pick === winSide) {
            state.streak++;
            var pts = 20 + (state.streak >= 3 ? 5 : 0);
            state.score += pts;
            awardScore(ctx, pts);
            callSfx(ctx, 'correct');
          } else {
            state.streak = 0;
            callSfx(ctx, 'wrong');
          }
          render();
        });
      });

      var nextBtn = wrap.querySelector('[data-qex-duel-next]');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          if (state.round >= state.maxRounds) {
            triggerWin(ctx, { game: 'word-duel', score: state.score, rounds: state.maxRounds });
            prepareDuelQueue();
            state.score = 0;
            state.streak = 0;
          } else {
            state.round++;
            state.duelIdx++;
            state.duelPicked = null;
            state.duelRevealed = false;
          }
          advanceTurn(ctx);
          render();
        });
      }
    }

    function render() {
      applyDir();
      if (state.gameId === 'word-duel') {
        renderWordDuel();
      } else {
        renderScramble();
      }
    }

    if (state.gameId === 'word-duel') {
      prepareDuelQueue();
      render();
    } else {
      startScrambleRound();
    }
  }

  window.QuranExtraGames = {
    mount: mount,
    games: GAMES_META,
    VERIFIED_WORDS: VERIFIED_WORDS
  };
})();
