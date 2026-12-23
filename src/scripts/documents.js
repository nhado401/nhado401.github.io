// Documents slide up over the page and slide away again, so the visitor never loses their place.
export function startDocuments(dots, viewer, still) {
  const box = document.querySelector('[data-sheet]'), page = box.querySelector('[data-page]'), html = document.documentElement;
  let frame = null, busy = false, mark = false;
  const slide = up => {
    const calm = still.matches, o = { duration: calm ? 120 : up ? 520 : 340, easing: up ? 'cubic-bezier(0.2, 0.8, 0.2, 1)' : 'cubic-bezier(0.5, 0, 0.8, 0.4)', fill: 'both' }, hide = calm ? { opacity: 0 } : { transform: 'translateY(100%)' }, show = calm ? { opacity: 1 } : { transform: 'none' };
    const dim = [{ background: 'rgba(5, 18, 36, 0)' }, { background: 'rgba(5, 18, 36, 0.6)' }];
    try { box.animate(up ? dim : dim.slice().reverse(), { ...o, pseudoElement: '::backdrop' }); } catch (_) {}
    return box.animate(up ? [hide, show] : [show, hide], o).finished.catch(() => {});
  };
  const show = async a => {
    if (viewer.open) return;
    viewer.open = true;
    const name = a.textContent.trim();
    box.setAttribute('aria-label', name); box.querySelector('[data-name]').textContent = name; box.querySelector('[data-tab]').href = a.href;
    const bar = innerWidth - html.clientWidth;
    html.style.overflow = 'hidden'; if (bar) html.style.paddingRight = bar + 'px';
    box.showModal(); box.querySelector('[data-shut]').focus();
    history.pushState({ doc: 1 }, ''); mark = true; // so the browser's Back button closes the document
    await slide(true);
    if (!viewer.open || busy) return;
    // The document loads only after the slide, so loading never makes the slide stutter.
    dots.hush = true;
    frame = document.createElement('iframe'); frame.title = name;
    const f = frame; f.onload = () => { f.style.opacity = '1'; };
    f.src = a.href + '#view=FitH'; page.append(f);
  };
  const tidy = () => {
    if (!viewer.open) return;
    if (frame) { frame.remove(); frame = null; }
    html.style.overflow = ''; html.style.paddingRight = '';
    viewer.open = dots.hush = busy = false;
    if (mark) { mark = false; history.back(); }
  };
  const shut = async () => { if (!viewer.open || busy) return; busy = true; dots.hush = false; await slide(false); if (box.open) box.close(); tidy(); };
  const click = e => {
    const a = e.target.closest('a[href$=".pdf"]');
    if (!a || a.closest('dialog') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // Phones cannot show a PDF inside a page, so there the link opens a new tab.
    if (!box.showModal || navigator.pdfViewerEnabled === false || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    e.preventDefault(); show(a);
  };
  const back = () => { if (viewer.open) { mark = false; shut(); } };
  addEventListener('click', click); addEventListener('popstate', back); box.addEventListener('close', tidy);
  box.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-shut]')) shut(); });
}
