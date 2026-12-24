document.documentElement.classList.add('js');
(() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const frame = $('frame'), world = $('world'), room = $('room'), body = document.body;
const isMobile = () => innerWidth <= 820, mix = (a, b, t) => a + (b - a)*t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// on phones the badge is a small copy, because the frame there is zoomed in on Jay
const mb = $('badge').cloneNode(true);
mb.removeAttribute('id'); mb.classList.remove('pre'); mb.querySelector('.hit').remove();
$('mbadge').append(mb);

/* ---------- where everything stands on the desk ---------- */
const K = .31, SCREEN = {x:139.2, y:46.4, w:894.2, h:604.5};   // the laptop's size on the desk, and its screen inside the laptop picture
const lapAt = dx => ({x:104 + dx, y:416});
let hero, at;
function heroPose() {
  const W = innerWidth, H = innerHeight;
  if (!isMobile()) { const s = Math.max(W/2000, Math.min(W/1440, H/810), H/900); return {s, x:(W - 1440*s)/2, y:Math.max(0, H - 810*s)}; }   // whole scene in view, standing on the bottom edge
  const s = Math.min(W/800, H*.5/810); return {s, x:W/2 - 500*s, y:H - 806*s};
}
function layout() {
  const W = innerWidth, H = innerHeight, r = document.documentElement.style;
  isMobile() ? r.removeProperty('--n') : r.setProperty('--n', Math.min(W/1440, H/900) + 'px');
  const h = hero = heroPose(), dx = isMobile() ? 0 : -h.x/h.s;
  at = lapAt(dx);
  frame.style.setProperty('--dx', dx + 'px');
  $('lap').style.transform = `translate(${at.x}px,${at.y}px) scale(${K})`;
  const tall = isMobile() && H > W*.9, u = tall ? 1 : Math.min(W/894, H/605);
  room.style.width = W/u + 'px'; room.style.height = H/u + 'px'; room.style.transform = u === 1 ? '' : `scale(${u})`;
  Room.size(W/u, H/u, tall);
  if (isMobile()) { r.setProperty('--mbs', $('mbadge').clientWidth/582 || .18); $('hint').style.left = $('jay').style.left = ''; return; }
  // keep the wordmark, badge and handwriting inside the visible part of the frame
  const vl = -h.x/h.s, vr = (W - h.x)/h.s, pad = 18/h.s, wl = vl + pad*.6, ww = vr - vl - pad*1.2;
  $('wm').style.left = wl + 'px'; $('wm').style.width = ww + 'px'; $('wm').style.top = 24 - h.y/h.s*.5 + 'px';
  $('jay').style.left = wl + ww*.54 - 193.3 + 'px';   // his head sits in the gap between the two words
  const bl = vr - pad - 408;
  $('badge').style.left = bl + 'px';
  $('hint').style.left = h.x + h.s*(bl + 288) + 'px';
  $('script').style.left = vl + pad + (vl > 90 ? 24 : 80) + 'px';
}
addEventListener('resize', () => { layout(); Room.wake(); });

/* ---------- the camera: scrolling flies it from the desk through the laptop screen ---------- */
const D = Room.spring(4.4), TAGS = [...document.querySelectorAll('nav .tag')];
let mode = 'hero', wanted = null, lock = 0;
const put = (id, x, y, s) => { const e = $(id).style; e.translate = `${x}px ${y}px`; if (s) e.scale = s; };
Room.frame = dt => {
  const busy = Room.move(D, dt), e = D.p < .0005 ? 0 : D.p > .9985 ? 1 : D.p, W = innerWidth, H = innerHeight, h = hero;
  const cx = at.x + K*(SCREEN.x + SCREEN.w/2), cy = at.y + K*(SCREEN.y + SCREEN.h/2);      // middle of the laptop screen
  const fit = K*Math.min(SCREEN.w/W, SCREEN.h/H), s = h.s*Math.pow(1/fit/h.s, e), c = 1 - (1 - e)**2;
  const x = mix(h.x + h.s*cx, W/2, c), y = mix(h.y + h.s*cy, H/2, c), m = s*fit;
  frame.style.transform = `translate(${x - s*cx}px,${y - s*cy}px) scale(${s})`;
  world.style.transform = e === 1 ? '' : `translate(${x - m*W/2}px,${y - m*H/2}px) scale(${m})`;
  // each layer has its own depth: it leans with the pointer and leaves at its own speed
  const mx = isMobile() ? 0 : Room.V.mx.p*(1 - e), my = isMobile() ? 0 : Room.V.my.p*(1 - e), n = D.p;
  put('jay', mx*-9 + n*210, my*-3 + n*40, 1 + n*.14); put('desk', mx*-3, n*60);
  put('wm', mx*10, my*5); put('wmL', -n*900, 0); put('wmR', n*900, 0);
  put('script', mx*-15 - n*420, my*-9); put('badge', mx*-20 + n*160, -n*620);
  put('mwm', 0, -n*260); put('mscript', -n*420, 0); put('mbadge', n*60, -n*420);
  TAGS.forEach((t, i) => t.style.translate = `0 ${-clamp(n*3.4 - i*.09, 0, 1)*130}px`);
  $('hint').style.opacity = 1 - clamp(n*6, 0, 1);
  Room.dive = e;
  const now = e > .97 ? 'case' : 'hero';
  if (now !== mode) {
    mode = now; body.classList.toggle('is-case', now === 'case');
    if (now === 'case') { Room.enter(wanted); wanted = null; lock = performance.now(); } else Room.sleep();
  }
  body.classList.toggle('inside', e === 1);
  return busy;
};
const fly = (to, id) => { if (to && mode === 'hero') { wanted = id || null; Room.aim(id); } D.t = to; Room.wake(); };
const leave = () => { Room.go('menu'); fly(0); };
Room.leave = leave;

/* ---------- entrance, once ---------- */
const ease = 'cubic-bezier(.16,1,.3,1)';
function entrance() {
  const pre = [...document.querySelectorAll('.pre')];
  pre.forEach(e => e.classList.remove('pre'));
  if (RM) return;
  const an = (id, kf, o) => $(id).animate(kf, {fill:'backwards', easing:ease, ...o});
  TAGS.forEach((t, i) => an(t.id, [{opacity:0, transform:'translateY(-40px) rotate(-4deg)'}, {opacity:1, transform:'none'}], {duration:800, delay:300 + i*70}));
  an('jay', [{opacity:0, transform:'translateY(90px) scale(.96)'}, {opacity:1, transform:'none'}], {duration:1300, delay:60});
  an('desk', [{opacity:0, transform:'translateX(-120px)'}, {opacity:1, transform:'none'}], {duration:1200, delay:120});
  ['lap','world'].forEach(id => an(id, [{opacity:0}, {opacity:1}], {duration:700, delay:420}));
  ['wmL','wmR'].forEach((id, i) => an(id, [{opacity:0, transform:'translateY(190px)'}, {opacity:1, transform:'none'}], {duration:1200, delay:200 + i*130}));
  an('mwm', [{opacity:0, transform:'translateY(50px)'}, {opacity:1, transform:'none'}], {duration:1100, delay:200});
  ['script','mscript'].forEach(id => an(id, [{opacity:0, clipPath:'inset(-20% 100% -20% 0)'}, {opacity:1, clipPath:'inset(-20% -5% -20% 0)'}], {duration:900, delay:900, easing:'cubic-bezier(.5,0,.3,1)'}));
  ['badge','mbadge'].forEach(id => an(id, [{opacity:0, transform:'translateY(-120%) rotate(8deg)'}, {opacity:1, transform:'rotate(-3deg)', offset:.6}, {transform:'rotate(1.6deg)', offset:.8}, {opacity:1, transform:'none'}], {duration:1500, delay:600}).finished.then(() =>
    $(id).animate([{transform:'rotate(0)'}, {transform:'rotate(1.1deg)'}, {transform:'rotate(-1.1deg)'}, {transform:'rotate(0)'}], {duration:6400, iterations:Infinity, easing:'ease-in-out'})));
  an('hint', [{opacity:0}, {opacity:1}], {duration:600, delay:1500});
}
$('badgeHit').addEventListener('pointerenter', () => {
  if (!RM) $('badge').animate([{transform:'rotate(0)'}, {transform:'rotate(-6deg)'}, {transform:'rotate(4deg)'}, {transform:'rotate(-2deg)'}, {transform:'rotate(0)'}], {duration:1400, easing:'ease-out', composite:'add'});
});

/* ---------- input ---------- */
let touch = null, settle = 0, lastWheel = 0;
addEventListener('wheel', e => {
  if (e.ctrlKey) return;               // leave browser zoom alone
  if (e.target.closest('.detail,.index,.pagebox') && isMobile()) return;
  e.preventDefault();
  const now = performance.now(), gap = now - lastWheel; lastWheel = now;
  if (mode === 'case') {
    if (D.t < 1) return;
    if (lock && gap < 140 && now - lock < 900) return;   // the scroll that flew in should not also turn the ring
    lock = 0; return Room.wheel(e, leave);
  }
  const px = clamp(e.deltaY*(e.deltaMode ? 30 : 1), -140, 140);
  if (!px) return;
  if (D.t === 0 && px > 0) Room.aim();
  D.t = clamp(D.t + px/900, 0, 1); if (RM) D.t = px > 0 ? 1 : 0;
  clearTimeout(settle); settle = setTimeout(() => fly(px > 0 ? 1 : 0, wanted), 110);
  Room.wake();
}, {passive:false});
addEventListener('touchstart', e => { touch = e.touches.length === 1 && mode === 'hero' ? {y:e.touches[0].clientY, d:0} : null; }, {passive:true});
addEventListener('touchmove', e => { if (!touch) return; touch.d = touch.y - e.touches[0].clientY; if (!RM) { D.t = clamp(touch.d/innerHeight*.8, 0, .8); Room.wake(); } }, {passive:true});
addEventListener('touchend', () => { if (touch) fly(touch.d > 40 ? 1 : 0); touch = null; }, {passive:true});
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (mode === 'case') { if (e.key === 'Escape') Room.up() || leave(); else if (Room.key(e)) e.preventDefault(); return; }
  if (e.key === ' ' && e.target.closest('a,button')) return;   // space presses the focused control
  if (['ArrowDown', 'PageDown', 'ArrowRight', ' '].includes(e.key)) { e.preventDefault(); fly(1, wanted); }
});
$('navWork').onclick = () => fly(1, 'projects');
$('navContacts').onclick = () => fly(1, 'contact');
$('navStudio').onclick = () => fly(1, 'about');
$('lap').onclick = () => fly(1);

layout(); Room.frame(0); Room.wake();
Promise.race([Promise.all([document.fonts.ready, $('jay').decode().catch(() => {})]), new Promise(r => setTimeout(r, 2500))]).then(() => { layout(); entrance(); });
})();
