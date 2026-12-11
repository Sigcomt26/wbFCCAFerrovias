/* =========================================================
   cercanias.js → TREN DE CERCANÍAS (FV-08)
   - "En esta página": resalta la sección visible
   - Imágenes (T-05): clic → visor
   (Los documentos T-06 los pinta documentos.js)
   ========================================================= */
(function () {
  'use strict';
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const links = $$('.toc a[href^="#"]');
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-35% 0px -60% 0px' });
  $$('.pblock').forEach((s) => io.observe(s));
  $$('.pimg[data-img]').forEach((b) => b.addEventListener('click', () =>
    window.FVCA_VIEWER.open({ nombre: b.dataset.alt, ext: 'jpg', url: b.dataset.img, publico: true })));
})();
