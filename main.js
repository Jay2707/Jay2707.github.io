document.documentElement.classList.add('js');
(() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, D = RM ? 0 : 1;
const $ = id => document.getElementById(id);
const frame = $('frame'), body = document.body, room = $('room');
const wait = ms => new Promise(r => setTimeout(r, ms * D));
const isMobile = () => innerWidth <= 820;
let mode = 'hero', busy = false;

// on phones the badge is a small copy, because the frame there is zoomed in on Jay
const mb = $('badge').cloneNode(true);
mb.removeAttribute('id'); mb.classList.remove('pre'); mb.querySelector('.hit').remove();
$('mbadge').append(mb);

/* ---------- camera: laptop full size in "case", K of that on the desk in "hero" ---------- */
const K = .31, LAP = {x:133.6, y:56.25};
const lapAt = dx => ({x:104 + dx, y:416});
function heroPose() {
  const W = innerWidth, H = innerHeight;
  if (!isMobile()) { const s = Math.max(W/2000, Math.min(W/1440, H/810), H/900); return {s, x:(W - 1440*s)/2, y:Math.max(0, H - 810*s)}; }   // whole scene in view, standing on the bottom edge
  const s = Math.min(W/800, H*.5/810); return {s, x:W/2 - 500*s, y:H - 806*s};
}
function casePose() {
  const W = innerWidth, H = innerHeight;
  if (!isMobile()) {
    const u = Math.min(W/1440, H/900), top = 66*u, s = Math.min(Math.max(W/1440, H/810), (H - top - 24*u)/(762 - 79), W/1190);
    return {s, x:(W - 1440*s)/2, y:top - 79*s + Math.max(0, (H - top - 28*u - 683*s)/2)};
  }
  // phones: zoom until the laptop screen covers the phone, then the room takes over the whole page
  const s = H/600; return {s, x:W/2 - 720*s, y:H/2 - 405*s};
}
function place() {
  const h = heroPose(), dx = isMobile() ? 0 : -h.x/h.s, at = lapAt(dx);
  frame.style.setProperty('--dx', dx + 'px');
  $('lap').style.transform = `translate(${at.x}px,${at.y}px) scale(${K})`;
  let p = h;
  if (mode === 'case') { const c = casePose(), s = c.s/K; p = {s, x:c.x + c.s*LAP.x - s*at.x, y:c.y + c.s*LAP.y - s*at.y}; }
  frame.style.transform = `translate(${p.x}px,${p.y}px) scale(${p.s})`;
  if (isMobile()) { document.documentElement.style.setProperty('--mbs', $('mbadge').clientWidth/582 || .18); $('hint').style.left = $('jay').style.left = ''; return; }
  // keep the wordmark, badge and handwriting inside the visible part of the frame
  const vl = -h.x/h.s, vr = (innerWidth - h.x)/h.s, pad = 18/h.s, wl = vl + pad*.6, ww = vr - vl - pad*1.2;
  $('wm').style.left = wl + 'px'; $('wm').style.width = ww + 'px'; $('wm').style.top = 24 - h.y/h.s*.5 + 'px';
  $('jay').style.left = wl + ww*.54 - 692*0.5007*0.558 + 'px';   // his head sits in the gap between the two words
  const bl = vr - pad - 408;
  $('badge').style.left = bl + 'px';
  $('hint').style.left = h.x + h.s*(bl + 288) + 'px';
  $('script').style.left = vl + pad + (vl > 90 ? 24 : 80) + 'px';
}
function measure() {
  const r = document.documentElement.style;
  isMobile() ? r.removeProperty('--n') : r.setProperty('--n', Math.min(innerWidth/1440, innerHeight/900) + 'px');
}
// on a phone the room moves out of the laptop and fills the page
function house() {
  const full = isMobile() && body.classList.contains('is-case'), home = full ? $('phone') : $('screen');
  if (room.parentNode !== home) home.append(room);
  Room.size(full ? innerWidth : 894, full ? innerHeight : 605, full && innerHeight > innerWidth*.9);
}
function layout() { measure(); place(); house(); }
addEventListener('resize', () => { frame.classList.remove('glide'); layout(); });

/* ---------- entrance, once ---------- */
const ease = 'cubic-bezier(.2,.8,.2,1)';
function entrance() {
  const pre = [...document.querySelectorAll('.pre')];
  pre.forEach(e => e.classList.remove('pre'));
  if (RM) return;
  const an = (id, kf, o) => $(id).animate(kf, {fill:'backwards', easing:ease, ...o});
  ['navStudio','navWork','navGithub','navLinkedin','navContacts','navDiscuss'].forEach((id, i) => an(id, [{opacity:0, transform:'translateY(-40px) rotate(-4deg)'}, {opacity:1, transform:'none'}], {duration:700, delay:120 + i*80, easing:'cubic-bezier(.3,1.5,.5,1)'}));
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

/* ---------- dive in and back out ---------- */
const HERO = ['wm','mwm','script','mscript','badge','mbadge'];
async function toCase(id) {
  if (busy || mode !== 'hero') return;
  busy = true; body.classList.add('diving');
  HERO.forEach(id => { const e = $(id), up = id.includes('badge') ? 'translateY(-110%) rotate(-6deg)' : 'translateY(-40px)';
    e._sway?.cancel(); e.animate([{opacity:1}, {opacity:0, transform:up}], {duration:380*D, easing:'cubic-bezier(.5,0,.75,0)', fill:'forwards'}); });
  await wait(260);
  mode = 'case'; frame.classList.add('glide'); place(); Room.enter(id);
  await wait(1500);
  body.classList.add('is-case'); body.classList.remove('diving'); house();
  await wait(150); frame.classList.remove('glide'); busy = false;
}
async function toHero() {
  if (busy || mode !== 'case') return;
  busy = true;
  body.classList.remove('is-case'); house(); Room.sleep();
  mode = 'hero'; frame.classList.add('glide'); place();
  await wait(1000);
  HERO.forEach(id => { const e = $(id); e.getAnimations().forEach(a => a.cancel());
    if (RM) return;
    e.animate([{opacity:0, transform:id.includes('badge') ? 'translateY(-110%) rotate(6deg)' : 'translateY(40px)'}, {opacity:1, transform:'none'}], {duration:900, easing:ease}).finished.then(() => id.includes('badge') && sway(e), () => {}); });
  await wait(700); frame.classList.remove('glide'); busy = false;
}

/* ---------- input ---------- */
let ty = null;
addEventListener('wheel', e => {
  if (e.ctrlKey) return;               // leave browser zoom alone
  if (e.target.closest('.detail,.index,.pagebox') && isMobile()) return;
  e.preventDefault(); if (busy) return;
  if (mode === 'case') Room.wheel(e, toHero); else if (e.deltaY > 18) toCase();
}, {passive:false});
addEventListener('touchstart', e => { ty = e.touches.length === 1 ? e.touches[0].clientY : null; }, {passive:true});
addEventListener('touchend', e => { if (ty !== null && mode === 'hero' && ty - e.changedTouches[0].clientY > 40) toCase(); ty = null; }, {passive:true});
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || busy) return;
  if (mode === 'case') { if (e.key === 'Escape') Room.up() || toHero(); else if (Room.key(e)) e.preventDefault(); return; }
  if (e.key === ' ' && e.target.closest('a,button')) return;   // space presses the focused control
  if (['ArrowDown', 'PageDown', 'ArrowRight', ' '].includes(e.key)) { e.preventDefault(); toCase(); }
});
const visit = id => { if (mode === 'hero') toCase(id); else if (!busy) { const i = SECTIONS.findIndex(s => s.id === id); Room.go('menu'); Room.near('ring', i, SECTIONS.length); if (i) Room.go('page'); } };
$('navWork').onclick = () => visit('projects');
$('navContacts').onclick = () => visit('contact');
$('navStudio').onclick = $('logo').onclick = toHero;
$('lap').onclick = () => { if (mode === 'hero') toCase(); };
Room.leave = toHero;

layout();
Promise.race([Promise.all([document.fonts.ready, $('jay').decode().catch(() => {})]), new Promise(r => setTimeout(r, 2500))]).then(() => { layout(); entrance(); });
})();
