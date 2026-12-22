// Neon bricks, P for power-up, and the Dash that ploughs straight through: all from the Python version.
const PALETTE = ['#ff4500', '#00ff00', '#00bfff', '#ff1493', '#ffff00', '#8a2be2', '#ff69b4'], POWERS = ['Extra Balls', 'Speeddown', 'Extra Life', 'Dash'], FONT = 'FreeSans, "Helvetica Neue", Helvetica, Arial, sans-serif';
export function breakout({ mode = 'play', tall = false, rand = Math.random, sound = () => {} } = {}) {
  const bot = mode === 'watch', C = tall ? 8 : 16, R = tall ? 8 : 6, W = C * 90 - 10 + 60, H = tall ? 1150 : 900, r = 15, L = 30, T = 50, PW = 150, PY = H - 40;
  const g = { size: [W, H], score: 0, lives: 3, level: 1, over: null, note: '', flash: null }; let bricks, balls, px = W / 2, held = {}, resting = true, slow = 0, dash = 0, idle = 0, wobble = 0;
  const wall = () => { bricks = []; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const power = rand() > 0.9 ? POWERS[Math.floor(rand() * 4)] : null; bricks.push({ x: L + x * 90, y: T + y * 40, on: true, power, color: power ? '#ff5e57' : PALETTE[Math.floor(rand() * PALETTE.length)] }); } };
  const rest = () => { balls = [{ x: px, y: PY - r, vx: 0, vy: 0 }]; resting = true; idle = 0; }, aim = (b, a) => { b.vx = Math.sin(a); b.vy = -Math.cos(a); };
  const launch = () => { if (resting) { resting = false; aim(balls[0], (rand() < 0.5 ? -1 : 1) * (0.35 + rand() * 0.35)); } }, tell = () => { g.note = `Lives: ${g.lives}`; };
  wall(); rest(); tell();
  function power(p, b) { g.flash = { text: `${p} activated!`, left: 2000 }; sound('power'); if (p === 'Extra Life') { g.lives++; tell(); } if (p === 'Speeddown') slow = 5000; if (p === 'Dash') dash = 10000; if (p === 'Extra Balls' && balls.length < 5) balls.push({ x: b.x, y: b.y, vx: -b.vx, vy: b.vy }); }
  function fly(b, d) {
    b.x += b.vx * d; b.y += b.vy * d;
    if (b.x < L + r) { b.x = L + r; b.vx = Math.abs(b.vx); } if (b.x > W - L - r) { b.x = W - L - r; b.vx = -Math.abs(b.vx); } if (b.y < r) { b.y = r; b.vy = Math.abs(b.vy); }
    if (b.vy > 0 && b.y + r >= PY && b.y < PY + 14 && Math.abs(b.x - px) < PW / 2 + r) { b.y = PY - r; aim(b, Math.max(-1, Math.min(1, (b.x - px) / (PW / 2))) * 1.05 + (rand() - 0.5) * 0.06); sound('paddle'); }
    for (const k of bricks) {
      if (!k.on) continue; const nx = Math.max(k.x, Math.min(k.x + 80, b.x)), ny = Math.max(k.y, Math.min(k.y + 30, b.y)), dx = b.x - nx, dy = b.y - ny; if (dx * dx + dy * dy > r * r) continue;
      k.on = false; g.score += 10; sound('brick'); if (!dash) { if (Math.abs(dx) > Math.abs(dy)) b.vx = Math.sign(dx) * Math.abs(b.vx); else b.vy = (Math.sign(dy) || -Math.sign(b.vy)) * Math.abs(b.vy); } if (k.power) power(k.power, b); if (!dash) break;
    }
    if (Math.abs(b.vy) < 0.2) { b.vy = (Math.sign(b.vy) || 1) * 0.2; const n = Math.hypot(b.vx, b.vy); b.vx /= n; b.vy /= n; }
  }
  g.tick = (ms) => {
    if (g.over) return; const s = ms / 1000; slow = Math.max(0, slow - ms); dash = Math.max(0, dash - ms); if (g.flash && (g.flash.left -= ms) <= 0) g.flash = null;
    if (bot) { idle += ms; if (resting && idle > 500) launch(); const low = balls.filter((b) => b.vy > 0).sort((a, b) => b.y - a.y)[0]; if (low) { const to = low.x + wobble; px += Math.max(-1300 * s, Math.min(1300 * s, to - px)); } else wobble = (rand() - 0.5) * 110; }
    else px += ((held.right ? 1 : 0) - (held.left ? 1 : 0)) * 1300 * s;
    px = Math.max(L + PW / 2, Math.min(W - L - PW / 2, px)); if (resting) { balls[0].x = px; balls[0].y = PY - r; return; }
    const pace = (slow ? 430 : 740 * Math.min(1.5, 1.08 ** (g.level - 1))) * (dash ? 1.4 : 1), steps = Math.ceil(pace * s / 8); for (const b of [...balls]) for (let i = 0; i < steps; i++) fly(b, pace * s / steps);
    balls = balls.filter((b) => b.y < H + r); if (!balls.length) { g.lives--; tell(); slow = dash = 0; sound('miss'); if (g.lives < 1) { g.over = 'No lives left.'; sound('over'); } rest(); }
    if (bricks.every((k) => !k.on)) { g.level++; g.flash = { text: `Wall ${g.level}!`, left: 2000 }; sound('line'); wall(); slow = dash = 0; rest(); }
  };
  g.press = (k) => { if (bot || g.over) return; held[k] = true; if (k === 'drop' || k === 'up') launch(); }; g.release = (k) => { held[k] = false; };
  g.point = (x, y, phase) => { if (bot || g.over) return; px = x; if (phase === 'up') launch(); };
  g.draw = (c) => {
    c.fillStyle = '#1e1e1e'; c.fillRect(0, 0, W, H); c.fillStyle = '#32323c'; c.fillRect(L, T, W - 60, R * 40 - 10); c.strokeStyle = '#646478'; c.lineWidth = 3; c.strokeRect(L, T, W - 60, R * 40 - 10);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold 20px ${FONT}`; for (const k of bricks) if (k.on) { c.fillStyle = k.color; c.beginPath(); c.roundRect(k.x, k.y, 80, 30, 6); c.fill(); if (k.power) { c.fillStyle = '#fff'; c.fillText('P', k.x + 40, k.y + 16); } }
    c.fillStyle = '#fff'; c.fillRect(px - PW / 2, PY, PW, 12); for (const b of balls) { c.beginPath(); c.arc(b.x, b.y, r, 0, 7); c.fill(); if (dash) { c.strokeStyle = '#ff6400'; c.lineWidth = 4; c.beginPath(); c.arc(b.x, b.y, r + 6, 0, 7); c.stroke(); } }
    c.font = `bold 34px ${FONT}`; if (g.flash) { c.fillStyle = '#ffff00'; c.fillText(g.flash.text, W / 2, H * 0.55); } c.fillStyle = '#fff'; c.textAlign = 'right'; [['Speeddown', slow], ['Dash', dash]].filter((e) => e[1]).forEach(([n, t], i) => c.fillText(`${n} (${Math.ceil(t / 1000)}s)`, W - L, H * 0.66 + i * 42));
  };
  g.look = () => ({ bricks, balls, px, resting, slow, dash }); return g;
}
