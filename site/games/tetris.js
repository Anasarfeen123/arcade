// The tall 10 by 25 board and any-colour-goes blocks from the Python version. The bot finishes what algo.py started.
export const COLS = 10, ROWS = 25; const COLORS = ['#ff0000', '#2a3cff', '#00ff00', '#ffff00', '#a020f0'];
const SHAPES = { Line: [[0, 0], [1, 0], [2, 0], [3, 0]], L: [[0, 0], [0, 1], [1, 1], [2, 1]], Square: [[0, 0], [1, 0], [0, 1], [1, 1]], Snake: [[2, 0], [1, 0], [1, 1], [0, 1]], Inv_L: [[0, 1], [1, 1], [2, 1], [2, 0]], Inv_Snake: [[1, 1], [2, 1], [0, 0], [1, 0]], T: [[0, 1], [1, 1], [2, 1], [1, 0]] };
export const turn = (s) => { const r = s.map(([x, y]) => [-y, x]), mx = Math.min(...r.map((p) => p[0])), my = Math.min(...r.map((p) => p[1])); return r.map(([x, y]) => [x - mx, y - my]); };
export function tetris({ mode = 'play', rand = Math.random, sound = () => {} } = {}) {
  const bot = mode === 'watch', side = 170, g = { size: [COLS * 30 + side, ROWS * 30], score: 0, lines: 0, over: null, ghost: true, note: '' };
  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(null)), bag = [], piece, next, fall = 0, ground = 0, held = {}, repeat = 0, plan = null, beat = 0;
  const pick = () => { if (!bag.length) bag = Object.keys(SHAPES); return { shape: SHAPES[bag.splice(Math.floor(rand() * bag.length), 1)[0]], color: COLORS[Math.floor(rand() * COLORS.length)] }; };
  const fits = (s, x, y, b = board) => s.every(([a, c]) => a + x >= 0 && a + x < COLS && c + y >= 0 && c + y < ROWS && !b[c + y][a + x]);
  const wide = (s) => Math.max(...s.map((p) => p[0])) + 1, landing = (s, x, y, b = board) => { while (fits(s, x, y + 1, b)) y++; return y; };
  function spawn() { piece = next || pick(); next = pick(); piece = { ...piece, x: Math.floor((COLS - wide(piece.shape)) / 2), y: 0 }; fall = ground = 0; plan = null; if (!fits(piece.shape, piece.x, 0)) { g.over = bot ? 'The bot reached the top.' : 'The blocks reached the top.'; sound('over'); } }
  const shift = (dx) => { if (fits(piece.shape, piece.x + dx, piece.y)) { piece.x += dx; ground = 0; return true; } return false; };
  function rotate() { const s = turn(piece.shape); for (const k of [0, -1, 1, -2, 2]) if (fits(s, piece.x + k, piece.y)) { piece.shape = s; piece.x += k; ground = 0; sound('turn'); return; } }
  function lock() {
    for (const [x, y] of piece.shape) board[y + piece.y][x + piece.x] = piece.color; const kept = board.filter((r) => r.some((c) => !c)), n = ROWS - kept.length;
    board = [...Array.from({ length: n }, () => Array(COLS).fill(null)), ...kept]; g.lines += n; g.score += 1 + 10 * n; g.note = `Lines: ${g.lines}`; sound(n ? 'line' : 'land'); spawn();
  }
  const drop = () => { piece.y = landing(piece.shape, piece.x, piece.y); lock(); };
  /** Tries every turn and column, and keeps the one that leaves the lowest, flattest board with the fewest holes. */
  function decide() {
    let best = null, s = piece.shape;
    for (let r = 0; r < 4; r++, s = turn(s)) for (let x = 0; x <= COLS - wide(s); x++) {
      if (!fits(s, x, 0)) continue; const y = landing(s, x, 0), full = new Set(s.map(([a, c]) => (c + y) * COLS + a + x)), is = (c, r2) => board[r2][c] || full.has(r2 * COLS + c), rows = []; let lines = 0;
      for (let q = 0; q < ROWS; q++) { let all = true; for (let c = 0; c < COLS; c++) if (!is(c, q)) { all = false; break; } if (all) lines++; else rows.push(q); }
      let holes = 0, total = 0, bumps = 0, last = null; for (let c = 0; c < COLS; c++) { let h = 0; rows.forEach((q, i) => { if (is(c, q)) h ||= rows.length - i; else if (h) holes++; }); total += h; if (last !== null) bumps += Math.abs(h - last); last = h; }
      const worth = 0.76 * lines - 0.51 * total - 0.72 * holes - 0.18 * bumps; if (!best || worth > best.worth) best = { worth, turns: r, x };
    }
    return best;
  }
  spawn();
  g.tick = (ms) => {
    if (g.over) return;
    if (bot) { beat += ms; if (beat > 70) { beat = 0; plan ||= decide(); if (!plan) drop(); else if (plan.turns) { const s = turn(piece.shape), x = [0, -1, 1, -2, 2, -3, 3].map((k) => piece.x + k).find((v) => fits(s, v, piece.y)); if (x === undefined) drop(); else { piece.shape = s; piece.x = x; plan.turns--; } } else if (piece.x !== plan.x) { if (!shift(Math.sign(plan.x - piece.x))) drop(); } else drop(); } }
    const dir = held.left ? -1 : held.right ? 1 : 0; if (dir) { repeat -= ms; if (repeat <= 0) { shift(dir); repeat = 55; } }
    if (g.over) return; const pace = held.down ? 42 : Math.max(80, 250 * 0.9 ** Math.floor(g.lines / 10)); fall += ms;
    if (fits(piece.shape, piece.x, piece.y + 1)) { ground = 0; if (fall >= pace) { fall = 0; piece.y++; } } else if ((ground += ms) > 400) lock();
  };
  g.press = (k) => { if (g.over) return; if (k === 'ghost') g.ghost = !g.ghost; if (bot) return; if (k === 'left' || k === 'right') { shift(k === 'left' ? -1 : 1); held = { ...held, left: k === 'left', right: k === 'right' }; repeat = 170; } if (k === 'down') held.down = true; if (k === 'up') rotate(); if (k === 'drop') drop(); };
  g.release = (k) => { held[k] = false; };
  g.draw = (c) => {
    c.fillStyle = '#000028'; c.fillRect(0, 0, ...g.size); const cell = (x, y, color) => { c.fillStyle = color; c.fillRect(x * 30, y * 30, 30, 30); };
    board.forEach((r, y) => r.forEach((v, x) => v && cell(x, y, v)));
    if (g.ghost && !g.over) { const y = landing(piece.shape, piece.x, piece.y); c.strokeStyle = piece.color; c.lineWidth = 2; for (const [a, b] of piece.shape) { c.beginPath(); c.roundRect((a + piece.x) * 30 + 2, (b + y) * 30 + 2, 26, 26, 7); c.stroke(); } }
    for (const [a, b] of piece.shape) cell(a + piece.x, b + piece.y, piece.color);
    c.strokeStyle = '#c8c8c8'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= COLS; i++) { c.moveTo(i * 30 + 0.5, 0); c.lineTo(i * 30 + 0.5, ROWS * 30); } for (let i = 0; i <= ROWS; i++) { const p = Math.min(ROWS * 30 - 0.5, i * 30 + 0.5); c.moveTo(0, p); c.lineTo(COLS * 30, p); } c.stroke();
    c.fillStyle = next.color; c.font = 'bold 28px FreeSans, "Helvetica Neue", Helvetica, Arial, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('Next', COLS * 30 + 25, 4); for (const [a, b] of next.shape) { c.fillStyle = next.color; c.fillRect(COLS * 30 + 25 + a * 30, 45 + b * 30, 30, 30); c.strokeRect(COLS * 30 + 25.5 + a * 30, 45.5 + b * 30, 29, 29); }
  };
  g.look = () => ({ board, piece, next }); return g;
}
