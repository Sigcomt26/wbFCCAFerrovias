/* =========================================================
   galeria.js → GALERÍA (FV-04) y VISTA AMPLIADA (FV-04b)
   - Filtro por álbum (Todas, Vía y túneles, Puentes, Estaciones, Mantenimiento)
   - 12 imágenes por página con paginador
   - Vista ampliada: imagen, pie, posición (4 / 12), flechas, miniaturas y X;
     teclado (← → Esc) y deslizamiento en móvil
   Datos: window.FVCA_GALLERY (en producción: Gestor › Galería 2.2.2.6)
   Angular: GalleryComponent + LightboxDialogComponent (MatDialog)
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const ALL = window.FVCA_GALLERY || [];
  const PER = 12;
  const grid = $('#ggrid'), pager = $('#gpager'), tabs = $$('#albums button');
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbPos = $('#lbPos'), thumbs = $('#lbThumbs');
  let album = '', page = 1, items = [], idx = 0, lastFocus = null;

  function render(scroll) {
    items = ALL.filter((g) => !album || g.album === album);
    const pages = Math.max(1, Math.ceil(items.length / PER));
    page = Math.min(page, pages);
    const slice = items.slice((page - 1) * PER, page * PER);
    grid.innerHTML = slice.map((g, i) =>
      '<li class="gitem" style="--d:' + (i * .04) + 's"><button type="button" data-i="' + ((page - 1) * PER + i) + '" aria-label="Ampliar: ' + g.pie + '">' +
        '<img src="' + g.src + '" alt="' + g.pie + '" loading="lazy" /><span class="gitem__zoom"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/></svg></span></button>' +
        '<p>' + g.pie + '</p></li>').join('');
    requestAnimationFrame(() => $$('.gitem', grid).forEach((li) => li.classList.add('is-in')));
    if (pages > 1) {
      let h = '<button type="button" data-p="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + ' aria-label="Página anterior">«</button>';
      for (let i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '"' + (i === page ? ' class="is-active" aria-current="page"' : '') + '>' + i + '</button>';
      h += '<button type="button" data-p="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + ' aria-label="Página siguiente">»</button>';
      pager.innerHTML = h;
    } else pager.innerHTML = '';
    if (scroll) $('.gallery').scrollIntoView({ behavior: 'smooth' });
  }

  tabs.forEach((b) => b.addEventListener('click', () => {
    tabs.forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-selected', x === b); });
    album = b.dataset.album; page = 1; render();
  }));
  pager.addEventListener('click', (e) => { const b = e.target.closest('button[data-p]'); if (b && !b.disabled) { page = +b.dataset.p; render(true); } });

  /* ---------- Vista ampliada ---------- */
  function show(i) {
    idx = (i + items.length) % items.length;
    const g = items[idx];
    lbImg.classList.remove('is-in'); void lbImg.offsetWidth;
    lbImg.src = g.src; lbImg.alt = g.pie;
    lbImg.classList.add('is-in');
    lbCap.textContent = g.pie;
    lbPos.textContent = (idx + 1) + ' / ' + items.length;
    $$('button', thumbs).forEach((t, k) => { t.classList.toggle('is-active', k === idx); if (k === idx) t.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    thumbs.innerHTML = items.map((g, k) => '<li><button type="button" data-t="' + k + '" aria-label="' + g.pie + '"><img src="' + g.src + '" alt="" /></button></li>').join('');
    lb.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => lb.classList.add('is-open'));
    show(i);
    $('[data-lb-close]', lb).focus();
  }
  function closeLb() {
    lb.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => { lb.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus();
  }
  grid.addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) openLb(+b.dataset.i); });
  lb.addEventListener('click', (e) => {
    if (e.target.closest('[data-lb-close]') || e.target === lb) closeLb();
    if (e.target.closest('[data-lb-prev]')) show(idx - 1);
    if (e.target.closest('[data-lb-next]')) show(idx + 1);
    const t = e.target.closest('[data-t]'); if (t) show(+t.dataset.t);
  });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  // Deslizar en móvil
  let x0 = null;
  lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  render();
})();
