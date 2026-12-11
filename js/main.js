/* =========================================================
   main.js → comportamiento GLOBAL (todas las páginas)
    1. Utilidades               2. Pantalla de carga (altímetro)
    3. Cabecera, avance y ↑     4. Submenús
    5. Menú móvil               6. Animaciones al scroll
    7. Contadores               8. Idioma ES | EN
    9. Modo revisión de bloques 10. Cabecera interna (títulos y parallax)
   11. Transición entre páginas
   Al terminar la carga se emite "fvca:ready" para los scripts de cada página.
   En Angular: AppComponent + servicios (LoaderService, ScrollService) y
   directivas (appReveal, appCountUp).
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. UTILIDADES ---------- */
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const store = {
    get(type, key) { try { return window[type].getItem(key); } catch (e) { return null; } },
    set(type, key, val) { try { window[type].setItem(key, val); } catch (e) { /* sin almacenamiento */ } }
  };
  const fmt = (n) => n.toLocaleString('en-US');   // 4781 → 4,781

  /* ---------- 2. PANTALLA DE CARGA: altímetro Lima → Galera ----------
     Solo en la 1.ª visita de la sesión (?loader=1 la fuerza). Las altitudes
     de las estaciones son referenciales (validar con FVCA). */
  const STATIONS = [
    { alt: 150, name: 'Lima' }, { alt: 860, name: 'Chosica' }, { alt: 2390, name: 'Matucana' },
    { alt: 3150, name: 'San Mateo' }, { alt: 4150, name: 'Casapalca' }, { alt: 4781, name: 'Galera' }
  ];
  const MAX_ALT = 5000;
  const loader = $('#loader');

  function runLoader() {
    if (!loader || root.classList.contains('is-return')) return finishLoader();
    store.set('sessionStorage', 'fvca-loaded', '1');

    const line = $('#loaderLine'), dot = $('#loaderDot');
    const altEl = $('#loaderAlt'), pctEl = $('#loaderPct'), stEl = $('#loaderStation');
    const gauge = $('#loaderGauge');
    // Marcas del altímetro vertical (una por estación)
    gauge.insertAdjacentHTML('beforeend', STATIONS.map((s) =>
      '<li style="--y:' + (s.alt / MAX_ALT).toFixed(3) + '">' + s.name + '</li>').join(''));
    const marks = $$('li', gauge);
    const len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;

    const duration = reduceMotion ? 200 : 2600;
    const t0 = performance.now();
    function frame(now) {
      const raw = Math.min((now - t0) / duration, 1);
      const t = raw < .5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;   // easeInOutCubic
      line.style.strokeDashoffset = len * (1 - t);
      const p = line.getPointAtLength(len * t);
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      const alt = Math.round(150 + (4781 - 150) * t);
      altEl.textContent = fmt(alt);
      pctEl.textContent = Math.round(t * 100);
      gauge.style.setProperty('--alt', (alt / MAX_ALT).toFixed(3));
      const st = STATIONS.filter((s) => alt >= s.alt);
      stEl.textContent = st[st.length - 1].name;
      marks.forEach((m, i) => m.classList.toggle('is-on', i < st.length));
      if (raw < 1) requestAnimationFrame(frame); else setTimeout(finishLoader, 380);
    }
    requestAnimationFrame(frame);
  }

  function finishLoader() {
    document.body.classList.remove('is-loading');
    if (loader && !root.classList.contains('is-return')) {
      loader.classList.add('is-done');
      setTimeout(() => loader.classList.add('is-gone'), 1100);
    }
    document.dispatchEvent(new CustomEvent('fvca:ready'));
  }

  /* ---------- 3. CABECERA, AVANCE DE LECTURA Y VOLVER ARRIBA ---------- */
  const header = $('#siteHeader');
  const navProgress = $('#navProgress');
  const toTop = $('#toTop'), toTopRing = $('#toTopRing');
  if (toTopRing) { toTopRing.style.strokeDasharray = 1; toTopRing.style.strokeDashoffset = 1; }

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);   // la barra amarilla se oculta y el menú pasa a vidrio
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(y / max, 1) : 0;
    if (navProgress) navProgress.style.setProperty('--p', p);
    if (toTopRing) toTopRing.style.strokeDashoffset = 1 - p;
    if (toTop) toTop.classList.toggle('is-visible', y > window.innerHeight * .8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ---------- 4. SUBMENÚS (Publicaciones · Libro de Reclamaciones) ----------
     Hover en escritorio + flecha para teclado / táctil */
  $$('.has-sub').forEach((li) => {
    const btn = $('.sub-toggle', li);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !li.classList.contains('is-open');
      closeSubmenus();
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
    });
  });
  function closeSubmenus() {
    $$('.has-sub.is-open').forEach((li) => { li.classList.remove('is-open'); $('.sub-toggle', li).setAttribute('aria-expanded', 'false'); });
  }
  document.addEventListener('click', closeSubmenus);

  // Pestañas de Publicaciones (móvil): centra la opción actual
  const tab = $('.pubnav a.is-active');
  if (tab) { const row = tab.parentElement; row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2; }

  /* ---------- 5. MENÚ MÓVIL ---------- */
  const drawer = $('#drawer'), burger = $('#burger');
  function setDrawer(open) {
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-expanded', open);
    document.body.classList.toggle('is-locked', open);
    if (open) $('.drawer__close', drawer).focus(); else burger.focus();
  }
  if (drawer && burger) {
    burger.addEventListener('click', () => setDrawer(true));
    $$('[data-close-drawer]', drawer).forEach((el) => el.addEventListener('click', () => setDrawer(false)));
    $$('.drawer__has-sub > button', drawer).forEach((btn) => btn.addEventListener('click', () => {
      const li = btn.parentElement, open = !li.classList.contains('is-open');
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
    }));
    // Intranet desde el menú móvil: primero se cierra el panel
    $$('[data-intranet]', drawer).forEach((b) => b.addEventListener('click', () => setDrawer(false), true));
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeSubmenus();
    if (drawer && drawer.classList.contains('is-open')) setDrawer(false);
  });

  /* ---------- 6. ANIMACIONES DE ENTRADA ---------- */
  const revealIO = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    revealIO.unobserve(en.target);
  }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
  const startReveals = () => $$('.reveal:not(.is-in)').forEach((el) => revealIO.observe(el));

  /* ---------- 7. CONTADORES (data-count="4781" data-sep="1") ---------- */
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10), sep = el.dataset.sep === '1';
    const dur = reduceMotion ? 1 : 1600, t0 = performance.now();
    (function step(now) {
      const p = Math.min((now - t0) / dur, 1), v = Math.round(target * (1 - Math.pow(1 - p, 4)));
      el.textContent = sep ? fmt(v) : v;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  const countIO = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    animateCount(en.target);
    countIO.unobserve(en.target);
  }), { threshold: .6 });

  /* ---------- 8. IDIOMA ES | EN (se recuerda al navegar) ---------- */
  if (window.FVCA_I18N) {
    window.FVCA_I18N.init();
    const saved = store.get('localStorage', 'fvca-lang') || 'es';
    if (saved !== 'es') window.FVCA_I18N.apply(saved);
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lang]');
      if (!b) return;
      window.FVCA_I18N.apply(b.dataset.lang);
      store.set('localStorage', 'fvca-lang', b.dataset.lang);
    });
  }

  /* ---------- 9. MODO REVISIÓN: ?bloques=1 muestra el bloque del gestor ---------- */
  if (new URLSearchParams(location.search).get('bloques') === '1') document.body.classList.add('show-blocks');

  /* ---------- 10. CABECERA INTERNA: título palabra por palabra y parallax ---------- */
  function splitWords(el) {
    let i = 0;
    const walk = (node) => Array.from(node.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(part));
          const w = document.createElement('span');
          w.className = 'w';
          w.innerHTML = '<i style="--i:' + (i++) + '"></i>';
          w.firstChild.textContent = part;
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  }
  // Solo si la página está en español (en inglés el texto se reemplaza entero)
  if (root.lang !== 'en') $$('[data-split]').forEach(splitWords);

  const pageHero = $('.page-hero');
  if (pageHero && !reduceMotion) {
    const onHero = () => {
      const h = pageHero.offsetHeight, y = Math.min(window.scrollY, h);
      pageHero.style.setProperty('--py', (y * .3) + 'px');
      pageHero.style.setProperty('--fade', (1 - y / h * 1.15).toFixed(3));
    };
    window.addEventListener('scroll', onHero, { passive: true });
    onHero();
  }

  /* ---------- 11. TRANSICIÓN ENTRE PÁGINAS (franjas granate · vino · dorado con logo) ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || reduceMotion || e.defaultPrevented) return;
    const href = a.getAttribute('href');
    if (a.target || a.hasAttribute('download') || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    if (!/^[\w-]+\.html(\?[^#]*)?(#.*)?$/.test(href)) return;   // solo páginas del sitio
    e.preventDefault();
    store.set('sessionStorage', 'fvca-wipe', '1');
    root.classList.add('wipe-cover');
    setTimeout(() => { window.location.href = href; }, 560);   // franjas (0,42 s + 0,12 s de escalonado)
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('wipe-cover', 'is-wipe-in', 'wipe-out'); });

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- ARRANQUE ---------- */
  document.addEventListener('fvca:ready', () => {
    document.body.classList.add('is-ready-page');
    startReveals();
    $$('[data-count]').forEach((el) => countIO.observe(el));
  });
  // API mínima para los scripts de página (reanimar contenido pintado después)
  window.FVCA = { startReveals };

  // Transición de entrada: se descubre apenas el DOM está listo (no espera a las fotos)
  if (root.classList.contains('is-wipe-in')) {
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('wipe-out')));
    setTimeout(() => root.classList.remove('is-wipe-in', 'wipe-out'), 900);
  }
  // Páginas ya visitadas: el contenido arranca sin esperar a 'load'
  // (DOMContentLoaded llega después de que corren los scripts de la página)
  if (document.readyState === 'complete') runLoader();
  else if (root.classList.contains('is-return')) document.addEventListener('DOMContentLoaded', runLoader);
  else window.addEventListener('load', runLoader);
})();
