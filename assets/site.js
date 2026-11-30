// 卯點 Dawnlit — 星空、流星、滑鼠互動、捲動淡入
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 導覽列捲動後換底色
  const nav = document.querySelector(".nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 捲動淡入
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("in"));
  }

  // 內頁頁首的靜態星點
  document.querySelectorAll("svg.stars").forEach((svg) => {
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.innerHTML = Array.from({ length: 46 }, (_, i) =>
      `<circle cx="${(i * 37 + 11) % 100}" cy="${(i * 53 + 7) % 55}" r="${0.12 + (i % 3) * 0.1}" fill="#FBF4EC" opacity="${0.25 + (i % 5) * 0.13}"/>`).join("");
  });

  // ===== 首頁星空 =====
  const sky = document.getElementById("starfield");
  if (!sky) return;
  const hero = sky.parentElement;
  const ctx = sky.getContext("2d");
  let w = 0, h = 0, dpr = 1, stars = [], meteors = [], sparks = [];
  let nextMeteor = 0, visible = true, last = 0;
  const pointer = { x: -9999, y: -9999, active: false };
  const par = { x: 0, y: 0, tx: 0, ty: 0 };   // 視差位移

  function makeStars() {
    const n = Math.min(380, Math.round((w * h) / 2600));
    stars = Array.from({ length: n }, () => {
      const y = Math.pow(Math.random(), 1.6) * h * 0.9;   // 越往上越多
      return {
        x: Math.random() * w, y,
        r: Math.random() < 0.9 ? Math.random() * 0.6 + 0.3 : Math.random() * 0.5 + 0.9,  // 大部分很小
        z: Math.random() * 0.8 + 0.2,                       // 深度：越大越近、視差越明顯
        tw: Math.random() * 0.03 + 0.008,                   // 閃爍速度
        ph: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.18                          // 少數帶一點暖色
      };
    });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = hero.getBoundingClientRect();
    const oldW = w, oldH = h;
    w = r.width; h = r.height;
    if (!w || !h) return;
    sky.width = Math.round(w * dpr); sky.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 手機捲動時網址列伸縮只會改變高度：保留原本的星星，等比例調整位置
    if (stars.length && Math.abs(w - oldW) < 2 && oldH) {
      const k = h / oldH;
      stars.forEach((s) => { s.y *= k; });
    } else {
      makeStars();
    }
  }

  function spawnMeteor() {
    const fromRight = Math.random() < 0.7;
    const angle = (fromRight ? 200 : 340) * Math.PI / 180 + (Math.random() - 0.5) * 0.25;
    const speed = Math.random() * 5 + 9;
    meteors.push({
      x: fromRight ? w * (0.45 + Math.random() * 0.55) : w * Math.random() * 0.5,
      y: Math.random() * h * 0.35,
      vx: Math.cos(angle) * speed * (fromRight ? 1 : 1), vy: Math.abs(Math.sin(angle)) * speed,
      len: Math.random() * 90 + 80, life: 1
    });
  }

  function frame(t) {
    if (!visible) { requestAnimationFrame(frame); return; }
    const dt = Math.min(50, t - (last || t)); last = t;
    ctx.clearRect(0, 0, w, h);

    // 滑鼠視差，緩緩跟上
    par.x += (par.tx - par.x) * 0.05;
    par.y += (par.ty - par.y) * 0.05;

    // 星星
    const near = [];
    for (const s of stars) {
      s.ph += s.tw * (reduce ? 0.5 : 1) * dt / 16;   // 閃爍是亮度變化，減少動態時放慢但保留
      const x = s.x - par.x * s.z * 18;
      const y = s.y - par.y * s.z * 12;
      const fade = Math.max(0, 1 - y / (h * 0.92));          // 靠近地平線變淡
      let a = (0.45 + Math.sin(s.ph) * 0.4) * fade;
      let r = s.r;
      if (pointer.active) {
        const d = Math.hypot(x - pointer.x, y - pointer.y);
        if (d < 130) { const k = 1 - d / 130; a = Math.min(1, a + k * 0.7); r += k * 0.8; if (d < 110) near.push([x, y, k]); }
      }
      if (a <= 0.02) continue;
      ctx.fillStyle = s.warm ? `rgba(255,222,170,${a})` : `rgba(251,244,236,${a})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      if (r > 1) {   // 亮一點的星加一圈微光
        ctx.fillStyle = `rgba(255,236,200,${a * 0.15})`;
        ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 滑鼠附近的星星連成小星座
    if (near.length) {
      near.sort((p, q) => q[2] - p[2]);
      ctx.lineWidth = 0.6;
      for (const [x, y, k] of near.slice(0, 7)) {
        ctx.strokeStyle = `rgba(246,196,83,${k * 0.35})`;
        ctx.beginPath(); ctx.moveTo(pointer.x, pointer.y); ctx.lineTo(x, y); ctx.stroke();
      }
    }

    // 滑鼠拖出的小光點
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.life -= 0.022;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(246,196,83,${p.life * 0.8})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2); ctx.fill();
    }

    // 流星：每隔幾秒隨機劃過
    {
      // 流星：手機開了「減少動態效果」也會出現，只是間隔拉長
      if (t > nextMeteor) { spawnMeteor(); nextMeteor = t + (reduce ? 6000 + Math.random() * 6000 : 2500 + Math.random() * 4500); }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * dt / 16; m.y += m.vy * dt / 16; m.life -= 0.012 * dt / 16;
        if (m.life <= 0 || m.x < -200 || m.x > w + 200 || m.y > h * 0.8) { meteors.splice(i, 1); continue; }
        const sp = Math.hypot(m.vx, m.vy);
        const tx = m.x - (m.vx / sp) * m.len, ty = m.y - (m.vy / sp) * m.len;
        const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
        g.addColorStop(0, `rgba(255,246,225,${m.life})`);
        g.addColorStop(1, "rgba(255,246,225,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = `rgba(255,250,235,${m.life})`;
        ctx.beginPath(); ctx.arc(m.x, m.y, 1.3, 0, Math.PI * 2); ctx.fill();
      }
    }

    requestAnimationFrame(frame);
  }

  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (!reduce && pointer.active && Math.random() < 0.5) {
      sparks.push({ x, y, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, r: Math.random() * 1.2 + 0.6, life: 1 });
    }
    pointer.x = x; pointer.y = y; pointer.active = true;
    if (!reduce) { par.tx = (x / w - 0.5); par.ty = (y / h - 0.5); }
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { pointer.active = false; par.tx = par.ty = 0; });
  hero.addEventListener("touchend", () => { pointer.active = false; });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(hero);
  }
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);
})();
