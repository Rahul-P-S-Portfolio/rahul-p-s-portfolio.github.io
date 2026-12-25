(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const seen = (el, fn, o = {}) => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), o).observe(el);

/* menu */
const mb = $('.menu-btn'), menu = $('#menu');
const setMenu = o => { menu.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; };
mb.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = e => e.target.closest('a') && setMenu(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mb.focus(); } });
$$('a', menu).forEach(a => seen($(a.hash), on => a.classList.toggle('on', on), { rootMargin: '-45% 0px -50% 0px' }));

/* hero: five duplicates merge into one gold record */
const gold = $('#gold'), stage = $('.stage'), dups = $$('.dup'), fields = $$('.f', gold), again = $('.again');
let running = false;
async function merge() {
  if (running) return; running = true; again.disabled = true;
  fields.forEach(f => f.classList.add('wait')); gold.classList.add('wait-seal');
  const w = stage.clientWidth, h = gold.offsetHeight, wide = innerWidth > 800;
  const spots = wide
    ? [[-.62, -.36, -9], [.40, -.42, 8], [-.52, .10, 6], [.44, .12, -7], [-.30, .44, -5]]
    : [[-.27, -.42, -8], [.27, -.30, 7], [-.28, -.06, 6], [.28, .12, -7], [-.2, .34, -5]];
  const at = ([x, y, r], s = 1) => `translate(${x * w}px,${y * h}px) rotate(${r}deg) scale(${s})`;
  dups.forEach((d, i) => d.animate([{ opacity: 0, transform: at(spots[i], .5) }, { opacity: 1, transform: at(spots[i]) }],
    { duration: 480, delay: 120 + i * 110, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'both' }));
  await wait(1500);
  for (let i = 0; i < dups.length; i++) {
    dups[i].animate([{ opacity: 1, transform: at(spots[i]) }, { opacity: 1, offset: .8 }, { opacity: 0, transform: 'translate(0,60px) scale(.25)' }],
      { duration: 460, easing: 'cubic-bezier(.6,0,.8,.5)', fill: 'both' });
    await wait(400);
    fields[i].classList.remove('wait');
    gold.animate([{ scale: 1 }, { scale: 1.025 }, { scale: 1 }], { duration: 260 });
  }
  await wait(250);
  gold.classList.remove('wait-seal');
  gold.animate([{ backgroundPosition: '130% 0' }, { backgroundPosition: '20% 0' }], { duration: 1300, easing: 'ease-out' });
  running = false; again.disabled = false;
}
if (calm || !gold.animate) again.hidden = true; else { merge(); again.onclick = merge; }

/* foil light and card tilt */
if (!calm) {
  if (matchMedia('(hover:hover)').matches) $('.hero').addEventListener('pointermove', e => {
    const r = gold.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / innerWidth, y = (e.clientY - r.top - r.height / 2) / innerHeight;
    gold.style.setProperty('--ry', x * 16 + 'deg'); gold.style.setProperty('--rx', -y * 12 + 'deg');
  });
}

/* scroll: flow steps + foil shine */
const flow = $('#flow'), pin = $('.pin'), bench = $('.bench'), steps = $$('.steps li'), foils = $$('.foil');
let step = 0, tick = false;
function onScroll() {
  tick = false;
  const run = flow.offsetHeight - pin.offsetHeight, y = scrollY - (flow.offsetTop - 60), p = Math.min(.999, Math.max(0, y / run)), n = Math.floor(p * steps.length);
  if (n !== step) { step = n; bench.dataset.step = n; steps.forEach((s, i) => s.classList.toggle('on', i === n)); }
  if (!calm) foils.forEach(f => { const r = f.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) f.style.setProperty('--fx', (r.top / innerHeight * 70 + 30).toFixed(1) + '%'); });
}
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll); onScroll();
steps.forEach((s, i) => $('button', s).onclick = () => scrollTo({ top: flow.offsetTop - 60 + (flow.offsetHeight - pin.offsetHeight) * (i + .5) / steps.length }));

/* spot the duplicate */
const rounds = [
  { ok: 'Merged. The tax number gave it away.', v: [['Blue Lotus Foods', 'Kochi', '2241', 1], ['Blue Lantern Foods', 'Kochi', '8706'], ['Green Lotus Farms', 'Mysuru', '1938'], ['BLUE LOTUS FOOD', 'Cochin', '2241', 1], ['Lotus Blue Tiles', 'Chennai', '5512'], ['Bright Foods Co', 'Kochi', '7420']] },
  { ok: 'Merged. Initials on one record, full name on the other.', v: [['S K Electricals', 'Hubli', '6610'], ['Shree Krishna Traders', 'Bengaluru', '5120', 1], ['S K Steel', 'Bengaluru', '3094'], ['Shri Krishna Stores', 'Salem', '9971'], ['Krishna & Sons', 'Bengaluru', '4408'], ['S K Traders', 'Bangalore', '5120', 1]] },
  { ok: 'Merged. The same name twice was the trap, not the answer.', v: [['Metro Supplies', 'Hubli', '3301'], ['Metro Supplies', 'Pune', '7789'], ['M. Supply & Co', 'Pune', '6054', 1], ['Metro Surfaces', 'Pune', '6045'], ['Metropolitan Supply Company', 'Poona', '6054', 1], ['Mitra Supplies', 'Pune', '6504']] }
];
const cards = $('.cards'), say = $('.say'), roundEl = $('.round');
let rn = 0, pick = [];
function deal() {
  pick = []; roundEl.textContent = `Round ${rn + 1} of 3. All vendors are made up.`;
  cards.innerHTML = rounds[rn].v.map(([n, c, t, k]) => `<button class="vc" type="button" aria-pressed="false" data-k="${k || ''}"><b>${n.replace('&', '&amp;')}</b><span><i style="font-style:normal">${c}</i><i style="font-style:normal">Tax no. ends ${t}</i></span></button>`).join('');
  if (!calm) $$('.vc').forEach((c, i) => c.animate([{ opacity: 0, transform: `translateY(30px) rotate(${i % 2 ? 4 : -4}deg)` }, { opacity: 1, transform: 'none' }], { duration: 450, delay: i * 55, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
const nextBtn = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = fn; say.append(b); };
cards.onclick = async e => {
  const c = e.target.closest('.vc'); if (!c || c.disabled || pick.length > 1) return;
  if (pick[0] === c) { c.setAttribute('aria-pressed', 'false'); pick = []; return; }
  c.setAttribute('aria-pressed', 'true'); pick.push(c);
  if (pick.length < 2) return;
  const [a, b] = pick;
  if (a.dataset.k && b.dataset.k) {
    $$('.vc').forEach(x => { x.disabled = true; if (!pick.includes(x)) x.classList.add('dim'); });
    if (!calm) {
      const A = a.getBoundingClientRect(), B = b.getBoundingClientRect();
      b.style.zIndex = 3;
      await b.animate([{ transform: 'none' }, { transform: `translate(${A.left - B.left}px,${A.top - B.top}px)` }], { duration: 520, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }).finished;
    }
    b.style.visibility = 'hidden'; a.classList.add('win');
    if (rn < 2) { say.textContent = rounds[rn].ok; nextBtn('Next round', () => { rn++; say.textContent = 'Which two are the same vendor?'; deal(); }); }
    else { say.textContent = 'Three clean merges. ' + rounds[2].ok.slice(8); nextBtn('Play again', () => { rn = 0; say.textContent = 'Which two are the same vendor?'; deal(); }); }
  } else {
    a.classList.add('bad'); b.classList.add('bad'); say.textContent = 'Two different vendors. Compare the last digits of the tax number.';
    await wait(700); [a, b].forEach(x => { x.classList.remove('bad'); x.setAttribute('aria-pressed', 'false'); }); pick = [];
  }
};
deal();

/* queue board */
const lanesEl = $('.lanes'), note = $('.note'); let lanes = [], tiles = [], nl = 4, busy = false;
for (let i = 0; i < 5; i++) { const l = document.createElement('div'); l.className = 'lane'; l.innerHTML = `<span>${i < 4 ? 'Analyst ' + (i + 1) : 'New'}</span>`; lanesEl.append(l); lanes.push(l); }
const add = (lane, hot) => { const el = document.createElement('div'); el.className = 'tile' + (hot ? ' hot' : ''); lanesEl.append(el); const t = { el, lane, hot }; hot ? tiles.unshift(t) : tiles.push(t); return t; };
function lay() {
  const w = lanesEl.clientWidth / nl, h = lanesEl.clientHeight, n = [0, 0, 0, 0, 0];
  lanes.forEach((l, i) => { l.style.left = i * w + 'px'; l.style.width = w + 'px'; l.style.opacity = i < nl ? 1 : 0; });
  tiles.forEach(t => { t.el.style.width = w - 20 + 'px'; t.el.style.transform = `translate(${t.lane * w + 10}px,${h - 66 - n[t.lane]++ * 27}px)`; });
}
const drop = t => { const w = lanesEl.clientWidth / nl; t.el.style.transition = 'none'; t.el.style.width = w - 20 + 'px'; t.el.style.transform = `translate(${t.lane * w + 10}px,-30px)`; t.el.offsetWidth; t.el.style.transition = ''; };
async function level() {
  for (let g = 0; g < 40; g++) {
    const n = Array.from({ length: nl }, (_, i) => tiles.filter(t => t.lane === i).length), hi = n.indexOf(Math.max(...n)), lo = n.indexOf(Math.min(...n));
    if (n[hi] - n[lo] < 2) break;
    tiles.filter(t => t.lane === hi && !t.hot).pop().lane = lo; lay(); await wait(calm ? 0 : 170);
  }
}
const trim = async max => { while (tiles.length > max) { const t = tiles.shift(); t.el.classList.add('done'); await wait(calm ? 0 : 130); t.el.style.opacity = 0; setTimeout(() => t.el.remove(), 400); } lay(); await wait(calm ? 0 : 300); };
const acts = {
  async rush() { note.textContent = 'Tickets pile up on two desks.'; await trim(nl * 2); [0, 0, 0, 2, 2, 2, 0, 2].forEach(l => drop(add(l))); lay(); await wait(1000); note.textContent = 'I move the load until every desk is level.'; await level(); },
  async esc() { await trim(nl * 4); const t = add(1, true); drop(t); note.textContent = 'A critical request comes in and goes straight to the front.'; await wait(50); lay(); await wait(1500); t.el.classList.add('done'); note.textContent = 'Handled first. The rest of the queue keeps its place.'; await wait(900); t.el.style.opacity = 0; tiles = tiles.filter(x => x !== t); setTimeout(() => t.el.remove(), 400); await wait(200); lay(); await level(); },
  async join() {
    if (nl === 5) { note.textContent = 'The new joiner is trained and moves to another team. Back to four desks.'; tiles.forEach(t => { if (t.lane === 4) t.lane = 0; }); nl = 4; lay(); await wait(700); await level(); $('[data-act=join]').textContent = 'New joiner'; return; }
    nl = 5; lay(); note.textContent = 'After training sessions, a new joiner starts taking tickets.'; await wait(800); await level(); $('[data-act=join]').textContent = 'Back to four';
  }
};
$('.acts').onclick = async e => { const k = e.target.dataset.act; if (!k || busy) return; busy = true; await acts[k](); busy = false; };
[7, 2, 6, 1].forEach((n, l) => { for (let i = 0; i < n; i++) add(l); }); lay();
let led = false; seen(lanesEl, on => { if (on && !led) { led = true; busy = true; setTimeout(async () => { await level(); busy = false; }, 700); } }, { threshold: .6 });
addEventListener('resize', lay);

/* systems hub */
const sys = [
  ['Coupa', 'Vendor master processes in Coupa, part of my daily work.'],
  ['SAP', 'I learned the SAP process, handled its transition and trained the team on it.'],
  ['JDE', 'Vendor master support in JDE, part of my daily work.'],
  ['Ariba', 'I learned the Ariba process, handled its transition and trained the team on it.'],
  ['Syndigo', 'Vendor master support in Syndigo, part of my daily work.'],
  ['MDM Riversand', 'Vendor master support in MDM Riversand, part of my daily work.'],
  ['MS Excel', 'Certified in MS Excel.'],
  ['Coupa SIM', 'I learned the Coupa SIM process, handled its transition and trained the team on it.']
];
const hub = $('.hub'), cv = $('canvas', hub), cx = cv.getContext('2d'); let W, H, pos = [], sel = -1, hubOn = false, raf = 0;
const nodes = sys.map(([n, t], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'node'; b.textContent = n; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { sel = i; nodes.forEach((x, j) => x.setAttribute('aria-pressed', j === i)); $('.sys-say').textContent = t; draw(performance.now()); }; hub.append(b); return b; });
function sizeHub() {
  W = hub.clientWidth; H = hub.clientHeight; const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  const small = W < 520;
  pos = sys.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 4, rx = small ? W * .5 - 66 : W * .39, ry = H * .42; return [W / 2 + Math.cos(a) * rx, H / 2 + Math.sin(a) * ry]; });
  nodes.forEach((n, i) => { n.style.left = pos[i][0] + 'px'; n.style.top = pos[i][1] + 'px'; }); draw(0);
}
function draw(t) {
  cx.clearRect(0, 0, W, H);
  pos.forEach(([x, y], i) => {
    const mx = W / 2, my = H / 2, qx = (x + mx) / 2 + (y - my) * .16, qy = (y + my) / 2 - (x - mx) * .16, on = sel === i;
    cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(qx, qy, mx, my); cx.strokeStyle = on ? '#EDB12E' : '#474B68'; cx.lineWidth = on ? 4 : 2; cx.stroke();
    if (calm) return;
    for (let k = 0; k < (on ? 5 : 2); k++) {
      const u = (t / (on ? 1500 : 3200) + k / (on ? 5 : 2) + i * .13) % 1, v = 1 - u;
      const px = v * v * x + 2 * v * u * qx + u * u * mx, py = v * v * y + 2 * v * u * qy + u * u * my;
      cx.fillStyle = u > .55 ? '#EDB12E' : '#fff'; cx.fillRect(px - 7, py - 4, 14, 8);
    }
  });
}
const loop = t => { draw(t); raf = hubOn ? requestAnimationFrame(loop) : 0; };
sizeHub(); addEventListener('resize', sizeHub);
seen(hub, on => { hubOn = on && !calm; if (hubOn && !raf) raf = requestAnimationFrame(loop); });

/* job scenes only run on screen */
$$('.scene').forEach(s => { if (calm) { s.setCurrentTime && s.setCurrentTime(3); s.pauseAnimations(); } else seen(s, on => { on ? s.unpauseAnimations() : s.pauseAnimations(); s.style.setProperty('--p', on ? 'running' : 'paused'); $$('*', s).forEach(x => x.style && (x.style.animationPlayState = on ? 'running' : 'paused')); }); });

/* languages */
const hello = $('.hello span'), lb = $$('.langs button'); let li = 0, lt, auto = false;
const speak = async i => {
  li = i; lb.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  if (!calm) { hello.className = 'out'; await wait(240); if (li !== i) return; hello.className = 'in'; }
  hello.textContent = lb[i].dataset.h; hello.lang = lb[i].dataset.l; hello.offsetWidth; hello.className = '';
};
lb.forEach((b, i) => b.onclick = () => { auto = true; clearInterval(lt); speak(i); });
seen($('.lang'), on => { clearInterval(lt); if (on && !auto && !calm) lt = setInterval(() => speak((li + 1) % 5), 2000); });

/* copy email */
$('.copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText('rahulps7777@gmail.com'); b.textContent = 'Email copied'; } catch { b.textContent = 'Select the address above to copy'; } setTimeout(() => b.textContent = 'Copy email', 2400); };
})();
