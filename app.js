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
  const DEFAULT_ROT_Y = 0.35;
  const DEFAULT_ROT_X = -0.18;
  const DEFAULT_ZOOM = 1.0;

  let lang = "en";
  let activeId = "v-2-261";
  let drawerTab = "inspect";
  let lastRagQuery = "forgiveness";
  let hoveredId = null;
  let searchQuery = "";
  let pillarFilter = "all";
  let autoOrbit = !reducedMotion;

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

  const stars = Array.from({ length: 220 }, () => ({
    x: (Math.random() - 0.5) * 2.2,
    y: (Math.random() - 0.5) * 2.2,
    r: Math.random() * 1.45 + 0.35,
    phase: Math.random() * Math.PI * 2,
  }));

  // Cache level arrays once instead of filtering on every node
  const level2Nodes = G.nodes.filter((k) => k.level === 2);
  const level3Nodes = G.nodes.filter((k) => k.level === 3);

  // Orbital radii for 12 Prophets + lessons + passages
  const nodes3D = G.nodes.map((n, idx) => {
    let x = 0, y = 0, z = 0, color = "#38BDF8", radius = 14;
    if (n.level === 0) {
      x = 0; y = -225; z = 0; color = "#FDE047"; radius = 24;
    } else if (n.level === 1) {
      const a = (n.col - 0.16) * Math.PI * 2.15 + 0.4;
      x = Math.cos(a) * 225; z = Math.sin(a) * 165; y = -102;
      color = "#38BDF8"; radius = 17;
    } else if (n.level === 2) {
      const li = level2Nodes.indexOf(n);
      const a = (li / level2Nodes.length) * Math.PI * 2;
      x = Math.cos(a) * 385; z = Math.sin(a) * 290; y = 28 + (li % 2 ? -24 : 24);
      color = n.isProphet ? "#FDE047" : "#C084FC"; radius = n.isProphet ? 14 : 13;
    } else {
      const li = level3Nodes.indexOf(n);
      const a = (li / level3Nodes.length) * Math.PI * 2;
      x = Math.cos(a) * 365; z = Math.sin(a) * 275; y = 192 + (li % 2 ? 24 : -18);
      color = "#F472B6"; radius = 12;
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

  // Deep link support: #node=<id> or ?node=<id>
  function readInitialNode() {
    try {
      const hash = window.location.hash || "";
      const hm = hash.match(/node=([^&]+)/);
      if (hm && nodeMap.has(decodeURIComponent(hm[1]))) return decodeURIComponent(hm[1]);
      const qp = new URLSearchParams(window.location.search).get("node");
      if (qp && nodeMap.has(qp)) return qp;
    } catch (_) {}
    return "v-2-261";
  }

  function syncUrl(id) {
    try {
      const nextHash = `#node=${encodeURIComponent(id)}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${nextHash}`);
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
    syncUrl(id);
    if (opts.animate !== false && n.level > 0) {
      // Bring selected node smoothly to the front (z < 0, x ≈ 0)
      targetRotY = -Math.atan2(n.x, -n.z);
      targetRotX = Math.max(-0.55, Math.min(0.45, n.level === 3 ? -0.22 : n.level === 1 ? -0.05 : -0.14));
      if (autoOrbit && opts.pauseOrbit !== false) setAutoOrbit(false);
    }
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
    const fov = 720;
    const baseScale = fov / Math.max(120, fov + z2 + 340);
    // Responsive fit so mobile & narrow screens see the full constellation comfortably
    const fit = Math.min(1, w / 920);
    const scale = baseScale * zoom * (0.58 + 0.42 * fit);
    return { sx: w / 2 + x1 * scale, sy: h / 2 + y2 * scale, scale, z: z2 };
  }

  function shortestAngleDelta(from, to) {
    let d = (to - from) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function boxesOverlap(a, b, pad = 4) {
    return !(
      a.x2 + pad < b.x1 ||
      b.x2 + pad < a.x1 ||
      a.y2 + pad < b.y1 ||
      b.y2 + pad < a.y1
    );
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
      rotY += 0.0020;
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
    const gs = Math.min(w, h) * 0.36;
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

    // Subtle mosque dome & minaret horizon silhouette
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

    // Orbital rings
    [-102, 28, 192].forEach((ry, idx) => {
      ctx.strokeStyle = "rgba(120, 170, 255, 0.09)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const rad = [225, 385, 365][idx];
      const zrad = [165, 290, 275][idx];
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const pt = project(Math.cos(a) * rad, ry, Math.sin(a) * zrad, w, h);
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
        ctx.strokeStyle = a.ok && b.ok ? "rgba(155, 195, 255, 0.20)" : "rgba(155, 195, 255, 0.05)";
        ctx.lineWidth = e.kind === "cross" ? 1 : 1.2;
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
      const alpha = !ok ? 0.14 : inFocus ? 1.0 : 0.68;
      const r = Math.max(5, n.radius * scale * (isAct ? 1.3 : isHov ? 1.18 : 1.0));
      p.drawR = r;
      p.alpha = alpha;

      ctx.save();
      ctx.globalAlpha = alpha;
      const glow = ctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r * 2.5);
      glow.addColorStop(0, isAct ? "rgba(253, 224, 71, 0.80)" : n.color + "AA");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 2.5, 0, Math.PI * 2);
      ctx.fill();

      const sph = ctx.createRadialGradient(sx - r * 0.32, sy - r * 0.32, r * 0.1, sx, sy, r);
      sph.addColorStop(0, "#FFFFFF");
      sph.addColorStop(0.38, isAct ? "#FDE047" : n.color);
      sph.addColorStop(1, "#0B122A");
      ctx.fillStyle = sph;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isAct ? "#FFF3C4" : "rgba(255,255,255,0.55)";
      ctx.lineWidth = isAct ? 2.2 : 1;
      ctx.stroke();
      ctx.restore();
    });

    // Collision-aware label pass (priority: active > hovered > neighbor > root > pillar > prophet > topic > passage > front z)
    const labelQueue = projected.slice().sort((a, b) => {
      const score = (p) => {
        if (p.n.id === activeId) return 1000;
        if (p.n.id === hoveredId) return 900;
        if (activeSet.has(p.n.id)) return 800;
        if (!p.ok) return -100;
        if (p.n.level === 0) return 700;
        if (p.n.level === 1) return 600;
        if (p.n.isProphet) return 420 - p.z * 0.1;
        if (p.n.level === 2) return 380 - p.z * 0.1;
        return 250 - p.z * 0.1;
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
        : Math.max(10, Math.min(16, Math.round(12.2 * scale)));

      ctx.save();
      ctx.font = `${isAct || isProphet || n.level === 0 ? "700" : "600"} ${fSize}px ${fontFamily}`;
      const metrics = ctx.measureText(label);
      const showRef = !!(n.ref && (isAct || isHov || (zoom >= 1.25 && activeSet.has(n.id))));
      const lw = metrics.width + 10;
      const lh = fSize + (showRef ? 13 : 4);
      const lx = sx;
      const ly = sy + drawR + fSize + 3;
      const box = { x1: lx - lw / 2, y1: ly - fSize, x2: lx + lw / 2, y2: ly + (showRef ? 12 : 4) };

      if (!mustShow) {
        if (box.y2 > safeBottom && !isAct) { ctx.restore(); return; }
        if (placedBoxes.some((b) => boxesOverlap(box, b, 5))) { ctx.restore(); return; }
      }
      placedBoxes.push(box);

      ctx.globalAlpha = mustShow ? 1 : (activeSet.has(n.id) ? 0.96 : 0.88);
      ctx.textAlign = "center";

      // Subtle pill backing for legibility over glowing rings/stars
      ctx.fillStyle = isAct ? "rgba(18, 12, 38, 0.84)" : "rgba(8, 11, 28, 0.62)";
      const rx = box.x1 + 2, ry = box.y1 - 1, rw = lw - 4, rh = lh;
      const cr = 6;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(rx, ry, rw, rh, cr) : ctx.rect(rx, ry, rw, rh);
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
      const hitR = Math.max(20, (p.drawR || p.n.radius * p.scale) * 1.45);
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

  function copyShareLink(btn) {
    syncUrl(activeId);
    const url = window.location.href;
    const done = () => {
      const orig = btn.textContent;
      btn.textContent = lang === "ar" ? "تم النسخ ✓" : "Copied ✓";
      setTimeout(() => { btn.textContent = orig; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(() => done());
    } else {
      done();
    }
  }

  function renderDrawer() {
    const node = nodeMap.get(activeId) || nodeMap.get("v-2-261");
    const panel = document.getElementById("drawer");
    const tabsBar = `<div class="drawer-tabs">
      <button id="tabInspect" class="btn ${drawerTab === "inspect" ? "active" : ""}">${lang === "ar" ? "تفاصيل العقدة" : "Inspect Node"}</button>
      <button id="tabRag" class="btn ${drawerTab === "rag" ? "active" : ""}">${lang === "ar" ? "اسأل القرآن (RAG)" : "Ask Quran RAG"}</button>
    </div>`;

    if (drawerTab === "rag") {
      const hits = rag.search(lastRagQuery, 5);
      const cards = hits.map((h) => `
        <button class="scholar-card" style="cursor:pointer; width:100%; text-align:start; font:inherit;" data-focus="${esc(h.passage.id)}">
          <div class="scholar-name">${esc(h.passage.ref)} • ${h.score}% match</div>
          <div style="font-weight:700; margin-bottom:3px;">${esc(lang === "ar" ? h.passage.title_ar : h.passage.title_en)}</div>
          <div style="font-size:12.5px; opacity:0.92;">"${esc(h.passage.translation)}"</div>
        </button>`).join("") || `<p style="font-size:13px; color:#9AB0D4;">${lang === "ar" ? "لا توجد نتيجة مطابقة — جرّب: الصبر، الشكر، الوالدين، يونس." : "No direct match — try: forgiveness, patience, charity, parents, Ibrahim, Musa."}</p>`;
      panel.innerHTML = `${tabsBar}
        <div class="panel-card">
          <strong style="font-size:13px; color:#FDE047;">${lang === "ar" ? "بحث دلالي محلي (دون إنترنت)" : "OFFLINE QURAN RAG SEARCH"}</strong>
          <p style="font-size:12px; color:#B8A6D9; margin:5px 0 10px;">${lang === "ar" ? "بحث محلي عبر TF-IDF وتشابه جيب التمام داخل الآيات والتفسير الموثّق." : "Client-side TF-IDF + cosine similarity over verified verses, tafsir summaries &amp; historical context."}</p>
          <form id="ragForm" style="display:flex; gap:6px;">
            <input id="ragQ" type="search" value="${esc(lastRagQuery)}" placeholder="${lang === "ar" ? "اسأل عن نبي أو درس..." : "Ask about a lesson or prophet..."}" style="flex:1; width:auto; min-width:0;" />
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
      panel.querySelector("#tabInspect").onclick = () => { drawerTab = "inspect"; renderDrawer(); };
      panel.querySelector("#tabRag").onclick = () => { drawerTab = "rag"; renderDrawer(); };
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

    const connected = [...neighbors(node.id)].filter((id) => id !== node.id);
    const chips = connected.map((id) => {
      const tgt = nodeMap.get(id);
      return `<button class="chip" data-jump="${esc(id)}">${esc(lang === "ar" ? tgt.title_ar : tgt.title_en)}</button>`;
    }).join("");

    if (node.type === "passage") {
      const sch = (node.scholars || []).map((s) =>
        `<div class="scholar-card"><div class="scholar-name">${esc(s.name)}</div><div>${esc(s.note)}</div></div>`
      ).join("");
      panel.innerHTML = `${tabsBar}
        <div class="drawer-meta-row">
          <div class="badge">${esc(node.ref)} • ${esc(node.revelation)}</div>
          <button id="copyLinkBtn" class="btn btn-sm" title="Copy deep link">${lang === "ar" ? "نسخ الرابط" : "Copy link"}</button>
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
          <strong style="font-size:12.5px; color:#38BDF8;">${lang === "ar" ? "ملخص تفسير العلماء" : "SCHOLAR TAFSIR SUMMARY"}</strong>
          ${sch}
          <p class="scholar-disclaimer">${lang === "ar" ? "ملخصات مبسّطة للأطفال وليست اقتباساً حرفياً من كتب التفسير." : "Simplified paraphrases for learners (cf. = compare); not verbatim scholar quotations."}</p>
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
    } else {
      panel.innerHTML = `${tabsBar}
        <div class="drawer-meta-row">
          <div class="badge">LEVEL ${node.level} • ${esc(node.type.toUpperCase())}</div>
          <button id="copyLinkBtn" class="btn btn-sm" title="Copy deep link">${lang === "ar" ? "نسخ الرابط" : "Copy link"}</button>
        </div>
        <h2 style="margin:10px 0 6px; font-size:22px;">${esc(lang === "ar" ? node.title_ar : node.title_en)}</h2>
        <p style="color:#B8A6D9; font-size:13.5px; line-height:1.55;">${esc(lang === "ar" ? node.sub_ar : node.sub_en)}</p>
        <div class="panel-card">
          <strong style="font-size:12.5px; color:#38BDF8;">${lang === "ar" ? "انتقل إلى العُقَد المتصلة:" : "JUMP TO CONNECTED STARS"}</strong>
          <div style="margin-top:8px;">${chips}</div>
        </div>
        <p style="font-size:12.5px; color:#B8A6D9; line-height:1.55;">${lang === "ar" ? "اضغط على أي عقدة <strong style=\"color:#F472B6;\">آية</strong> وردية في المدار السفلي لفتح الآية الكاملة، ملخص التفسير، السياق التاريخي، وتصدير ملف الفيديو." : "Click any rose <strong style=\"color:#F472B6;\">Passage</strong> node on the lower orbit to open the full verified Arabic ayah, tafsir summary, historical context, and video spec exporter."}</p>`;
    }
    panel.querySelector("#tabInspect").onclick = () => { drawerTab = "inspect"; renderDrawer(); };
    panel.querySelector("#tabRag").onclick = () => { drawerTab = "rag"; renderDrawer(); };
    panel.querySelector("#copyLinkBtn").onclick = (e) => copyShareLink(e.currentTarget);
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
    const hits = nodes3D.filter((n) => n.hay.includes(searchQuery)).slice(0, 6);
    if (!hits.length) {
      searchResults.innerHTML = `<div class="search-item"><span class="search-item-meta">${lang === "ar" ? "لا توجد نتائج" : "No matching nodes"}</span></div>`;
      searchResults.hidden = false;
      return;
    }
    searchResults.innerHTML = hits.map((n) => `
      <button type="button" class="search-item" role="option" data-pick="${esc(n.id)}">
        <span class="search-item-title">${esc(lang === "ar" ? n.title_ar : n.title_en)}</span>
        <span class="search-item-meta">${esc(n.ref ? `${n.ref} • ${n.type}` : n.type)}</span>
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
      dragDist = 999; // prevent tap-pick after pinch
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const pts = [...pointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist && dist > 10) {
          setZoom(zoom * (dist / lastPinchDist));
        }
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
    const factor = e.deltaY < 0 ? 1.14 : 0.88;
    setZoom(zoom * factor);
  }, { passive: false });

  canvas.addEventListener("keydown", (e) => {
    if (e.key === "+" || e.key === "=") { setZoom(zoom * 1.18); }
    else if (e.key === "-") { setZoom(zoom * 0.85); }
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
    if (!searchResults.contains(e.target) && e.target !== searchBox) {
      searchResults.hidden = true;
    }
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
    searchBox.placeholder = lang === "ar" ? "ابحث عن نبي أو درس أو آية..." : "Search prophet, lesson, ayah...";
    renderDrawer();
    if (searchQuery) renderSearchDropdown();
  };

  window.addEventListener("hashchange", () => {
    const id = readInitialNode();
    if (id !== activeId) focusNode(id, { openTab: "inspect" });
  });
  window.addEventListener("resize", resize);

  activeId = readInitialNode();
  setZoom(DEFAULT_ZOOM);
  resize();
  renderDrawer();
  requestAnimationFrame(draw);
})();
