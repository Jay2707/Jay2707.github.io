/* The painting engine: brushes, bristles, lettering, floods and the picture. */
{
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const css = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
  const frame = () => new Promise(requestAnimationFrame);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const mix = (a, b, t) => a + (b - a) * t;
  let run = 0; // bumped by "Paint it all again", so older jobs stop

  /* ---- brushes ---- */
  const SMALL = `<svg viewBox="0 0 18 92"><path d="M9 91C4 84 3 76 4 68h10c1 8 0 16-5 23z" fill="var(--wet)"/><path d="M4 68h10v-6H4z" fill="var(--wet)" opacity=".75"/><path d="M4 48h10v16H4z" fill="#c9ccd2"/><path d="M4 48h3v16H4z" fill="#fff" opacity=".7"/><path d="M4 53h10M4 59h10" stroke="#8d9199"/><path d="M5 48c-1-12-1-30 4-47 5 17 5 35 4 47z" fill="#b5793f"/><path d="M6 47C5 34 6 18 9 4c-1 14-1 30-1 43z" fill="#dba468"/></svg>`;
  const WIDE = `<svg viewBox="0 0 96 150"><path d="M4 92h88v44l-6 9-7-6-8 8-9-7-9 8-8-7-9 7-8-8-9 6-8-6-9 5-8-9z" fill="var(--wet)"/><path d="M2 70h92v26H2z" fill="#c9ccd2"/><path d="M2 70h92v7H2z" fill="#fff" opacity=".6"/><path d="M10 70c4-14 24-12 28-26l3-38c1-7 13-7 14 0l3 38c4 14 24 12 28 26z" fill="#b5793f"/><path d="M18 70c4-10 20-10 25-24l3-38c-3 20-1 44 0 62z" fill="#dba468"/></svg>`;
  class Brush {
    constructor(wide, x, y) {
      this.el = document.createElement("div");
      this.el.className = wide ? "brush wide" : "brush";
      this.el.innerHTML = wide ? WIDE : SMALL;
      this.el.setAttribute("aria-hidden", "true");
      this.x = x; this.y = y; this.lean = 14; this.size = 1;
      document.body.append(this.el);
      this.put(x, y);
    }
    dip(colour) { this.el.style.setProperty("--wet", colour); }
    put(x, y, lift = 0) {
      const lean = Math.max(-34, Math.min(44, 16 + (x - this.x) * 1.6));
      this.lean = mix(this.lean, lean, 0.16);
      this.x = x; this.y = y;
      this.el.style.transform = `translate(${x}px,${y - lift}px) rotate(${this.lean}deg) scale(${this.size})`;
    }
    async fly(x, y, id, ms) {
      const x0 = this.x, y0 = this.y, far = Math.hypot(x - x0, y - y0);
      const T = ms ?? Math.min(620, 70 + far * 0.9), t0 = performance.now();
      for (let t = 0; t < 1 && id === run;) {
        await frame();
        t = Math.min(1, (performance.now() - t0) / T);
        const e = t * t * (3 - 2 * t);
        this.put(mix(x0, x, e), mix(y0, y, e), Math.sin(Math.PI * t) * Math.min(60, far * 0.2));
      }
    }
    async leave() {
      const id = run;
      await this.fly(this.x + 70, this.y + 160, id, 500);
      this.el.remove();
    }
  }

  /* ---- one stroke of bristles, drawn a little further on each step ---- */
  const soften = (pts) => pts.length < 3 ? pts : [pts[0], ...pts.slice(1).flatMap((b, i) => [0.25, 0.75].map((t) => [mix(pts[i][0], b[0], t), mix(pts[i][1], b[1], t)])), pts.at(-1)];
  function stroke(ctx, pts, width, colour, grain = 1) {
    pts = soften(soften(pts));
    const n = Math.max(5, Math.min(34, Math.round(width / 3.2)));
    const hairs = Array.from({ length: n }, (_, i) => ({
      o: ((i + 0.5) / n - 0.5) * width,
      lag: Math.random() * width * 0.32,
      dry: Math.random() < 0.3 * grain ? 0.3 + Math.random() * 0.5 : 1, // where this hair starts to run out of paint
      f: 0.012 + Math.random() * 0.03, p: Math.random() * 9,
      a: 1 - Math.random() * 0.22 * grain,
      x: null, y: null, d: 0,
    }));
    const at = [0];
    for (let i = 1; i < pts.length; i++) at[i] = at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const total = at.at(-1) || 1;
    const point = (s) => {
      s = Math.max(0, Math.min(total, s));
      let i = 1;
      while (i < at.length - 1 && at[i] < s) i++;
      const [a, b] = [pts[i - 1], pts[i] ?? pts[i - 1]], t = (s - at[i - 1]) / (at[i] - at[i - 1] || 1);
      return [mix(a[0], b[0], t), mix(a[1], b[1], t), Math.atan2(b[1] - a[1], b[0] - a[0])];
    };
    const step = Math.max(2, width * 0.09);
    return {
      total,
      to(s) {
        ctx.save();
        ctx.strokeStyle = colour;
        ctx.lineCap = "round";
        ctx.lineWidth = (width / n) * 1.75;
        for (const h of hairs) {
          const end = Math.max(0, s >= total ? total : s - h.lag);
          if (end <= h.d && h.x !== null) continue;
          ctx.globalAlpha = h.a;
          ctx.beginPath();
          let down = false;
          for (let d = h.d; ; d = Math.min(end, d + step)) {
            const [px, py, r] = point(d);
            const x = px - Math.sin(r) * h.o, y = py + Math.cos(r) * h.o;
            const skip = d / total > h.dry && Math.sin(d * h.f + h.p) + Math.sin(d * h.f * 2.7) > 0.75;
            if (!down) ctx.moveTo(h.x ?? x, h.y ?? y), (down = true);
            skip ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            h.x = x; h.y = y;
            if (d >= end) break;
          }
          h.d = end;
          ctx.stroke();
        }
        ctx.restore();
        return point(s);
      },
    };
  }
  async function pull(brush, line, speed, id, toPage) {
    let s = 0, last = performance.now();
    while (s < line.total && id === run) {
      await frame();
      const now = performance.now();
      s = Math.min(line.total, s + (Math.min(50, now - last) / 1000) * speed);
      last = now;
      const [x, y] = line.to(s);
      brush?.put(...toPage(x, y));
    }
  }

  /* ---- lettering ---- */
  const heads = [...document.querySelectorAll("[data-paint]")];
  for (const h of heads) {
    h.setAttribute("aria-label", h.textContent.trim().replace(/\s+/g, " "));
    if (h.tagName !== "H1" && h.tagName !== "H2") continue;
    const cut = (node) => {
      for (const kid of [...node.childNodes]) {
        if (kid.nodeType !== 3) { cut(kid); continue; }
        const out = document.createDocumentFragment();
        for (const part of kid.data.split(/(\s+)/)) {
          if (!part.trim()) { out.append(part); continue; }
          const w = document.createElement("span");
          w.className = "w";
          w.setAttribute("aria-hidden", "true");
          for (const c of part) {
            const s = document.createElement("span");
            s.className = "c";
            s.textContent = c;
            w.append(s);
          }
          out.append(w);
        }
        kid.replaceWith(out);
      }
    };
    cut(h);
  }
  const settle = (h) => {
    h.querySelectorAll(".c").forEach((c) => c.classList.add("on"));
    h.querySelectorAll("canvas").forEach((c) => c.remove());
  };

  async function letter(h) {
    const id = run, letters = [...h.querySelectorAll(".c")];
    h.dataset.done = 1;
    if (still.matches) return settle(h);
    await document.fonts.ready;
    const box = h.getBoundingClientRect(), fs = parseFloat(getComputedStyle(h).fontSize);
    const pad = fs * 0.3, dpr = Math.min(2, devicePixelRatio || 1);
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
    canvas.width = (box.width + pad * 2) * dpr;
    canvas.height = (box.height + pad * 2) * dpr;
    Object.assign(canvas.style, { left: -pad + "px", top: -pad + "px", width: box.width + pad * 2 + "px", height: box.height + pad * 2 + "px" });
    h.append(canvas);
    ctx.font = `${fs}px "Dela Gothic One"`;
    const rise = ctx.measureText("H").fontBoundingBoxAscent, k = fs / LETTERS.upem;
    const colour = getComputedStyle(h).color;
    const spots = letters.map((el) => {
      const r = el.getBoundingClientRect();
      return { el, g: LETTERS.g[el.textContent], x: r.left - box.left + pad, y: r.top - box.top + pad + rise };
    });
    const count = Math.min(+h.dataset.paint, innerWidth < 700 ? 2 : 9);
    const speed = fs * (+h.dataset.speed || 13);
    const share = Math.ceil(spots.length / count);
    const page = (px, py) => [box.left + scrollX - pad + px, box.top + scrollY - pad + py];

    await Promise.all(Array.from({ length: count }, async (_, b) => {
      const mine = spots.slice(b * share, (b + 1) * share);
      if (!mine.length) return;
      const [sx, sy] = page(mine[0].x + fs, mine[0].y + fs * 0.8);
      const brush = new Brush(false, sx + b * 40, sy + 120);
      brush.size = Math.max(0.55, Math.min(1.5, fs / 110));
      brush.dip(colour);
      for (const { el, g, x, y } of mine) {
        if (id !== run) break;
        if (!g) { el.classList.add("on"); continue; }
        const shape = new Path2D(g.d);
        const inside = (draw) => {
          ctx.save();
          ctx.setTransform(k * dpr, 0, 0, k * dpr, x * dpr, y * dpr);
          ctx.clip(shape);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          draw();
          ctx.restore();
        };
        for (const [w, ...flat] of g.s) {
          const pts = [];
          for (let i = 0; i < flat.length; i += 2) pts.push([x + flat[i] * k, y + flat[i + 1] * k]);
          await brush.fly(...page(...pts[0]), id);
          const line = stroke(ctx, pts, w * k, colour);
          const clipped = { total: line.total, to(s) { let p; inside(() => (p = line.to(s))); return p; } };
          await pull(brush, clipped, speed, id, page);
        }
        // the wet paint settles into the clean letter
        (async () => {
          for (let i = 0; i < 9 && id === run; i++) {
            await frame();
            ctx.save();
            ctx.setTransform(k * dpr, 0, 0, k * dpr, x * dpr, y * dpr);
            ctx.globalAlpha = 0.24;
            ctx.fillStyle = colour;
            ctx.fill(shape);
            ctx.restore();
          }
          if (id === run) el.classList.add("on");
        })();
      }
      brush.leave();
    }));
    await wait(260);
    if (id === run) settle(h);
  }

  /* ---- a section flooded with one colour ---- */
  async function flood(el) {
    const id = run, colour = css(document.documentElement, el.dataset.flood);
    el.dataset.done = 1;
    const dry = () => {
      el.style.background = colour;
      el.classList.add("wet");
      el.querySelector(":scope>canvas")?.remove();
    };
    if (still.matches) return dry();
    const W = el.clientWidth, H = el.clientHeight, top = el.getBoundingClientRect().top + scrollY;
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
    canvas.width = W; canvas.height = H;
    el.prepend(canvas);
    // only the rows near the screen are worth watching: the rest follow at the same pace, unseen
    const seen = Math.min(H, innerHeight * 1.15), rows = Math.ceil(seen / (W < 700 ? 120 : 190)), tall = seen / rows;
    const two = [0, 1].map((b) => new Brush(true, b ? W + 60 : -60, top + tall * (b + 0.5)));
    setTimeout(() => id === run && el.classList.add("wet"), 430);
    await Promise.all(two.map(async (brush, b) => {
      brush.dip(colour);
      brush.size = tall / 130;
      for (let r = b; r < rows && id === run; r += 2) {
        const y = tall * (r + 0.5), right = (r >> 1) % 2 === b;
        const pts = Array.from({ length: 9 }, (_, i) => [mix(-90, W + 90, i / 8), y + Math.sin(i * 1.3 + r) * tall * 0.05]);
        if (!right) pts.reverse();
        await brush.fly(pts[0][0], top + pts[0][1], id, 90);
        await pull(brush, stroke(ctx, pts, tall * 1.22, colour, 0.8), (W + 180) / 0.36, id, (x, y) => [Math.max(30, Math.min(W - 30, x)), top + y]);
      }
      brush.leave();
    }));
    if (id === run) dry();
  }

  /* ---- the picture in the hero ---- */
  const picture = document.getElementById("picture"), art = picture.getContext("2d");
  let scene = 0;
  async function paintPicture(name) {
    const id = run, mine = ++scene, s = SCENES[name];
    picture.setAttribute("aria-label", s.alt);
    const live = () => id === run && mine === scene;
    const images = {}, paints = {};
    try {
      await Promise.all(Object.entries(s.images ?? {}).map(async ([key, src]) => {
        const img = (images[key] = new Image());
        img.src = src;
        await img.decode();
        paints[key] = art.createPattern(img, "no-repeat");
      }));
    } catch {
      return live() && choose("stadium");
    }
    if (!live()) return;
    const strokes = s.strokes(paints);
    // bristles leave dry gaps, which would scratch a face, so the photo fills in behind the last stroke
    const fill = () => images.photo && art.drawImage(images.photo, 0, 0);
    if (still.matches) {
      for (const layer of strokes) for (const [c, w, pts] of layer) { const l = stroke(art, pts, w, c, 0.6); l.to(l.total); }
      return fill();
    }
    const spot = () => {
      const r = picture.getBoundingClientRect(), k = r.width / picture.width;
      return (x, y) => [Math.max(r.left, Math.min(r.right, r.left + x * k)), scrollY + Math.max(r.top, Math.min(r.bottom, r.top + y * k))];
    };
    const at = spot(), brushes = Array.from({ length: innerWidth < 700 ? 2 : 3 }, (_, i) => new Brush(false, ...at(300 + i * 380, 700)));
    for (const layer of strokes) {
      if (layer[0][0] === paints.photo) await wait(700); // time to see the sketch
      const queue = [...layer];
      await Promise.all(brushes.map(async (brush) => {
        while (queue.length && live()) {
          const [c, w, pts, quick, wet = c] = queue.shift();
          brush.dip(wet);
          brush.size = Math.max(0.6, Math.min(1.5, w / 60));
          const line = stroke(art, pts, w, c, 0.7);
          await brush.fly(...at(...pts[0]), id, quick ? 45 : 110);
          await pull(brush, { total: line.total, to: (s) => (live() ? line.to(s) : [0, 0]) }, quick ? 2600 : 3400, live() ? id : -1, at);
        }
      }));
    }
    brushes.forEach((b) => b.leave());
    for (let i = 0; i < 24 && images.photo && live(); i++) {
      await frame();
      art.globalAlpha = 0.16;
      fill();
      art.globalAlpha = 1;
    }
    if (live()) fill();
  }
  const pots = [...document.querySelectorAll(".pots button")], caption = document.getElementById("caption");
  const choose = (name) => {
    pots.forEach((p) => p.setAttribute("aria-pressed", p.dataset.scene === name));
    caption.href = SCENES[name].href;
    caption.textContent = SCENES[name].name;
    return paintPicture(name);
  };
  pots.forEach((p) => p.addEventListener("click", () => choose(p.dataset.scene)));

  /* ---- when things get painted ---- */
  const floods = [...document.querySelectorAll("[data-flood]")];
  const watch = new IntersectionObserver((hits) => {
    for (const { target, isIntersecting } of hits) {
      if (!isIntersecting || target.dataset.done) continue;
      if (target.dataset.flood) flood(target).then(() => target.dataset.done && letter(target.querySelector(".big")));
      else letter(target);
    }
  }, { rootMargin: "0px 0px -18% 0px" });
  function start() {
    if (still.matches) {
      floods.forEach(flood);
      heads.forEach(letter);
      return choose("me");
    }
    floods.forEach((f) => watch.observe(f));
    heads.filter((h) => !h.closest("[data-flood]")).forEach((h) => watch.observe(h));
    choose("me");
  }
  // a resize moves the letters, so finish whatever is half painted
  let width = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === width) return;
    width = innerWidth;
    run++;
    document.querySelectorAll(".brush").forEach((b) => b.remove());
    heads.filter((h) => h.dataset.done || h.closest("[data-done]")).forEach((h) => { h.dataset.done = 1; settle(h); });
    floods.filter((f) => f.dataset.done).forEach((f) => {
      f.style.background = css(document.documentElement, f.dataset.flood);
      f.classList.add("wet");
      f.querySelector(":scope>canvas")?.remove();
    });
    choose(pots.find((p) => p.getAttribute("aria-pressed") === "true").dataset.scene);
  });
  document.getElementById("repaint").addEventListener("click", async () => {
    run++;
    watch.disconnect();
    document.querySelectorAll(".brush").forEach((b) => b.remove());
    for (const h of heads) { settle(h); h.querySelectorAll(".c").forEach((c) => c.classList.remove("on")); delete h.dataset.done; }
    for (const f of floods) { delete f.dataset.done; f.classList.remove("wet"); f.style.background = ""; f.querySelector(":scope>canvas")?.remove(); }
    art.clearRect(0, 0, picture.width, picture.height);
    scrollTo({ top: 0, behavior: "instant" });
    await frame();
    start();
  });
  start();
}
