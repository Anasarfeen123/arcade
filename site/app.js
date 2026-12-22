import { snake } from './games/snake.js'; import { tetris } from './games/tetris.js'; import { breakout } from './games/breakout.js'; import { life, RULES } from './games/life.js'; import * as sounds from './sounds.js';
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
const GAMES = {
  snake: { name: 'Snake', make: snake, modes: [['play', 'Play'], ['race', 'Race the bot'], ['watch', 'Watch the bot']], keys: 'Arrow keys to steer, V shows the bot\'s path', fingers: 'Swipe to steer', tools: [['Show path', 'hint']] },
  tetris: { name: 'Tetris', make: tetris, modes: [['play', 'Play'], ['watch', 'Watch the bot']], keys: 'Arrow keys to move and turn, V drops, E hides the outline', fingers: '', pad: true },
  breakout: { name: 'Brick Breaker', make: breakout, modes: [['play', 'Play'], ['watch', 'Watch the bot']], keys: 'Move with the mouse or arrow keys, click or Space to launch', fingers: 'Slide to move, let go to launch' },
  life: { name: 'Game of Life', make: life, modes: RULES.map((r, i) => [String(i), r[0]]), keys: 'Draw with the mouse. Space plays, 1 to 8 change the rule, R fills at random, C clears', fingers: 'Draw with your finger', tools: [['Step', 'step'], ['Random', 'r'], ['Clear', 'c'], ['Glider gun', 'gun']] },
};
const store = { get: (k) => { try { return +localStorage.getItem(`arcade-${k}`) || 0; } catch { return 0; } }, set: (k, v) => { try { localStorage.setItem(`arcade-${k}`, v); } catch { /* private window */ } } };
function fit(canvas, game, wide, high) { const [w, h] = game.size, k = Math.min(wide / w, high / h), d = Math.min(2, devicePixelRatio || 1); canvas.style.width = `${w * k}px`; canvas.style.height = `${h * k}px`; canvas.width = Math.round(w * k * d); canvas.height = Math.round(h * k * d); canvas.getContext('2d').setTransform(k * d, 0, 0, k * d, 0, 0); }

/* ---------- the front page: every game playing itself ---------- */
const LETTERS = { A: '01110 10001 11111 10001 10001', R: '11110 10001 11110 10010 10001', C: '01111 10000 10000 10000 01111', D: '11110 10001 10001 10001 11110', E: '11111 10000 11110 10000 11111' }, TINT = ['#ff0000', '#2a3cff', '#00ff00', '#ffff00', '#a020f0', '#ff1493'];
function title(now) {
  const c = $('title'), g = c.getContext('2d'), cols = 37, rows = 7, u = Math.max(6, Math.floor(c.clientWidth * Math.min(2, devicePixelRatio || 1) / cols)); if (c.width !== cols * u + 1) { c.width = cols * u + 1; c.height = rows * u + 1; } g.fillStyle = '#000028'; g.fillRect(0, 0, c.width, c.height);
  [...'ARCADE'].forEach((l, i) => { const drop = calm ? 0 : Math.min(0, Math.floor((now - i * 130) / 45) - 7); LETTERS[l].split(' ').forEach((r, y) => [...r].forEach((v, x) => { if (v === '1') { g.fillStyle = TINT[i]; g.fillRect((1 + i * 6 + x) * u, (1 + y + drop) * u, u, u); } })); });
  g.strokeStyle = '#c8c8c8'; g.beginPath(); for (let i = 0; i <= cols; i++) { g.moveTo(i * u + 0.5, 0); g.lineTo(i * u + 0.5, rows * u); } for (let i = 0; i <= rows; i++) { g.moveTo(0, i * u + 0.5); g.lineTo(cols * u, i * u + 0.5); } g.stroke();
}
let demos = [];
for (const [id, G] of Object.entries(GAMES)) { const a = Object.assign(document.createElement('a'), { href: `#${id}`, className: 'cabinet' }), hold = document.createElement('span'), canvas = document.createElement('canvas'), name = Object.assign(document.createElement('b'), { textContent: G.name }); canvas.setAttribute('aria-hidden', 'true'); hold.append(canvas); a.append(hold, name); a.dataset.id = id; $('cabinets').append(a); }
function demo(id) { const g = GAMES[id].make({ mode: 'watch', tall: true }); if (id === 'life') g.paused = false; for (let i = 0; i < 260; i++) g.tick(50); return g; }
const sizeDemos = () => demos.forEach((d) => { const r = d.canvas.parentElement.getBoundingClientRect(); fit(d.canvas, d.game, r.width, r.height); d.game.draw(d.canvas.getContext('2d')); });
function home() { demos = [...document.querySelectorAll('.cabinet')].map((a) => ({ id: a.dataset.id, canvas: a.querySelector('canvas'), game: demo(a.dataset.id), rest: 0 })); sizeDemos(); }

/* ---------- playing ---------- */
let id = null, game = null, mode = 'play', paused = false, started = false; const canvas = $('board'), paint = canvas.getContext('2d');
const tall = () => innerWidth < innerHeight, bestKey = () => `${id}-${mode}`, scored = () => id !== 'life' && mode === 'play';
function start() {
  game = GAMES[id].make({ mode, tall: tall(), sound: (n) => sounds.play(n, id) }); if (id === 'life') { game.setRule(+mode || 0); if (+mode) game.random(); game.paused = false; }
  paused = false; started = id === 'life' || mode === 'watch'; resize(); show(); canvas.focus({ preventScroll: true });
}
function resize() { if (!game) return; canvas.style.width = canvas.style.height = '0'; const r = $('stage').getBoundingClientRect(); fit(canvas, game, r.width, r.height); }
function open(next) {
  id = GAMES[next] ? next : null; document.body.dataset.at = id || 'home'; $('home').hidden = !!id; $('play').hidden = !id; sounds.tune(id); document.title = id ? `${GAMES[id].name}, Anas's Arcade` : 'Anas\'s Arcade'; if (!id) { game = null; home(); return; }
  const G = GAMES[id]; demos = []; mode = G.modes[0][0]; $('name').textContent = G.name; $('mode').replaceChildren(...G.modes.map(([v, t]) => new Option(t, v))); $('mode').setAttribute('aria-label', id === 'life' ? 'Rule' : 'Mode'); $('how').textContent = touch ? G.fingers : G.keys; $('pad').hidden = !(G.pad && touch);
  $('tools').replaceChildren(...(G.tools || []).map(([t, k]) => Object.assign(document.createElement('button'), { type: 'button', textContent: t, onclick: () => { tool(k); canvas.focus(); } }))); scrollTo(0, 0); start();
}
function tool(k) { if (k === 'step') { game.paused = true; game.step(); } else if (k === 'gun') { game.gun(); mode = $('mode').value = '0'; game.paused = false; } else { game.press(k); if (k === 'r') game.paused = false; } show(); }
let shown = '';
function show() {
  if (!game) return; const rest = id === 'life' ? game.paused : paused; let best = store.get(bestKey()); if (scored() && game.score > best) store.set(bestKey(), best = game.score);
  const text = game.over ? `${game.over} ${touch ? 'Tap' : 'Press Space'} to play again.` : !started ? (touch ? 'Tap to start' : 'Press Space or click to start') : id !== 'life' && paused ? 'Paused' : '';
  const line = [id === 'life' ? `Generation: ${game.score}` : `Score: ${game.score}`, game.note, scored() ? `Best: ${best}` : '', id === 'life' && game.still && game.paused ? 'Nothing left to change' : ''].filter(Boolean), now = JSON.stringify([line, text, rest]); if (now === shown) return; shown = now;
  $('score').replaceChildren(...line.map((t) => Object.assign(document.createElement('span'), { textContent: t }))); $('message').textContent = text; $('message').hidden = !text; $('pause').textContent = rest || !started ? 'Play' : 'Pause'; $('pause').disabled = !!game.over;
}
function toggle() { if (game.over) { start(); started = true; return show(); } if (!started) started = true; else if (id === 'life') { game.paused = !game.paused; game.still = false; } else paused = !paused; show(); }
$('pause').onclick = () => { toggle(); canvas.focus(); }; $('again').onclick = start; $('mode').onchange = () => { mode = $('mode').value; if (id === 'life') { game.setRule(+mode); canvas.focus(); show(); } else start(); };
$('sound').onclick = () => { const on = sounds.toggle(id); $('sound').textContent = on ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', on); if (id) canvas.focus(); };

const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
addEventListener('keydown', (e) => {
  if (!game || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT' || (e.target.tagName === 'BUTTON' && /^( |Enter)$/.test(e.key)) || e.target.tagName === 'A') return; const k = e.key.toLowerCase(), way = KEYS[e.key];
  if (e.key === 'Escape') { location.hash = ''; return; }
  if (e.key === ' ') { e.preventDefault(); if (e.repeat) return; if (id === 'breakout' && started && !paused && !game.over && mode === 'play' && game.look().resting) game.press('drop'); else toggle(); return; }
  if (way) { e.preventDefault(); if (e.repeat) return; if (!started) started = true; if (!paused) game.press(way); show(); return; }
  if (e.repeat) return; if (id === 'life') { if (/^[1-8]$/.test(k)) { mode = $('mode').value = String(k - 1); game.setRule(k - 1); } else if (k === 'r' || k === 'c') tool(k); show(); return; }
  if (k === 'r') start(); else if (k === 'p') toggle(); else if (k === 'v' && !paused && started) game.press(id === 'snake' ? 'hint' : 'drop'); else if (k === 'e') game.press('ghost');
});
addEventListener('keyup', (e) => { const k = KEYS[e.key] || (e.key === ' ' && 'drop'); if (k) game?.release?.(k); });
const at = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * game.size[0], (e.clientY - r.top) / r.height * game.size[1]]; }; let swipe = null, woke = false;
$('stage').addEventListener('pointerdown', (e) => { if (!game || e.button) return; canvas.focus({ preventScroll: true }); $('stage').setPointerCapture(e.pointerId); woke = false; if (game.over || !started || (paused && id !== 'life')) { toggle(); woke = true; swipe = null; return; } swipe = [e.clientX, e.clientY]; game.point?.(...at(e), 'down'); });
$('stage').addEventListener('pointermove', (e) => { if (!game || paused || game.over || !started) return; if (id === 'breakout' || (id === 'life' && swipe)) game.point(...at(e), 'move'); if (id === 'snake' && swipe) { const dx = e.clientX - swipe[0], dy = e.clientY - swipe[1]; if (Math.hypot(dx, dy) > 24) { game.press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); swipe = [e.clientX, e.clientY]; } } });
for (const t of ['pointerup', 'pointercancel']) $('stage').addEventListener(t, (e) => { if (game && !woke && swipe) game.point?.(...at(e), 'up'); swipe = null; woke = false; });
for (const b of $('pad').children) { b.onpointerdown = (e) => { e.preventDefault(); if (game.over || !started || paused) return toggle(); game.press(b.dataset.key); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => game?.release?.(b.dataset.key); b.oncontextmenu = (e) => e.preventDefault(); b.onclick = (e) => { if (!e.detail && !game.over && started && !paused) { game.press(b.dataset.key); game.release(b.dataset.key); } }; }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (started && id && id !== 'life' && !game.over) { paused = true; show(); } sounds.tune(null); } else sounds.tune(id); });

let last = performance.now(), begun = last;
function frame(now) {
  const ms = Math.min(50, now - last); last = now;
  if (game) { if (started && !paused) game.tick(ms); game.draw(paint); show(); }
  else { title(now - begun); if (!calm) for (const d of demos) { d.game.tick(ms); d.game.draw(d.canvas.getContext('2d')); if (d.game.over || (d.id === 'life' && (d.game.paused || d.game.score > 400))) { d.rest += ms; if (d.rest > 1500) { d.game = demo(d.id); d.rest = 0; } } } }
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { if (game) { resize(); } else sizeDemos(); }); addEventListener('hashchange', () => open(location.hash.slice(1))); open(location.hash.slice(1)); requestAnimationFrame(frame);
