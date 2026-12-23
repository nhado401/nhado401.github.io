// One section per screen. Content moves in as it enters the screen and out as it leaves, in both directions.
export function startScroll(dots, viewer, still) {
  const page = document.documentElement, nav = document.querySelector('[data-nav]'), all = [...document.querySelectorAll('[data-panel]')], items = [...document.querySelectorAll('[data-reveal]')];
  let live = false, paged = false, glide = 0, rest = scrollY, quiet = 0, last = 0, size = 0, ended = 0, guard = 0, sum = 0;
  const tops = () => all.map(n => Math.round(Math.min(n.getBoundingClientRect().top + scrollY - nav.offsetHeight, page.scrollHeight - innerHeight)));
  // Glide to the next section in a direction, measured from where the page last rested.
  const step = dir => {
    const y = tops(), to = dir > 0 ? y.find(v => v > rest + 4) : y.filter(v => v < rest - 4).pop();
    go(to === undefined ? rest : to);
  };
  const go = (to, ms = 800) => {
    const from = scrollY, t0 = performance.now();
    cancelAnimationFrame(glide); clearTimeout(quiet); rest = to;
    if (Math.abs(to - from) < 2) { glide = 0; return; }
    const run = t => {
      const q = Math.min(1, Math.max(0, (t - t0) / ms)), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      scrollTo({ top: from + (to - from) * e, behavior: 'instant' });
      if (q < 1) glide = requestAnimationFrame(run); else { glide = 0; ended = performance.now(); }
    };
    glide = requestAnimationFrame(run);
  };
  const wheel = e => {
    if (viewer.open) { e.preventDefault(); return; }
    if (!paged && !e.ctrlKey && (glide || (performance.now() < guard && Math.abs(e.deltaY) < 10))) { e.preventDefault(); return; }
    if (!paged || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    e.preventDefault();
    const now = performance.now(), a = Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1), fresh = now - last > 140, steady = a >= 60 && a >= size * 0.98 && now - ended > 250;
    last = now; size = a; sum = fresh ? a : sum + a;
    if (fresh) used = false;
    // Just after a menu click, leftover finger movement must not carry the page past its destination.
    if (glide || now < guard) { used = true; return; }
    // A trackpad keeps sending fading events after one swipe; only a new gesture or a steadily turned wheel moves on.
    if (steady || (!used && sum >= 4)) { used = true; step(Math.sign(e.deltaY)); }
  };
  // Keyboard, scrollbar and link jumps: once the page stops, finish the move in the direction it was going.
  const settle = () => {
    if (glide) return;
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      if (!paged || glide || held) return;
      const d = scrollY - rest, y = tops();
      if (Math.abs(d) < 8) return;
      const to = d > 0 ? y.find(v => v >= scrollY - 8) : y.filter(v => v <= scrollY + 8).pop();
      go(to === undefined ? y[y.length - 1] : to);
    }, 180);
  };
  let held = false, used = false;
  // Menu links glide to their section and stay there.
  const link = e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const n = document.querySelector(a.getAttribute('href'));
    if (!n) return;
    e.preventDefault();
    const spot = paged ? n.closest('[data-panel]') || n : n, to = Math.max(0, Math.round(Math.min(spot.getBoundingClientRect().top + scrollY - nav.offsetHeight, page.scrollHeight - innerHeight)));
    const ms = still.matches ? 0 : Math.min(1300, 750 + Math.abs(to - scrollY) * 0.12);
    guard = performance.now() + ms + 700;
    if (ms) go(to, ms); else { cancelAnimationFrame(glide); glide = 0; rest = to; scrollTo({ top: to, behavior: 'instant' }); }
    n.tabIndex = -1; n.style.outline = 'none'; n.focus({ preventScroll: true });
    history.replaceState(history.state, '', a.getAttribute('href'));
  };
  const grab = () => { if (!paged && glide) { cancelAnimationFrame(glide); glide = 0; } };
  const hold = () => { held = true; }, drop = () => { held = false; settle(); };
  const put = (n, side, i) => {
    n.style.transition = live ? `opacity ${side ? 0.35 : 0.8}s ease ${i * 0.09}s, transform ${side ? 0.35 : 0.9}s cubic-bezier(0.2, 0.7, 0.2, 1) ${i * 0.09}s` : 'none';
    n.style.opacity = side ? '0' : ''; n.style.transform = side ? `translateY(${side * 64}px) scale(0.97)` : '';
  };
  const io = new IntersectionObserver(es => {
    if (!live) return;
    let i = 0;
    es.forEach(e => e.isIntersecting ? put(e.target, 0, i++) : e.target.contains(document.activeElement) || put(e.target, e.boundingClientRect.top > innerHeight / 2 ? 1 : -1, 0));
  }, { rootMargin: '-7% 0px -7% 0px' });
  const fit = () => {
    const at = paged && !glide ? tops().findIndex(v => Math.abs(v - rest) < 4) : -1;
    // Very tall windows, tiny windows and reduced motion get the plain page with everything visible.
    live = !still.matches && innerHeight >= 480 && innerHeight <= 1600;
    const top = nav.offsetHeight, room = innerHeight - top;
    all.forEach(n => { n.style.minHeight = live ? room + 'px' : '720px'; });
    page.style.scrollPaddingTop = top + 'px';
    // Step section by section only when every section fits on the screen; otherwise long sections scroll freely.
    paged = live && all.every(n => n.offsetHeight <= room + 2);
    // Resizing the window keeps the visitor on the same section.
    if (paged && at > 0) { rest = tops()[at]; scrollTo({ top: rest, behavior: 'instant' }); }
    io.disconnect();
    if (live) items.forEach(n => io.observe(n)); else { items.forEach(n => put(n, 0, 0)); }
    dots.live = live; dots.wake();
  };
  const plain = () => { live = false; items.forEach(n => put(n, 0, 0)); };
  const focus = e => { const n = e.target.closest('[data-reveal]'); if (n) put(n, 0, 0); };
  fit();
  // A shared link such as /#notes opens on its section.
  const land = () => {
    const n = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (!n) return;
    const spot = paged ? n.closest('[data-panel]') || n : n;
    rest = Math.max(0, Math.round(Math.min(spot.getBoundingClientRect().top + scrollY - nav.offsetHeight, page.scrollHeight - innerHeight)));
    scrollTo({ top: rest, behavior: 'instant' });
  };
  let moved = false;
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(name => addEventListener(name, () => { moved = true; }, { once: true, passive: true }));
  land();
  // Text can change height once the fonts arrive.
  document.fonts.ready.then(() => { fit(); if (!moved) land(); });
  addEventListener('wheel', wheel, { passive: false }); addEventListener('scroll', settle, { passive: true }); addEventListener('pointerdown', hold); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  addEventListener('resize', fit); still.addEventListener('change', fit); addEventListener('beforeprint', plain); addEventListener('afterprint', fit); addEventListener('focusin', focus); addEventListener('click', link); addEventListener('touchstart', grab, { passive: true });
}
