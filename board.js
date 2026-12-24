/* The skateboard: built from code, then moved along a list of poses tied to the scenes in main.js. */
import {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,ShadowMaterial,BoxGeometry,PlaneGeometry,Plane,Vector3,Euler,CylinderGeometry,LatheGeometry,ExtrudeGeometry,BufferGeometry,Float32BufferAttribute,Shape,CanvasTexture,PMREMGenerator,DirectionalLight,Color,Raycaster,Vector2,VSMShadowMap,SRGBColorSpace,ACESFilmicToneMapping,DoubleSide} from './vendor/three.js';
const PI = Math.PI, Q = PI/2, $ = s => document.querySelector(s), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t*t*(3 - 2*t), mix = (a, b, t) => a + (b - a)*t;
let seed = 11; const rnd = () => (seed = seed*16807 % 2147483647)/2147483647;
const paint = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = SRGBColorSpace; return t; };

const HALF = 1.6, WIDE = .405, END = .47, THICK = .048, DECK = .285;                 // deck size: 3.2 long, about .8 wide
const wide = x => { const t = (Math.abs(x) - (HALF - END))/END; return t <= 0 ? WIDE : WIDE*Math.pow(Math.max(0, 1 - Math.pow(t, 2.25)), 1/2.25); };
const lift = (x, v) => { const t = Math.max(0, Math.abs(x) - 1.02); return .47*Math.pow(t, 1.5) + .032*v*v*(1 - clamp(t*2)); };
function sheet(top) { const nx = 150, nz = 16, p = [], uv = [], ix = [], y0 = DECK + (top ? THICK : 0);
  for (let i = 0; i <= nx; i++) { const x = -HALF*Math.cos(i/nx*PI); for (let j = 0; j <= nz; j++) { const v = j/nz*2 - 1, z = v*wide(x); p.push(x, y0 + lift(x, v), z); uv.push(x/HALF/2 + .5, z/WIDE/2 + .5); } }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i*(nz + 1) + j, b = a + nz + 1; top ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
function rim() { const n = 300, p = [], uv = [], ix = [], nr = []; for (let i = 0; i <= n; i++) { const a = i/n*PI*2, x = -HALF*Math.cos(a), s = Math.sin(a) >= 0 ? 1 : -1, z = s*wide(x), b = (i + .5)/n*PI*2, c = (i - .5)/n*PI*2, zz = q => (Math.sin(q) >= 0 ? 1 : -1)*wide(-HALF*Math.cos(q)), dx = -HALF*(Math.cos(b) - Math.cos(c)), dz = zz(b) - zz(c), l = Math.hypot(dx, dz) || 1;
    for (const t of [0, 1]) { p.push(x, DECK + lift(x, s) + t*THICK, z); uv.push(i/n*8, t); nr.push(-dz/l, 0, dx/l); } if (i < n) { const k = i*2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new Float32BufferAttribute(nr, 3)); g.setIndex(ix); return g; }

function build() {
  const g = new Group(), wheels = [], add = (geo, mat, x = 0, y = 0, z = 0, to = g) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m; }, std = o => new MeshStandardMaterial(o);
  // worn grip tape: grey-brown grit, rubbed paler where the feet go
  const grit = (c, w, h, base) => { c.fillStyle = base; c.fillRect(0, 0, w, h); };
  const wear = c => { for (const [x, r, a] of [[.13, 250, .5], [.87, 230, .42], [.3, 330, .3], [.68, 340, .26], [.5, 420, .16]]) for (let i = 0; i < 12; i++) { const X = x*2048 + (rnd() - .5)*r, Y = 256 + (rnd() - .5)*380, R = r*(.35 + rnd()*.6), q = c.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, `rgba(172,165,153,${a*.17})`); q.addColorStop(1, 'rgba(196,176,146,0)'); c.fillStyle = q; c.fillRect(X - R, Y - R, 2*R, 2*R); } };
  const specks = (c, w, h, n, lo, hi, al) => { for (let i = 0; i < n; i++) { const v = lo + rnd()*(hi - lo) | 0; c.fillStyle = `rgba(${v},${v*.95 | 0},${v*.87 | 0},${al})`; c.fillRect(rnd()*w, rnd()*h, 1 + rnd()*1.8, 1 + rnd()*1.8); } };
  const bolts = (c, col) => { c.fillStyle = col; for (const s of [-1, 1]) for (const a of [-.1, .1]) for (const b of [-.13, .13]) { c.beginPath(); c.arc((s*.72 + a)/HALF*1024 + 1024, b/WIDE*256 + 256, 7, 0, 7); c.fill(); } };
  const grip = paint(2048, 512, (c, w, h) => { grit(c, w, h, '#56514a'); wear(c); specks(c, w, h, 90000, 20, 215, .3);
    for (const s of [0, 1]) { const q = c.createLinearGradient(s*w, 0, s ? w - 330 : 330, 0); q.addColorStop(0, 'rgba(14,12,10,.55)'); q.addColorStop(1, 'rgba(14,12,10,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(214,204,188,.3)'; for (let i = 0; i < 60; i++) { c.lineWidth = .8 + rnd()*2.4; const Y = h/2 + (rnd() - .5)*(rnd() < .6 ? 60 : 260), X = s ? w - 4 : 4; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + (s ? -1 : 1)*(20 + rnd()*95), Y + (rnd() - .5)*16); c.stroke(); } } c.strokeStyle = 'rgba(215,195,165,.18)'; for (let i = 0; i < 40; i++) { c.lineWidth = .6 + rnd()*1.6; const X = rnd()*w, Y = rnd()*h; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + (rnd() - .5)*240, Y + (rnd() - .5)*70); c.stroke(); } bolts(c, '#0f0e0d'); c.strokeStyle = '#9a8062'; c.lineWidth = 22; c.beginPath(); for (let i = 0; i <= 400; i++) { const a = i/400*PI*2, x = -HALF*Math.cos(a); c.lineTo((x/HALF/2 + .5)*w, ((Math.sin(a) >= 0 ? 1 : -1)*wide(x)/WIDE/2 + .5)*h); } c.stroke(); });
  const rough = paint(2048, 512, (c, w, h) => { grit(c, w, h, '#808080'); specks(c, w, h, 160000, 0, 255, .6); }, false);
  add(sheet(true), std({map:grip, bumpMap:rough, bumpScale:.8, roughness:.93}));
  // maple underneath, with slide scratches across the middle and scuffed ends
  const wood = paint(2048, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#5f4322'); q.addColorStop(.5, '#74532b'); q.addColorStop(1, '#5a3e1f'); c.fillStyle = q; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.strokeStyle = rnd() < .5 ? `rgba(60,32,12,${rnd()*.16})` : `rgba(226,170,104,${rnd()*.13})`; c.lineWidth = .5 + rnd()*2.2; const Y = rnd()*h, X = rnd()*w, l = 200 + rnd()*1400; c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + l*.3, Y + (rnd() - .5)*16, X + l*.7, Y + (rnd() - .5)*16, X + l, Y + (rnd() - .5)*10); c.stroke(); }
    for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(214,184,142,${.03 + rnd()*.1})`; c.lineWidth = .5 + rnd()*2; const X = w/2 + (rnd() - .5)*560, Y = rnd()*h; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + (rnd() - .5)*50, Y + 30 + rnd()*170); c.stroke(); }
    for (const s of [0, 1]) { const q = c.createLinearGradient(s*w, 0, s ? w - 260 : 260, 0); q.addColorStop(0, 'rgba(28,14,6,.75)'); q.addColorStop(1, 'rgba(28,14,6,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } bolts(c, '#3a2614'); });
  // the same side painted off-white, for the last page
  const pale = paint(2048, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#c9bba4'); q.addColorStop(.12, '#ded5c6'); q.addColorStop(.85, '#e2dacc'); q.addColorStop(1, '#cdbfa8'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { c.strokeStyle = `rgba(120,98,70,${rnd()*.1})`; c.lineWidth = .5 + rnd()*2; const X = rnd()*w, Y = rnd()*h; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 100 + rnd()*500, Y + (rnd() - .5)*8); c.stroke(); } bolts(c, '#5d554a'); });
  const under = add(sheet(false), std({map:wood, roughness:.55})), topM = g.children[0].material;
  const ply = paint(256, 64, (c, w, h) => { ['#c39a68', '#a5743f', '#d0a873', '#7a4b26', '#cfa670', '#a5743f', '#b98d5b'].forEach((k, i) => { c.fillStyle = k; c.fillRect(0, i*h/7, w, h/7 + 1); }); specks(c, w, h, 900, 60, 200, .18); }); ply.wrapS = 1000; const edge = add(rim(), std({map:ply, roughness:.7, side:DoubleSide}));
  // trucks and wheels
  const steel = std({color:'#c4c2bd', metalness:.55, roughness:.36}), dark = std({color:'#4b4946', metalness:.45, roughness:.5}), rubber = std({color:'#b0593a', roughness:.6}), cream = std({color:'#aea698', roughness:.5}), hubc = std({color:'#6f6a61', roughness:.5});
  const hang = new Shape(); hang.moveTo(-.215, -.014).lineTo(-.08, -.034).lineTo(.08, -.034).lineTo(.215, -.014).lineTo(.215, .014).lineTo(.09, .045).lineTo(.042, .105).lineTo(-.042, .105).lineTo(-.09, .045).lineTo(-.215, .014).lineTo(-.215, -.014);
  const hangG = new ExtrudeGeometry(hang, {depth:.045, bevelEnabled:true, bevelSize:.012, bevelThickness:.014, bevelSegments:3}); hangG.translate(0, 0, -.0225); hangG.rotateY(Q);
  const tyre = new LatheGeometry([[.045, -.064], [.082, -.064], [.1, -.05], [.108, -.03], [.108, .03], [.1, .05], [.082, .064], [.045, .064]].map(([a, b]) => new Vector2(a, b)), 48); tyre.rotateX(Q);
  const cyl = (r, l, n = 32) => new CylinderGeometry(r, r, l, n), R = .108;
  for (const s of [-1, 1]) { const x = s*.72; add(new BoxGeometry(.33, .03, .215), dark, x, DECK - .014, 0); add(new BoxGeometry(.2, .045, .12), dark, x + s*.02, DECK - .04, 0);
    const h = add(hangG, steel, x, R, 0); h.rotation.z = -s*.16; const pin = add(cyl(.016, .17), dark, x - s*.055, .185, 0); pin.rotation.z = s*.42; const bush = add(cyl(.043, .075), rubber, x - s*.047, .2, 0); bush.rotation.z = s*.42;
    const ax = add(cyl(.017, .82), steel, x, R, 0); ax.rotation.x = Q;
    for (const z of [-1, 1]) { const w = new Group(); w.name = 'wheel'; w.position.set(x, R, z*.318); g.add(w); wheels.push(w); add(tyre, cream, 0, 0, 0, w); const a = add(cyl(.05, .1), hubc, 0, 0, 0, w); a.rotation.x = Q; const b = add(cyl(.036, .118), steel, 0, 0, 0, w); b.rotation.x = Q; for (let k = 0; k < 5; k++) add(new BoxGeometry(.018, .018, .13), dark, Math.cos(k*PI*.4)*.043, Math.sin(k*PI*.4)*.043, 0, w).castShadow = false; const nut = add(cyl(.026, .03, 6), steel, x, R, z*.405); nut.rotation.x = Q; } }
  return {g, wheels, under, wood, pale, deck:[topM, under.material, edge.material]};
}

export function start() {
  const cv = $('#board'), forced = new URLSearchParams(location.search).get('board') === '1', probe = document.createElement('canvas').getContext('webgl2'), card = probe && String(probe.getParameter(probe.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? probe.RENDERER)); probe?.getExtension('WEBGL_lose_context')?.loseContext();
  // without a graphics card the page is smoother with no 3D at all
  if (!probe || !forced && /swiftshader|llvmpipe|software|basic render/i.test(card)) throw Error('no fast 3D here, showing the page without the board');
  const r = new WebGLRenderer({canvas:cv, alpha:true, antialias:true}); r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = .95; r.shadowMap.enabled = true; r.shadowMap.type = VSMShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(22, 1, .1, 100); cam.position.z = 5/Math.tan(11*PI/180);
  const room = new Scene(), box = (w, h, x, y, z, col, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({color:col, side:DoubleSide})); m.material.color.multiplyScalar(k); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  box(10, 4, -2, 8, 3, '#fff6ec', 4.4); box(3, 7, -9, 2, 2, '#fff1e2', 2.8); box(2, 6, 9, 1, 0, '#cfdcff', 1.6); box(7, 5, 0, 1, 10, '#fff8ee', .85); box(40, 40, 0, 0, -14, '#20201f', .5); box(30, 30, 0, -9, 0, '#191918', .5);
  scene.environment = new PMREMGenerator(r).fromScene(room, .04).texture;
  const sun = new DirectionalLight('#fff', 2.1), white = new Color('#fff7ee'), warm = new Color('#ffa23c'); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 9; sun.shadow.blurSamples = 16; sun.shadow.bias = -.0004; scene.add(sun, sun.target);

  // rig = where the board is and how the floor tilts; body = the board on that floor; flip = tricks
  const {g:board, wheels, under, wood, pale, deck} = build(), rig = new Group(), body = new Group(), flip = new Group(), MID = .27; board.position.y = -MID; flip.position.y = MID; flip.add(board); body.add(flip); rig.add(body); rig.rotation.order = 'ZXY'; scene.add(rig);
  const floor = new Mesh(new PlaneGeometry(24, 24), new ShadowMaterial({opacity:.5})); floor.rotation.x = -Q; floor.receiveShadow = true; floor.material.depthWrite = false; rig.add(floor);
  // a wall behind the board for the last page, and a faint reflection under it while it rides
  const wall = new Mesh(new PlaneGeometry(24, 24), new ShadowMaterial({opacity:0})); wall.receiveShadow = true; wall.material.depthWrite = false; scene.add(wall); r.initTexture(pale);
  const mirror = new Group(), ghost = body.clone(), glass = new Map(); mirror.scale.y = -1; mirror.position.y = -2*MID; mirror.add(ghost); rig.add(mirror); ghost.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = false; if (!glass.has(m.material)) { const c = m.material.clone(); c.transparent = true; glass.set(m.material, c); } m.material = glass.get(m.material); }); const gw = []; ghost.traverse(m => { if (m.name === 'wheel') gw.push(m); });
  // the white slope hides the part of the deck that is behind it
  const cut = new Plane(new Vector3(0, 1, 0), 1e4); r.localClippingEnabled = true; for (const m of deck) { m.clippingPlanes = [cut]; m.clipShadows = false; }

  let W, H, K, C, S; const J = window.JAY;
  function lay() { ({W, H} = J); const ph = J.ph, T = J.T; S = ph ? Math.min(W*1.75, H*.95) : Math.min(W, H*1.75); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W, H, false); cam.aspect = W/H; cam.updateProjectionMatrix();
    // y, then screen x and y (0 to 1), length in px, floor tilt, heading, roll. sh shadow, lit warm light. on: page = moves with the white page, doc = scrolls with the sheet (never above pin), pick = selection frame, wall = shadow on the wall
    const p = (y, x, v, len, el, yaw, roll, o = {}) => ({y, x, v, len, el, yaw, roll, sh:.55, lit:0, pick:0, ...o}), c = (a, b) => ph ? b : a;
    const ride = [.5, c(.735, .74), S*c(.32, .4), .1, 0, 0], quo = [.5, c(.77, .76), S*c(.33, .42), .24, .42, .03], nose = [.5, c(.87, .86), S*c(.62, .62), -.055, Q, 0];
    K = [p(0, c(.505, .52), c(.74, .7), S*c(.285, .44), .34, -.52, -.03), p(H*.35, c(.505, .52), c(.74, .7), S*c(.285, .44), .3, -.45, -.02), p(H*.9, ...ride), p(T.proof - H*.1, ...ride), p(T.proof + H*.3, ...quo), p(T.rev + H*.05, ...quo), p(T.rev + H*.5, ...nose), p(T.steps - H*.45, ...nose),
      p(T.steps - H*.12, c(.53, .6), c(.5, .5), S*c(.36, .6), 1.1, -.62, 0, {sh:.2}), p(T.steps + 100, c(.427, .41), c(.4, .28), S*c(.318, .43), Q, 0, 0, {sh:.14}), p(T.light - 150, c(.8, .59), c(.4, .28), S*c(.318, .43), Q, 0, 0, {sh:.14})];
    const fx = c(.135, .5), fl = S*c(.36, .42), stand = {sh:.16, doc:ph ? J.faqTop + H*.33 : J.faqList + H*.27, ...(ph ? {} : {pin:.47})};
    C = [p(T.toolkit, c(.875, .31), 0, S*c(.355, .3), Q, 0, c(Q, 0), {sh:.16, page:c(.785, .175)}), p(T.sheet, c(.875, .31), 0, S*c(.355, .3), Q, 0, c(Q, 0), {sh:.16, page:c(.785, .175)}),
      p(T.about - H*.05, c(.6, .52), 0, S*c(.4, .46), .3, .5, 0, {doc:H*.365, sh:.75, lit:.55}), p(T.about + H*.75, c(.6, .52), 0, S*c(.4, .46), .3, .5, 0, {doc:H*.365, sh:.75, lit:.55}),
      p(T.about + H*.77, fx, 0, fl, Q, 0, c(Q - .14, .12), stand), ...(ph ? [p(T.faq + H*.7, fx, 0, fl, Q, 0, -.06, stand), p(T.faq + H*.75, -.6, .8, S*.4, .3, -.5, 0)] : [p(T.faq + H*.25, fx, 0, fl, Q, 0, Q, stand), p(T.faq + H*.9, fx, 0, fl, Q, 0, Q + .14, stand), p(T.shrink, fx, 0, fl, Q, 0, Q, stand)]),
      p(T.shrink + 500, c(.375, .5), c(.83, .8), S*c(.29, .42), .3, -.34, 0, {sh:0}), p(T.board, c(.375, .5), c(.83, .8), S*c(.29, .42), .3, -.34, 0, {sh:0, pick:1}), p(T.board + 250, c(.375, .5), c(.83, .8), S*c(.29, .42), .3, -.34, 0, {sh:0, pick:1}), p(T.aside, c(.795, .5), c(.55, .4), S*c(.345, .44), .2, -.12, 0, {sh:0, pick:1}), p(T.zoom + 150, c(.795, .5), c(.55, .4), S*c(.345, .44), .2, -.12, 0, {sh:0, pick:1}),
      p(T.zoom + 420, c(.7, .5), c(.6, .5), S*.3, .22, .2, 0, {sh:0}), p(T.contact, c(.47, .5), c(.585, .64), S*c(.3, .46), .2, .42, 0, {sh:.7, lit:1}), p(T.foot, c(.47, .5), c(.585, .64), S*c(.3, .46), .2, .42, 0, {sh:.7, lit:1}), p(T.foot + H*.38, .7, -.25, S*.3, .2, .42, 0, {lit:1, sh:0}), p(T.foot + H*.4, c(.807, .78), 1.4, S*c(.377, .36), -Q, 0, Q - .1, {sh:0, wall:.6}), p(T.foot + H, c(.807, .78), c(.617, .7), S*c(.377, .36), -Q, 0, Q - .13, {sh:0, wall:.6})];
  }
  lay(); addEventListener('measured', lay);

  /* grab the board to turn it, click it to make it flip */
  const ray = new Raycaster(), m2 = new Vector2(), hit = e => { m2.set(e.clientX/W*2 - 1, 1 - e.clientY/H*2); ray.setFromCamera(m2, cam); return cv.dataset.on === '1' && ray.intersectObject(board, true).length > 0; };
  let mx = 0, my = 0, sx = 0, sy = 0, dx = 0, dy = 0, tx = 0, ty = 0, grab = null, moved = 0, spin = 0, spinTo = 0, over = false; const root = document.documentElement, free = e => !e.target.closest('a,button,dialog');
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && free(e) && hit(e)) { grab = [e.clientX, e.clientY]; moved = 0; root.style.cursor = 'grabbing'; e.preventDefault(); } });
  addEventListener('pointermove', e => { mx = e.clientX/innerWidth - .5; my = e.clientY/innerHeight - .5; if (grab) { tx = (e.clientX - grab[0])/W*7; ty = (e.clientY - grab[1])/H*4; moved = Math.max(moved, Math.hypot(tx, ty)); return; } const o = e.pointerType === 'mouse' && free(e) && hit(e); if (o !== over) { over = o; root.style.cursor = o ? 'grab' : ''; } });
  addEventListener('pointerup', () => { if (grab) { grab = null; tx = ty = 0; root.style.cursor = ''; } });
  addEventListener('click', e => { if (free(e) && moved < .15 && hit(e)) spinTo += PI*2; moved = 0; });

  const pick = $('.pick'), TRICK = [{f:1}, {y:1}, {f:1, y:1}, {}, {f:-1}, {y:-1, f:1}];   // kickflip, 360 shove, tre flip, ollie, heelflip, varial
  // where a list of poses puts the board at scroll position y, in pixels
  const NUM = ['len', 'el', 'yaw', 'roll', 'sh', 'lit', 'pick'];
  function pose(L, y) {
    let i = L.findIndex(k => k.y > y); if (i < 0) i = L.length - 1; i = Math.max(1, i); const a = L[i - 1], b = L[i], f = ease(clamp((y - a.y)/Math.max(1, b.y - a.y))), o = {wall:mix(a.wall || 0, b.wall || 0, f)};
    const V = k => k.page ? J.ty/H + k.page : k.doc ? Math.max(k.pin ?? -9, (k.doc - clamp(y - J.T.about, 0, J.sheetH))/H) : k.v; for (const n of NUM) o[n] = mix(a[n], b[n], f); o.x = mix(a.x, b.x, f)*W; o.v = mix(V(a), V(b), f)*H; return o; }
  // the slide: wheels on the white edge, axles parallel to it, deck leaning over further the longer it goes
  const LEAN = -.87, pt = new Vector3(), eu = new Euler(0, 0, 0, 'ZXY');
  function slide(y) {
    const T = J.T, u = clamp((y - T.light - H*.65)/(T.toolkit - T.light - H*.65)), rise = clamp((y - T.toolkit)/(H*.5)), turn = mix(-.12, .52, u), A = Math.atan(J.slope/W), roll = Math.atan(Math.sin(-LEAN)*Math.tan(turn)) - A, yaw = turn - Q, len = S*(J.ph ? .44 : .3), k = len/(HALF*2), cx = mix(J.ph ? .2 : .3, J.ph ? .7 : .765, u)*W + rise*W*.02, cy = J.ty + J.slope*cx/W;
    pt.set(-.72*Math.cos(yaw), -.162, .72*Math.sin(yaw)).applyEuler(eu.set(LEAN, 0, roll)); const far = 1 - k*pt.z/(cam.position.z*H/10), d = .062*k;
    return {len, el:LEAN, yaw, roll, sh:0, lit:0, pick:0, wall:0, x:W/2 + (cx - W/2)*far - k*pt.x + d*Math.sin(A), v:H/2 + (cy - H/2)*far + k*pt.y - d*Math.cos(A)}; }
  let last = 0, on1 = -1, on2 = 0, roll0 = document.documentElement.classList.contains('intro') ? 1 : 0;
  function draw(t) {
    requestAnimationFrame(draw); const dt = Math.min(.1, (t - last)/1000); last = t; if ($('dialog[open]')) return;
    const y = J.y, T = J.T, w1 = y > T.light + H*.62 ? 1 : 0, w2 = y > T.toolkit + H*.48 ? 1 : 0;
    // two quick flicks, on to the slope and off it, play by themselves once their place is reached
    if (on1 < 0 || Math.abs(J.v) > H*2.5) { on1 = w1; on2 = w2; } const step = dt/.62; on1 += clamp(w1 - on1, -step, step); on2 += clamp(w2 - on2, -step, step);
    const m1 = ease(on1), m2 = ease(on2), P = m2 === 1 ? pose(C, y) : m1 === 0 ? pose(K, y) : slide(y), join = (A, m) => { for (const n in P) P[n] = mix(A[n], P[n], m); };
    if (m1 > 0 && m1 < 1) join(pose(K, y), m1); if (m2 > 0 && m2 < 1) { const Z = pose(C, y); for (const n in P) P[n] = mix(P[n], Z[n], m2); }
    const air = Math.sin(on1*PI) + Math.sin(on2*PI), grind = m1*(1 - m2);
    if (!root.classList.contains('intro')) roll0 *= Math.exp(-dt*2.6);
    const x = P.x - roll0*W*.75, len = P.len, v = P.v - air*H*.1, at = n => P[n];
    const e = 1 - Math.exp(-dt*6); sx += (mx - sx)*e; sy += (my - sy)*e; dx += (tx - dx)*e*1.4; dy += (ty - dy)*e*1.4; spin += (spinTo - spin)*(1 - Math.exp(-dt*5));
    const seen = len > 1 && x > -len && x < W + len && v > -len && v < H + len; cv.dataset.on = seen ? '1' : '0'; if (!seen) { r.clear(); pick.style.opacity = 0; return; }
    // one trick between each pair of projects
    const n = Math.floor(J.p), u = clamp((J.p - n - .3)/.4), go = J.p > 0 && n < J.n - 1 && y > J.T.work && y < J.T.proof, tr = go ? TRICK[n % 6] : {}, U = go ? u : 0, s = clamp((spinTo - spin)/(PI*2)), hop = Math.sin(U*PI)*.62 + Math.sin(s*PI)*.55, turn = ease(clamp((U - .12)/.76))*PI*2;
    const unit = 10/H, sc = len*unit/(HALF*2), lazy = (y < H*.4 ? 1 : .35)*(1 - grind);
    rig.position.set((x - W/2)*unit, (H/2 - v)*unit, 0); rig.scale.setScalar(sc); rig.rotation.set(at('el') + sy*.12*(1 - grind), 0, at('roll'));
    body.position.y = hop - MID; floor.position.y = -MID; body.rotation.y = at('yaw') + Math.sin(t/2100)*.07*lazy + sx*.25*(1 - grind) + dx;
    flip.rotation.set((tr.f || 0)*turn + spin + dy, (tr.y || 0)*turn, Math.sin(U*PI*2)*.42 + clamp(J.v/H, -.5, .5)*.12*(at('el') < .5 ? 1 : 0), 'YXZ');
    for (const w of wheels) w.rotation.z = -(y - roll0*W)/(len*.034);
    // cut the deck along the slope, seen from the camera
    { const tx = J.slope/W, n = Math.hypot(1, tx), py = (H/2 - J.ty - J.slope/2)*unit, cz = cam.position.z; cut.normal.set(tx/n, 1/n, py/cz/n).normalize(); const q = Math.hypot(tx/n, 1/n, py/cz/n); cut.constant = -py/n/q + (grind > .001 ? (1 - grind*grind)*14 : 1e4); }
    const white2 = y > T.foot + H*.3 ? pale : wood; if (under.material.map !== white2) under.material.map = white2;
    // reflection
    const shine = at('sh')*.34*clamp(1 - Math.abs(at('el'))/.5)*(1 - air); mirror.visible = shine > .004; if (mirror.visible) { ghost.position.copy(body.position); ghost.rotation.copy(body.rotation); ghost.children[0].rotation.copy(flip.rotation); gw.forEach((w, k) => w.rotation.z = wheels[k].rotation.z); for (const m of glass.values()) m.opacity = shine; }
    wall.position.set(rig.position.x, rig.position.y, -.5*sc); wall.material.opacity = at('wall'); wall.visible = at('wall') > .01;
    const lit = at('lit'); sun.color.copy(white).lerp(warm, lit); sun.intensity = 2.1 + lit*1.3; scene.environmentIntensity = 1 - lit*.62 + at('pick')*.45; const flat = Math.sin(at('el'))**2*(1 - .45*at('wall')); sun.position.set(rig.position.x - (3.2*sc + .8)*(1 - .55*flat), rig.position.y + 4.6*sc*mix(1 - .55*flat, -.12, grind), (5 + grind)*sc); sun.intensity += grind*.9; sun.target.position.copy(rig.position);
    const cm = sun.shadow.camera, q = sc*3.1; if (Math.abs(cm.right - q) > .01) { cm.left = cm.bottom = -q; cm.right = cm.top = q; cm.near = .01; cm.far = sc*18; cm.updateProjectionMatrix(); }
    floor.material.opacity = at('sh'); r.render(scene, cam);
    const pk = at('pick'); pick.style.opacity = pk; if (pk > .01) { const w = len*1.1, h = len*.42; pick.style.width = w + 'px'; pick.style.height = h + 'px'; pick.style.transform = `translate(${x - w/2}px,${v - h/2}px)`; }
  }
  requestAnimationFrame(draw);
}
