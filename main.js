/* Pages are stacked in a fixed stage; a smoothed scroll position decides which one shows and how it takes over. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LIVE = document.documentElement.classList.contains('live'), MON = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/* fill in the lists */
$('.track').innerHTML = PROJECTS.map(p => `<article class="card"><div class="art"><img src="img/${p.id}.webp?v=3" alt=""></div><div class="info"><p class="k"><span>${p.kind}</span><span>${MON[p.m]} ${p.y}</span></p><h3>${p.title}</h3><p>${p.text}</p><ul>${p.points.map(x => `<li>${x}</li>`).join('')}</ul><p class="k">${p.stack}</p><p class="lk">${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t} <b>↗</b></a>`).join('')}</p></div></article>`).join('');
$('.dots').innerHTML = PROJECTS.map((p, i) => `<img style="--i:${i}" src="img/${p.id}.webp?v=3" alt="${p.title}">`).join('');
$('.rows').innerHTML = TOOLS.map(([k, v]) => { const w = v.split(', ').map(x => `<span>${x}</span>`).join(''); return `<div class="row"><div><small>${k}</small>${w}</div></div>`; }).join('');
$('.cols').innerHTML = PATH.map(([k, r]) => `<div><h3 data-r>${k}</h3>${r.map(([d, t, s]) => `<div class="it" data-r><time>${d}</time><strong>${t}</strong><span>${s}</span></div>`).join('')}</div>`).join('');
$('#lf').innerHTML = [0, 1].map(s => `<g transform="${s ? 'translate(200 0) scale(-1 1)' : ''}">${[...Array(7)].map((_, i) => { const a = 2.35 + i*.31, x = 100 + Math.cos(a)*62, y = 56 + Math.sin(a)*48; return `<ellipse cx="${x}" cy="${y}" rx="11" ry="4.500" transform="rotate(${a*57.300 + 118} ${x} ${y})"/>`; }).join('')}</g>`).join('');

/* email links also copy the address, for anyone without a mail app */
$$('a[href^="mailto:"]').forEach(a => a.addEventListener('click', () => navigator.clipboard?.writeText(a.href.slice(7)).then(() => { const n = a.firstChild, was = n.textContent; if (a.classList.contains('done')) return; a.classList.add('done'); n.textContent = 'Copied'; setTimeout(() => { n.textContent = was; a.classList.remove('done'); }, 1600); }, () => {})));

if (LIVE) (() => {
const pages = $$('.page'), inner = pages.map(p => $('.in-page', p)), N = pages.length, stage = $('.stage'), nav = $('.nav'), links = $$('nav a'), pill = $('.pill');
const HOLD = [.35, 1.3, 7.35, .7, 1.4, .7, .25], fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t*t*(3 - 2*t), mix = (a, b, t) => a + (b - a)*t;
const track = $('.track'), cards = $$('.card'), arts = $$('.art img'), rows = $$('.row>div'), plate = $('.plate'), portrait = $('.portrait'), now = $('.now'), bar = $('.line i');
const words = $('.words'); words.innerHTML = words.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); const ws = $$('span', words);
pages.forEach(p => $$('[data-r]', p).forEach((e, i) => e.style.setProperty('--i', i)));

/* layout: start[i] is where page i is fully in; it holds, then the next takes one screen to come in */
let W, H, start, hold, pan, trackW, cardX, rowW, total;
function measure() {
  W = stage.clientWidth; H = stage.clientHeight; start = []; hold = []; let y = 0;
  pan = inner.map(e => Math.max(0, e.offsetHeight - H));
  pages.forEach((p, i) => { hold[i] = HOLD[i]*H + pan[i]*1.15; start[i] = y; y += hold[i] + H; });
  total = y - H; document.body.style.height = total + H + 'px';
  trackW = Math.max(0, track.offsetWidth - W); cardX = cards.map(c => c.offsetLeft + c.offsetWidth/2); rowW = rows.map(r => r.offsetWidth);
  const c = $('#about canvas'); c.width = Math.min(W, 1400); c.height = c.width*H/W;
}

/* seven pages, six ways in */
const blind = t => { const n = 6, a = [], b = 100/n; for (let i = 0; i < n; i++) { const y = 100*(1 - ease(clamp(t*1.9 - i*.18))); a.push(`${i*b}% ${y}%`, `${(i + 1)*b + .05}% ${y}%`); } return `polygon(${a},100% 100%,0 100%)`; };
const IN = [null,
  (p, q, t) => { const r = plate.getBoundingClientRect(), e = ease(clamp(t*1.15)); p.style.clipPath = `inset(${mix(r.top, 0, e)}px ${mix(W - r.right, 0, e)}px ${mix(H - r.bottom, 0, e)}px ${mix(r.left, 0, e)}px round ${mix(4, 0, e)}px)`; p.style.opacity = clamp(t*9); },
  (p, q, t) => { p.style.clipPath = blind(t); q.style.transform = `translateY(${-12*ease(t)}%)`; },
  (p, q, t) => { const e = ease(t); p.style.clipPath = `circle(${e*e*Math.hypot(W, H)*.52}px at 50% 50%)`; q.style.transform = `scale(${1 + e*.18})`; },
  (p, q, t) => { const e = ease(t); p.style.transform = `translateY(${(1 - e)*100}%)`; p.style.clipPath = `inset(0 round ${(1 - e)*60}px)`; q.style.transform = `translateY(${-e*6}%) rotateX(${e*22}deg) scale(${1 - e*.24})`; q.style.opacity = 1 - e*.65; },
  (p, q, t) => { const x = mix(-45, 145, ease(t)); p.style.clipPath = `polygon(0 0,${x + 40}% 0,${x - 40}% 100%,0 100%)`; q.style.transform = `translateX(${ease(t)*14}%)`; },
  (p, q, t) => { const a = ease(clamp(t*2.4)), b = ease(clamp(t*1.7 - .7)); p.style.clipPath = `inset(${mix(49.7, 0, b)}% ${mix(50, 0, a)}%)`; q.style.transform = `scale(${1 - b*.12})`; }];

/* what each page does while it holds: h runs 0 to 1 */
const HOLDING = {
  1: (h, e) => { const f = mix(-.12, 1.1, clamp(e*.25 + h*.95))*(ws.length + 3); ws.forEach((w, i) => { const v = clamp((f - i)/3); w.style.color = `rgb(${mix(74, 244, v)} ${mix(74, 244, v)} ${mix(74, 244, v)})`; }); },
  2: h => { const x = trackW*clamp(h*1.06 - .03); let best = 0, bd = 1e9;
    track.style.transform = `translateX(${-x}px)`; bar.style.transform = `scaleX(${h})`;
    cards.forEach((c, i) => { const d = (cardX[i] - x - W/2)/W, a = Math.abs(d); if (a < bd) { bd = a; best = i; } if (a > 1.3) return; c.style.transform = `perspective(1800px) rotateY(${clamp(d, -1, 1)*-16 + vel*5}deg) scale(${1 - Math.min(a, 1)*.07})`; arts[i].style.transform = `translateX(${-d*11}%)`; });
    if (now.dataset.i != best) { now.dataset.i = best; now.textContent = PROJECTS[best].title; } },
  4: (h, e, o) => { const t = (e*.4 + h + o*.4)/1.8; rows.forEach((r, i) => { const far = rowW[i] - W*.8, x = i % 2 ? mix(-Math.max(far, -W*.05), W*.16, t) : mix(W*.2, -far, t); r.style.transform = `translateX(${rowW[i] < W*.9 ? mix(...(i % 2 ? [W*.02, W*.98 - rowW[i]] : [W*.98 - rowW[i], W*.02]), t) : x}px) skewX(${vel*-9}deg)`; }); }
};

/* numbers count up each time a page comes in */
const count = p => $$('[data-n]', p).forEach(e => { const n = +e.dataset.n, d = (e.dataset.n.split('.')[1] || '').length, t0 = performance.now(); (function f(t) { const k = clamp((t - t0)/1300); e.textContent = (n*(1 - (1 - k)**4)).toFixed(d); if (k < 1) requestAnimationFrame(f); })(t0); });

/* dot sea behind the statement */
const cv = $('#about canvas'), g = cv.getContext('2d');
function sea(t) { const w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); g.fillStyle = '#fff';
  for (let z = 1; z < 26; z++) for (let x = -32; x <= 32; x++) { const k = 9/(z + 4), y = Math.sin(x*.35 + t*.7) + Math.cos(z*.5 + t*.9), px = w/2 + x*w*.034*k, s = k*1.7; if (px < 0 || px > w) continue; g.globalAlpha = clamp(1 - z*.034); g.fillRect(px, h*.56 + (h*.3 + y*h*.035)*k, s, s); } }

let cur = 0, vel = 0, last = 0, top = -1, act = -2, mx = 0, my = 0, sx = 0, sy = 0, first = true, moved = false, t0 = 0;
function frame(t) {
  const dt = Math.min(.05, (t - last)/1000 || .016); last = t;
  const y = clamp(scrollY, 0, total), old = cur; cur += (y - cur)*(1 - Math.exp(-dt*8)); if (Math.abs(y - cur) < .3) cur = y;
  vel += (clamp((cur - old)/dt/H/4, -1, 1) - vel)*(1 - Math.exp(-dt*7));
  let i = 0; while (i < N - 1 && cur > start[i] + hold[i]) i++;               // page i is in, or coming in
  const e = i ? clamp((cur - start[i] + H)/H) : 1, moving = e < 1;
  pages.forEach((p, k) => { const on = k === i || (moving && k === i - 1); p.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; p.style.transform = p.style.clipPath = p.style.opacity = '';
    const h = clamp((cur - start[k])/hold[k]), out = k < i ? e : 0; inner[k].style.transform = pan[k] ? `translateY(${-pan[k]*h}px)` : ''; HOLDING[k]?.(h, k < i ? 1 : e, out); });
  if (moving) IN[i](pages[i], pages[i - 1], e);
  const face = moving && e < .5 ? i - 1 : i;
  pages.forEach((p, k) => { const go = k === i ? e > .5 : moving && k === i - 1; if (go !== p.classList.contains('go') && !first) { p.classList.toggle('go', go); if (go) count(p); } });
  if (face !== top) { top = face; nav.classList.toggle('dark', !pages[top].classList.contains('light')); document.body.style.background = pages[top].classList.contains('light') ? '#dadada' : '#000'; mark(); }
  if (i === 1 || (moving && i === 2)) sea(t/1000);
  sx += (mx - sx)*(1 - Math.exp(-dt*6)); sy += (my - sy)*(1 - Math.exp(-dt*6));
  if (i < 2 || i === N - 1) deep.forEach(d => d.style.translate = `${-sx*d.dataset.depth}px ${-sy*d.dataset.depth*.5 + (d === portrait ? cur*.05 : 0)}px`);
  if (!scan.hidden) { const k = clamp((t - t0 - 500)/2100); scan.style.clipPath = `inset(${ease(k)*100}% 0 0)`; scan.hidden = k === 1; }  // on load the portrait turns from code into a photo
  if (i < 2) { const r = portrait.getBoundingClientRect(); let a = (sx*.5 + .5)*W, b = (sy*.5 + .5)*H; if (!moved) { a = r.left + r.width*(.5 + Math.sin(t/1700)*.32); b = r.top + r.height*(.42 + Math.cos(t/2300)*.3); }
a -= r.left; b -= r.top; const R = lens.offsetWidth/2; lens.style.transform = `translate(${a}px,${b}px)`; lensImg.style.transform = `translate(${R - 1 - a}px,${R - 1 - b}px)`; }
  requestAnimationFrame(frame);
}
const scan = $('.scan'), lens = $('.lens'), lensImg = $('.lens img'), deep = $$('[data-depth]'), SHOWS = ['home', 'home', 'works', 'proof', 'toolkit', 'path', ''];
function mark(a) { a = a || links.find(l => l.hash === '#' + SHOWS[Math.max(top, 0)]); links.forEach(l => { l.classList.toggle('on', l === a); if (l.hash === '#' + SHOWS[top]) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); }); pill.style.opacity = a ? 1 : 0; if (a) { pill.style.left = a.offsetLeft + 'px'; pill.style.width = a.offsetWidth + 'px'; } }
links.forEach(l => { l.onpointerenter = () => mark(l); l.onfocus = () => mark(l); l.onblur = () => mark(); }); $('nav').onpointerleave = () => mark();
if (fine) addEventListener('pointermove', e => { moved = true; mx = e.clientX/innerWidth*2 - 1; my = e.clientY/innerHeight*2 - 1; });

/* links jump behind a shutter */
const shut = $$('.shut i'); let jumping = false;
const go = (i, quick) => { const to = () => { scrollTo({top:start[i], behavior:'instant'}); cur = start[i]; }; if (quick) return to(); if (jumping) return; jumping = true;
  shut.forEach((s, k) => { s.style.background = top >= 0 && pages[top].classList.contains('light') ? '#111' : '#f4f4f4'; s.animate([{transform:'scaleY(0)', transformOrigin:'50% 100%'}, {transform:'scaleY(1)', transformOrigin:'50% 100%'}], {duration:420, delay:k*45, easing:'cubic-bezier(.7,0,.2,1)', fill:'both'}); });
  setTimeout(() => { to(); shut.forEach((s, k) => s.animate([{transform:'scaleY(1)', transformOrigin:'50% 0'}, {transform:'scaleY(0)', transformOrigin:'50% 0'}], {duration:520, delay:80 + k*45, easing:'cubic-bezier(.7,0,.2,1)', fill:'both'})); setTimeout(() => jumping = false, 800); }, 640); };
const find = h => pages.findIndex(p => '#' + p.id === h);
addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), i = a ? find(a.hash) : -1; if (i < 0) return; e.preventDefault(); history.replaceState(null, '', a.hash); go(i); });
addEventListener('hashchange', () => { const i = find(location.hash); if (i >= 0) go(i, true); });

/* let go part way through a change and it finishes by itself */
let idle, touching = false, dir = 1, py = 0;
addEventListener('scroll', () => { dir = Math.sign(scrollY - py) || dir; py = scrollY; clearTimeout(idle); idle = setTimeout(settle, 220); }, {passive:true});
addEventListener('touchstart', () => { touching = true; clearTimeout(idle); }, {passive:true}); addEventListener('touchend', () => { touching = false; idle = setTimeout(settle, 260); }, {passive:true});
function settle() { if (touching) return; for (let i = 1; i < N; i++) { const a = start[i] - H, e = (scrollY - a)/H; if (e > .01 && e < .99) return scrollTo({top:(dir > 0 ? e > .22 : e > .78) ? start[i] : a, behavior:'smooth'}); } }

/* a card reached with the keyboard is brought into view */
track.addEventListener('focusin', e => { const i = cards.indexOf(e.target.closest('.card')); pages[2].scrollLeft = stage.scrollLeft = 0; if (e.target.matches(':focus-visible')) scrollTo({top:start[2] + hold[2]*clamp((clamp((cardX[i] - W/2)/trackW) + .03)/1.06), behavior:'instant'}); });

let rw = 0, rh = 0;
const relayout = () => { if (stage.clientWidth === rw && stage.clientHeight === rh) return; const k = Math.max(top, 0); const f = start ? clamp((scrollY - start[k])/hold[k]) : 0; rw = stage.clientWidth; rh = stage.clientHeight; measure(); if (!first) { cur = start[k] + f*hold[k]; scrollTo({top:cur, behavior:'instant'}); } mark(); };
addEventListener('resize', relayout);
history.scrollRestoration = 'manual';
document.fonts.ready.then(() => { relayout(); const i = find(location.hash); if (i > 0) go(i, true); requestAnimationFrame(t => { last = t0 = t; frame(t); requestAnimationFrame(() => first = false); }); });
window.JAY = {state:() => ({page:pages[Math.max(top, 0)].id, cur, start, hold, H, total, pan})};
})();
