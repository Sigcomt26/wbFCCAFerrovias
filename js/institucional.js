/* =========================================================
   institucional.js → HISTORIA (FV-03)
   La línea central se llena de dorado según el avance del scroll
   y cada hito se enciende al pasar por él.
   Angular: HistoryComponent
   ========================================================= */
(function () {
  'use strict';
  const list = document.getElementById('miles'), fill = document.getElementById('milesFill');
  if (!list || !fill) return;
  function onScroll() {
    const r = list.getBoundingClientRect(), vh = window.innerHeight;
    const p = Math.max(0, Math.min(1, (vh * .6 - r.top) / r.height));
    fill.style.height = (p * 100) + '%';
    list.querySelectorAll('.mile').forEach((m) => {
      const d = m.querySelector('.mile__dot').getBoundingClientRect();
      m.classList.toggle('is-lit', d.top < vh * .6);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  document.addEventListener('fvca:ready', onScroll);
})();
