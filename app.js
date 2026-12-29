(function () {
  const G = window.QURAN_GRAPH;
  const rag = new window.QuranRAGEngine(G);
  const canvas = document.getElementById("spaceCanvas");
  const ctx = canvas.getContext("2d");
  const stage = document.getElementById("stage");
  const searchBox = document.getElementById("searchBox");
  const searchResults = document.getElementById("searchResults");
  const orbitBtn = document.getElementById("orbitBtn");
  const zoomLabel = document.getElementById("zoomLabel");

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DEFAULT_ROT_Y = 0.25;
  const DEFAULT_ROT_X = -0.18;
  const DEFAULT_ZOOM = 0.96;

  let lang = "en";
  let activeId = "v-2-261";
  let drawerTab = "inspect"; // "inspect" | "rag" | "quran"
  let lastRagQuery = "forgiveness";
  let hoveredId = null;
  let searchQuery = "";
  let pillarFilter = "all";
  let autoOrbit = !reducedMotion;

  // Lazy-loaded full Quran explorer state (114 surahs, 6,236 ayat)
  let surahsIndex = null;
  let surahsIndexError = null;
  const surahCache = new Map();
  let activeSurahNum = null;
  let activeSurahFocusAyah = null;
  let surahQuery = "";
  let surahRevFilter = "all"; // "all" | "Makkan" | "Madinan"
  let ayahFilter = "";

  let rotY = DEFAULT_ROT_Y;
  let rotX = DEFAULT_ROT_X;
  let zoom = DEFAULT_ZOOM;
  let targetRotY = null;
  let targetRotX = null;

  // Multi-pointer tracking for mouse drag & touch pinch-zoom
  const pointers = new Map();
  let dragDist = 0;
  let lastPinchDist = null;
  let lastSingle = null;
  let activePointerId = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normSearch(str) {
    return rag.normalizeArabic(String(str || "").toLowerCase());
  }

  const stars = Array.from({ length: 240 }, () => ({
    x: (Math.random() - 0.5) * 2.2,
    y: (Math.random() - 0.5) * 2.2,
    r: Math.random() * 1.45 + 0.35,
    phase: Math.random() * Math.PI * 2,
  }));

  // Cache level arrays once — staggered double ring for 25 Prophets + 3 core lessons
  const level2Nodes = G.nodes.filter((k) => k.level === 2);
  const level3Nodes = G.nodes.filter((k) => k.level === 3);

  const nodes3D = G.nodes.map((n, idx) => {
    let x = 0, y = 0, z = 0, color = "#38BDF8", radius = 14;
    if (n.level === 0) {
      x = 0; y = -238; z = 0; color = "#FDE047"; radius = 25;
    } else if (n.level === 1) {
      const a = (n.col - 0.16) * Math.PI * 2.15 + 0.4;
      x = Math.cos(a) * 235; z = Math.sin(a) * 170; y = -114;
      color = "#38BDF8"; radius = 17;
    } else if (n.level === 2) {
      const li = level2Nodes.indexOf(n);
      const a = (li / level2Nodes.length) * Math.PI * 2;
      const isOuter = li % 2 === 1;
      const rx = isOuter ? 435 : 320;
      const rz = isOuter ? 325 : 240;
      x = Math.cos(a) * rx;
      z = Math.sin(a) * rz;
      y = isOuter ? 50 : 2;
      color = n.isProphet ? "#FDE047" : "#C084FC";
      radius = n.isProphet ? 12.5 : 13;
    } else {
      const li = level3Nodes.indexOf(n);
      const a = (li / level3Nodes.length) * Math.PI * 2 + 0.12;
      const isOuter = li % 2 === 0;
      const rx = isOuter ? 425 : 335;
      const rz = isOuter ? 315 : 250;
      x = Math.cos(a) * rx;
      z = Math.sin(a) * rz;
      y = isOuter ? 210 : 168;
      color = "#F472B6";
      radius = 10.5;
    }
    const hay = normSearch(`${n.title_en} ${n.title_ar} ${n.sub_en || ""} ${n.sub_ar || ""} ${n.ref || ""} ${n.translation || ""} ${n.arabic || ""}`);
    return { ...n, x, y, z, color, radius, idx, hay };
  });
  const nodeMap = new Map(nodes3D.map((n) => [n.id, n]));

  // Precompute adjacency map once
  const adj = new Map();
  G.edges.forEach((e) => {
    if (!adj.has(e.from)) adj.set(e.from, new Set());
    if (!adj.has(e.to)) adj.set(e.to, new Set());
    adj.get(e.from).add(e.to);
    adj.get(e.to).add(e.from);
  });

  function neighbors(id) {
    const s = new Set([id]);
    const list = adj.get(id);
    if (list) list.forEach((t) => s.add(t));
    return s;
  }

  function matchesFilter(n) {
    if (searchQuery && !n.hay.includes(searchQuery)) return false;
    if (pillarFilter === "all" || n.level === 0 || n.id === pillarFilter) return true;
    const h1 = neighbors(pillarFilter);
    if (h1.has(n.id)) return true;
    for (const mid of h1) {
      if (mid !== "quran" && neighbors(mid).has(n.id)) return true;
    }
    return false;
  }

  // Deep link support: #node=<id> OR #surah=<1..114>&ayah=<n>
  function readInitialHash() {
    try {
      const raw = (window.location.hash || "").replace(/^#/, "");
      const params = new URLSearchParams(raw);
      if (params.get("surah")) {
        const sNum = parseInt(params.get("surah"), 10);
        if (sNum >= 1 && sNum <= 114) {
          drawerTab = "quran";
          activeSurahNum = sNum;
          activeSurahFocusAyah = parseInt(params.get("ayah"), 10) || null;
          ayahFilter = activeSurahFocusAyah ? String(activeSurahFocusAyah) : "";
          return;
        }
      }
      const nId = params.get("node") || new URLSearchParams(window.location.search).get("node");
      if (nId && nodeMap.has(nId)) activeId = nId;
    } catch (_) {}
  }

  function syncUrlHash(hashStr) {
    try {
      if (window.location.hash !== hashStr) {
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${hashStr}`);
      }
    } catch (_) {}
  }

  function setAutoOrbit(next) {
    autoOrbit = !!next;
    orbitBtn.classList.toggle("active", autoOrbit);
    orbitBtn.setAttribute("aria-pressed", String(autoOrbit));
  }

  function setZoom(next) {
    zoom = Math.max(0.35, Math.min(5.5, next));
    if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
  }

  function focusNode(id, opts = {}) {
    const n = nodeMap.get(id);
    if (!n) return;
    activeId = id;
    if (opts.openTab) drawerTab = opts.openTab;
    syncUrlHash(`#node=${encodeURIComponent(id)}`);
    if (opts.animate !== false && n.level > 0) {
      targetRotY = -Math.atan2(n.x, -n.z);
      targetRotX = Math.max(-0.55, Math.min(0.45, n.level === 3 ? -0.22 : n.level === 1 ? -0.05 : -0.14));
      if (autoOrbit && opts.pauseOrbit !== false) setAutoOrbit(false);
    }
    renderDrawer();
  }

  async function ensureSurahsIndex() {
    if (surahsIndex) return surahsIndex;
    try {
      const resp = await fetch("data/surahs_index.json");
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      surahsIndex = json.surahs || [];
      surahsIndexError = null;
      return surahsIndex;
    } catch (err) {
      surahsIndexError = String(err && err.message ? err.message : err);
      return null;
    }
  }

  async function loadSurah(num) {
    if (surahCache.has(num)) return surahCache.get(num);
    const padded = String(num).padStart(3, "0");
    const resp = await fetch(`data/surahs/${padded}.json`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    surahCache.set(num, data);
    return data;
  }

  function openSurah(num, ayahNum = null) {
    drawerTab = "quran";
    activeSurahNum = num;
    activeSurahFocusAyah = ayahNum || null;
    ayahFilter = ayahNum ? String(ayahNum) : "";
    syncUrlHash(ayahNum ? `#surah=${num}&ayah=${ayahNum}` : `#surah=${num}`);
    renderDrawer();
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = stage.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project(x, y, z, w, h) {
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const cx = Math.cos(rotX), sx = Math.sin(rotX);
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    const fov = 760;
    const baseScale = fov / Math.max(120, fov + z2 + 380);
    const fit = Math.min(1, w / 960);
    const scale = baseScale * zoom * (0.56 + 0.44 * fit);
    return { sx: w / 2 + x1 * scale, sy: h / 2 + y2 * scale, scale, z: z2 };
  }

  function shortestAngleDelta(from, to) {
    let d = (to - from) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function boxesOverlap(a, b, pad = 4) {
    return !(a.x2 + pad < b.x1 || b.x2 + pad < a.x1 || a.y2 + pad < b.y1 || b.y2 + pad < a.y1);
  }

  let lastProjected = [];
  function draw(t) {
    const rect = stage.getBoundingClientRect();
    const w = rect.width, h = rect.height;

    if (targetRotY !== null) {
      const dy = shortestAngleDelta(rotY, targetRotY);
      const dx = targetRotX - rotX;
      rotY += dy * 0.12;
      rotX += dx * 0.12;
      if (Math.abs(dy) < 0.004 && Math.abs(dx) < 0.004) {
        rotY = targetRotY;
        rotX = targetRotX;
        targetRotY = null;
        targetRotX = null;
      }
    } else if (autoOrbit && pointers.size === 0) {
      rotY += 0.0018;
    }

    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    bg.addColorStop(0, "rgba(38, 62, 130, 0.34)");
    bg.addColorStop(0.45, "rgba(18, 25, 62, 0.25)");
    bg.addColorStop(1, "rgba(4, 7, 18, 0.0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    stars.forEach((s) => {
      const px = w / 2 + ((s.x + rotY * 0.06) % 1.1) * w * 0.85;
      const py = h / 2 + s.y * h * 0.55;
      const alpha = 0.24 + 0.42 * (0.5 + 0.5 * Math.sin(t * 0.0014 + s.phase));
      ctx.fillStyle = `rgba(210, 230, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc((px + w * 4) % w, py, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Islamic Night Sky motifs: 8-point Rub el Hizb
    ctx.save();
    ctx.translate(w * 0.5, h * 0.48);
    ctx.rotate(t * 0.00007);
    ctx.strokeStyle = "rgba(247, 200, 106, 0.075)";
    ctx.lineWidth = 1.5;
    const gs = Math.min(w, h) * 0.38;
    ctx.strokeRect(-gs / 2, -gs / 2, gs, gs);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-gs / 2, -gs / 2, gs, gs);
    ctx.restore();

    // Glowing golden crescent moon + companion star
    ctx.save();
    const mr = w < 520 ? 22 : 32;
    const mx = w - (w < 520 ? 52 : 96);
    const my = w < 520 ? 48 : 78;
    const moonGlow = ctx.createRadialGradient(mx, my, 6, mx, my, mr * 2.8);
    moonGlow.addColorStop(0, "rgba(247, 200, 106, 0.44)");
    moonGlow.addColorStop(1, "rgba(247, 200, 106, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath(); ctx.arc(mx, my, mr * 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FBE3A1";
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0B132B";
    ctx.beginPath(); ctx.arc(mx + mr * 0.35, my - mr * 0.2, mr * 0.88, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFE8A3";
    ctx.font = `${Math.round(mr * 0.52)}px serif`;
    ctx.fillText("✦", mx - mr * 1.35, my - mr * 0.28);
    ctx.restore();

    // Mosque dome & minaret horizon silhouette
    ctx.save();
    ctx.fillStyle = "rgba(4, 8, 22, 0.65)";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h - 18);
    ctx.lineTo(w * 0.14, h - 18);
    ctx.lineTo(w * 0.14, h - 78);
    ctx.lineTo(w * 0.155, h - 94);
    ctx.lineTo(w * 0.17, h - 78);
    ctx.lineTo(w * 0.17, h - 18);
    ctx.lineTo(w * 0.23, h - 18);
    ctx.quadraticCurveTo(w * 0.30, h - 82, w * 0.37, h - 18);
    ctx.lineTo(w * 0.41, h - 18);
    ctx.quadraticCurveTo(w * 0.44, h - 46, w * 0.47, h - 18);
    ctx.lineTo(w, h - 18);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const activeSet = neighbors(activeId);
    const projected = nodes3D.map((n) => ({ n, ...project(n.x, n.y, n.z, w, h), ok: matchesFilter(n) }));
    const projMap = new Map(projected.map((p) => [p.n.id, p]));
    lastProjected = projected;

    // Orbital rings (pillars, double prophet ring, passages)
    [
      { ry: -114, rx: 235, rz: 170 },
      { ry: 2, rx: 320, rz: 240 },
      { ry: 50, rx: 435, rz: 325 },
      { ry: 210, rx: 425, rz: 315 },
    ].forEach(({ ry, rx, rz }) => {
      ctx.strokeStyle = "rgba(120, 170, 255, 0.085)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= 56; i++) {
        const a = (i / 56) * Math.PI * 2;
        const pt = project(Math.cos(a) * rx, ry, Math.sin(a) * rz, w, h);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
    });

    // Edges
    G.edges.forEach((e) => {
      const a = projMap.get(e.from), b = projMap.get(e.to);
      if (!a || !b) return;
      const isAct = e.from === activeId || e.to === activeId;
      ctx.save();
      if (isAct) {
        ctx.strokeStyle = e.kind === "cross" ? "rgba(253, 224, 71, 0.92)" : "rgba(56, 189, 248, 0.92)";
        ctx.lineWidth = 2.6;
        ctx.shadowColor = e.kind === "cross" ? "#FDE047" : "#38BDF8";
        ctx.shadowBlur = 12;
      } else {
        ctx.strokeStyle = a.ok && b.ok ? "rgba(155, 195, 255, 0.14)" : "rgba(155, 195, 255, 0.035)";
        ctx.lineWidth = e.kind === "cross" ? 0.85 : 1.05;
      }
      if (e.kind === "cross" && !isAct) ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();
      ctx.restore();
    });

    // Draw spheres back-to-front
    projected.sort((a, b) => b.z - a.z);
    projected.forEach((p) => {
      const { n, sx, sy, scale, ok } = p;
      const isAct = n.id === activeId;
      const isHov = n.id === hoveredId;
      const inFocus = activeSet.has(n.id) || n.level === 0 || isHov;
      const alpha = !ok ? 0.13 : inFocus ? 1.0 : 0.65;
      const r = Math.max(4.5, n.radius * scale * (isAct ? 1.32 : isHov ? 1.18 : 1.0));
      p.drawR = r;

      ctx.save();
      ctx.globalAlpha = alpha;
      const glow = ctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r * 2.4);
      glow.addColorStop(0, isAct ? "rgba(253, 224, 71, 0.82)" : n.color + "AA");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      const sph = ctx.createRadialGradient(sx - r * 0.32, sy - r * 0.32, r * 0.1, sx, sy, r);
      sph.addColorStop(0, "#FFFFFF");
      sph.addColorStop(0.38, isAct ? "#FDE047" : n.color);
      sph.addColorStop(1, "#0B122A");
      ctx.fillStyle = sph;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isAct ? "#FFF3C4" : "rgba(255,255,255,0.52)";
      ctx.lineWidth = isAct ? 2.2 : 0.9;
      ctx.stroke();
      ctx.restore();
    });

    // Collision-aware label decluttering (priority: active > hovered > neighbor > root > pillar > prophet > lesson > passage > front z)
    const labelQueue = projected.slice().sort((a, b) => {
      const score = (p) => {
        if (p.n.id === activeId) return 1000;
        if (p.n.id === hoveredId) return 900;
        if (activeSet.has(p.n.id)) return 800;
        if (!p.ok) return -100;
        if (p.n.level === 0) return 700;
        if (p.n.level === 1) return 600;
        if (p.n.isProphet) return 440 - p.z * 0.12;
        if (p.n.level === 2) return 380 - p.z * 0.12;
        return 220 - p.z * 0.12;
      };
      return score(b) - score(a);
    });

    const placedBoxes = [];
    const safeBottom = h - 54;
    labelQueue.forEach((p) => {
      const { n, sx, sy, scale, ok, drawR } = p;
      const isAct = n.id === activeId;
      const isHov = n.id === hoveredId;
      const mustShow = isAct || isHov || n.level === 0;
      if (!ok && !mustShow) return;
      if (sx < -60 || sx > w + 60 || sy < -30 || sy > h + 30) return;

      const isProphet = !!n.isProphet || n.id === "p-prophets" || n.id === "quran";
      const label = lang === "ar" ? n.title_ar : n.title_en;
      const fontFamily = lang === "ar"
        ? (isProphet ? '"Amiri", "Reem Kufi", "Geeza Pro", serif' : '"Reem Kufi", "Geeza Pro", sans-serif')
        : 'Inter, "Geeza Pro", sans-serif';
      const fSize = lang === "ar" && isProphet
        ? Math.max(12, Math.min(20, Math.round(16 * scale)))
        : Math.max(9.5, Math.min(15.5, Math.round(12 * scale)));

      ctx.save();
      ctx.font = `${isAct || isProphet || n.level === 0 ? "700" : "600"} ${fSize}px ${fontFamily}`;
      const metrics = ctx.measureText(label);
      const showRef = !!(n.ref && (isAct || isHov || (zoom >= 1.35 && activeSet.has(n.id))));
      const lw = metrics.width + 10;
      const lh = fSize + (showRef ? 13 : 4);
      const lx = sx;
      const ly = sy + drawR + fSize + 3;
      const box = { x1: lx - lw / 2, y1: ly - fSize, x2: lx + lw / 2, y2: ly + (showRef ? 12 : 4) };

      if (!mustShow) {
        if (box.y2 > safeBottom) { ctx.restore(); return; }
        if (placedBoxes.some((b) => boxesOverlap(box, b, 5))) { ctx.restore(); return; }
      }
      placedBoxes.push(box);

      ctx.globalAlpha = mustShow ? 1 : (activeSet.has(n.id) ? 0.96 : 0.88);
      ctx.textAlign = "center";

      ctx.fillStyle = isAct ? "rgba(18, 12, 38, 0.86)" : "rgba(8, 11, 28, 0.62)";
      const rx = box.x1 + 2, ry = box.y1 - 1, rw = lw - 4, rh = lh;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(rx, ry, rw, rh, 6) : ctx.rect(rx, ry, rw, rh);
      ctx.fill();

      ctx.fillStyle = isAct ? "#FFE6A3" : (lang === "ar" && isProphet ? "#FDE68A" : "#EAF2FF");
      ctx.shadowColor = lang === "ar" && isProphet ? "rgba(245, 198, 92, 0.72)" : "rgba(0,0,0,0.85)";
      ctx.shadowBlur = lang === "ar" && isProphet ? 8 : 4;
      ctx.fillText(label, lx, ly);

      if (showRef) {
        ctx.font = `500 ${Math.max(9, Math.min(12, Math.round(10 * scale)))}px Inter, sans-serif`;
        ctx.fillStyle = "#8BE9FD";
        ctx.fillText(n.ref, lx, ly + 11);
      }
      ctx.restore();
    });

    requestAnimationFrame(draw);
  }

  function pickNode(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left, my = clientY - rect.top;
    for (let i = lastProjected.length - 1; i >= 0; i--) {
      const p = lastProjected[i];
      const hitR = Math.max(18, (p.drawR || p.n.radius * p.scale) * 1.45);
      if (Math.hypot(mx - p.sx, my - p.sy) <= hitR) return p.n.id;
    }
    return null;
  }

  function renderArabicWithHighlight(node) {
    const full = node.arabic || "";
    const hl = node.highlight || "";
    if (!hl || hl === full) return esc(full);
    const idx = full.indexOf(hl);
    if (idx === -1) return esc(full);
    return `${esc(full.slice(0, idx))}<mark class="ayah-hl">${esc(hl)}</mark>${esc(full.slice(idx + hl.length))}`;
  }

  function exportStickSpec(node) {
    const slug = node.id.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    const spec = {
      date: new Date().toISOString().slice(0, 10),
      slug: `quran-${slug}`,
      subject: `${node.title_en} (${node.ref})`,
      source_citation: `Quran ${node.ref} (${node.translation_src || "Saheeh International"}); ${(node.scholars || []).map((s) => s.name).join(", ")}`,
      en: { script: `${node.video_hook} In ${node.ref}: ${node.translation}`, hook_badge: node.title_en, reveal_badge: node.ref }
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(spec, null, 2)], { type: "application/json" }));
    a.download = `spec_${slug}.json`;
    a.click();
  }

  function copyText(text, btn) {
    const done = () => {
      if (!btn) return;
      const orig = btn.textContent;
      btn.textContent = lang === "ar" ? "تم النسخ ✓" : "Copied ✓";
      setTimeout(() => { btn.textContent = orig; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => done());
    } else {
      done();
    }
  }

  function tabsBarHtml() {
    return `<div class="drawer-tabs">
      <button id="tabInspect" class="btn ${drawerTab === "inspect" ? "active" : ""}">${lang === "ar" ? "تفاصيل" : "Inspect"}</button>
      <button id="tabRag" class="btn ${drawerTab === "rag" ? "active" : ""}">${lang === "ar" ? "ابحث في القصص" : "Search stories"}</button>
      <button id="tabQuran" class="btn ${drawerTab === "quran" ? "active" : ""}">${lang === "ar" ? "السور (١١٤)" : "Quran 114"}</button>
    </div>`;
  }

  function wireTabs(panel) {
    panel.querySelector("#tabInspect").onclick = () => { drawerTab = "inspect"; renderDrawer(); };
    panel.querySelector("#tabRag").onclick = () => { drawerTab = "rag"; renderDrawer(); };
    panel.querySelector("#tabQuran").onclick = () => { drawerTab = "quran"; renderDrawer(); };
  }

  async function renderQuranTab(panel) {
    panel.innerHTML = `${tabsBarHtml()}
      <div class="panel-card"><p style="margin:0; font-size:13px; color:#B8A6D9;">${lang === "ar" ? "جاري تحميل فهرس السور (١١٤)..." : "Loading 114 surahs index..."}</p></div>`;
    wireTabs(panel);

    const list = await ensureSurahsIndex();
    if (drawerTab !== "quran") return;

    if (!list) {
      panel.innerHTML = `${tabsBarHtml()}
        <div class="panel-card">
          <strong style="color:#FDE047; font-size:13px;">${lang === "ar" ? "ملاحظة تشغيل محلي (file://)" : "HTTP SERVER REQUIRED FOR LAZY LOADING"}</strong>
          <p style="font-size:12.5px; color:#DCE8FF; line-height:1.55; margin:8px 0;">
            ${lang === "ar"
              ? "يحظر المتصفح تحميل ملفات <code>data/surahs/*.json</code> مباشرة من <code>file://</code>. على Cloudflare Pages يعمل التصفح تلقائياً، أو محلياً شغّل:"
              : "Browsers block <code>fetch()</code> from <code>file://</code>. On Cloudflare Pages all 114 surahs (6,236 ayat) lazy-load automatically. Locally, run:"}
          </p>
          <pre style="margin:0; padding:8px 10px; border-radius:10px; background:rgba(0,0,0,0.4); font-size:11.5px; color:#8BE9FD; overflow-x:auto;">python3 -m http.server 8000</pre>
        </div>`;
      wireTabs(panel);
      return;
    }

    // If a specific surah is open, render its ayat lazily
    if (activeSurahNum) {
      panel.innerHTML = `${tabsBarHtml()}
        <div class="panel-card"><p style="margin:0; font-size:13px; color:#B8A6D9;">${lang === "ar" ? "جاري تحميل آيات السورة..." : `Loading Surah ${activeSurahNum}...`}</p></div>`;
      wireTabs(panel);
      let surahData;
      try {
        surahData = await loadSurah(activeSurahNum);
      } catch (err) {
        panel.innerHTML = `${tabsBarHtml()}<div class="panel-card"><p style="color:#F472B6;">Failed to load surah: ${esc(err.message)}</p><button id="backSurahsBtn" class="btn btn-sm">← All 114 Surahs</button></div>`;
        wireTabs(panel);
        panel.querySelector("#backSurahsBtn").onclick = () => { activeSurahNum = null; renderDrawer(); };
        return;
      }
      if (drawerTab !== "quran") return;

      const fText = normSearch(ayahFilter.trim());
      const fNum = /^\d+$/.test(ayahFilter.trim()) ? parseInt(ayahFilter.trim(), 10) : null;
      const filteredAyat = surahData.ayat.filter((a) => {
        if (fNum) return a.n === fNum;
        if (!fText) return true;
        return normSearch(a.ar).includes(fText) || normSearch(a.en).includes(fText);
      });
      const shown = filteredAyat.slice(0, 80);
      const cards = shown.map((a) => `
        <div class="ayah-card ${activeSurahFocusAyah === a.n ? "is-focus" : ""}" id="ayah-${a.n}">
          <div class="ayah-head">
            <span>${esc(surahData.name_en)} ${surahData.number}:${a.n}</span>
            <button class="btn btn-sm copy-ayah-btn" data-num="${a.n}">${lang === "ar" ? "نسخ الرابط" : "Link"}</button>
          </div>
          <div class="ayah-ar" lang="ar">${esc(a.ar)}</div>
          <p class="ayah-en">${esc(a.en)}</p>
        </div>`).join("");

      const moreNote = filteredAyat.length > shown.length
        ? `<p style="font-size:12px; color:#B8A6D9; text-align:center;">Showing first ${shown.length} of ${filteredAyat.length} matching ayat — enter an ayah number (e.g. 255) to jump directly.</p>`
        : "";

      panel.innerHTML = `${tabsBarHtml()}
        <div class="drawer-meta-row" style="margin-bottom:10px;">
          <button id="backSurahsBtn" class="btn btn-sm">${lang === "ar" ? "→ كل السور" : "← All 114"}</button>
          <span class="badge">${surahData.revelation} • ${surahData.ayah_count} Ayat</span>
        </div>
        <div class="panel-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div>
              <div style="font-size:17px; font-weight:700;">${surahData.number}. ${esc(surahData.name_en)}</div>
              <div style="font-size:12px; color:#B8A6D9;">${esc(surahData.meaning_en)}</div>
            </div>
            <div class="surah-header-ar" lang="ar">${esc(surahData.name_ar)}</div>
          </div>
          <form id="ayahFilterForm" style="display:flex; gap:6px; margin-top:10px;">
            <input id="ayahFilterInput" type="search" value="${esc(ayahFilter)}" placeholder="${lang === "ar" ? "رقم الآية أو كلمة..." : "Ayah # or keyword..."}" style="flex:1; width:auto; min-width:0;" />
            <button type="submit" class="btn btn-gold btn-sm">${lang === "ar" ? "تصفية" : "Go"}</button>
          </form>
          <div class="ayah-src"><span>${esc(surahData.translation_src)}</span><span>•</span><span>${esc(surahData.arabic_src)}</span></div>
        </div>
        <div>${surahData.has_basmala && surahData.basmala ? `<div class="panel-card basmala-header" style="text-align:center; font-family:'Amiri', serif; font-size:24px; color:#7A5200; padding:10px 14px;" lang="ar" dir="rtl">${esc(surahData.basmala)}</div>` : ""}${cards || `<p style="font-size:13px; color:#B8A6D9;">No matching ayah.</p>`}${moreNote}</div>`;
      wireTabs(panel);
      panel.querySelector("#backSurahsBtn").onclick = () => {
        activeSurahNum = null;
        activeSurahFocusAyah = null;
        ayahFilter = "";
        syncUrlHash(`#node=${encodeURIComponent(activeId)}`);
        renderDrawer();
      };
      panel.querySelector("#ayahFilterForm").onsubmit = (e) => {
        e.preventDefault();
        ayahFilter = panel.querySelector("#ayahFilterInput").value.trim();
        renderDrawer();
      };
      panel.querySelectorAll(".copy-ayah-btn").forEach((btn) => {
        btn.onclick = () => {
          const n = parseInt(btn.dataset.num, 10);
          syncUrlHash(`#surah=${surahData.number}&ayah=${n}`);
          copyText(window.location.href, btn);
        };
      });
      return;
    }

    // Otherwise render the 114-surah directory
    const q = normSearch(surahQuery.trim());
    const filtered = list.filter((s) => {
      if (surahRevFilter !== "all" && s.revelation !== surahRevFilter) return false;
      if (!q) return true;
      return (
        String(s.number) === q ||
        normSearch(s.name_en).includes(q) ||
        normSearch(s.meaning_en).includes(q) ||
        normSearch(s.name_ar).includes(q)
      );
    });
    const rows = filtered.map((s) => `
      <button type="button" class="surah-row" data-surah="${s.number}">
        <span class="surah-num">${s.number}</span>
        <span class="surah-meta">
          <div class="surah-en">${esc(s.name_en)}</div>
          <div class="surah-sub">${esc(s.meaning_en)} • ${s.revelation} • ${s.ayah_count} ayat</div>
        </span>
        <span class="surah-ar" lang="ar">${esc(s.name_ar.replace(/^سُورَةُ\s+/, ""))}</span>
      </button>`).join("");

    panel.innerHTML = `${tabsBarHtml()}
      <div class="panel-card">
        <strong style="font-size:12.5px; color:#FDE047;">${lang === "ar" ? "القرآن الكريم كاملاً (١١٤ سورة • ٦٢٣٦ آية)" : "FULL QURAN EXPLORER (114 SURAHS • 6,236 AYAT)"}</strong>
        <form id="surahSearchForm" style="display:flex; gap:6px; margin-top:8px;">
          <input id="surahSearchInput" type="search" value="${esc(surahQuery)}" placeholder="${lang === "ar" ? "ابحث باسم السورة أو رقمها..." : "Search surah name or # (1–114)..."}" style="flex:1; width:auto; min-width:0;" />
          <button type="submit" class="btn btn-gold btn-sm">${lang === "ar" ? "بحث" : "Find"}</button>
        </form>
        <div class="explorer-filters">
          <button type="button" class="btn btn-sm ${surahRevFilter === "all" ? "active" : ""}" data-rev="all">${lang === "ar" ? "الكل" : "All"} (${list.length})</button>
          <button type="button" class="btn btn-sm ${surahRevFilter === "Makkan" ? "active" : ""}" data-rev="Makkan">${lang === "ar" ? "مكية" : "Makkan"}</button>
          <button type="button" class="btn btn-sm ${surahRevFilter === "Madinan" ? "active" : ""}" data-rev="Madinan">${lang === "ar" ? "مدنية" : "Madinan"}</button>
        </div>
      </div>
      <div class="surah-list">${rows || `<p style="font-size:13px; color:#B8A6D9;">No matching surah.</p>`}</div>`;
    wireTabs(panel);
    panel.querySelector("#surahSearchForm").onsubmit = (e) => {
      e.preventDefault();
      surahQuery = panel.querySelector("#surahSearchInput").value.trim();
      renderDrawer();
    };
    panel.querySelectorAll("[data-rev]").forEach((b) => {
      b.onclick = () => { surahRevFilter = b.dataset.rev; renderDrawer(); };
    });
    panel.querySelectorAll("[data-surah]").forEach((b) => {
      b.onclick = () => openSurah(parseInt(b.dataset.surah, 10));
    });
  }

  function renderDrawer() {
    const panel = document.getElementById("drawer");
    if (drawerTab === "quran") {
      renderQuranTab(panel);
      return;
    }

    if (drawerTab === "rag") {
      const hits = rag.search(lastRagQuery, 5);
      const cards = hits.map((h) => `
        <button class="scholar-card" style="cursor:pointer; width:100%; text-align:start; font:inherit;" data-focus="${esc(h.passage.id)}">
          <div class="scholar-name">${esc(h.passage.ref)} • ${h.score}% match</div>
          <div style="font-weight:700; margin-bottom:3px;">${esc(lang === "ar" ? h.passage.title_ar : h.passage.title_en)}</div>
          <div style="font-size:12.5px; opacity:0.92;">"${esc(h.passage.translation)}"</div>
        </button>`).join("") || `<p style="font-size:13px; color:#9AB0D4;">${lang === "ar" ? "لا توجد نتيجة مطابقة — جرّب: الصبر، الشكر، الوالدين، يونس." : "No direct match — try: forgiveness, patience, charity, parents, Ibrahim, Musa."}</p>`;
      panel.innerHTML = `${tabsBarHtml()}
        <div class="panel-card">
          <strong style="font-size:13px; color:#FDE047;">${lang === "ar" ? "البحث في ٢٨ قصة قرآنية" : "SEARCH STORIES (28 PASSAGES)"}</strong>
          <p style="font-size:12px; color:#B8A6D9; margin:5px 0 10px;">${lang === "ar" ? "يبحث محلياً في ٢٨ آية محورية مرتبطة بالأنبياء الـ٢٥ فقط (وليس جميع آيات القرآن الـ٦٢٣٦). لتصفح جميع السور استخدم تبويب القرآن ١١٤." : "Searches only the 28 featured story passages linked to the 25 Prophets (not all 6,236 ayat). Use the Quran 114 tab to browse any surah."}</p>
          <form id="ragForm" style="display:flex; gap:6px;">
            <input id="ragQ" type="search" value="${esc(lastRagQuery)}" placeholder="${lang === "ar" ? "ابحث في القصص الـ٢٨..." : "Search 28 story passages..."}" style="flex:1; width:auto; min-width:0;" />
            <button type="submit" class="btn btn-gold">${lang === "ar" ? "ابحث" : "Ask"}</button>
          </form>
          <div style="margin-top:8px;">
            <button class="chip rag-preset" data-q="forgiveness">Forgiveness</button>
            <button class="chip rag-preset" data-q="charity 700">Charity</button>
            <button class="chip rag-preset" data-q="parents mercy">Parents</button>
            <button class="chip rag-preset" data-q="الشكر">الشكر</button>
            <button class="chip rag-preset" data-q="الصبر">الصبر</button>
          </div>
        </div>
        <div>${cards}</div>`;
      wireTabs(panel);
      panel.querySelector("#ragForm").onsubmit = (e) => {
        e.preventDefault();
        lastRagQuery = panel.querySelector("#ragQ").value.trim();
        renderDrawer();
      };
      panel.querySelectorAll(".rag-preset").forEach((b) => { b.onclick = () => { lastRagQuery = b.dataset.q; renderDrawer(); }; });
      panel.querySelectorAll("[data-focus]").forEach((c) => {
        c.onclick = () => focusNode(c.dataset.focus, { openTab: "inspect" });
      });
      return;
    }

    const node = nodeMap.get(activeId) || nodeMap.get("v-2-261");
    const connected = [...neighbors(node.id)].filter((id) => id !== node.id);
    const chips = connected.map((id) => {
      const tgt = nodeMap.get(id);
      return `<button class="chip" data-jump="${esc(id)}">${esc(lang === "ar" ? tgt.title_ar : tgt.title_en)}</button>`;
    }).join("");

    if (node.type === "passage") {
      const sch = (node.scholars || []).map((s) =>
        `<div class="scholar-card"><div class="scholar-name">${esc(s.name)}</div><div>${esc(s.note)}</div></div>`
      ).join("");
      panel.innerHTML = `${tabsBarHtml()}
        <div class="drawer-meta-row">
          <div class="badge">${esc(node.ref)} • ${esc(node.revelation)}</div>
          <div style="display:flex; gap:5px;">
            ${node.surah ? `<button id="openSurahBtn" class="btn btn-sm" title="Read full surah">${lang === "ar" ? "اقرأ السورة" : "Surah"}</button>` : ""}
            <button id="copyLinkBtn" class="btn btn-sm" title="Copy deep link">${lang === "ar" ? "نسخ الرابط" : "Copy link"}</button>
          </div>
        </div>
        <h2 style="margin:10px 0 8px; font-size:21px;">${esc(lang === "ar" ? node.title_ar : node.title_en)}</h2>
        <div class="panel-card">
          <div class="arabic-verse" lang="ar">${renderArabicWithHighlight(node)}</div>
          <p style="margin:10px 0 0; font-size:13.5px; color:#E4ECFF; line-height:1.58;">"${esc(node.translation)}"</p>
          <div class="ayah-src">
            <span>${esc(node.translation_src || "Saheeh International")}</span>
            <span>•</span>
            <span>${esc(node.arabic_src || "Tanzil quran-simple")}</span>
          </div>
        </div>
        <div class="panel-card">
          <strong style="font-size:12.5px; color:#38BDF8;">${lang === "ar" ? "ملاحظة للمتعلّم" : "LEARNER NOTE"}</strong>
          ${sch}
          <p class="scholar-disclaimer">${lang === "ar" ? "ملاحظات مبسّطة للمتعلّمين وليست اقتباسات أو إسنادات لكتب التفسير الكلاسيكية." : "Simplified learner notes — not attributed to or quoted from classical tafsir works unless a verified link is attached."}</p>
        </div>
        <div class="panel-card">
          <strong style="font-size:12.5px; color:#C084FC;">${lang === "ar" ? "السياق التاريخي" : "HISTORICAL CONTEXT"}</strong>
          <p style="margin:6px 0 0; font-size:13px; line-height:1.58; color:#DCE8FF;">${esc(lang === "ar" ? node.history_ar : node.history_en)}</p>
        </div>
        <div class="video-box">
          <div style="font-size:11px; font-weight:700; color:#FDE047;">${lang === "ar" ? "فكرة فيديو قصير" : "FUTURE SHORT VIDEO HOOK"}</div>
          <p style="margin:6px 0 10px; font-size:13px; line-height:1.45;">"${esc(node.video_hook)}"</p>
          <button id="exportSpecBtn" class="btn btn-gold" style="width:100%;">Export Animated-Sticks JSON Spec</button>
        </div>
        <div style="margin-top:12px;">
          <div style="font-size:11.5px; color:#B8A6D9; font-weight:600;">${lang === "ar" ? "عُقَد متصلة في الفضاء:" : "CONNECTED NODES"}</div>
          <div>${chips}</div>
        </div>`;
      panel.querySelector("#exportSpecBtn").onclick = () => exportStickSpec(node);
      const osBtn = panel.querySelector("#openSurahBtn");
      if (osBtn) osBtn.onclick = () => openSurah(node.surah, node.ayah);
    } else {
      panel.innerHTML = `${tabsBarHtml()}
        <div class="drawer-meta-row">
          <div class="badge">${node.prophetOrder ? `PROPHET #${node.prophetOrder} / 25` : `LEVEL ${node.level} • ${esc(node.type.toUpperCase())}`}</div>
          <button id="copyLinkBtn" class="btn btn-sm" title="Copy deep link">${lang === "ar" ? "نسخ الرابط" : "Copy link"}</button>
        </div>
        <h2 style="margin:10px 0 6px; font-size:22px;">${esc(lang === "ar" ? node.title_ar : node.title_en)}</h2>
        <p style="color:#B8A6D9; font-size:13.5px; line-height:1.55;">${esc(lang === "ar" ? node.sub_ar : node.sub_en)}</p>
        <div class="panel-card">
          <strong style="font-size:12.5px; color:#38BDF8;">${lang === "ar" ? "انتقل إلى العُقَد المتصلة:" : "JUMP TO CONNECTED STARS"}</strong>
          <div style="margin-top:8px;">${chips}</div>
        </div>
        <p style="font-size:12.5px; color:#B8A6D9; line-height:1.55;">${lang === "ar" ? "اضغط على أي عقدة <strong style=\"color:#F472B6;\">آية</strong> وردية في المدار السفلي لفتح الآية الكاملة، أو افتح تبويب <strong style=\"color:#FDE047;\">السور (١١٤)</strong> لتصفح جميع آيات القرآن الكريم (٦٢٣٦ آية)." : "Click any rose <strong style=\"color:#F472B6;\">Anchor Ayah</strong> on the lower orbit to open the verified full verse, or open the <strong style=\"color:#FDE047;\">Quran 114</strong> tab to browse all 114 surahs &amp; 6,236 ayat."}</p>`;
    }
    wireTabs(panel);
    panel.querySelector("#copyLinkBtn").onclick = (e) => {
      syncUrlHash(`#node=${encodeURIComponent(node.id)}`);
      copyText(window.location.href, e.currentTarget);
    };
    panel.querySelectorAll("[data-jump]").forEach((b) => {
      b.onclick = () => focusNode(b.dataset.jump, { openTab: "inspect" });
    });
  }

  function renderSearchDropdown() {
    if (!searchQuery) {
      searchResults.hidden = true;
      searchResults.innerHTML = "";
      return;
    }
    const hits = nodes3D.filter((n) => n.hay.includes(searchQuery)).slice(0, 8);
    if (!hits.length) {
      searchResults.innerHTML = `<div class="search-item"><span class="search-item-meta">${lang === "ar" ? "لا توجد نتائج" : "No matching nodes"}</span></div>`;
      searchResults.hidden = false;
      return;
    }
    searchResults.innerHTML = hits.map((n) => `
      <button type="button" class="search-item" role="option" data-pick="${esc(n.id)}">
        <span class="search-item-title">${esc(lang === "ar" ? n.title_ar : n.title_en)}</span>
        <span class="search-item-meta">${esc(n.ref ? `${n.ref} • ${n.type}` : n.prophetOrder ? `Prophet #${n.prophetOrder}/25` : n.type)}</span>
      </button>`).join("");
    searchResults.hidden = false;
    searchResults.querySelectorAll("[data-pick]").forEach((btn) => {
      btn.onclick = () => {
        focusNode(btn.dataset.pick, { openTab: "inspect" });
        searchResults.hidden = true;
      };
    });
  }

  // Pointer events: single-pointer orbit drag + two-pointer pinch-zoom
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    targetRotY = null;
    targetRotX = null;
    if (pointers.size === 1) {
      activePointerId = e.pointerId;
      dragDist = 0;
      lastSingle = { x: e.clientX, y: e.clientY };
      lastPinchDist = null;
    } else if (pointers.size === 2) {
      const pts = [...pointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      dragDist = 999;
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const pts = [...pointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist && dist > 10) setZoom(zoom * (dist / lastPinchDist));
        lastPinchDist = dist;
        return;
      }
      if (pointers.size === 1 && lastSingle) {
        const dx = e.clientX - lastSingle.x;
        const dy = e.clientY - lastSingle.y;
        dragDist += Math.hypot(dx, dy);
        rotY += dx * 0.006;
        rotX = Math.max(-1.05, Math.min(1.05, rotX + dy * 0.005));
        lastSingle = { x: e.clientX, y: e.clientY };
      }
    } else if (e.pointerType === "mouse") {
      hoveredId = pickNode(e.clientX, e.clientY);
      stage.style.cursor = hoveredId ? "pointer" : "grab";
    }
  });

  function endPointer(e) {
    if (!pointers.has(e.pointerId)) return;
    if (pointers.size === 1 && activePointerId === e.pointerId && dragDist < 8) {
      const hit = pickNode(e.clientX, e.clientY);
      if (hit) focusNode(hit, { openTab: "inspect" });
    }
    pointers.delete(e.pointerId);
    if (pointers.size === 1) {
      const [id, pt] = [...pointers.entries()][0];
      activePointerId = id;
      lastSingle = { x: pt.x, y: pt.y };
      lastPinchDist = null;
    } else if (pointers.size === 0) {
      activePointerId = null;
      lastSingle = null;
      lastPinchDist = null;
    }
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    setZoom(zoom * (e.deltaY < 0 ? 1.14 : 0.88));
  }, { passive: false });

  canvas.addEventListener("keydown", (e) => {
    if (e.key === "+" || e.key === "=") setZoom(zoom * 1.18);
    else if (e.key === "-") setZoom(zoom * 0.85);
    else if (e.key === "ArrowLeft") { targetRotY = null; rotY -= 0.12; }
    else if (e.key === "ArrowRight") { targetRotY = null; rotY += 0.12; }
    else if (e.key === "ArrowUp") { targetRotX = null; rotX = Math.max(-1.05, rotX - 0.08); }
    else if (e.key === "ArrowDown") { targetRotX = null; rotX = Math.min(1.05, rotX + 0.08); }
  });

  document.getElementById("zoomInBtn").onclick = () => setZoom(zoom * 1.28);
  document.getElementById("zoomOutBtn").onclick = () => setZoom(zoom * 0.78);
  document.getElementById("zoomResetBtn").onclick = () => {
    targetRotY = DEFAULT_ROT_Y;
    targetRotX = DEFAULT_ROT_X;
    setZoom(DEFAULT_ZOOM);
  };

  searchBox.oninput = (e) => {
    searchQuery = normSearch(e.target.value.trim());
    renderSearchDropdown();
  };
  searchBox.onkeydown = (e) => {
    if (e.key === "Enter" && searchQuery) {
      const first = nodes3D.find((n) => n.hay.includes(searchQuery));
      if (first) {
        focusNode(first.id, { openTab: "inspect" });
        searchResults.hidden = true;
      }
    } else if (e.key === "Escape") {
      searchBox.value = "";
      searchQuery = "";
      renderSearchDropdown();
    }
  };
  document.addEventListener("click", (e) => {
    if (!searchResults.contains(e.target) && e.target !== searchBox) searchResults.hidden = true;
  });

  document.querySelectorAll("[data-pillar]").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("[data-pillar]").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      pillarFilter = b.dataset.pillar;
    };
  });

  orbitBtn.onclick = () => setAutoOrbit(!autoOrbit);
  setAutoOrbit(autoOrbit);

  document.getElementById("langBtn").onclick = () => {
    lang = lang === "en" ? "ar" : "en";
    document.body.classList.toggle("rtl", lang === "ar");
    document.documentElement.lang = lang;
    document.getElementById("langBtn").textContent = lang === "ar" ? "EN" : "العربية";
    searchBox.placeholder = lang === "ar" ? "ابحث عن نبي أو آية..." : "Search prophet, ayah...";
    renderDrawer();
    if (searchQuery) renderSearchDropdown();
  };

  window.addEventListener("hashchange", () => {
    readInitialHash();
    renderDrawer();
  });
  window.addEventListener("resize", resize);

  readInitialHash();
  setZoom(DEFAULT_ZOOM);
  resize();
  renderDrawer();
  requestAnimationFrame(draw);
})();
