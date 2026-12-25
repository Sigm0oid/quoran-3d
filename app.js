(function () {
  const G = window.QURAN_GRAPH;
  const rag = new window.QuranRAGEngine(G);
  const canvas = document.getElementById("spaceCanvas");
  const ctx = canvas.getContext("2d");
  const stage = document.getElementById("stage");

  let lang = "en";
  let activeId = "v-2-261";
  let drawerTab = "inspect";
  let lastRagQuery = "forgiveness";
  let hoveredId = null;
  let searchQuery = "";
  let pillarFilter = "all";
  let autoOrbit = true;

  let rotY = 0.35;
  let rotX = -0.18;
  let zoom = 1.05;
  let dragging = false;
  let lastX = 0, lastY = 0, dragDist = 0;

  const stars = Array.from({ length: 240 }, () => ({
    x: (Math.random() - 0.5) * 2.2,
    y: (Math.random() - 0.5) * 2.2,
    r: Math.random() * 1.5 + 0.4,
    phase: Math.random() * Math.PI * 2,
  }));

  // Wide orbital radii for 12 Prophets + lessons + passages
  const nodes3D = G.nodes.map((n, idx) => {
    let x = 0, y = 0, z = 0, color = "#38BDF8", radius = 14;
    if (n.level === 0) {
      x = 0; y = -230; z = 0; color = "#FDE047"; radius = 26;
    } else if (n.level === 1) {
      const a = (n.col - 0.16) * Math.PI * 2.15 + 0.4;
      x = Math.cos(a) * 230; z = Math.sin(a) * 165; y = -105;
      color = "#38BDF8"; radius = 18;
    } else if (n.level === 2) {
      const level2 = G.nodes.filter((k) => k.level === 2);
      const li = level2.indexOf(n);
      const a = (li / level2.length) * Math.PI * 2;
      x = Math.cos(a) * 390; z = Math.sin(a) * 290; y = 30 + (li % 2 ? -24 : 24);
      color = n.isProphet ? "#FDE047" : "#C084FC"; radius = n.isProphet ? 14 : 13;
    } else {
      const level3 = G.nodes.filter((k) => k.level === 3);
      const li = level3.indexOf(n);
      const a = (li / level3.length) * Math.PI * 2;
      x = Math.cos(a) * 355; z = Math.sin(a) * 265; y = 195 + (li % 2 ? 22 : -16);
      color = "#F472B6"; radius = 12;
    }
    return { ...n, x, y, z, color, radius, idx };
  });
  const nodeMap = new Map(nodes3D.map((n) => [n.id, n]));

  function neighbors(id) {
    const s = new Set([id]);
    G.edges.forEach((e) => {
      if (e.from === id) s.add(e.to);
      if (e.to === id) s.add(e.from);
    });
    return s;
  }

  function matchesFilter(n) {
    if (searchQuery) {
      const hay = `${n.title_en} ${n.title_ar} ${n.sub_en || ""} ${n.ref || ""} ${n.translation || ""}`.toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    if (pillarFilter === "all" || n.level === 0 || n.id === pillarFilter) return true;
    const h1 = neighbors(pillarFilter);
    if (h1.has(n.id)) return true;
    for (const mid of h1) {
      if (mid !== "quran" && neighbors(mid).has(n.id)) return true;
    }
    return false;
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
    // True multiplicative zoom so users can zoom deeply into every Prophet & Passage!
    const scale = baseScale * zoom;
    return { sx: w / 2 + x1 * scale, sy: h / 2 + y2 * scale, scale, z: z2 };
  }

  let lastProjected = [];
  function draw(t) {
    const rect = stage.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    if (autoOrbit && !dragging) rotY += 0.0022;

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
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.0014 + s.phase));
      ctx.fillStyle = `rgba(210, 230, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc((px + w * 4) % w, py, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Islamic Night Sky motifs: Crescent moon + 8-point Rub el Hizb + subtle dome horizon
    ctx.save();
    ctx.translate(w * 0.5, h * 0.48);
    ctx.rotate(t * 0.00008);
    ctx.strokeStyle = "rgba(247, 200, 106, 0.075)";
    ctx.lineWidth = 1.5;
    const gs = Math.min(w, h) * 0.36;
    ctx.strokeRect(-gs / 2, -gs / 2, gs, gs);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-gs / 2, -gs / 2, gs, gs);
    ctx.restore();

    // Glowing golden crescent moon + companion star
    ctx.save();
    const mx = w - 108, my = 86, mr = 34;
    const moonGlow = ctx.createRadialGradient(mx, my, 8, mx, my, mr * 2.8);
    moonGlow.addColorStop(0, "rgba(247, 200, 106, 0.44)");
    moonGlow.addColorStop(1, "rgba(247, 200, 106, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath(); ctx.arc(mx, my, mr * 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FBE3A1";
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0B132B";
    ctx.beginPath(); ctx.arc(mx + 12, my - 7, mr * 0.88, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFE8A3";
    ctx.font = "18px serif";
    ctx.fillText("✦", mx - 46, my - 10);
    ctx.restore();

    // Subtle mosque dome & minaret horizon silhouette
    ctx.save();
    ctx.fillStyle = "rgba(4, 8, 22, 0.72)";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h - 22);
    ctx.lineTo(w * 0.14, h - 22);
    ctx.lineTo(w * 0.14, h - 88);
    ctx.lineTo(w * 0.155, h - 104);
    ctx.lineTo(w * 0.17, h - 88);
    ctx.lineTo(w * 0.17, h - 22);
    ctx.lineTo(w * 0.23, h - 22);
    ctx.quadraticCurveTo(w * 0.30, h - 92, w * 0.37, h - 22);
    ctx.lineTo(w * 0.41, h - 22);
    ctx.quadraticCurveTo(w * 0.44, h - 52, w * 0.47, h - 22);
    ctx.lineTo(w, h - 22);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const activeSet = neighbors(activeId);
    const projected = nodes3D.map((n) => ({ n, ...project(n.x, n.y, n.z, w, h), ok: matchesFilter(n) }));
    const projMap = new Map(projected.map((p) => [p.n.id, p]));
    lastProjected = projected;

    [-85, 45, 180].forEach((ry, idx) => {
      ctx.strokeStyle = "rgba(120, 170, 255, 0.09)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const rad = [215, 290, 245][idx];
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const pt = project(Math.cos(a) * rad, ry, Math.sin(a) * (rad * 0.72), w, h);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.stroke();
    });

    G.edges.forEach((e) => {
      const a = projMap.get(e.from), b = projMap.get(e.to);
      if (!a || !b) return;
      const isAct = e.from === activeId || e.to === activeId;
      ctx.save();
      if (isAct) {
        ctx.strokeStyle = e.kind === "cross" ? "rgba(247, 200, 106, 0.92)" : "rgba(72, 229, 255, 0.92)";
        ctx.lineWidth = 2.6;
        ctx.shadowColor = e.kind === "cross" ? "#F7C86A" : "#48E5FF";
        ctx.shadowBlur = 12;
      } else {
        ctx.strokeStyle = a.ok && b.ok ? "rgba(155, 195, 255, 0.22)" : "rgba(155, 195, 255, 0.06)";
        ctx.lineWidth = e.kind === "cross" ? 1 : 1.3;
      }
      if (e.kind === "cross" && !isAct) ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();
      ctx.restore();
    });

    projected.sort((a, b) => b.z - a.z);
    projected.forEach((p) => {
      const { n, sx, sy, scale, ok } = p;
      const isAct = n.id === activeId;
      const isHov = n.id === hoveredId;
      const inFocus = activeSet.has(n.id) || n.level === 0 || isHov;
      const alpha = !ok ? 0.16 : inFocus ? 1.0 : 0.62;
      const r = n.radius * scale * (isAct ? 1.28 : isHov ? 1.16 : 1.0);

      ctx.save();
      ctx.globalAlpha = alpha;
      const glow = ctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r * 2.5);
      glow.addColorStop(0, isAct ? "rgba(247, 200, 106, 0.78)" : n.color + "AA");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 2.5, 0, Math.PI * 2);
      ctx.fill();

      const sph = ctx.createRadialGradient(sx - r * 0.32, sy - r * 0.32, r * 0.1, sx, sy, r);
      sph.addColorStop(0, "#FFFFFF");
      sph.addColorStop(0.38, isAct ? "#F7C86A" : n.color);
      sph.addColorStop(1, "#0B122A");
      ctx.fillStyle = sph;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isAct ? "#FFF3C4" : "rgba(255,255,255,0.55)";
      ctx.lineWidth = isAct ? 2.2 : 1;
      ctx.stroke();

      // Label — use Arabic calligraphy font (Amiri / Reem Kufi) for Arabic mode, especially Prophets!
      const isProphet = !!n.isProphet || n.id === "p-prophets" || n.id === "quran";
      const label = lang === "ar" ? n.title_ar : n.title_en;
      const fontFamily = lang === "ar"
        ? (isProphet ? '"Amiri", "Reem Kufi", "Geeza Pro", serif' : '"Reem Kufi", "Geeza Pro", sans-serif')
        : 'Inter, "Geeza Pro", sans-serif';
      const fSize = lang === "ar" && isProphet
        ? Math.max(13, Math.round(16 * scale))
        : Math.max(10, Math.round(12.5 * scale));
      ctx.font = `${isAct || isProphet || n.level === 0 ? "700" : "600"} ${fSize}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.fillStyle = isAct ? "#FFE6A3" : (lang === "ar" && isProphet ? "#FDE68A" : "#EAF2FF");
      ctx.shadowColor = lang === "ar" && isProphet ? "rgba(245, 198, 92, 0.72)" : "rgba(0,0,0,0.9)";
      ctx.shadowBlur = lang === "ar" && isProphet ? 10 : 6;
      ctx.fillText(label, sx, sy + r + 17 * scale);
      if (n.ref && (isAct || isHov || scale > 0.78)) {
        ctx.font = `500 ${Math.max(9, Math.round(10 * scale))}px Inter, sans-serif`;
        ctx.fillStyle = "#8BE9FD";
        ctx.fillText(n.ref, sx, sy + r + 28 * scale);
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
      if (Math.hypot(mx - p.sx, my - p.sy) <= Math.max(16, p.n.radius * p.scale * 1.35)) return p.n.id;
    }
    return null;
  }

  function exportStickSpec(node) {
    const slug = node.id.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    const spec = {
      date: new Date().toISOString().slice(0, 10),
      slug: `quran-${slug}`,
      subject: `${node.title_en} (${node.ref})`,
      source_citation: `Quran ${node.ref}; ${node.scholars.map((s) => s.name).join(", ")}`,
      en: { script: `${node.video_hook} In ${node.ref}: ${node.translation}`, hook_badge: node.title_en, reveal_badge: node.ref }
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(spec, null, 2)], { type: "application/json" }));
    a.download = `spec_${slug}.json`;
    a.click();
  }

  function renderDrawer() {
    const node = nodeMap.get(activeId);
    const panel = document.getElementById("drawer");
    const tabsBar = `<div style="display:flex; gap:8px; margin-bottom:12px;">
      <button id="tabInspect" class="btn ${drawerTab === "inspect" ? "active" : ""}" style="flex:1;">${lang === "ar" ? "تفاصيل العقدة" : "Inspect Node"}</button>
      <button id="tabRag" class="btn ${drawerTab === "rag" ? "active" : ""}" style="flex:1;">${lang === "ar" ? "اسأل القرآن (RAG)" : "Ask Quran RAG"}</button>
    </div>`;

    if (drawerTab === "rag") {
      const hits = rag.search(lastRagQuery, 4);
      const cards = hits.map((h) => `
        <div class="scholar-card" style="cursor:pointer;" data-focus="${h.passage.id}">
          <div class="scholar-name">${h.passage.ref} • ${h.score}% match</div>
          <div style="font-weight:700; margin-bottom:3px;">${lang === "ar" ? h.passage.title_ar : h.passage.title_en}</div>
          <div style="font-size:12.5px; opacity:0.9;">"${h.passage.translation}"</div>
        </div>`).join("") || `<p style="font-size:13px; color:#9AB0D4;">No direct match — try: forgiveness, patience, charity, parents, Ibrahim, Musa.</p>`;
      panel.innerHTML = `${tabsBar}
        <div class="panel-card">
          <strong style="font-size:13px; color:#F7C86A;">${lang === "ar" ? "بحث دلالي محلي (دون إنترنت)" : "OFFLINE QURAN RAG SEARCH"}</strong>
          <p style="font-size:12px; color:#9AB0D4; margin:5px 0 10px;">Powered by local TF-IDF + cosine similarity over verified verses, tafsir &amp; historical context.</p>
          <div style="display:flex; gap:6px;">
            <input id="ragQ" type="search" value="${lastRagQuery}" placeholder="Ask about a lesson or prophet..." style="flex:1; width:auto;" />
            <button id="ragGo" class="btn btn-gold">${lang === "ar" ? "ابحث" : "Ask"}</button>
          </div>
          <div style="margin-top:8px;">
            <button class="chip rag-preset" data-q="forgiveness">Forgiveness</button>
            <button class="chip rag-preset" data-q="charity 700">Charity</button>
            <button class="chip rag-preset" data-q="parents mercy">Parents</button>
            <button class="chip rag-preset" data-q="الشكر">الشكر</button>
          </div>
        </div>
        <div>${cards}</div>`;
      panel.querySelector("#tabInspect").onclick = () => { drawerTab = "inspect"; renderDrawer(); };
      panel.querySelector("#tabRag").onclick = () => { drawerTab = "rag"; renderDrawer(); };
      panel.querySelector("#ragGo").onclick = () => { lastRagQuery = panel.querySelector("#ragQ").value.trim(); renderDrawer(); };
      panel.querySelectorAll(".rag-preset").forEach((b) => { b.onclick = () => { lastRagQuery = b.dataset.q; renderDrawer(); }; });
      panel.querySelectorAll("[data-focus]").forEach((c) => {
        c.onclick = () => { activeId = c.dataset.focus; drawerTab = "inspect"; renderDrawer(); };
      });
      return;
    }

    const connected = [...neighbors(activeId)].filter((id) => id !== activeId);
    const chips = connected.map((id) => {
      const tgt = nodeMap.get(id);
      return `<button class="chip" data-jump="${id}">${lang === "ar" ? tgt.title_ar : tgt.title_en}</button>`;
    }).join("");

    if (node.type === "passage") {
      const sch = node.scholars.map((s) =>
        `<div class="scholar-card"><div class="scholar-name">${s.name}</div><div>${s.note}</div></div>`
      ).join("");
      panel.innerHTML = `${tabsBar}
        <div class="badge">${node.ref} • ${node.revelation}</div>
        <h2 style="margin:10px 0 8px; font-size:21px;">${lang === "ar" ? node.title_ar : node.title_en}</h2>
        <div class="panel-card">
          <div class="arabic-verse">${node.arabic}</div>
          <p style="margin:10px 0 0; font-size:13.5px; color:#C9DAFF; line-height:1.55;">"${node.translation}"</p>
        </div>
        <div class="panel-card">
          <strong style="font-size:13px; color:#48E5FF;">${lang === "ar" ? "تفسير العلماء" : "SCHOLAR EXPLANATIONS (TAFSIR)"}</strong>
          ${sch}
        </div>
        <div class="panel-card">
          <strong style="font-size:13px; color:#A78BFA;">${lang === "ar" ? "السياق التاريخي" : "HISTORICAL CONTEXT"}</strong>
          <p style="margin:6px 0 0; font-size:13px; line-height:1.55; color:#DCE8FF;">${lang === "ar" ? node.history_ar : node.history_en}</p>
        </div>
        <div class="video-box">
          <div style="font-size:11px; font-weight:700; color:#F7C86A;">FUTURE YOUTUBE VIDEO HOOK</div>
          <p style="margin:6px 0 10px; font-size:13px; line-height:1.45;">"${node.video_hook}"</p>
          <button id="exportSpecBtn" class="btn btn-gold" style="width:100%;">Export Animated-Sticks JSON Spec</button>
        </div>
        <div style="margin-top:12px;">
          <div style="font-size:11.5px; color:#9AB0D4; font-weight:600;">${lang === "ar" ? "عُقَد متصلة في الفضاء:" : "CONNECTED NODES"}</div>
          <div>${chips}</div>
        </div>`;
      document.getElementById("exportSpecBtn").onclick = () => exportStickSpec(node);
    } else {
      panel.innerHTML = `${tabsBar}
        <div class="badge">LEVEL ${node.level} • ${node.type.toUpperCase()}</div>
        <h2 style="margin:10px 0 6px; font-size:22px;">${lang === "ar" ? node.title_ar : node.title_en}</h2>
        <p style="color:#9AB0D4; font-size:13.5px; line-height:1.5;">${lang === "ar" ? node.sub_ar : node.sub_en}</p>
        <div class="panel-card">
          <strong style="font-size:12.5px; color:#48E5FF;">${lang === "ar" ? "انتقل إلى العُقَد المتصلة:" : "JUMP TO CONNECTED STARS"}</strong>
          <div style="margin-top:8px;">${chips}</div>
        </div>
        <p style="font-size:12.5px; color:#9AB0D4; line-height:1.5;">Click any emerald <strong style="color:#34D399;">Passage</strong> node on the lower orbit to open the Arabic ayah, scholar tafsir, historical context, and video spec exporter.</p>`;
    }
    panel.querySelector("#tabInspect").onclick = () => { drawerTab = "inspect"; renderDrawer(); };
    panel.querySelector("#tabRag").onclick = () => { drawerTab = "rag"; renderDrawer(); };
    panel.querySelectorAll("[data-jump]").forEach((b) => {
      b.onclick = () => { activeId = b.dataset.jump; renderDrawer(); };
    });
  }

  canvas.addEventListener("pointerdown", (e) => { dragging = true; dragDist = 0; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener("pointermove", (e) => {
    if (dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      dragDist += Math.hypot(dx, dy);
      rotY += dx * 0.006;
      rotX = Math.max(-1.05, Math.min(1.05, rotX + dy * 0.005));
      lastX = e.clientX; lastY = e.clientY;
    } else {
      hoveredId = pickNode(e.clientX, e.clientY);
      stage.style.cursor = hoveredId ? "pointer" : "grab";
    }
  });
  window.addEventListener("pointerup", (e) => {
    if (dragging && dragDist < 6) {
      const hit = pickNode(e.clientX, e.clientY);
      if (hit) { activeId = hit; renderDrawer(); }
    }
    dragging = false;
  });
  function setZoom(next) {
    zoom = Math.max(0.35, Math.min(5.5, next));
    const zl = document.getElementById("zoomLabel");
    if (zl) zl.textContent = `${Math.round(zoom * 100)}%`;
  }
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.14 : 0.88;
    setZoom(zoom * factor);
  }, { passive: false });
  document.getElementById("zoomInBtn").onclick = () => setZoom(zoom * 1.28);
  document.getElementById("zoomOutBtn").onclick = () => setZoom(zoom * 0.78);
  document.getElementById("zoomResetBtn").onclick = () => { rotY = 0.35; rotX = -0.18; setZoom(0.95); };

  document.getElementById("searchBox").oninput = (e) => { searchQuery = e.target.value.trim().toLowerCase(); };
  document.querySelectorAll("[data-pillar]").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("[data-pillar]").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      pillarFilter = b.dataset.pillar;
    };
  });
  document.getElementById("orbitBtn").onclick = (e) => {
    autoOrbit = !autoOrbit;
    e.target.classList.toggle("active", autoOrbit);
  };
  document.getElementById("langBtn").onclick = () => {
    lang = lang === "en" ? "ar" : "en";
    document.body.classList.toggle("rtl", lang === "ar");
    document.getElementById("langBtn").textContent = lang === "ar" ? "EN" : "العربية";
    renderDrawer();
  };

  window.addEventListener("resize", resize);
  resize();
  renderDrawer();
  requestAnimationFrame(draw);
})();
