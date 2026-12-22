// Short beeps made on the spot, plus the Python Tetris's own music and effects.
let on = false, ctx = null, music = null; const files = {};
const BEEPS = { eat: [[520, 0.06], [780, 0.08]], over: [[300, 0.14], [220, 0.14], [150, 0.25]], turn: [[420, 0.03]], brick: [[640, 0.05]], paddle: [[320, 0.05]], power: [[500, 0.07], [700, 0.07], [1000, 0.12]], miss: [[200, 0.2]], line: [[600, 0.08], [900, 0.12]] };
export const isOn = () => on;
export function toggle(game) { on = !on; if (on) { ctx ||= new AudioContext(); ctx.resume(); } tune(game); return on; }
export function tune(game) { if (on && game === 'tetris') { music ||= Object.assign(new Audio('sound/tetris-music.mp3'), { loop: true, volume: 0.25 }); music.play().catch(() => {}); } else music?.pause(); }
export function play(name, game) {
  if (!on) return; const file = game === 'tetris' && { land: 'sound/land.mp3', line: 'sound/line.mp3' }[name];
  if (file) { files[file] ||= new Audio(file); files[file].currentTime = 0; files[file].volume = 0.6; files[file].play().catch(() => {}); return; }
  let t = ctx.currentTime; for (const [hz, long] of BEEPS[name] || []) { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'square'; o.frequency.value = hz; v.gain.setValueAtTime(0.06, t); v.gain.exponentialRampToValueAtTime(0.001, t + long); o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + long); t += long; }
}
