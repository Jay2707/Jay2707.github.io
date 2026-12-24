/* The world inside the laptop: a ring of six posters, a page for each, and a shelf of projects. */
const Room = (() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const root = document.getElementById('room'), $ = s => root.querySelector(s);
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a)*t;
const two = n => String(n).padStart(2, '0');
const link = (t, u) => { const a = h('a', '', t); a.href = u; if (u.startsWith('https')) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
const N = SECTIONS.length, STEP = 360/N, RAD = 285, CW = 212, CH = 283;
const P = PROJECTS.length, COPIES = P*2;
const dateOf = p => p.y*12 + p.m - 1, M0 = Math.min(...PROJECTS.map(dateOf)), M1 = Math.max(...PROJECTS.map(dateOf)), SPAN = M1 - M0 + 1;

let W = 894, H = 605, tall = false, view = 'menu', awake = false, front = false;
// every moving value is a spring: present (p), target (t), velocity (v) and stiffness (k)
const spring = (k, p = 0) => ({p, t:p, v:0, k});
const V = {ring:spring(7.5), shelf:spring(8.5), page:spring(6), arch:spring(5), detail:spring(5.6), tilt:spring(5), mx:spring(5), my:spring(5)};
function move(v, dt) {   // critically damped, so it speeds up and settles without a jolt
  const d = v.p - v.t;
  if (RM || (Math.abs(d) < .0005 && Math.abs(v.v) < .004)) { v.p = v.t; v.v = 0; return false; }
  const e = Math.exp(-v.k*dt), c = (v.v + v.k*d)*dt;
  v.p = v.t + (d + c)*e; v.v = (v.v - v.k*c)*e; return true;
}
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const blend = (list, x) => { const n = list.length, i = Math.floor(x), f = x - i, a = list[mod(i, n)], b = list[mod(i + 1, n)]; return a.map((c, k) => Math.round(mix(c, b[k], f))).join(' '); };
const GLOW = SECTIONS.map(s => rgb(s.glow)), TINT = PROJECTS.map(p => rgb(p.color));
let dive = 0, idle = 0;   // how far the camera is inside the laptop, and the slow turn while it waits on the desk

/* ---------- build: ring ---------- */
const ring = $('.ring'), SL = 8, ARC = CW/RAD*180/Math.PI;
const cards = SECTIONS.map((s, i) => {
  const c = h('div', 'card3'); c.dataset.i = i;
  const wave = k => Math.sin((k/SL*2 - 1)*Math.PI)*2.2;   // edges line up, so the poster bends like cloth when the ring spins
  for (let k = 0; k < SL; k++) {   // eight narrow strips make the poster curve around the ring
    const f = h('div', 'strip');
    f.style.cssText = `width:${CW/SL + 1}px;height:${CH}px;margin-left:${-CW/SL/2 - .5}px;margin-top:${-CH/2}px;background-image:url(img/covers/${s.id}.webp);background-size:${CW}px ${CH}px;background-position:${-k*CW/SL}px 0;transform:rotateY(${(k + .5 - SL/2)*ARC/SL}deg) translateZ(${RAD}px) translateY(calc(var(--v,0)*${((wave(k) + wave(k + 1))/2).toFixed(3)}px)) skewY(calc(var(--v,0)*${((wave(k + 1) - wave(k))/(CW/SL)).toFixed(4)}rad))`;
    c.append(f);
  }
  const l = h('div', 'lab', `${two(i + 1)}  ${s.title}`); l.style.transform = `translateZ(${RAD}px) translateY(${-CH/2 - 34}px)`;
  c.append(l); ring.append(c); return c;
});
const ghosts = SECTIONS.map(s => { const g = h('span', '', s.title); $('.ghost').append(g); return g; });
const dots = $('.dots');
for (let i = 0; i < 90; i++) { const d = h('i'); d.style.transform = `rotateY(${i*4}deg) translateZ(${RAD}px) translateY(${-CH/2 - 14}px)`; dots.append(d); }

/* ---------- build: shelf ---------- */
const row = $('.recs'), REC = 236, SPINE = 32;
const recs = Array.from({length:COPIES}, (_, i) => {
  const p = PROJECTS[i % P], r = h('div', 'rec'); r.dataset.i = i; r.style.setProperty('--c', p.color); r.style.setProperty('--k', p.ink);
  const cover = h('div', 'face cover'); cover.style.backgroundImage = `url(img/covers/${p.id}.webp)`;
  r.append(cover);
  for (const side of ['l', 'r']) { const s = h('div', 'face spine ' + side), pic = h('i'); pic.style.backgroundImage = cover.style.backgroundImage; s.append(pic, h('b', '', p.title), h('em', '', String(p.y))); r.append(s); }
  row.append(r); return r;
});
const line = $('.line');
for (let i = 0; i < SPAN; i++) { const t = h('span', '', MON[(M0 + i) % 12]); t.style.left = i/(SPAN - 1)*100 + '%'; line.append(t); }
$('.index ol').append(...PROJECTS.map((p, i) => { const li = h('li'), b = h('button'); b.append(h('i', '', two(i + 1)), h('b', '', p.title), h('span', '', p.kind), h('span', '', `${MON[p.m - 1]} ${p.y}`)); b.onclick = () => { near('shelf', i, P); go('detail'); }; li.append(b); return li; }));
$('.thumbs').append(...SECTIONS.map((s, i) => { const b = h('button'); b.style.backgroundImage = `url(img/covers/${s.id}.webp)`; b.setAttribute('aria-label', s.title); b.onclick = () => { near('ring', i, N); if (i === 0) go('shelf'); }; return b; }));

/* ---------- words that follow the front item ---------- */
let secNow = -1, proNow = -1;
// headings rise letter by letter, everything under them follows
function heading(t) { const e = h('h2'); e.setAttribute('aria-label', t);
  t.split(' ').forEach((w, i) => { if (i) e.append(' '); const o = h('span', 'w'); o.setAttribute('aria-hidden', 'true'); for (const c of w) o.append(h('i', '', c)); e.append(o); }); return e; }
function reveal(el, wait = 0) {
  if (RM) return; const go = (e, a, delay, duration) => { e.getAnimations().forEach(x => x.cancel()); e.animate(a, {delay:wait + delay, duration, easing:'cubic-bezier(.16,1,.3,1)', fill:'backwards'}); };
  el.querySelectorAll('h2 i').forEach((c, i) => go(c, [{transform:'translateY(115%) rotate(12deg)'}, {transform:'none'}], i*24, 900));
  [...el.querySelectorAll(':scope>:not(h2):not(ul),li')].forEach((c, i) => go(c, [{opacity:0, transform:'translateY(34px)', clipPath:'inset(0 0 100% 0)'}, {opacity:1, transform:'none', clipPath:'inset(0 0 -20% 0)'}], 130 + i*60, 900));
}
const swap = (el, kids) => { el.replaceChildren(...kids); reveal(el); };
function drawSection(i) {
  secNow = i; const s = SECTIONS[i];
  $('.count').textContent = `${two(i + 1)} / ${two(N)}   ${s.title}`;
  root.querySelectorAll('.thumbs button').forEach((b, k) => b.toggleAttribute('aria-current', k === i));
  const kids = [heading(s.title)];
  if (s.rows) for (const [a, b, u] of s.rows) { const d = h('div', 'r'); d.append(h('dt', '', a)); const v = h('dd', '', u ? null : b); if (u) v.append(link(b, u)); d.append(v); kids.push(d); }
  else { const b = h('button', 'btn', 'Open the shelf'); b.onclick = () => go('shelf'); kids.push(h('p', 'n', `${P} projects, from a voice assistant to a stadium.`), b); }
  if (s.note) kids.push(h('p', 'n', s.note));
  swap($('.pagetext'), kids);
}
function drawProject(i) {
  proNow = i; const p = PROJECTS[i], d = `${MON[p.m - 1]} ${p.y}`;
  swap($('.cap .t'), [heading(p.title), h('p', '', `${p.kind} / ${p.stack}`), h('small', '', `${d}, ${two(i + 1)} of ${two(P)}`)]);
  $('.yl').textContent = String(p.y).slice(0, 2); $('.yr').textContent = String(p.y).slice(2);
  $('.line u').style.left = (dateOf(p) - M0)/(SPAN - 1)*100 + '%';
  const ul = h('ul'); p.points.forEach(x => ul.append(h('li', '', x)));
  const ls = h('div', 'ls'); ls.append(...p.links.map(([t, u]) => { const a = link(t, u); a.className = 'btn'; return a; }));
  swap($('.dt'), [h('small', '', p.kind), heading(p.title), h('small', '', `${d} / ${p.stack}`), h('p', '', p.text), ul, ls]);
  $('.disc b').style.backgroundImage = `url(img/covers/${p.id}.webp)`;
}

/* ---------- views ---------- */
const PATH = {menu:null, page:'menu', shelf:'menu', detail:'shelf', index:'shelf'};
function go(v) {
  if (v !== view) reveal(v === 'page' ? $('.pagetext') : v === 'detail' ? $('.dt') : v === 'index' ? $('.index') : $('.cap .t'), v === 'page' || v === 'detail' ? 240 : v === 'shelf' && view === 'menu' ? 520 : 60);
  view = v; root.dataset.view = v;
  V.page.t = v === 'page' ? 1 : 0;
  V.arch.t = ['shelf', 'detail', 'index'].includes(v) ? 1 : 0;
  V.detail.t = v === 'detail' ? 1 : 0;
  const live = {'.pagebox':v === 'page', '.cap':v === 'shelf', '.detail':v === 'detail', '.index':v === 'index', '.archbar':V.arch.t === 1, '.menubar':V.arch.t === 0};
  for (const k in live) $(k).inert = !live[k];
  V.ring.t = Math.round(V.ring.t); V.shelf.t = Math.round(V.shelf.t);
  $('.menubar .back span').textContent = v === 'page' ? 'Menu' : 'Desk';
  $('.archbar .back span').textContent = v === 'shelf' ? 'Menu' : 'Shelf';
  $('.say').textContent = v === 'page' ? SECTIONS[mod(V.ring.t, N)].title : v === 'detail' ? PROJECTS[mod(V.shelf.t, P)].title : v === 'shelf' ? 'Project shelf' : v === 'index' ? 'All projects' : 'Main menu';
  wake();
}
const up = () => { const to = PATH[view]; if (!to) return false; go(to); return true; };
const which = () => V.arch.t ? 'shelf' : 'ring', size = k => k === 'ring' ? N : P;
function near(k, i, n) { const a = Math.round(V[k].t); let d = mod(i - a, n); if (d > n/2) d -= n; V[k].t = a + d; wake(); }
function step(dir) { if (view === 'index') return; const v = V[which()]; v.t = Math.round(v.t) + dir; wake(); }
function open() { if (view === 'menu') go(mod(Math.round(V.ring.t), N) === 0 ? 'shelf' : 'page'); else if (view === 'shelf') go('detail'); }

/* ---------- frame ---------- */
let raf = 0, last = 0;
const out3 = x => 1 - (1 - x)**3;
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
function tick(now) {
  const dt = Math.min(.12, (now - last)/1000); last = now; let busy = false;
  for (const k in V) busy = move(V[k], dt) || busy;
  if (api.frame(dt)) busy = true;
  if (dive < .999 && !RM) { idle += dt*.16; busy = true; }
  draw(); raf = busy && !document.hidden ? requestAnimationFrame(tick) : 0;
}
function draw() {
  const r = V.ring.p, o = V.page.p, a = V.arch.p, t = V.tilt.p, q = V.detail.p, mx = V.mx.p, my = V.my.p;
  const si = mod(Math.round(r), N), pi = mod(Math.round(V.shelf.p), P), away = 1 - dive;
  if (si !== secNow) drawSection(si);
  if (pi !== proNow) drawProject(pi);
  const turn = r - away*2.2 + (mod(idle + N/2, N) - N/2)*Math.min(1, away*1.6);   // the ring winds into place as the camera arrives
  root.style.setProperty('--g', a > .5 ? blend(TINT, V.shelf.p) : blend(GLOW, r));
  // ring
  // phones: the open poster fits between the header and the text, which starts at 47%
  const vel = clamp(V.ring.v, -6, 6), k = tall ? clamp(W/390, .85, 1.5) : 1.3, rs = k*mix(1, tall ? Math.min(.8, (H*.47 - 74)/(308*k)) : .98, o)*(1 + a*a*2.4), arc = Math.sin(Math.PI*clamp(o, 0, 1));
  const rx = tall ? 0 : -(232 + (W - 894)*.13)*o, ry = tall ? mix(-H*.02, 25 - H*.2456, o) : mix(26, 6, o);
  ring.parentNode.style.visibility = a > .6 ? 'hidden' : '';
  ring.style.setProperty('--v', (vel*(1 - o*.6)).toFixed(3));
  ring.style.transform = `translate3d(${rx}px,${ry}px,${-RAD*.72 - Math.abs(vel)*20 + arc*70}px) scale(${rs}) rotateZ(${vel*-.9}deg) rotateX(${-9*t*(1 - o) - my*5}deg) rotateY(${mx*7 + arc*-26}deg)`;
  dots.style.transform = `rotateY(${-turn*STEP}deg)`; dots.style.opacity = 1 - o;
  cards.forEach((c, i) => {
    let d = mod(i - turn, N); if (d > N/2) d -= N;
    const ang = d*STEP, face = Math.cos(ang*Math.PI/180), n = Math.min(1, Math.abs(d)), up = i % 2 ? 1 : -1;
    c.style.transform = `rotateY(${ang + Math.sign(d)*o*n*30}deg) translateY(${up*o*n*H*1.05}px) rotateZ(${up*o*n*24}deg)`;
    c.style.setProperty('--o', face > .1 ? 1 : clamp(.2 + (face + .1)*4, .2, 1)*(1 - o));
    c.style.setProperty('--l', clamp((face - .3)*2.4, 0, 1)*(n < .5 ? 1 : .6)*(1 - o));
    c.classList.toggle('back', face < 0); c.style.visibility = o > .96 && n > .5 ? 'hidden' : '';
  });
  ghosts.forEach((g, i) => { let d = mod(i - r, N); if (d > N/2) d -= N;
    g.style.visibility = Math.abs(d) > 1.2 ? 'hidden' : ''; g.style.transform = `translate(-50%,-50%) translate3d(${d*W*.95 - mx*26}px,${-my*14 - o*H*.7}px,0) scale(${1 + Math.abs(vel)*.02})`; });
  // the Projects poster opens like a doorway into the shelf
  const arch = $('.arch'), ph = CH*k*1.08, pw = CW*k*1.08, g1 = 1 - a;
  arch.style.visibility = a < .004 ? 'hidden' : 'visible'; arch.style.opacity = clamp(a*7, 0, 1);
  arch.style.clipPath = a > .998 ? 'none' : `inset(${Math.max(0, ((H - ph)/2 + ry)*g1)}px ${(W - pw)/2*g1}px ${Math.max(0, ((H - ph)/2 - ry)*g1)}px round ${8*g1}px)`;
  const sk = (tall ? clamp(W/470, .74, 1.4) : 1.1)*(1 + g1*.45), sv = clamp(V.shelf.v, -7, 7);
  row.style.transform = `translate3d(${-mx*14}px,${tall ? -H*.1 : -40}px,${-Math.abs(sv)*12*(1 - q)}px) scale(${sk}) rotateY(${mx*5*(1 - q)}deg) rotateX(${-my*3}deg)`;
  const s = V.shelf.p, dx = tall ? -46 : 158 + (W - 894)*.1, dy = tall ? -H*.16/sk : 34, ds = tall ? .92 : 1.24;
  recs.forEach((e, i) => {
    let d = mod(i - s, COPIES); if (d > COPIES/2) d -= COPIES;
    const n = Math.abs(d), m = Math.min(1, n), g = Math.sign(d), far = Math.max(0, n - 1), it = (1 - m)*q;
    const come = 1 - out3(clamp(a*2 - .45 - n*.09, 0, 1));          // records drop in one after another
    const x = g*(m*158 + far*41), z = -m*30 - far*46 + 24*(1 - m) + Math.sin(Math.PI*m)*40;
    const leave = out3(clamp(q*1.5 - far*.06, 0, 1))*m;
    e.style.transform = `translate3d(${x + g*leave*W*.35 + dx*it}px,${dy*it + leave*H*.95 + come*H*.9}px,${z}px) rotateZ(${g*(leave*30 + come*22) - sv*1.7*m*(1 - q)}deg) rotateY(${-g*m*90 + it*(mx*16 - (tall ? 0 : 6))}deg) rotateX(${-it*my*12}deg) scale(${1 + (ds - 1)*it})`;
    e.style.visibility = n > COPIES/2 - .6 || (q > .96 && n > .5) ? 'hidden' : ''; e.classList.toggle('on', n < .5);
  });
  const live = Math.abs(s - Math.round(s)), out = q*(1 - Math.min(1, live*3));
  $('.disc').style.transform = `translate3d(${dx + out*(tall ? 118 : 142)}px,${dy}px,0) rotate(${out*200}deg) scale(${ds*.93})`;
  $('.disc').style.opacity = clamp(out*4, 0, 1);
  root.classList.toggle('spin', awake && q > .5);
  $('.floor').style.opacity = 1 - q;
  // the project's own colour floods out from its cover
  const flood = $('.flood'); flood.style.visibility = q < .004 ? 'hidden' : '';
  flood.style.clipPath = q > .998 ? 'none' : `circle(${q*Math.hypot(W, H)}px at ${W/2 + dx*sk}px ${H/2 + (tall ? -H*.1 : -40) + dy*sk}px)`;
}

/* ---------- input ---------- */
const DIRS = {ArrowDown:1, PageDown:1, ArrowRight:1, ArrowUp:-1, PageUp:-1, ArrowLeft:-1};
let settle = 0, lastWheel = 0;
function wheel(e, leave) {
  if (view === 'index') return;
  const v = V[which()], now = performance.now(), px = clamp((Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX)*(e.deltaMode ? 30 : 1), -140, 140);
  if (view === 'menu' && px < 0 && v.t <= .02 && now - lastWheel > 350) return leave();
  lastWheel = now; const from = Math.round(v.t); v.t += px/240; if (RM) v.t = from + Math.sign(px);
  clearTimeout(settle); settle = setTimeout(() => { v.t = px > 0 ? Math.ceil(v.t - .2) : Math.floor(v.t + .2); wake(); }, 130);
  wake();
}
function key(e) {
  if (view === 'index' || (tall && view === 'detail' && /Up|Down/.test(e.key))) return false;
  if (DIRS[e.key]) step(DIRS[e.key]);
  else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('a,button')) open();
  else return false;
  return true;
}
let drag = null, moved = false;
root.addEventListener('pointerdown', e => {
  moved = false; if (!awake || view === 'index' || e.button || e.target.closest('a,button')) return;
  const k = which(); drag = {k, x:e.clientX, y:e.clientY, t:V[k].t, w:root.getBoundingClientRect().width, axis:0};
});
addEventListener('pointermove', e => {
  if (!drag) return; const ax = e.clientX - drag.x, ay = e.clientY - drag.y;
  if (!drag.axis && Math.hypot(ax, ay) > 7) drag.axis = Math.abs(ax) >= Math.abs(ay) || e.pointerType === 'mouse' ? 'x' : 'y';
  const d = drag.axis === 'y' ? ay : ax;
  if (!moved && Math.abs(d) < 7) return;
  moved = true; root.classList.add('drag');
  V[drag.k].t = drag.t - d/drag.w*(drag.k === 'ring' ? 2.4 : 6); wake();
});
const drop = e => {
  if (!drag) return; const v = V[drag.k], d = v.t - drag.t; drag = null; root.classList.remove('drag');
  if (moved) { v.t = Math.abs(d) < .12 ? Math.round(v.t) : d > 0 ? Math.ceil(v.t - .25) : Math.floor(v.t + .25); wake(); }
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
root.addEventListener('click', e => {
  if (!awake || moved) { moved = false; return; }
  const c = e.target.closest('.card3,.rec'); if (!c) return;
  const i = +c.dataset.i, k = c.matches('.rec') ? 'shelf' : 'ring', n = k === 'ring' ? N : COPIES;
  if (mod(Math.round(V[k].t), n) === i) open(); else near(k, i, n);
});
root.querySelectorAll('.back').forEach(b => b.onclick = () => up() || Room.leave());
$('.pv').onclick = () => step(-1); $('.nx').onclick = () => step(1);
$('.burger').onclick = () => go(view === 'index' ? 'shelf' : 'index');
$('.mode').onclick = e => { const on = root.classList.toggle('dark'); document.body.classList.toggle('lit', !on); e.target.textContent = on ? 'Light' : 'Dark'; };
$('.viewb').onclick = e => { front = !front; V.tilt.t = front ? 0 : 1; e.target.textContent = front ? 'Top view' : 'Front view'; wake(); };
// a round cursor that says what a click will do
const cur = $('.cur');
if (!RM) addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || tall) return; V.mx.t = e.clientX/innerWidth*2 - 1; V.my.t = e.clientY/innerHeight*2 - 1; wake(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
root.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return; const b = root.getBoundingClientRect(), c = e.target.closest('.card3,.rec');
  const hit = awake && !drag && c && ['menu', 'shelf'].includes(view);
  cur.style.transform = `translate(${(e.clientX - b.left)*W/b.width}px,${(e.clientY - b.top)*H/b.height}px)`;
  cur.classList.toggle('on', !!hit); if (hit) cur.firstChild.textContent = mod(Math.round(V[which()].t), c.matches('.rec') ? COPIES : N) === +c.dataset.i ? 'open' : 'turn';
});
root.addEventListener('pointerleave', () => cur.classList.remove('on'));

const api = {wheel, key, up, go, near, wake, move, spring, V, leave() {}, frame:() => false,
  state:() => ({view, section:SECTIONS[mod(Math.round(V.ring.t), N)].id, project:PROJECTS[mod(Math.round(V.shelf.t), P)].id}),
  size(w, hh, tl) { W = w; H = hh; tall = tl; root.classList.toggle('tall', tl); draw(); },
  set dive(d) { dive = d; },
  aim(id) { V.ring.t = V.ring.p = Math.max(0, SECTIONS.findIndex(s => s.id === id)); },
  enter(id) { awake = true; root.inert = false; if (id && id !== 'projects') go('page'); },
  sleep() { awake = false; root.inert = true; cur.classList.remove('on'); V.ring.p = mod(V.ring.p, N); if (V.ring.p > N/2) V.ring.p -= N; V.ring.t = 0; go('menu'); }};
root.inert = true; go('menu'); draw();
return api;
})();
