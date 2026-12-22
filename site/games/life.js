// Cells are lime when they're born and turn white as they age, as in the Python version. Same eight rules, same keys.
export const N = 50;
export const RULES = [['Game of Life', [3], [2, 3]], ['HighLife', [3, 6], [2, 3]], ['Day and Night', [3, 6, 7, 8], [3, 4, 6, 7, 8]], ['Seeds', [2], []], ['Life without death', [3], [0, 1, 2, 3, 4, 5, 6, 7, 8]], ['Maze', [3], [1, 2, 3, 4, 5]], ['Replicator', [1, 3, 5, 7], [1, 3, 5, 7]], ['34 Life', [3, 4], [3, 4]]];
const GUN = '24,0 22,1 24,1 12,2 13,2 20,2 21,2 34,2 35,2 11,3 15,3 20,3 21,3 34,3 35,3 0,4 1,4 10,4 16,4 20,4 21,4 0,5 1,5 10,5 14,5 16,5 17,5 22,5 24,5 10,6 16,6 24,6 11,7 15,7 12,8 13,8'.split(' ').map((p) => p.split(',').map(Number));
export function life({ rand = Math.random } = {}) {
  let age = new Uint8Array(N * N), wait = 0, brush = null; const g = { size: [N * 20, N * 20], score: 0, over: null, paused: true, rule: 0, note: '' }, tell = () => { let n = 0; for (const a of age) if (a) n++; g.alive = n; g.note = `Alive: ${n}`; };
  const wipe = () => { age = new Uint8Array(N * N); g.score = 0; };
  g.step = () => { const [, born, stay] = RULES[g.rule], next = new Uint8Array(N * N); let changed = false;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let n = 0; for (let b = Math.max(0, y - 1); b <= Math.min(N - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(N - 1, x + 1); a++) if ((a !== x || b !== y) && age[b * N + a]) n++; const i = y * N + x, was = age[i]; if (was ? stay.includes(n) : born.includes(n)) next[i] = Math.min(250, was + 1); if (!was !== !next[i]) changed = true; }
    age = next; g.score++; tell(); if (!changed) { g.paused = true; g.still = true; } };
  g.gun = () => { wipe(); g.rule = 0; for (const [x, y] of GUN) age[(y + 6) * N + x + 4] = 1; g.still = false; tell(); }; g.clear = () => { wipe(); g.paused = true; tell(); };
  g.random = () => { wipe(); const few = [3, 6].includes(g.rule); for (let i = 0; i < N * N; i++) { const x = i % N, y = Math.floor(i / N); if (few ? Math.abs(x - 25) < 3 && Math.abs(y - 25) < 3 && rand() < 0.5 : rand() < (g.rule === 2 ? 0.5 : 0.22)) age[i] = 1; } g.still = false; tell(); };
  g.setRule = (n) => { g.rule = n; g.still = false; }; g.gun();
  g.tick = (ms) => { if (g.paused) return; if ((wait += ms) >= 110) { wait = 0; g.step(); } };
  g.press = (k) => { if (/^[1-8]$/.test(k)) g.setRule(k - 1); if (k === 'r') g.random(); if (k === 'c') g.clear(); };
  let last = null; g.point = (px, py, phase) => { const x = Math.floor(px / 20), y = Math.floor(py / 20); if (phase === 'up') { brush = last = null; return; } if (x < 0 || y < 0 || x >= N || y >= N) return; if (phase === 'down') { brush = age[y * N + x] ? 0 : 1; last = [x, y]; } if (brush === null) return; const [lx, ly] = last, n = Math.max(1, Math.abs(x - lx), Math.abs(y - ly)); for (let i = 0; i <= n; i++) age[Math.round(ly + (y - ly) * i / n) * N + Math.round(lx + (x - lx) * i / n)] = brush; last = [x, y]; g.still = false; tell(); };
  g.draw = (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, ...g.size); for (let i = 0; i < N * N; i++) { const a = age[i]; if (a) { c.fillStyle = `rgb(${Math.min(255, 100 + a * 90)},255,${Math.min(255, a * 30)})`; c.fillRect(i % N * 20, Math.floor(i / N) * 20, 20, 20); } } c.strokeStyle = '#3c3c3c'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= N; i++) { const p = Math.min(N * 20 - 0.5, i * 20 + 0.5); c.moveTo(p, 0); c.lineTo(p, N * 20); c.moveTo(0, p); c.lineTo(N * 20, p); } c.stroke(); };
  g.look = () => ({ age }); return g;
}
