// Вступ: ті самі 48 фігур з плиток УВС живуть у трьох сценах без склейок.
// 1) вільно пливуть і втікають від пальця → 2) стають пліч-о-пліч → 3) складаються в серце.
// Тло міняється серцем, яке росте з точки дотику. Форми лише з оригінальних плиток.
window.UVS_INTRO = (T, calm, done) => {
  const B = [60, 80, 245], L = [99, 148, 242], Y = [253, 218, 36], K = [0, 0, 0], W = [255, 255, 255];
  const rgb = c => `rgb(${c.map(Math.round)})`;
  const HEART = new Path2D("M477.995 176.74C477.995 215.745 457.568 256.609 422.281 291.901L254.536 459.068H242.156L74.4062 291.901C37.8854 255.99 18.6979 215.745 18.6979 176.12C18.6979 108.641 67.5989 59.1042 134.448 59.1042C168.495 59.1042 192.016 70.8698 226.062 104.922L248.344 127.214L270.63 104.302C299.724 73.9636 330.672 59.1042 364.099 59.1042C429.094 59.1042 477.995 109.875 477.995 176.74Z");
  const SC = [ { bg: B, ink: W, pal: [Y, L, W, Y] }, { bg: Y, ink: K, pal: [B, K, W, L] }, { bg: L, ink: K, pal: [Y, Y, Y, Y] } ];
  const SEC = [6.5, 10, 0];
  const $ = id => document.getElementById(id);
  const root = $("intro"), cv = $("cv"), g = cv.getContext("2d"), bars = [...root.querySelectorAll(".bars b")];
  let area = 300, w, h, d, raf, i = -1, t0 = 0, last = performance.now(), bg = SC[0].bg, wipe = null, held = false, ptr = null, heartAt = 0, over = false, spent = 0;

  function size() { d = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; aim(); }
  const N = 48, KIND = ["quarter", "circle", "half", "tri", "petal", "square"];
  const R = k => { const x = Math.sin(k * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
  const P = Array.from({ length: N }, (_, k) => ({ k, kind: KIND[k % 6], x: R(k) * innerWidth, y: -60 - R(k + 50) * 500, vx: 0, vy: 0, r: R(k + 9) * 6.28, s: 0, c: SC[0].pal[k % 4].slice(), tx: 0, ty: 0, tr: 0, ts: 30 }));
  const inHeart = (x, y) => { const a = x * x + y * y - 1; return a * a * a - x * x * y * y * y <= 0; };
  const pts = []; for (let y = 1.15; y >= -1; y -= .235) for (let x = -1.14; x <= 1.15; x += .285) if (inHeart(x, y)) pts.push([x, y]);

  function aim() {
    const n = Math.max(0, i);
    area = Math.max(130, root.querySelector(".txt").getBoundingClientRect().top - 66);
    const top = area;
    P.forEach((p, k) => {
      if (n === 0) { p.tx = (.08 + .84 * R(k + 3)) * w; p.ty = 46 + R(k + 77) * top; p.tr = R(k + 5) * 6.28; p.ts = 22 + R(k + 31) * Math.min(52, w * .13); }
      else if (n === 1) { const cols = 8, rows = 6, s = Math.min((w - 36) / cols, top / rows), x0 = (w - s * cols) / 2; p.tx = x0 + (k % cols + .5) * s; p.ty = 54 + (Math.floor(k / cols) + .5) * s; p.tr = Math.round(R(k + 5) * 3) * Math.PI / 2; p.ts = s; }
      else { const q = pts[k % pts.length], s = Math.min(w * .36, top * .42); p.tx = w / 2 + q[0] * s; p.ty = 50 + top / 2 - (q[1] - .08) * s; p.tr = Math.round(R(k + 5) * 3) * Math.PI / 2; p.ts = s * .34; }
    });
  }
  function shape(p) {
    const s = p.s; g.fillStyle = rgb(p.c); g.beginPath();
    if (p.kind === "circle") g.arc(0, 0, s / 2, 0, 7);
    else if (p.kind === "quarter") { g.moveTo(-s / 2, -s / 2); g.arc(-s / 2, -s / 2, s, 0, Math.PI / 2); }
    else if (p.kind === "half") g.arc(0, 0, s / 2, 0, Math.PI);
    else if (p.kind === "tri") { g.moveTo(-s / 2, -s / 2); g.lineTo(s / 2, s / 2); g.lineTo(-s / 2, s / 2); }
    else if (p.kind === "petal") { g.moveTo(-s / 2, -s / 2); g.quadraticCurveTo(s / 2, -s / 2, s / 2, s / 2); g.quadraticCurveTo(-s / 2, s / 2, -s / 2, -s / 2); }
    else g.rect(-s / 2, -s / 2, s, s);
    g.closePath(); g.fill();
  }
  function text() {
    const s = SC[i]; root.style.color = rgb(s.ink);
    $("sT").replaceChildren(...T.stories[i][0].split("|").map(t => Object.assign(document.createElement("span"), { textContent: t })));
    $("sP").textContent = T.stories[i][1];
    $("skip").textContent = T.skip; $("skip").style.visibility = i === 2 ? "hidden" : "";
    $("next").textContent = i === 2 ? T.start : T.next;
    bars.forEach((b, k) => b.style.width = k < i || i === 2 ? "100%" : "0");
  }
  function go(n, x = w / 2, y = h / 2) {
    if (n >= SC.length) return end();
    i = n; spent = 0; t0 = performance.now();
    if (n === 0 || calm) bg = SC[n].bg; else wipe = { from: bg, to: SC[n].bg, x, y, t: performance.now() };
    text(); aim(); heartAt = performance.now();
  }
  function end() {
    if (over) return; over = true;
    cancelAnimationFrame(raf); removeEventListener("resize", size);
    const out = () => { root.hidden = true; root.getAnimations().forEach(a => a.cancel()); done(); };
    if (calm) return out();
    root.animate([{ clipPath: "circle(120% at 50% 45%)" }, { clipPath: "circle(0% at 50% 45%)" }], { duration: 520, easing: "cubic-bezier(.6,0,.3,1)", fill: "forwards" }).onfinish = out;
  }
  function frame(now) {
    const dt = Math.max(0, Math.min(.033, (now - last) / 1000)); last = now;
    if (!held && !document.hidden) spent += dt;
    if (SEC[i] && !calm) { bars[i].style.width = Math.min(100, spent / SEC[i] * 100) + "%"; if (spent >= SEC[i]) go(i + 1); }
    const t = now / 1000, beat = i === 2 ? 1 + .05 * Math.max(0, Math.sin(t * 3.4)) ** 3 : 1, cx = w / 2, cy = 50 + area / 2;
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = rgb(bg); g.fillRect(0, 0, w, h);
    if (wipe) {
      const q = Math.min(1, (now - wipe.t) / 900), e = q * q * (3 - 2 * q), s = e * Math.hypot(w, h) / 120;
      g.save(); g.translate(wipe.x, wipe.y); g.scale(s, s); g.translate(-248, -240); g.fillStyle = rgb(wipe.to); g.fill(HEART); g.restore();
      if (q >= 1) { bg = wipe.to; wipe = null; }
    }
    const hq = i === 2 ? (calm ? 1 : Math.min(1, Math.max(0, (now - heartAt - 1100) / 700))) : 0, he = hq * hq * (3 - 2 * hq);
    for (const p of P) {
      let X = p.tx, Y0 = p.ty, rot = p.tr;
      if (!calm) {
        if (i === 0) { X += Math.sin(t * .6 + p.k) * 16; Y0 += Math.cos(t * .5 + p.k * 1.7) * 16; rot += Math.sin(t * .3 + p.k) * .7; }
        if (i === 1) Y0 += Math.sin(t * 2.2 - (p.k % 8) * .55) * 5;         // рух передається від сусіда до сусіда
        if (i === 2) { X = cx + (X - cx) * beat; Y0 = cy + (Y0 - cy) * beat; }
      }
      if (calm) { p.x = X; p.y = Y0; p.r = rot; p.s = p.ts; p.c = SC[i].pal[p.k % 4].slice(); }
      else {
        if (ptr) { const dx = p.x - ptr.x, dy = p.y - ptr.y, m = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - m / 120); p.vx += dx / m * f * 5200 * dt; p.vy += dy / m * f * 5200 * dt; }
        const k = i === 0 ? 14 : 46, damp = Math.exp(-(i === 0 ? 4.2 : 8) * dt);
        p.vx = (p.vx + (X - p.x) * k * dt) * damp; p.vy = (p.vy + (Y0 - p.y) * k * dt) * damp;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.r += (rot - p.r) * Math.min(1, dt * 4); p.s += (p.ts - p.s) * Math.min(1, dt * 5);
        const to = SC[i].pal[p.k % 4]; for (let j = 0; j < 3; j++) p.c[j] += (to[j] - p.c[j]) * Math.min(1, dt * 4.5);
      }
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1 - he, 1 - he); shape(p); g.restore();
    }
    if (i === 2) {   // усі фігури стають одним серцем
      const q = hq, e = he;
      const size = Math.min(w * .84, area * .98) * beat / 460 * (.72 + .28 * e);
      if (q > 0) { g.save(); g.globalAlpha = e; g.translate(cx, cy); g.scale(size, size); g.translate(-248, -259); g.fillStyle = rgb(Y); g.fill(HEART); g.restore(); }
    }
    if (!over) raf = requestAnimationFrame(frame);
  }
  cv.onpointerdown = e => { held = true; ptr = { x: e.clientX, y: e.clientY, x0: e.clientX, t: performance.now() }; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (ptr) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved = ptr.moved || Math.abs(e.clientX - ptr.x0) > 12; } };
  cv.onpointerup = e => { if (ptr && !ptr.moved && performance.now() - ptr.t < 300) { e.clientX < w * .25 ? go(Math.max(0, i - 1), e.clientX, e.clientY) : i < 2 && go(i + 1, e.clientX, e.clientY); } held = false; ptr = null; };
  cv.onpointercancel = () => { held = false; ptr = null; };
  $("next").onclick = e => go(i + 1, e.clientX || w * .8, e.clientY || h * .9);
  $("skip").onclick = end;
  root.hidden = false; addEventListener("resize", size); i = 0; size(); go(0); root.tabIndex = -1; root.style.outline = "none"; root.focus({ preventScroll: true }); document.fonts && document.fonts.ready.then(() => over || aim());
  raf = requestAnimationFrame(frame);
};
