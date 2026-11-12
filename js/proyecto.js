/* =========================================================
   Ferrovías · one page de proyecto
   1) Banner con slides (autoplay, flechas, barras de progreso, teclado, swipe)
   2) Índice lateral que marca la sección visible
   ========================================================= */
(() => {
  'use strict';
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Slider ---------- */
  const banner = $('#pbanner');
  if (banner) {
    const slides = $$('.pslide', banner), dots = $$('.pdots button', banner);
    const cur = $('#pCur'), tot = $('#pTot'), cap = $('#pCap');
    const DUR = 6000;
    let i = 0, timer;
    tot.textContent = String(slides.length).padStart(2, '0');
    banner.style.setProperty('--dur', DUR + 'ms');

    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-on', k === i));
      dots.forEach((d, k) => {
        d.classList.remove('is-on', 'is-done');
        void d.offsetWidth;                                // reinicia la animación de la barra
        if (k < i) d.classList.add('is-done'); else if (k === i) d.classList.add('is-on');
        d.setAttribute('aria-current', k === i);
      });
      cur.textContent = String(i + 1).padStart(2, '0');
      cap.textContent = slides[i].dataset.cap || '';
      clearTimeout(timer);
      if (!reduceMotion && !banner.classList.contains('is-paused')) timer = setTimeout(() => go(i + 1), DUR);
    }
    $('#pPrev').addEventListener('click', () => go(i - 1));
    $('#pNext').addEventListener('click', () => go(i + 1));
    dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
    // Pausa al pasar el mouse sobre el banner
    banner.addEventListener('mouseenter', () => { banner.classList.add('is-paused'); clearTimeout(timer); });
    banner.addEventListener('mouseleave', () => { banner.classList.remove('is-paused'); go(i); });
    // Teclado y gestos táctiles
    addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
    let x0 = null;
    banner.addEventListener('touchstart', e => (x0 = e.touches[0].clientX), { passive: true });
    banner.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
    go(0);
  }

  /* ---------- 2. Índice lateral con scroll-spy ---------- */
  const links = $$('.pindex ol a');
  const parts = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if (parts.length) {
    const spy = () => {
      const y = scrollY + innerHeight * .35;
      let cur = parts[0];
      parts.forEach(p => { if (p.getBoundingClientRect().top + scrollY <= y) cur = p; });
      links.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + cur.id));
    };
    addEventListener('scroll', spy, { passive: true }); spy();
  }

  /* ---------- 3. Pausa el video al salir de pantalla ---------- */
  const v = $('#pVideo');
  if (v) new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); }, { threshold: .1 }).observe(v);
})();
