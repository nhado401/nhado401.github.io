// The pictures the dots can form. Positions run from 0 to 1 inside each picture's box.
export const N = 1300;

// Height of the pencil's wavy line at u, from 0 (start) to 1 (end).
export const ink = u => 0.8 + 0.026 * Math.sin(u * 28);

export function makeShapes(rnd) {
  // A shape is a list of strokes [x1, y1, x2, y2, gold, extra]; dots are spread evenly along them, then shuffled.
  const lay = segs => {
    const len = segs.map(s => Math.hypot(s[2] - s[0], s[3] - s[1])), all = len.reduce((a, b) => a + b, 0), out = [];
    let k = 0, past = 0;
    for (let i = 0; i < N; i++) {
      const d = (i + 0.5) / N * all;
      while (k < segs.length - 1 && past + len[k] < d) past += len[k++];
      const s = segs[k], t = Math.min(1, (d - past) / len[k]);
      out.push({ x: s[0] + (s[2] - s[0]) * t, y: s[1] + (s[3] - s[1]) * t, g: s[4], a: s[5] });
    }
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };
  const arc = (cx, cy, rx, ry, from, to, g) => Array.from({ length: 40 }, (_, i) => { const u = from + (to - from) * i / 40, v = from + (to - from) * (i + 1) / 40; return [cx + rx * Math.cos(u), cy + ry * Math.sin(u), cx + rx * Math.cos(v), cy + ry * Math.sin(v), g]; });
  const wave = [];
  [[0.36, 1], [0.24, 0], [0.12, 0]].forEach(([a, g]) => {
    const y = t => 0.5 + a * Math.sin(t * Math.PI * 4) * (0.35 + 0.65 * Math.sin(t * Math.PI));
    for (let i = 0; i < 80; i++) wave.push([i / 80, y(i / 80), (i + 1) / 80, y((i + 1) / 80), g, a]);
  });
  const model = [];
  const table = (x, y, w, h, rows, g) => {
    model.push([x, y, x + w, y, g], [x, y + h, x + w, y + h, g], [x, y, x, y + h, g], [x + w, y, x + w, y + h, g]);
    for (let r = 1; r < rows; r++) model.push([x + (r > 1 ? 0.025 : 0), y + h * r / rows, x + w * (r > 1 ? 0.75 : 1), y + h * r / rows, g]);
  };
  table(0.36, 0.27, 0.28, 0.46, 6, 1);
  [[0.01, 0.02], [0.75, 0.02], [0.01, 0.66], [0.75, 0.66]].forEach(([x, y]) => {
    table(x, y, 0.24, 0.32, 4, 0);
    const l = x < 0.5, m = y + 0.16, e = y < 0.5 ? 0.4 : 0.6, a = l ? 0.25 : 0.75, b = l ? 0.305 : 0.695;
    model.push([a, m, b, m, 0], [b, m, b, e, 0], [b, e, l ? 0.36 : 0.64, e, 0]);
  });
  const net = [], L = [[0.06, [0.18, 0.5, 0.82]], [0.35, [0.08, 0.36, 0.64, 0.92]], [0.64, [0.18, 0.5, 0.82]], [0.93, [0.5]]], path = [1, 2, 1, 0];
  L.forEach(([x, ys], i) => ys.forEach((y, j) => {
    const g = path[i] === j ? 1 : 0;
    for (let q = 0; q < 14; q++) { const c = v => [x + 0.034 * Math.cos(v * Math.PI / 7), y + 0.052 * Math.sin(v * Math.PI / 7)]; for (let z = 0; z < 2; z++) net.push([...c(q), ...c(q + 1), g]); }
    if (L[i + 1]) L[i + 1][1].forEach((y2, k) => net.push([x + 0.04, y, L[i + 1][0] - 0.04, y2, g && path[i + 1] === k ? 1 : 0]));
  }));
  const pi = Math.PI, book = [];
  [-1, 1].forEach(d => {
    const top = u => 0.2 - 0.12 * Math.sin(u * pi), px = u => 0.5 + d * u * 0.46;
    for (let i = 0; i < 20; i++) for (const [o, g] of [[0, 0], [0.68, 0], [0.18, 1], [0.32, 1], [0.46, 1]]) { const u = i / 20, v = (i + 1) / 20; if (!g || (u >= 0.15 && v <= 0.9)) book.push([px(u), top(u) + o, px(v), top(v) + o, g]); }
    book.push([px(1), top(1), px(1), top(1) + 0.68, 0]);
  });
  book.push([0.5, 0.2, 0.5, 0.88, 0]);
  // Sports: place(list, x, y, angle, tag) turns a drawing and moves it; tag 'fly' marks the part that bounces.
  const place = (list, cx, cy, q, tag) => list.map(([a, b, c, d, g]) => { const f = (x, y) => [cx + x * Math.cos(q) - y * Math.sin(q), cy + x * Math.sin(q) + y * Math.cos(q)]; return [...f(a, b), ...f(c, d), g, tag]; });
  const poly = (pts, g) => pts.slice(1).map((v, i) => [...pts[i], ...v, g]);
  const face = (w, h, c, g) => [[-w + c, -h, w - c, -h, g], [w, -h + c, w, h - c, g], [-w, -h + c, -w, h - c, g], ...arc(w - c, -h + c, c, c, -pi / 2, 0, g), ...arc(-w + c, -h + c, c, c, pi, 1.5 * pi, g), ...poly([[w, h - c], [w * 0.82, h - c * 0.35], [0.045, h + 0.05]], g), ...poly([[-w, h - c], [-w * 0.82, h - c * 0.35], [-0.045, h + 0.05]], g)];
  const grip = (w, a, b, n) => [[-w, a, -w, b, 0], [w, a, w, b, 0], [-w, b, w, b, 0], ...Array.from({ length: n }, (_, i) => { const y = a + (b - a) * (i + 0.3) / n; return [-w, y + 0.018, w, y, 1]; })];
  const paddle = [...place([...face(0.2, 0.235, 0.09, 0), ...face(0.178, 0.213, 0.075, 1), ...grip(0.045, 0.285, 0.47, 6)], 0.6, 0.42, 0.6), ...place([...arc(0, 0, 0.085, 0.085, 0, 2 * pi, 0), ...[[0, 0], [0.047, 0.012], [-0.047, -0.012], [0.013, -0.05], [-0.013, 0.05]].flatMap(([x, y]) => arc(x, y, 0.012, 0.012, 0, 2 * pi, 1))], 0.17, 0.36, 0, 'fly')];
  const tilt = ([a, b, c, d, g]) => { const r = (x, y) => [0.1 + (x * 0.707 + y * 0.707), 0.8 + (-x * 0.707 + y * 0.707)]; return [...r(a, b), ...r(c, d), g]; };
  const pen = [[0, 0, 0.13, -0.065, 1], [0, 0, 0.13, 0.065, 1], [0.13, -0.065, 0.13, 0.065, 1], [0.13, -0.065, 0.72, -0.065, 0], [0.13, 0.065, 0.72, 0.065, 0], [0.13, 0, 0.62, 0, 0], [0.62, -0.065, 0.62, 0.065, 0], [0.72, -0.065, 0.72, 0.065, 0]].map(tilt).concat(Array.from({ length: 48 }, (_, i) => [0.1 + i / 48 * 0.36, ink(i / 48), 0.1 + (i + 1) / 48 * 0.36, ink((i + 1) / 48), 1, 'ink']));
  const ring = Array.from({ length: N }, (_, i) => { const o = i % 3; return { u: rnd() * 2 * pi, r: [0.39, 0.435, 0.48][o] + (rnd() - 0.5) * 0.012, v: [1, -0.7, 0.5][o], g: o === 1 ? 1 : 0 }; });
  const T = { wave: lay(wave), net: lay(net), model: lay(model), book: lay(book), paddle: lay(paddle), pen: lay(pen), ring };
  // Dots on a network node are stored by node, so nodes stay round at any proportion.
  T.net.forEach(d => L.forEach(([x, ys]) => ys.forEach(y => { const a = (d.x - x) / 0.034, b = (d.y - y) / 0.052; if (Math.abs(a * a + b * b - 1) < 0.15) d.node = [x, y, Math.atan2(b, a)]; })));
  return T;
}
