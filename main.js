document.documentElement.classList.add('js');
(() => {
const GH = 'https://github.com/Jay2707/';
const CASES = [
  {title:'STADIUMPULSE', r:['GENAI EXCHANGE HACKATHON','NEXT.JS, TAILWIND','2026'], k:'// stadiumpulse',
   d:'One AI assistant for a World Cup stadium. If Gemini and Groq both fail, a built-in answer still goes out. Gate and shuttle numbers are simulated.',
   l:[['live','https://stadium-pulse-8.vercel.app/'],['code',GH+'Stadium-Pulse']]},
  {title:'BRICS CLIMATE', r:['HACKATHON PROTOTYPE','REACT, TRPC, MYSQL','2026'], k:'// brics climate',
   d:'An early-warning desk for smoke that crosses borders. The server checks each person’s role before anything is sent.',
   l:[['code',GH+'brics-climate-intelligence']]},
  {title:'PRECISION AGRICULTURE', r:['UNIVERSITY TEAM PROJECT','REACT, EXPRESS, MYSQL','PLANT.ID'], k:'// precision agriculture',
   d:'Upload a leaf photo, get the disease and how to treat it. Built by a team of six on a credited open-source app.',
   l:[['code',GH+'Precision-Agriculture']]},
  {title:'CONTACT', r:['EMAIL','LINKEDIN','GITHUB'], k:'// contact',
   d:'I build AI web apps that keep working when the model doesn’t. Write to me about a project.',
   l:[['email','mailto:jay27071011@gmail.com'],['linkedin','https://www.linkedin.com/in/jay-prajapati-69884b377/']]}
];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, D = RM ? 0 : 1;
const $ = id => document.getElementById(id);
const frame = $('frame'), body = document.body, slides = [...document.querySelectorAll('.slide')];
const wait = ms => new Promise(r => setTimeout(r, ms * D));
const isMobile = () => innerWidth <= 820;
let mode = 'hero', idx = 0, busy = false;

// on phones the badge is a small copy, because the frame there is zoomed in on Jay
const mb = $('badge').cloneNode(true);
mb.removeAttribute('id'); mb.classList.remove('pre'); mb.querySelector('.hit').remove();
$('mbadge').append(mb);

/* ---------- camera: laptop full size in "case", K of that on the desk in "hero" ---------- */
const K = .36, LAP = {x:133.6, y:56.25};
const lapAt = dx => ({x:86 + dx, y:380});
function heroPose() {
  const W = innerWidth, H = innerHeight;
  if (!isMobile()) { const s = Math.max(W/1440, H/810); return {s, x:(W - 1440*s)/2, y:0}; }
  const s = Math.min(W/800, H*.5/810); return {s, x:W/2 - 500*s, y:H - 806*s};
}
function casePose() {
  const W = innerWidth, H = innerHeight;
  if (!isMobile()) {
    const u = Math.min(W/1440, H/900), top = 66*u, s = Math.min(Math.max(W/1440, H/810), (H - top - 28*u)/(762 - 79), W/1500);
    return {s, x:(W - 1440*s)/2, y:top - 79*s + Math.max(0, (H - top - 28*u - 683*s)/2)};
  }
  const navH = H*.022 + 66, uiBottom = 62 + $('ticket').offsetHeight + 18 + $('desc').offsetHeight + 14;
  const s = Math.min((W - 16)/1118, Math.max(.2, (H - navH - uiBottom)/(762 - 79)));
  return {s, x:W/2 - 720*s, y:Math.max(H - navH - 762*s - (H - navH - uiBottom - 683*s)/2, uiBottom - 79*s)};
}
function place() {
  const h = heroPose(), dx = isMobile() ? 0 : Math.max(0, -h.x/h.s), at = lapAt(dx);
  frame.style.setProperty('--dx', dx + 'px');
  $('lap').style.transform = `translate(${at.x}px,${at.y}px) scale(${K})`;
  let p = h;
  if (mode === 'case') { const c = casePose(), s = c.s/K; p = {s, x:c.x + c.s*LAP.x - s*at.x, y:c.y + c.s*LAP.y - s*at.y}; }
  frame.style.transform = `translate(${p.x}px,${p.y}px) scale(${p.s})`;
  if (isMobile()) { document.documentElement.style.setProperty('--mbs', $('mbadge').clientWidth/582 || .18); $('hint').style.left = ''; $('hint').classList.remove('tight'); return; }
  // keep the wordmark, badge and handwriting inside the visible part of the frame
  const vl = Math.max(0, -h.x/h.s), vr = Math.min(1440, (innerWidth - h.x)/h.s), pad = 18/h.s;
  $('wm').style.left = vl + pad*.6 + 'px'; $('wm').style.width = vr - vl - pad*1.2 + 'px';
  const bl = Math.min(986, vr - pad - 417), gap = bl + 160 - 942;   // room between Jay and the card
  $('badge').style.left = bl + 'px';
  $('hint').classList.toggle('tight', gap < 130);
  $('hint').style.left = gap < 130 ? '' : h.x + h.s*(942 + gap/2) + 'px';
  $('badge').style.top = Math.min(-165, Math.min(810, innerHeight/h.s) - 40/h.s - 935) + 'px';
  $('script').style.left = vl + pad + 80 + 'px';
}
function measure() {
  const r = document.documentElement.style;
  isMobile() ? r.removeProperty('--n') : r.setProperty('--n', Math.min(innerWidth/1440, innerHeight/900) + 'px');
  const t = $('tTitle'); t.style.fontSize = '';
  if (t.scrollWidth > t.clientWidth) t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * t.clientWidth / t.scrollWidth * .98 + 'px';
  r.setProperty('--th', $('ticket').offsetHeight + 'px');
}
function layout() { measure(); place(); }
addEventListener('resize', () => { frame.classList.remove('glide'); layout(); });

/* ---------- entrance, once ---------- */
const ease = 'cubic-bezier(.2,.8,.2,1)';
function entrance() {
  const pre = [...document.querySelectorAll('.pre')];
  pre.forEach(e => e.classList.remove('pre'));
  if (RM) return;
  const an = (id, kf, o) => $(id).animate(kf, {fill:'backwards', easing:ease, ...o});
  ['navStudio','navWork','navContacts','navDiscuss'].forEach((id, i) => an(id, [{opacity:0, transform:'translateY(-40px) rotate(-4deg)'}, {opacity:1, transform:'none'}], {duration:700, delay:120 + i*80, easing:'cubic-bezier(.3,1.5,.5,1)'}));
  ['wm','mwm'].forEach(id => an(id, [{opacity:0, transform:'translateY(60px)', clipPath:'inset(100% 0 0 0)'}, {opacity:1, transform:'none', clipPath:'inset(0)'}], {duration:1100, delay:260}));
  ['script','mscript'].forEach(id => an(id, [{opacity:0, clipPath:'inset(-20% 100% -20% 0)'}, {opacity:1, clipPath:'inset(-20% -5% -20% 0)'}], {duration:900, delay:1050, easing:'cubic-bezier(.5,0,.3,1)'}));
  ['badge','mbadge'].forEach(id => an(id, [{opacity:0, transform:'translateY(-120%) rotate(8deg)'}, {opacity:1, transform:'rotate(-3deg)', offset:.6}, {transform:'rotate(1.6deg)', offset:.8}, {opacity:1, transform:'none'}], {duration:1500, delay:700}).finished.then(() => sway($(id)), () => {}));
  an('hint', [{opacity:0}, {opacity:1}], {duration:600, delay:1800});
}
function sway(el) {
  if (RM || mode !== 'hero') return;
  el._sway?.cancel();
  el._sway = el.animate([{transform:'rotate(0)'}, {transform:'rotate(1.1deg)'}, {transform:'rotate(-1.1deg)'}, {transform:'rotate(0)'}], {duration:6400, iterations:Infinity, easing:'ease-in-out'});
}
$('badgeHit').addEventListener('pointerenter', () => {
  if (!RM) $('badge').animate([{transform:'rotate(0)'}, {transform:'rotate(-6deg)'}, {transform:'rotate(4deg)'}, {transform:'rotate(-2deg)'}, {transform:'rotate(0)'}], {duration:1400, easing:'ease-out', composite:'add'});
});

/* ---------- cases ---------- */
function fill(i) {
  const c = CASES[i];
  $('tTitle').textContent = c.title;
  document.querySelectorAll('.rows div').forEach((e, k) => e.textContent = c.r[k]);
  $('dKey').textContent = c.k; $('dText').textContent = c.d;
  $('dNum').textContent = `0${i + 1} / 0${CASES.length}`;
  $('dLinks').replaceChildren(...c.l.map(([t, u]) => { const a = document.createElement('a'); a.textContent = t; a.href = u; if (u[0] === 'h') { a.target = '_blank'; a.rel = 'noopener'; } return a; }));
  slides.forEach((s, k) => s.classList.toggle('on', k === i));
  $('lap').style.cursor = i === CASES.length - 1 ? 'default' : '';
}
const parts = () => [$('ticket'), ...$('desc').children];
const clear = () => parts().forEach(e => e.getAnimations().forEach(a => a.cancel()));
function caseIn(delay) {
  clear();
  if (RM) return;
  $('ticket').animate([{opacity:0, transform:'translateY(-60px) rotate(-6deg)'}, {opacity:1, transform:'translateY(6px) rotate(1.2deg)', offset:.7}, {opacity:1, transform:'none'}], {duration:800, delay, easing:ease, fill:'backwards'});
  [...$('desc').children].forEach((e, k) => e.animate([{opacity:0, transform:'translateY(14px)'}, {opacity:1, transform:'none'}], {duration:600, delay:delay + 80 + k*70, easing:ease, fill:'backwards'}));
}
async function caseOut() {
  if (RM) return;
  parts().forEach((e, k) => e.animate([{opacity:1, transform:'none'}, {opacity:0, transform:k ? 'translateY(-10px)' : 'translateY(-40px) rotate(4deg)'}], {duration:300, easing:'ease-in', fill:'forwards'}));
  await wait(310);
}
async function swapTo(i) {
  if (busy || mode !== 'case' || i === idx) return;
  busy = true;
  await caseOut();
  idx = i; fill(i); layout(); caseIn(0);
  await wait(420); busy = false;
}
const step = dir => { const i = idx + dir; return i < 0 ? toHero() : swapTo(i % CASES.length); };

/* ---------- dive in and back out ---------- */
const HERO = ['wm','mwm','script','mscript','badge','mbadge'];
async function toCase(i = 0) {
  if (busy || mode !== 'hero') return;
  busy = true; idx = i; body.classList.add('diving');
  HERO.forEach(id => { const e = $(id), up = id.includes('badge') ? 'translateY(-110%) rotate(-6deg)' : 'translateY(-40px)';
    e._sway?.cancel(); e.animate([{opacity:1}, {opacity:0, transform:up}], {duration:380*D, easing:'cubic-bezier(.5,0,.75,0)', fill:'forwards'}); });
  await wait(260);
  fill(i); measure();
  mode = 'case'; frame.classList.add('glide'); place();
  await wait(1450);
  body.classList.add('is-case'); body.classList.remove('diving'); caseIn(0);
  await wait(500); frame.classList.remove('glide'); busy = false;
}
async function toHero() {
  if (busy || mode !== 'case') return;
  busy = true;
  await caseOut();
  body.classList.remove('is-case'); clear();
  mode = 'hero'; idx = 0; fill(0); frame.classList.add('glide'); place();
  await wait(1000);
  HERO.forEach(id => { const e = $(id); e.getAnimations().forEach(a => a.cancel());
    if (RM) return;
    e.animate([{opacity:0, transform:id.includes('badge') ? 'translateY(-110%) rotate(6deg)' : 'translateY(40px)'}, {opacity:1, transform:'none'}], {duration:900, easing:ease}).finished.then(() => id.includes('badge') && sway(e), () => {}); });
  await wait(700); frame.classList.remove('glide'); busy = false;
}

/* ---------- input ---------- */
let lock = 0, tx = null, ty = 0;
addEventListener('wheel', e => {
  if (e.ctrlKey) return;               // leave browser zoom alone
  e.preventDefault();
  const now = Date.now(); if (now < lock || Math.abs(e.deltaY) < 18) return; lock = now + 900;
  if (mode === 'case') step(e.deltaY > 0 ? 1 : -1); else if (e.deltaY > 0) toCase();
}, {passive:false});
addEventListener('touchstart', e => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; ty = e.touches[0].clientY; }, {passive:true});
addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = tx - e.changedTouches[0].clientX, dy = ty - e.changedTouches[0].clientY; tx = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;
  if (mode === 'case') step((Math.abs(dx) > Math.abs(dy) ? dx : dy) > 0 ? 1 : -1); else if (dy > 0) toCase();
}, {passive:true});
addEventListener('keydown', e => {
  if (e.key === ' ' && e.target.closest('a,button')) return;   // space presses the focused control
  const dir = {ArrowDown:1, PageDown:1, ' ':1, ArrowRight:1, ArrowUp:-1, PageUp:-1, ArrowLeft:-1}[e.key];
  if (e.key === 'Escape') toHero();
  if (!dir) return;
  e.preventDefault();
  if (mode === 'case') step(dir); else if (dir > 0) toCase();
});
$('navWork').onclick = () => mode === 'hero' ? toCase() : swapTo(0);
$('navContacts').onclick = () => mode === 'hero' ? toCase(3) : swapTo(3);
$('navStudio').onclick = $('logo').onclick = toHero;
$('next').onclick = () => step(1);
$('prev').onclick = () => step(-1);
$('lap').onclick = e => { if (e.target.closest('a')) return; if (mode === 'hero') toCase(); else if (idx < CASES.length - 1) step(1); };

fill(0); layout();
Promise.race([Promise.all([document.fonts.ready, $('jay').decode().catch(() => {})]), new Promise(r => setTimeout(r, 2500))]).then(() => { layout(); entrance(); });
})();
