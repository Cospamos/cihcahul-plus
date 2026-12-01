import { t } from './i18n.js';

// Click a screenshot on the landing page -> full-screen preview with prev/next.
export function initLightbox() {
  const imgs = [...$$('.visual_example_container img')];
  if (!imgs.length) return;

  let index = 0;
  let overlay = null;
  let lastFocus = null;

  const build = () => {
    overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', t('lb.title'));
    overlay.innerHTML = `
      <button class="lb_close" aria-label="${t('lb.close')}"><i class="fa-solid fa-xmark"></i></button>
      <button class="lb_nav lb_prev" aria-label="${t('lb.prev')}"><i class="fa-solid fa-chevron-left"></i></button>
      <img class="lb_img" alt="">
      <button class="lb_nav lb_next" aria-label="${t('lb.next')}"><i class="fa-solid fa-chevron-right"></i></button>
      <p class="lb_counter"></p>`;
    document.body.append(overlay);

    overlay.on('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('.lb_close').on('click', close);
    overlay.querySelector('.lb_prev').on('click', () => step(-1));
    overlay.querySelector('.lb_next').on('click', () => step(1));

    // Swipe on touch screens
    let x0 = null;
    overlay.on('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    overlay.on('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      x0 = null;
    });
  };

  const render = () => {
    const src = imgs[index];
    const big = overlay.querySelector('.lb_img');
    big.src = src.currentSrc || src.src;
    big.alt = src.alt;
    overlay.querySelector('.lb_counter').textContent = `${index + 1} / ${imgs.length}`;
    const single = imgs.length < 2;
    overlay.querySelectorAll('.lb_nav').forEach((b) => { b.style.display = single ? 'none' : ''; });
  };

  const step = (d) => { index = (index + d + imgs.length) % imgs.length; render(); };

  const onKey = (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Tab') { // keep focus inside the dialog
      const f = [...overlay.querySelectorAll('button')].filter((b) => b.style.display !== 'none');
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  function open(i) {
    index = i;
    lastFocus = document.activeElement;
    if (!overlay) build();
    render();
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    overlay.querySelector('.lb_close').focus();
  }

  function close() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  imgs.forEach((img, i) => {
    img.alt = t('main.shot', { n: i + 1 });
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', t('main.shot_open', { n: i + 1 }));
    img.style.cursor = 'zoom-in';
    img.on('click', () => open(i));
    img.on('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
}
