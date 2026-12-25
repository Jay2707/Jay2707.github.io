/* One fixed stage. The scroll position (smoothed) decides which layers show and where they are; board.js draws the 3D board on top. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LIVE = document.documentElement.classList.contains('live'), MON = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a)*t, ease = t => t*t*(3 - 2*t), two = n => String(n).padStart(2, '0');
const PROOF = [
  ['GenAI Exchange Hackathon','Went in alone with StadiumPulse.','It finished in the top 2% of about 42,000 people.','Google and Hack2Skill, Jul 2026'],
  ['Build with AI: Code for Communities','A warning desk for smoke that crosses borders.','Local reports are checked, and a person approves every alert.','Clean air track, Aug 2026'],
  ['Smart VIT Hackathon','CROPIC, with Team Infinity.','Crop evidence that insurance claims can rely on.','2026'],
  ['ICPC Huawei Challenge','One hard problem, on my own.','Entered on Codeforces.','Solo, Dec 2026']];
const FACTS = [['Studying',['B.Tech CSE (AI-ML), VIT Bhopal University']],['Internships',['InAmigos Foundation, data analytics and web development','VOIS internship, completed','Emerging Technologies, 4 weeks, Edunet Foundation with AICTE and IBM SkillsBuild']],['Certificates',['Cloud Computing, NPTEL (IIT Kharagpur)','AI-ML, VITyarthi','Python Programming, VITyarthi']],['Club',['UI/UX Club, PR and outreach']]];
const TILES = ['Work','Work','Proof','Proof','Services','Toolkit','FAQ','Your build'];

$('.track').innerHTML = PROJECTS.map((p, i) => `<article class="item"><button data-i="${i}" aria-haspopup="dialog"><p class="k"><span><b>(${two(i + 1)})</b> ${p.kind} — ${MON[p.m]} ${p.y}</span><span>${p.stack.replaceAll(', ', ' · ')}</span></p><h3${p.title.length > 15 ? ' class="two"' : ''}>${p.title}</h3><div class="pic"><div class="f"><img src="img/${p.id}.webp" alt=""></div><span class="go">Open →</span><img class="ref" src="img/${p.id}.webp" alt="" aria-hidden="true"></div></button></article>`).join('');
$('.rev ol').innerHTML = PROOF.map(([t, a, b, w], i) => `<li><p class="k">${two(i + 1)} / ${two(PROOF.length)}</p><p class="lead"><b>${a}</b> ${b}</p><p><b>${t}</b> · ${w}</p></li>`).join('');
$('.light dl').innerHTML = TOOLS.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
$('.cols dl').innerHTML = FACTS.map(([k, v]) => `<div><dt>${k}</dt>${v.map(x => `<dd>${x}</dd>`).join('')}</div>`).join('');
$('.grid').innerHTML = TILES.map((t, i) => `<div class="tile${i == 7 ? ' new' : ''}"><p><span>${two(i + 1)}&nbsp; ${t}</span><span>1440 × 900</span></p>${i < 6 ? `<img src="img/t${i + 1}.webp" alt="">` : i == 7 ? '+' : ''}</div>`).join('');

/* project panel */
const dlg = $('#case');
const show = i => { const p = PROJECTS[i], n = (i + 1) % PROJECTS.length;
  dlg.innerHTML = `<div class="case"><img src="img/${p.id}.webp" alt=""><div><p class="k"><b>${p.kind}</b> · ${MON[p.m]} ${p.y}</p><h2 id="ct">${p.title}</h2><p>${p.text}</p><ul>${p.points.map(x => `<li>${x}</li>`).join('')}</ul><p class="k">${p.stack}</p><div class="to">${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`).join('')}</div><div class="nx"><button data-x>Close</button><button data-i="${n}">Next: ${PROJECTS[n].title} →</button></div></div></div>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i); else if (e.target === dlg || e.target.closest('[data-x]')) dlg.close(); });
/* on hover the letters of a link shuffle, then settle back into the same words from left to right */
const busy = new Map(), settle = a => { const b = busy.get(a); if (!b) return; cancelAnimationFrame(b.id); b.nodes.forEach((n, i) => n.nodeValue = b.text[i]); busy.delete(a); };
const other = c => { const x = String.fromCharCode(65 + Math.random()*26); return /\d/.test(c) ? Math.random()*10 | 0 : /[A-Z]/.test(c) ? x : /[a-z]/.test(c) ? x.toLowerCase() : c; };
function shuffle(a) {
  settle(a); const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  const text = nodes.map(n => n.nodeValue), all = text.join('').length, ms = clamp(all*20, 240, 420), t0 = performance.now(), b = {nodes, text}; let drawn = 0; busy.set(a, b);
  const step = t => { if (t - t0 >= ms) return settle(a); b.id = requestAnimationFrame(step); if (t - drawn < 32) return; drawn = t; let k = -Math.floor((t - t0)/ms*all); nodes.forEach((n, i) => n.nodeValue = [...text[i]].map(c => k++ < 0 ? c : other(c)).join('')); };
  b.id = requestAnimationFrame(step); }
if (LIVE) addEventListener('pointerover', e => { const a = e.target.closest('a,.nx button'); if (a && e.pointerType === 'mouse' && !a.contains(e.relatedTarget)) shuffle(a); });
/* email links also copy the address, for anyone without a mail app */
$$('a[href^="mailto:"]').forEach(a => a.addEventListener('click', () => navigator.clipboard?.writeText(a.href.slice(7)).then(() => { if (a.dataset.was) return; settle(a); a.dataset.was = a.textContent; a.textContent = 'Address copied'; setTimeout(() => { a.textContent = a.dataset.was; delete a.dataset.was; }, 1600); }, () => {})));
const tick = () => $('#clock').textContent = new Date().toLocaleTimeString('en-GB', {timeZone:'Asia/Kolkata'}); tick(); setInterval(tick, 1000);

if (LIVE) (() => {
const root = document.documentElement, L = {}; for (const n of ['hero','quote','work','rev','steps','light','grid','sheet','aside','street','next']) L[n] = $('.' + n); L.foot = $('footer');
const track = $('.track'), items = $$('.item'), fig = $('.rev figure'), tag = $('.rev .tag'), quotes = $('.rev ol'), steps = $$('.steps li'), stepBox = $('.steps ol'), inner = $('.sheet>.in'), tiles = $$('.tile'), base = $('.base'), nav = $$('header nav a');
let W, H, ph, tall, U, D, low, T, sheetH, figH, revH, G, Rw, end;
const JAY = window.JAY = {p:0, n:items.length, y:0, v:0, ty:0, slope:0};
/* The projects are placed in a small 3D world, measured in boards: a floor, a ring of radius 2.2 around you and a camera 7 degrees up that looks a little down. */
const TAN = 2*Math.tan(Math.PI/18), RING = 2.2, TURN = 1.7*1.52/RING, BACK = .85;
function stand() {
  tall = W < H; const up = (ph ? 9 : 7)*Math.PI/180; D = Math.max(.822/(ph ? .56 : W < 1200 ? .42 : .36)/(TAN*W/H), 4.43); U = H/(TAN*D); low = TAN*D*(tall ? .16 : .27); JAY.U = U; JAY.floor = .5 + low*Math.cos(up)/(TAN*(D + low*Math.sin(up)));
  L.work.style.perspective = H/TAN + 'px'; track.style.transform = `rotateX(${-up}rad)`; track.style.setProperty('--u', U + 'px'); track.classList.toggle('tall', tall);
  const pw = tall ? 1.235 : 1.105, room = Math.min(2.8, W/U*(D + 1)/D - .25);   // wider than 2.8 and neighbouring pictures would cut into each other
  items.forEach((e, i) => { const [k, h, pic] = e.firstElementChild.children, side = i % 2 ? -1 : 1, two = h.classList.contains('two'); h.style.fontSize = '100px'; const wide = h.offsetWidth/100, em = Math.min(tall ? (two ? .22 : .28) : two ? .36 : .5, (tall ? 1.2 : room - pw - .04)/wide), w = wide*em, all = tall ? pw : w + .04 + pw, off = tall ? 0 : side*all*.24/(D*2 + 2.06);   // the name always fits beside its picture; off = the name is further away, so it looks smaller and the pair moves over
    h.style.fontSize = em*U + 'px'; h.style.left = (tall ? -w/2 : side > 0 ? -all/2 - off : all/2 - w - off)*U + 'px'; pic.style.left = (tall ? -pw/2 : side > 0 ? all/2 - pw - off : -all/2 - off)*U + 'px'; k.style.left = (-all/2 - off)*U + 'px'; k.style.width = all*U + 'px'; k.style.bottom = (tall ? .85 + em*(two ? 2 : 1.05) : Math.max(.725, em*(two ? 2 : 1)) + .05)*U + 'px'; }); }
/* T holds the scroll position where each scene starts */
function measure() {
  const keep = T && Object.keys(T).findLast(k => T[k] <= scrollY), part = keep ? (scrollY - T[keep])/H : 0;
  W = innerWidth; H = $('.stage').clientHeight; ph = W < 760; JAY.W = W; JAY.H = H; JAY.ph = ph;
  stand();
  sheetH = inner.offsetHeight; figH = fig.offsetHeight; revH = quotes.offsetHeight + (ph ? figH + H*.12 : 0);
  T = {top:0}; T.work = H*1.1; T.proof = T.work + (ph ? 470 : 680)*items.length; T.rev = T.proof + H*1.1; T.steps = T.rev + revH + H*.95; T.light = T.steps + 1300; T.toolkit = T.light + H*.65 + 1400; T.sheet = T.toolkit + H*1.6; JAY.slope = ph ? W*.5 : H*.51; L.light.style.setProperty('--sl', JAY.slope + 'px'); T.about = T.sheet + H*.55; T.faq = T.about + $('.faq').offsetTop - H*.02; T.shrink = T.about + sheetH - H; T.board = T.shrink + 900; T.aside = T.board + 900; T.zoom = T.aside + 1100; T.contact = T.zoom + 1000; T.foot = T.contact + H*.45; end = T.foot + H;
  document.body.style.height = end + H + 'px'; JAY.T = T; JAY.faqTop = $('.faq').offsetTop; JAY.faqList = $('.faq ol').offsetTop; JAY.sheetH = sheetH;
  const w = W*(ph ? .2 : .186), h = w*(ph ? 1.6 : .625), gx = W*(ph ? .035 : .0305), left = (W - 4*w - 3*gx)/2, top = H*(ph ? .19 : .182); G = i => [left + (i % 4)*(w + gx), top + (i > 3)*(h + H*(ph ? .045 : .07)), w, h];
  const rw = W*(ph ? .105 : .107), rg = W*.0135, rh = rw*h/w; Rw = i => [(W - 8*rw - 7*rg)/2 + i*(rw + rg), H*.18, rw, rh];
  if (keep && keep !== 'top') { scrollTo({top:T[keep] + part*H, behavior:'instant'}); cur = scrollY; }
  dispatchEvent(new Event('measured'));
}
const on = (n, v) => { const e = L[n]; if (e.on !== v) { e.on = v; e.classList.toggle('show', v); e.inert = !v; } return v; }, put = (e, x, y, s = '') => e.style.transform = `translate3d(${x}px,${y}px,0)${s}`, pr = (y, a, b) => clamp((y - a)/(b - a));
let cur = 0, last = 0, hot = '', turned = 0, bow = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (t - last)/1000); last = t; const goal = Math.min(scrollY, end); cur += (goal - cur)*(1 - Math.exp(-dt*8)); if (Math.abs(goal - cur) < .3) cur = goal; const y = cur; JAY.y = y; JAY.v = goal - y;

  if (on('hero', y < H*.95)) put(L.hero, 0, -y);
  // projects: scrolling turns the ring you stand in, and the pictures bow like paper while it moves
  const come = ease(pr(y, H*.7, H*1.15)), before = turned, want = pr(goal, T.work, T.proof)*items.length; turned += (want - turned)*(1 - Math.exp(-dt*4.5)); if (Math.abs(want - turned) < .0005 || L.work.on === false) turned = want; JAY.p = Math.min(turned, items.length - 1);
  if (on('work', y > H*.7 && y < T.proof)) { L.work.style.opacity = Math.min(come, pr(y, T.proof, T.proof - 160)); const speed = dt ? (turned - before)/dt : 0, b = Math.sign(speed)*(1 - Math.exp(-((speed/2.6) ** 2))); bow += (b - bow)*(1 - Math.exp(-dt*(Math.abs(b) > Math.abs(bow) ? 14 : 9))); if (Math.abs(bow) < .004) bow = 0;
    const edge = v => .04*U*(1 + bow*.95*(1 - v*v)), rows = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1], shape = bow ? `polygon(${rows.map(v => `${edge(v)}px ${(v + 1)*50}%`)},${rows.toReversed().map(v => `calc(100% - ${.08*U - edge(v)}px) ${(v + 1)*50}%`)})` : ''; track.style.setProperty('--shape', shape || `inset(0 ${.04*U}px)`);
    items.forEach((e, i) => { const a = i - turned, d = Math.abs(a), q = a*TURN, [k, h, pic] = e.firstElementChild.children; e.style.visibility = d > 1.6 ? 'hidden' : 'inherit'; if (d > 1.6) return;
      e.style.transform = `translate3d(${RING*Math.sin(q)*U}px,${low*U}px,${(RING - BACK - RING*Math.cos(q) - (1 - come)*1.6)*U}px) rotateY(${-q}rad)`; k.style.opacity = h.style.opacity = ease(clamp(1 - d*1.25));
      pic.style.filter = d < .02 ? 'none' : `brightness(${clamp(1 - d*.6, .2)}) grayscale(${clamp(d*1.3)})`; }); }
  // the headline waits until the last project has left the screen
  if (on('quote', y > T.proof && y < T.rev + H*.35)) { L.quote.style.opacity = Math.min(pr(y, T.proof, T.proof + H*.3), 1 - pr(y, T.rev, T.rev + H*.3)); put(L.quote, 0, (1 - ease(pr(y, T.proof, T.proof + H*.35)))*H*.07 - pr(y, T.rev, T.rev + H*.35)*H*.12); }
  // competitions scroll on the right while the picture waits on the left
  if (on('rev', y > T.rev && y < T.steps + H*.5)) { const r = y - T.rev, out = Math.max(0, y - (T.steps - H*.35));
    if (ph) { put(tag, 0, H*1.02 - r); put(fig, 0, H*1.08 - r); put(quotes, 0, H*1.18 + figH - r); } else { put(tag, 0, H*1.02 - r); const fy = Math.max(H*.255, H*1.1 - r*.9); put(fig, 0, fy - out, ` scale(${mix(1, .62, pr(fy, H*.255, H*.9))})`); put(quotes, 0, H*1.12 - r); } }
  // three services: the board slides along the line
  if (on('steps', y > T.steps - H*.5 && y < T.toolkit + H*.6)) { put(stepBox, 0, (1 - ease(pr(y, T.steps - H*.5, T.steps + H*.05)))*H*.55); const s = pr(y, T.steps + 100, T.light - 150); steps.forEach((e, i) => e.classList.toggle('on', Math.floor(s*2.999) === i)); }
  // the white page comes up as a slope, waits for the board to grind down it, then fills the screen
  const up = ease(pr(y, T.light, T.light + H*.65)), full = ease(pr(y, T.toolkit, T.toolkit + H*.75)); JAY.ty = mix(mix(H, H*(ph ? .315 : .41), up), -H*(ph ? .04 : .3), full);
  if (on('light', y > T.light && y < T.about + H*.1)) put(L.light, 0, JAY.ty);
  // about and questions are one tall sheet; at the end it shrinks onto the design canvas
  const s1 = ease(pr(y, T.shrink + H*.1, T.board)), row = ease(pr(y, T.board + 250, T.aside)), z = ease(pr(y, T.zoom, T.contact)), k = Math.pow(W/Rw(7)[2], z);
  // the camera flies to the last frame
  const a = Rw(7), view = ([X, Yy, w, h]) => { if (!z) return [X, Yy, w, h]; const ex = mix(a[0], 0, (k - 1)/(W/a[2] - 1)), ey = mix(a[1], 0, (k - 1)/(W/a[2] - 1)); return [ex + (X - a[0])*k, ey + (Yy - a[1])*k, w*k, h*k]; };
  const box = i => { const g = G(i), r = Rw(i); return view(g.map((v, j) => mix(v, r[j], row))); };
  if (on('sheet', y > T.sheet && y < T.contact)) { put(inner, 0, -clamp(y - T.about, 0, sheetH - H)); L.sheet.style.opacity = pr(y, T.sheet, T.sheet + H*.3); inner.style.opacity = pr(y, T.sheet + H*.26, T.about); L.sheet.style.setProperty('--top', pr(y, T.about + H*.15, T.about + H*.45)*(1 - s1));
    const b = box(6), sc = mix(1, b[2]/W, s1); put(L.sheet, b[0]*s1, b[1]*s1, ` scale(${sc})`); L.sheet.style.clipPath = `inset(0 0 ${Math.max(0, H - b[3]/(b[2]/W))*s1}px 0)`; $('.world img').style.transform = `translateY(${-clamp((y - T.sheet)/H, 0, 1.5)*7}%)`; }
  if (on('grid', y > T.shrink && y < T.contact)) tiles.forEach((e, i) => { const b = box(i), w0 = G(0)[2]; e.style.width = w0 + 'px'; e.style.height = G(0)[3] + 'px'; put(e, b[0], b[1], ` scale(${b[2]/w0})`); e.firstElementChild.style.opacity = row > .5 ? 0 : 1; });
  if (on('aside', y > T.aside - 200 && y < T.zoom + 250)) { L.aside.style.opacity = Math.min(pr(y, T.aside - 200, T.aside + 150), 1 - pr(y, T.zoom, T.zoom + 250)); $('#px').textContent = Math.round(y).toLocaleString('en-US'); }
  const f = Math.max(0, y - T.foot), b8 = box(7), sx = b8[2]/W, cy = mix(b8[1], 0, z);
  if (on('street', y > T.zoom - 250)) { put(L.street, b8[0], b8[1] - f, ` scale(${sx})`); L.street.style.clipPath = `inset(0 0 ${Math.max(0, H - b8[3]/sx)*(1 - z)}px 0)`; L.street.style.opacity = pr(y, T.zoom - 250, T.zoom); }
  if (on('next', y > T.zoom - 100 && f < H)) { put(L.next, b8[0], cy - f, ` scale(${sx})`); L.next.style.opacity = pr(y, T.zoom - 100, T.zoom + 150); }
  root.classList.toggle('away', f > H*.25 && f < H*.8); root.classList.toggle('atfoot', f >= H*.8); if (on('foot', f > 0)) put(L.foot, 0, -f);
  base.classList.toggle('off', y > H*.08);
  const at = nav.findLast(e => y >= T[e.hash.slice(1)] - H*.3 + (e.hash === '#proof' ? H*.3 : 0)), h = at?.hash || ''; if (h !== hot) { hot = h; nav.forEach(e => e === at ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current')); }
}
/* menu links and keyboard focus move the scroll position */
const SPOT = {top:() => 0, work:() => T.work, proof:() => T.proof + H*.5, toolkit:() => T.toolkit + H*.9, about:() => T.about + H*.02, faq:() => T.faq, contact:() => T.contact + H*.1};
const go = h => { const f = SPOT[h.slice(1)]; if (f) scrollTo({top:f(), behavior:'instant'}); return !!f; };
const menu = $('.menu'), open = v => { root.classList.toggle('menu-open', v); menu.setAttribute('aria-expanded', v); menu.textContent = v ? 'Close ×' : 'Menu ↓'; };
menu.addEventListener('click', () => open(!root.classList.contains('menu-open'))); addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) open(false); if (a && go(a.hash)) { e.preventDefault(); history.replaceState(null, '', a.hash === '#top' ? '#' : a.hash); const s = $(a.hash); s.tabIndex = -1; setTimeout(() => s.focus({preventScroll:true}), 900); } });
items.forEach((e, i) => e.addEventListener('focusin', () => { if ($('button', e).matches(':focus-visible')) scrollTo({top:mix(T.work, T.proof, i/items.length), behavior:'instant'}); }));
/* a soft spot follows the mouse over a project and shows its second picture, then slowly closes */
if (matchMedia('(hover:hover)').matches) (() => {
  const X = 160, Y = 100, view = document.createElement('canvas'), spot = document.createElement('canvas'), v = view.getContext('2d'), s = spot.getContext('2d'), px = s.createImageData(X, Y), heat = new Float32Array(X*Y), alt = [];
  spot.width = X; spot.height = Y; view.width = 960; view.height = 600; let at = null, to = null, size = 0, pic = -1, id = 0, last = 0;
  const draw = t => { const dt = Math.min(.05, (t - last)/1000); last = t; if (dlg.open) to = null; size = to ? size + (1 - size)*(1 - Math.exp(-dt*7)) : 0; let warm = 0;
    const fade = Math.exp(-dt/.9), r2 = (26*size) ** 2 + 1, dx = to ? to.x - at.x : 0, dy = to ? to.y - at.y : 0, len = dx*dx + dy*dy || 1, w = t/1000;
    for (let i = 0, y = 0; y < Y; y++) for (let x = 0; x < X; x++, i++) { let h = heat[i]*fade;
      if (to) { const u = clamp(((x - at.x)*dx + (y - at.y)*dy)/len), ex = x - at.x - dx*u, ey = y - at.y - dy*u; h = Math.max(h, 1 - (ex*ex + ey*ey)/r2*.5); }
      heat[i] = h; if (h > warm) warm = h; px.data[i*4 + 3] = h < .3 ? 0 : 255*ease(clamp((h + .07*(Math.sin(x*.13 + w*1.3) + Math.sin(y*.17 - w*1.1 + x*.05)) - .42)/.16)); }
    at = to; s.putImageData(px, 0, 0); v.globalCompositeOperation = 'copy'; v.drawImage(spot, 0, 0, 960, 600); v.globalCompositeOperation = 'source-in'; if (alt[pic].complete && alt[pic].naturalWidth) v.drawImage(alt[pic], 0, 0, 960, 600); else v.clearRect(0, 0, 960, 600);
    id = to || warm > .3 ? requestAnimationFrame(draw) : 0; };
  track.addEventListener('pointermove', e => { const f = e.target.closest('.f'); if (!f || e.pointerType !== 'mouse') return; const n = +f.closest('[data-i]').dataset.i;
    if (!alt.length) PROJECTS.forEach(p => { const i = new Image(); i.src = `img/${p.id}-2.webp`; alt.push(i); });
    if (n !== pic) { pic = n; heat.fill(0); at = null; size = 0; f.append(view); }
    to = {x:e.offsetX/e.target.offsetWidth*X, y:e.offsetY/e.target.offsetHeight*Y}; at ||= to; if (!id) { last = performance.now(); id = requestAnimationFrame(draw); } });
  track.addEventListener('pointerout', e => { if (e.target.closest('.f') && !e.relatedTarget?.closest?.('.f')) to = at = null; });
})();
/* pictures follow the mouse on the first page */
let lx = 0, ly = 0, nth = 0; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || cur > H*.3 || Math.hypot(e.clientX - lx, e.clientY - ly) < 90 || root.classList.contains('intro')) return; const top = Math.max($('header .mid').getBoundingClientRect().bottom, $('.cta').getBoundingClientRect().bottom) + 14, end = base.getBoundingClientRect().top - 14; if (e.clientY < top || e.clientY > end || end - top < 160) return; lx = e.clientX; ly = e.clientY; const i = new Image(); i.src = `img/${PROJECTS[nth++ % PROJECTS.length].id}.webp`; i.alt = ''; i.style.cssText = `left:${lx - 128}px;top:${clamp(ly - 80, top, end - 160) + cur}px`; i.onanimationend = () => i.remove(); $('.trail').append(i); });

/* the name lights up small in the middle, then grows into place while the board rolls in */
const name = $('h1'), word = name.textContent; if (scrollY > 9) root.classList.remove('intro'); const intro = root.classList.contains('intro'); if (intro) { name.innerHTML = [...word].map(c => `<i>${c}</i>`).join(''); $$('i', name).forEach((e, i) => setTimeout(() => e.classList.add('on'), 60 + i*65)); }
const wait = ms => new Promise(r => setTimeout(r, ms));
/* without a graphics card the page is smoother with no 3D at all; ?board=1 shows it anyway */
function fast3D() { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_debug_renderer_info'), card = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return /[?&]board=1\b/.test(location.search) || !/swiftshader|llvmpipe|software|basic render/i.test(card); }
const noBoard = e => { console.warn(e.message); root.classList.add('noboard'); };
document.fonts.ready.then(async () => {
  measure(); addEventListener('resize', () => { if (innerWidth !== W || $('.stage').clientHeight !== H) measure(); });   // a phone's address bar also fires this
  const again = performance.getEntriesByType('navigation')[0]?.type !== 'navigate'; if (location.hash && !(again && scrollY)) go(location.hash); cur = scrollY; requestAnimationFrame(frame);
  await Promise.all([wait(intro ? 1150 : 0), fast3D() ? Promise.race([import('./board.js?v=4').then(m => m.start()).catch(noBoard), wait(1500)]) : noBoard(Error('no fast 3D here, showing the page without the board'))]);
  name.textContent = word; root.classList.remove('intro'); root.classList.add('ready');
});
})();
