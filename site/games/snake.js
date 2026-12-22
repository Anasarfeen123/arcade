// Your snake is green and the food is blue, as in the Python version. The bot looks for the shortest path, then checks it won't trap itself.
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, ALL = Object.values(DIRS), same = (a, b) => a[0] === b[0] && a[1] === b[1];
export const GOAL = 10;
export function snake({ mode = 'play', rand = Math.random, sound = () => {} } = {}) {
  const race = mode === 'race', N = race ? 16 : 10, key = ([x, y]) => y * N + x, inside = ([x, y]) => x >= 0 && y >= 0 && x < N && y < N;
  const make = (y, bot, flip) => ({ body: [2, 1, 0].map((i) => (flip ? [N - 1 - i, y] : [i, y])), dir: flip ? [-1, 0] : [1, 0], turns: [], bot, ate: 0, dead: false });
  const g = { size: [N * 30, N * 30], score: 0, over: null, hint: false, path: [], wait: 0, hungry: 0 };
  const me = make(race ? N - 3 : 1, mode === 'watch'), them = race ? make(2, true, true) : null, both = [me, them].filter(Boolean); let food;
  const place = () => { const full = new Set(both.flatMap((s) => s.body.map(key))), free = []; for (let i = 0; i < N * N; i++) if (!full.has(i)) free.push([i % N, Math.floor(i / N)]); food = free.length ? free[Math.floor(rand() * free.length)] : null; };
  place();
  /** Shortest way from one cell to another, as a list of cells after the start. */
  function route(from, to, walls) {
    const seen = new Map([[key(from), null]]), line = [from];
    for (const at of line) { if (same(at, to)) { const out = []; for (let c = at; c && !same(c, from); c = seen.get(key(c))) out.unshift(c); return out; } for (const [dx, dy] of ALL) { const n = [at[0] + dx, at[1] + dy]; if (inside(n) && !seen.has(key(n)) && (!walls.has(key(n)) || same(n, to))) { seen.set(key(n), at); line.push(n); } } }
    return null;
  }
  const walls = (bodies) => new Set(bodies.flatMap((b) => b.map(key)));
  function think(s) {
    const others = both.filter((o) => o !== s).map((o) => o.body), head = s.body[0], path = food && route(head, food, walls([s.body.slice(0, -1), ...others]));
    if (s === me || !race) g.path = path || [];
    if (path?.length) {
      if (race) return path[0];
      const after = [...[...path].reverse(), ...s.body].slice(0, s.body.length + 1), tail = after.at(-1);
      if (g.hungry > N * N * 4 || after.length >= N * N - 1 || route(after[0], tail, walls([after.slice(0, -1)]))) return path[0];
    }
    // No safe way to the food, so stay close behind the tail and take the long way round.
    const solid = walls([s.body.slice(0, -1), ...others]), options = ALL.map(([x, y]) => [head[0] + x, head[1] + y]).filter((n) => inside(n) && !solid.has(key(n)));
    let best = null, far = -1; for (const n of options) { const next = [n, ...s.body.slice(0, -1)], way = route(n, next.at(-1), walls([next.slice(0, -1), ...others])), d = way ? way.length + 1 : 0; if (d > far) { far = d; best = n; } }
    return best;
  }
  function move() {
    for (const s of both) { if (s.bot) { const n = think(s); if (n) s.dir = [n[0] - s.body[0][0], n[1] - s.body[0][1]]; } else if (s.turns.length) s.dir = s.turns.shift(); s.next = [s.body[0][0] + s.dir[0], s.body[0][1] + s.dir[1]]; }
    for (const s of both) { s.eats = !!food && same(s.next, food); if (!s.eats) s.body.pop(); }
    for (const s of both) s.dead = !inside(s.next) || both.some((o) => o.body.some((c) => same(c, s.next)) || (o !== s && same(o.next, s.next)));
    let ate = false; for (const s of both) { if (s.dead) continue; s.body.unshift(s.next); if (s.eats) { s.ate++; ate = true; } }
    g.hungry = ate ? 0 : g.hungry + 1; g.score = me.ate; if (ate) { sound('eat'); place(); }
    if (g.hint && !me.bot) think(me); else if (!me.bot) g.path = [];
    if (race) { g.note = `Bot: ${them.ate}. First to ${GOAL} wins.`; const won = them.dead || me.ate >= GOAL, lost = me.dead || them.ate >= GOAL; if (won || lost) g.over = won && lost ? 'A draw!' : won ? 'You beat the bot!' : me.dead ? 'You crashed, so the bot wins.' : 'The bot got there first.'; }
    else if (me.dead) g.over = me.bot ? 'The bot crashed.' : 'You crashed.'; else if (!food) g.over = 'The whole board! That\'s a perfect game.';
    if (g.over) sound('over');
  }
  g.note = race ? `Bot: 0. First to ${GOAL} wins.` : '';
  g.tick = (ms) => { if (g.over) return; g.wait += ms; const pace = me.bot ? 110 : race ? 165 : Math.max(105, 190 - me.ate * 3); if (g.wait >= pace) { g.wait = Math.min(g.wait - pace, pace); move(); } };
  g.press = (k) => { if (k === 'hint') { g.hint = !g.hint; if (g.hint) think(me); else g.path = []; return; } const d = DIRS[k]; if (!d || me.bot || me.turns.length > 2) return; const last = me.turns.at(-1) || me.dir; if (d[0] !== -last[0] || d[1] !== -last[1]) if (!same(d, last)) me.turns.push(d); };
  g.draw = (c) => {
    c.fillStyle = '#000028'; c.fillRect(0, 0, ...g.size); const cell = ([x, y], color, r = 8) => { c.fillStyle = color; c.beginPath(); c.roundRect(x * 30, y * 30, 30, 30, r); c.fill(); };
    for (const p of g.path) cell(p, '#59665f', 4);
    for (const s of both) s.body.forEach((p, i) => cell(p, s.dead ? '#ff0000' : s === them ? (i ? '#ffa500' : '#ffd000') : i ? '#00ff64' : '#00ffa0'));
    if (food) cell(food, '#2a3cff', 0);
    c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= N; i++) { const p = Math.min(N * 30 - 0.5, i * 30 + 0.5); c.moveTo(p, 0); c.lineTo(p, N * 30); c.moveTo(0, p); c.lineTo(N * 30, p); } c.stroke();
  };
  g.look = () => ({ me, them, food, N }); return g;
}
