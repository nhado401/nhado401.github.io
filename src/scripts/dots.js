import { N, ink, makeShapes } from './shapes.js';

// One set of dots that travels down the page and rebuilds itself into each section's picture.
export class Dots {
  constructor(canvas) {
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    this.el = canvas;
    this.shapes = makeShapes(rnd);
    this.dots = Array.from({ length: N }, () => ({ nx: rnd(), ny: rnd(), x: null, y: 0, ox: 0, oy: 0, k: 0.04 + rnd() * 0.07, p: rnd() * 6.28, r: 1.3 + rnd() * 1.1 }));
    this.slots = [...document.querySelectorAll('[data-slot]')].map(n => ({ n, kind: n.dataset.slot }));
    // Dot colors [plain, accent, pulse] that stay readable on each background.
    this.bands = [...document.querySelectorAll('[data-panel], footer')].map(n => ({ n, c: n.hasAttribute('data-dark') ? ['#a9d0ff', '#f2c14e', '#ffffff'] : ['#0a5ca8', '#c27c00', '#0b2545'] }));
    this.step = 0; // which pattern the first screen shows
    this.live = false; // moving, or still pictures for reduced motion
    this.hush = false; // paused while a document is open
    this.ptr = null;
    this.now = null;
    this.listen();
  }
  listen() {
    const move = e => { this.ptr = [e.clientX, e.clientY]; };
    const gone = () => { this.ptr = null; };
    addEventListener('pointermove', move);
    addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') gone(); });
    addEventListener('pointercancel', gone);
    document.documentElement.addEventListener('pointerleave', gone);
    addEventListener('scroll', () => { if (!this.live) this.wake(); }, { passive: true });
    // Poke the dots and they burst, then pull themselves together again.
    addEventListener('pointerdown', e => {
      move(e);
      if (!this.live || e.target.closest('a, button, dialog')) return;
      this.dots.forEach(o => { const dx = o.x - e.clientX, dy = o.y - e.clientY, q = Math.hypot(dx, dy) || 1; if (q < 170) { const f = (170 - q) * 0.9; o.ox += dx / q * f; o.oy += dy / q * f; } });
    });
  }
  show(step) { this.step = step; if (!this.live) this.wake(); }
  wake() {
    cancelAnimationFrame(this.raf);
    const run = t => { if (!this.hush) this.draw(t); if (this.live) this.raf = requestAnimationFrame(run); };
    this.raf = requestAnimationFrame(run);
  }
  // Where dot i belongs inside a section's picture, in window coordinates.
  spot(kind, i, b, t) {
    const o = this.dots[i], w = b.width, h = b.height, m = Math.min(w, h), step = this.step;
    let shape = kind, lit = true;
    if (kind === 'hero') {
      shape = ['wave', 'wave', 'net', 'model'][step];
      if (!step) lit = false;
    }
    const tp = this.live ? t - (this.since || 0) : 0;
    if (kind === 'play') shape = this.live && tp < 2000 ? 'paddle' : 'pen';
    const d = this.shapes[shape][i];
    let x = d.x * w, y = d.y * h;
    if (shape === 'ring') { const u = d.u + t / 5200 * d.v; x = w / 2 + d.r * w * Math.cos(u); y = h / 2 + d.r * w * Math.sin(u); }
    else if (shape === 'wave' && kind !== 'hero') y = h * (0.5 + d.a * Math.sin(d.x * Math.PI * 4 - t / 700) * (0.35 + 0.65 * Math.sin(d.x * Math.PI)));
    else if (d.node) { const q = Math.min(0.036 * w, 0.056 * h); x = d.node[0] * w + q * Math.cos(d.node[2]); y = d.node[1] * h + q * Math.sin(d.node[2]); }
    else if (kind === 'play') { x = w / 2 + (d.x - 0.5) * m; y = h / 2 + (d.y - 0.5) * m; }
    // The pencil writes its line once, then rests at the end of it.
    if (shape === 'pen') {
      const done = this.live ? Math.min(1, Math.max(0, (tp - 2700) / 3000)) : 1;
      if (d.a !== 'ink') { x += done * 0.36 * m; y += (ink(done) - 0.8) * m; }
      else if (d.x > 0.1 + done * 0.36) { x = w / 2 + (done * 0.36 - 0.4) * m; y = h / 2 + (ink(done) - 0.5) * m; }
    }
    x += b.left; y += b.top;
    if (!lit) {
      const p = this.ptr;
      if (p && Math.hypot(x - p[0], y - p[1]) < 120) lit = true;
      else { x = b.left + o.nx * w + 9 * Math.sin(t / 1900 + o.p); y = b.top + o.ny * h + 9 * Math.cos(t / 2300 + o.p); }
    }
    // A pulse of light runs through the network and out from the center of the data model.
    const beat = t / 2400 % 1.5;
    const hot = this.live && (shape === 'net' && Math.abs(d.x - beat) < 0.045 || shape === 'model' && Math.abs(Math.hypot(d.x - 0.5, d.y - 0.5) - beat) < 0.045) && lit;
    // The pickleball bounces.
    const up = kind === 'play' && this.live ? d.a === 'fly' ? 0.06 - 0.2 * Math.abs(Math.sin(tp / 460)) : 0 : 0;
    return [x, y, !lit ? 0 : hot ? 2 : d.g ? 1 : 0, lit, up * m];
  }
  draw(t) {
    const el = this.el, W = document.documentElement.clientWidth, H = innerHeight, d = Math.min(2, window.devicePixelRatio || 1);
    if (el.width !== Math.round(W * d) || el.height !== Math.round(H * d)) { el.width = Math.round(W * d); el.height = Math.round(H * d); el.style.width = W + 'px'; el.style.height = H + 'px'; }
    const c = el.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    const bands = this.bands.map(v => [v.n.getBoundingClientRect().top, v.c]);
    const tint = y => { let r = bands[0][1]; for (const v of bands) if (y >= v[0]) r = v[1]; return r; };
    const boxes = this.slots.map(v => v.n.getBoundingClientRect());
    const dot = (x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill(); };
    const fine = b => Math.max(0.62, Math.min(1, b.width / 560));
    if (!this.live) {
      boxes.forEach((b, j) => { if (b.bottom > 0 && b.top < H) this.dots.forEach((o, i) => { const [x, y, g] = this.spot(this.slots[j].kind, i, b, 0); dot(x, y, o.r * fine(b), tint(y)[g]); }); });
      return;
    }
    // The dots gather at whichever picture is most in view.
    let best = -1, most = 0.12;
    boxes.forEach((b, j) => { const v = Math.max(0, Math.min(b.bottom, H) - Math.max(b.top, 0)) / b.height + (j === this.now ? 0.1 : 0); if (v > most) { most = v; best = j; } });
    this.fade = (this.fade ?? 1) + ((best < 0 ? 0 : 1) - (this.fade ?? 1)) * 0.12;
    if (best >= 0 && best !== this.now) { this.now = best; this.since = t; }
    if (this.now === null) return;
    const b = boxes[this.now], kind = this.slots[this.now].kind, f = Math.min(4, Math.max(0.25, (t - (this.last || t)) / 16.7 || 1)), size = this.size = (this.size ?? 1) + (fine(b) - (this.size ?? 1)) * 0.1;
    this.last = t;
    const p = this.ptr, keep = Math.pow(0.93, f);
    c.globalAlpha = this.fade;
    this.dots.forEach((o, i) => {
      let [x, y, g, lit, up] = this.spot(kind, i, b, t);
      o.up = (o.up || 0) + (up - (o.up || 0)) * (1 - Math.pow(0.65, f));
      if (p && lit && !(kind === 'hero' && !this.step)) { const q = Math.hypot(x - p[0], y - p[1]); if (q < 60 && q > 0) { x += (x - p[0]) / q * (60 - q) * 0.5; y += (y - p[1]) / q * (60 - q) * 0.5; } }
      if (o.x === null) { o.x = x; o.y = y; }
      const k = 1 - Math.pow(1 - o.k, f);
      o.x += (x - o.x) * k; o.y += (y - o.y) * k; o.ox *= keep; o.oy *= keep;
      const yy = o.y + o.oy + o.up;
      dot(o.x + o.ox, yy, o.r * size * (g === 2 ? 1.5 : 1), tint(yy)[g]);
    });
    c.globalAlpha = 1;
  }
}
