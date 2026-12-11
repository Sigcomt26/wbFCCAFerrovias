/* =========================================================
   entidades.js → botón flotante ENTIDADES (FV-17 / FV-17b) · GLOBAL
   - Pestaña amarilla fija a la derecha, debajo del menú; baja con el scroll
   - Panel de UNA sola fila que se despliega de derecha a izquierda:
     tarjetas de 140 px (logo arriba, nombre abajo) con 12 px de separación
   - Cuántas caben: (ancho ventana − ancho botón − márgenes) ÷ (140 + 12)
     → en 1366 px caben 7 espacios. El último siempre es “+ N más” (al menos 3),
     que abre la ventana con TODAS (filas de 4 · 2 en tablet · 1 en móvil)
   - Clic en una entidad → su web en una pestaña nueva
   - En móvil la fila se desplaza horizontalmente
   Datos: Gestor Web Ferrovías › Entidades (2.2.2.14), en el orden del gestor;
   la PRIMERA es Ferrocarril Central Andino. Las ocultas no llegan a la web.
   Angular: EntitiesComponent (+ MatDialog para “todas”)
   ========================================================= */
(function () {
  'use strict';

  /* Entidades de EJEMPLO. logo: archivo del gestor; mientras no exista se usa
     un monograma con la sigla
     Logos: assets/entidades/ (PNG sin márgenes, máx. 400×200 px). */
  const ENTIDADES = [
    { nombre: 'Ferrocarril Central Andino', sigla: 'FCCA', color: '#bb2d24', logo: 'assets/entidades/fcca.png', url: 'https://www.ferrocarrilcentral.com.pe' },
    { nombre: 'OSITRAN', sigla: 'OSI', color: '#1d5d9b', logo: 'assets/entidades/ositran.png', url: 'https://www.gob.pe/ositran' },
    { nombre: 'Ministerio de Transportes y Comunicaciones', sigla: 'MTC', color: '#b0121b', logo: 'assets/entidades/mtc.png', url: 'https://www.gob.pe/mtc' },
    { nombre: 'ProInversión', sigla: 'PRO', color: '#0b6e4f', logo: 'assets/entidades/proinversion.png', url: 'https://www.gob.pe/proinversion' },
    { nombre: 'Gobierno Regional de Junín', sigla: 'GRJ', color: '#2e7d32', logo: 'assets/entidades/gr-junin.png', url: 'https://www.regionjunin.gob.pe' },
    { nombre: 'Gobierno Regional de Pasco', sigla: 'GRP', color: '#6a4c93', logo: 'assets/entidades/gr-pasco.png', url: 'https://www.regionpasco.gob.pe' },
    { nombre: 'Municipalidad Provincial de Huancayo', sigla: 'MPH', color: '#5b3a8c', logo: 'assets/entidades/mp-huancayo.png', url: 'https://www.munihuancayo.gob.pe' },
    { nombre: 'Autoridad Portuaria Nacional', sigla: 'APN', color: '#00539b', logo: 'assets/entidades/apn.png', url: 'https://www.gob.pe/apn' },
    { nombre: 'Sociedad Nacional de Minería, Petróleo y Energía', sigla: 'SNM', color: '#8a5a00', logo: 'assets/entidades/snmpe.png', url: 'https://www.snmpe.org.pe' }
  ];

  const CARD = 140, GAP = 12;          // medidas de la especificación (px)
  const $ = (s, c) => (c || document).querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  // Logo de la entidad (archivo del gestor). Sin archivo: monograma con la sigla
  const logo = (e) => e.logo
    ? '<span class="ent-logo ent-logo--img"><img src="' + e.logo + '" alt="" loading="lazy" /></span>'
    : '<span class="ent-logo" style="--ec:' + e.color + '">' + esc(e.sigla) + '</span>';
  const card = (e, i) => '<a class="ent-card" href="' + e.url + '" target="_blank" rel="noopener" style="--d:' + (i * 0.04) + 's">' +
    logo(e) + '<span class="ent-card__name">' + esc(e.nombre) + '</span></a>';

  /* ---------- Botón flotante ---------- */
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ent-fab';
  btn.id = 'entFab';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'entPanel');
  btn.innerHTML = ICON + '<span data-i18n="ent.btn">Entidades</span>';

  /* ---------- Panel de una fila (FC-15) ---------- */
  const panel = document.createElement('div');
  panel.className = 'ent-panel';
  panel.id = 'entPanel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Entidades');
  panel.innerHTML =
    '<div class="ent-panel__head"><b data-i18n="ent.btn">Entidades</b>' +
      '<button type="button" class="ent-x" data-ent-close aria-label="Cerrar">' + X + '</button></div>' +
    '<div class="ent-row" id="entRow"></div>';

  /* ---------- Ventana con todas las entidades (FC-15b) ---------- */
  const modal = document.createElement('div');
  modal.className = 'ent-modal';
  modal.hidden = true;
  modal.innerHTML =
    '<div class="ent-modal__shade" data-ent-all-close></div>' +
    '<div class="ent-modal__box" role="dialog" aria-modal="true" aria-labelledby="entAllTitle">' +
      '<header><div><h2 id="entAllTitle"><span data-i18n="ent.btn">Entidades</span> <em>(' + ENTIDADES.length + ')</em></h2>' +
      '<p data-i18n="ent.lead">Elige una entidad para visitar su web.</p></div>' +
      '<button type="button" class="ent-x" data-ent-all-close aria-label="Cerrar">' + X + '</button></header>' +
      '<div class="ent-grid">' + ENTIDADES.map((e, i) => '<a class="ent-tile" href="' + e.url + '" target="_blank" rel="noopener" style="--d:' + (i * 0.035) + 's">' +
        logo(e) + '<b>' + esc(e.nombre) + '</b><span><span data-i18n="ent.visit">Visitar web</span> ↗</span></a>').join('') + '</div>' +
    '</div>';

  document.body.append(panel, btn, modal);
  const row = $('#entRow', panel);
  const mobile = () => window.matchMedia('(max-width: 640px)').matches;

  /* ---------- Posición: siempre 18 px debajo del menú (que se achica al hacer scroll) ---------- */
  const header = document.getElementById('siteHeader');
  function place() {
    const top = Math.max(12, (header ? header.getBoundingClientRect().bottom : 100) + 18);
    btn.style.top = top + 'px';
    if (mobile()) panel.style.top = (top + btn.offsetHeight + 10) + 'px';                         // móvil: debajo de la pestaña
    else { panel.style.top = top + 'px'; panel.style.right = (btn.offsetWidth + 12) + 'px'; }   // escritorio: a su izquierda
  }
  let raf = 0;
  const onMove = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); };
  window.addEventListener('scroll', onMove, { passive: true });
  if (header) header.addEventListener('transitionend', place);   // el menú terminó de achicarse
  place();

  /** Pinta la fila: entidades que caben + “+ N más” en el último espacio */
  function fill() {
    // Siempre quedan al menos 3 en «+ N más» para que se conozca la ventana con TODAS
    const KEEP = 3;
    let slots;
    if (mobile()) slots = ENTIDADES.length;   // móvil: fila con desplazamiento horizontal
    else {
      // (ancho de la ventana − ancho del botón − márgenes) ÷ (140 + 12)
      // márgenes = 12 px entre pestaña y panel + 24 px al borde izquierdo + padding interno del panel (16 + 16)
      const margins = 12 + 24 + 32;
      slots = Math.max(2, Math.floor((window.innerWidth - btn.offsetWidth - margins) / (CARD + GAP)));   // 1366 px → 7 espacios
    }
    const n = Math.max(1, Math.min(slots - 1, ENTIDADES.length - KEEP));
    const shown = ENTIDADES.slice(0, n), more = ENTIDADES.length - n;
    row.innerHTML = shown.map(card).join('') +
      (more ? '<button type="button" class="ent-card ent-card--more" data-ent-all style="--d:' + (shown.length * 0.04) + 's"><b>+ ' + more + '</b><span data-i18n="ent.more">más</span></button>' : '');
  }

  let lastFocus = null;
  function openPanel() {
    lastFocus = document.activeElement;
    place();
    fill();
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    btn.classList.add('is-open');
    requestAnimationFrame(() => panel.classList.add('is-open'));
    // Textos de la fila recién creada en el idioma activo
    if (window.FVCA_I18N && document.documentElement.lang === 'en') window.FVCA_I18N.apply('en');
  }
  function closePanel() {
    panel.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    btn.classList.remove('is-open');
    setTimeout(() => { panel.hidden = true; }, 350);
  }
  function openAll() {
    closePanel();
    modal.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => modal.classList.add('is-open'));
    $('.ent-x', modal).focus();
  }
  function closeAll() {
    modal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => { modal.hidden = true; }, 300);
    btn.focus();
  }

  btn.addEventListener('click', () => (panel.hidden ? openPanel() : closePanel()));
  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-ent-close]')) { closePanel(); btn.focus(); }
    if (e.target.closest('[data-ent-all]')) openAll();
  });
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-ent-all-close]')) closeAll(); });
  // Botón "Entidades" del menú móvil: cierra el menú y abre el panel
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-ent-open]')) return;
    const drawer = document.getElementById('drawer');
    if (drawer && drawer.classList.contains('is-open')) $('[data-close-drawer]', drawer).click();
    setTimeout(openPanel, 250);
  });
  // Clic fuera del panel o Esc → cerrar
  document.addEventListener('click', (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target) && !e.target.closest('[data-ent-open]')) closePanel();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!modal.hidden) closeAll(); else if (!panel.hidden) { closePanel(); btn.focus(); }
  });
  // Al cambiar el ancho de la ventana se recalcula cuántas caben
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { place(); if (!panel.hidden) fill(); }, 150); });
})();
