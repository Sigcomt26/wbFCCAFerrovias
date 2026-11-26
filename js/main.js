/* =========================================================
   Ferrovías Central Andina — interacciones (comentado paso a paso)
   ========================================================= */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Siempre empezar arriba: si el navegador restaura el scroll al recargar, las cards
  // quedarían a la vista y su animación se gastaría detrás de la pantalla de carga.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------------------------------------------------------
     1. LOADER: escribe "Ferrovías" letra por letra y llena la barra
     --------------------------------------------------------- */
  const word = $('#loaderWord');
  'Ferrovías'.split('').forEach((ch, i) => {
    const s = document.createElement('i');
    s.textContent = ch;
    s.style.animationDelay = 0.5 + i * 0.07 + 's';
    word.append(s);
  });

  const loader = $('#loader');
  const bar    = $('#loaderBar');
  const pctEl  = $('#loaderPct');
  const altEl  = $('#loaderAlt');
  const sunEl  = $('#sunGlow');
  const mtnFar = $('#mtnFar'), mtnNear = $('#mtnNear');
  // El splash se muestra solo en la primera carga de la sesión; al navegar entre páginas se omite
  // (la clase no-splash la pone un script inline en el <head> para evitar parpadeos).
  const skipSplash = document.documentElement.classList.contains('no-splash');
  try { sessionStorage.setItem('splashSeen', '1'); } catch (e) {}
  const MIN_TIME = skipSplash ? 1 : (reduceMotion ? 300 : 3400);
  const NS = 'http://www.w3.org/2000/svg';
  let pageLoaded = false;
  window.addEventListener('load', () => (pageLoaded = true));

  /* Escena en perspectiva: durmientes y hitos que avanzan hacia el espectador.
     z va de 0 (horizonte) a 1 (frente); u = z^2.2 simula la perspectiva. */
  const HORIZON = 130, DEPTH = 170, HALF = 150;           // geometría del SVG (viewBox 400x300)
  const sleepersG = $('#sleepers'), postsG = $('#posts');
  const sleepers = Array.from({ length: 14 }, () => sleepersG.appendChild(document.createElementNS(NS, 'line')));
  const posts = Array.from({ length: 6 }, () => {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = '<line stroke="#0f2236" stroke-linecap="round"/><circle fill="#e9a825"/>';
    return postsG.appendChild(g);
  });
  let travel = 0;                                         // distancia recorrida (0..∞)
  const persp = z => Math.pow(z, 2.2);

  function drawScene(p) {
    sleepers.forEach((ln, k) => {
      const u = persp(((k / sleepers.length) + travel) % 1);
      const y = HORIZON + DEPTH * u, half = HALF * u + 14 * u + 3;
      ln.setAttribute('x1', 200 - half); ln.setAttribute('x2', 200 + half);
      ln.setAttribute('y1', y); ln.setAttribute('y2', y);
      ln.setAttribute('stroke-width', 0.6 + 5 * u);
      ln.setAttribute('opacity', Math.min(1, u * 4));
    });
    posts.forEach((g, k) => {
      const side = k % 2 ? 1 : -1;
      const u = persp(((k / posts.length) * 1.0 + travel * 0.5) % 1);
      const y = HORIZON + DEPTH * u, x = 200 + side * (HALF * u + 46 * u + 10);
      const hgt = 6 + 40 * u;
      const [ln, dot] = g.children;
      ln.setAttribute('x1', x); ln.setAttribute('x2', x); ln.setAttribute('y1', y); ln.setAttribute('y2', y - hgt);
      ln.setAttribute('stroke-width', 0.8 + 3 * u);
      dot.setAttribute('cx', x); dot.setAttribute('cy', y - hgt); dot.setAttribute('r', 0.9 + 3 * u);
      g.setAttribute('opacity', Math.min(1, u * 5));
    });
    // El sol sube y crece con el progreso; las montañas se desplazan con paralaje
    sunEl.setAttribute('r', 26 + 44 * p);
    sunEl.setAttribute('cy', 118 - 18 * p);
    mtnFar.setAttribute('transform', `translate(${-10 * p} 0)`);
    mtnNear.setAttribute('transform', `translate(${-26 * p} 0)`);
  }

  const ease = t => 1 - Math.pow(1 - t, 3);
  const t0 = performance.now();
  let last = t0;
  (function tick(now) {
    const dt = Math.max(0, Math.min(now - last, 50)); last = now;   // nunca negativo: el 1.er frame de rAF puede ser anterior a t0
    const t = Math.min((now - t0) / MIN_TIME, 1);
    const p = pageLoaded ? ease(t) : Math.min(ease(t), .96);   // no llega a 100 hasta que cargue todo
    travel += dt * (0.00035 + p * 0.0007);                     // el tren acelera al subir
    bar.style.width = p * 100 + '%';
    pctEl.textContent = Math.round(p * 100);
    altEl.textContent = Math.round(p * 4781).toLocaleString('en-US');
    drawScene(p);
    if (p >= 1) return done();
    requestAnimationFrame(tick);
  })(t0);

  const heroVideo = $('#heroVideo');
  if (reduceMotion && heroVideo) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }

  function done() {
    if (heroVideo && !reduceMotion) { heroVideo.currentTime = 0; heroVideo.play().catch(() => {}); }
    loader.classList.add('is-done');
    document.body.classList.remove('is-loading');
    setTimeout(() => { document.body.classList.add('is-ready'); startReveals(); }, skipSplash ? 0 : 350);
    setTimeout(() => loader.classList.add('is-gone'), skipSplash ? 0 : 1600);
  }

  /* ---------------------------------------------------------
     2. Título dividido por palabras (data-split)
     --------------------------------------------------------- */
  $$('[data-split]').forEach(el => {
    const drop = el.dataset.split === 'drop';   // "drop": cada letra cae por separado
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part.trim()) return frag.append(part);
          const w = document.createElement('span');
          if (drop) {
            w.className = 'word word--drop';
            w.setAttribute('aria-hidden', 'true');
            w.innerHTML = [...part].map(ch => `<span class="char" style="--i:${i++}">${ch}</span>`).join('');
          } else {
            w.className = 'word';
            w.innerHTML = `<span style="--i:${i++}">${part}</span>`;
          }
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    if (drop) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
  });

  /* ---------------------------------------------------------
     3. Reveal al hacer scroll + contadores
     --------------------------------------------------------- */
  function runCounters(scope) {
    $$('[data-count]', scope).forEach(el => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const end = +el.dataset.count, sep = el.dataset.sep === ',', t0 = performance.now(), dur = 1800;
      const step = now => {
        const p = Math.min((now - t0) / dur, 1);
        const v = Math.round(end * (1 - Math.pow(1 - p, 4)));
        el.textContent = sep ? v.toLocaleString('en-US') : v;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    runCounters(e.target);
    io.unobserve(e.target);
  }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  // Los reveals se observan solo cuando termina la carga (startReveals): así ninguna
  // animación ocurre "por detrás" del loader.
  function startReveals() { $$('.reveal:not(.is-in)').forEach(el => io.observe(el)); }

  /* ---------------------------------------------------------
     4. Nav: fondo al hacer scroll, enlace activo, menú móvil, parallax
     --------------------------------------------------------- */
  const nav = $('#nav');
  const links = $$('.menu > a:not(.btn)').filter(a => a.getAttribute('href').startsWith('#') && a.getAttribute('href').length > 1);
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const heroImg = $('[data-parallax-img]');

  function onScroll() {
    nav.classList.toggle('is-scrolled', scrollY > 40);
    const y = scrollY + innerHeight * .35;
    let cur = secs[0];
    secs.forEach(s => { if (s.offsetTop <= y) cur = s; });
    links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + cur.id));

    if (!reduceMotion && heroImg && scrollY < innerHeight) {
      heroImg.firstElementChild.style.transform = `translate3d(0, ${scrollY * -0.06}px, 0)`;
    }
    updateTimeline();
  }

  /* ---------------------------------------------------------
     5. Línea de tiempo: la línea dorada se llena con el scroll
     --------------------------------------------------------- */
  const tl = $('#timeline');
  const fill = $('#timelineFill');
  function updateTimeline() {
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * .6 - r.top) / r.height, 0), 1);
    fill.style.height = p * 100 + '%';
  }

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------------------------------------------------------
     6. CURVAS DE NIVEL: contornos concéntricos con ruido
        (referencia a los planos topográficos de la ruta)
     --------------------------------------------------------- */
  const svg = $('#contours');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    for (let k = 1; k <= 11; k++) {
      const r0 = k * 34, pts = [];
      for (let a = 0; a < 360; a += 6) {
        const t = a * Math.PI / 180;
        // suma de senos con fases distintas = borde irregular, orgánico
        const n = Math.sin(t * 3 + k * .5) * 14 + Math.sin(t * 5 - k * .8) * 8 + Math.sin(t * 2 + 1) * 18;
        const r = r0 + n * (k / 6);
        pts.push([400 + Math.cos(t) * r * 1.12, 400 + Math.sin(t) * r * .92]);
      }
      // curva suave que pasa por los puntos medios
      const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      let d = 'M' + mid(pts[pts.length - 1], pts[0]).join(' ');
      pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % pts.length]); d += ' Q' + p.join(' ') + ' ' + m.join(' '); });
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d + 'Z');
      svg.append(path);
    }
  }

  /* ---------------------------------------------------------
     7. BORDE QUE SE DIBUJA en las tarjetas de acceso rápido
        Ajusta el rectángulo SVG al tamaño real de cada tarjeta.
     --------------------------------------------------------- */
  /* Forma de la card: esquinas asimétricas (grande arriba-izquierda y abajo-derecha,
     casi recta en las otras dos). El borde SVG sigue exactamente esa forma. */
  function cardPath(w, h, tl, tr, br, bl) {
    const o = 1.25, x0 = o, y0 = o, x1 = w - o, y1 = h - o;
    return `M${x0 + tl} ${y0} H${x1 - tr} A${tr} ${tr} 0 0 1 ${x1} ${y0 + tr} V${y1 - br} A${br} ${br} 0 0 1 ${x1 - br} ${y1} ` +
           `H${x0 + bl} A${bl} ${bl} 0 0 1 ${x0} ${y1 - bl} V${y0 + tl} A${tl} ${tl} 0 0 1 ${x0 + tl} ${y0} Z`;
  }
  // Ajusta el borde SVG a cada card; los radios se leen del CSS (.qcard y .pcard de Proyectos)
  const fitStrokes = () => $$('.qcard, .pcard').forEach(card => {
    const path = $('.qcard__stroke path, .pcard__stroke path', card);
    const w = card.offsetWidth, h = card.offsetHeight;
    if (!path || !w) return;
    const cs = getComputedStyle(card), r = p => parseFloat(cs[p]) || 0;
    path.setAttribute('d', cardPath(w, h, r('borderTopLeftRadius'), r('borderTopRightRadius'), r('borderBottomRightRadius'), r('borderBottomLeftRadius')));
  });
  window.FVCA = { fitStrokes, startReveals };   // lo usa proyectos.js tras pintar/ordenar las cards
  fitStrokes();
  addEventListener('resize', fitStrokes);
  document.fonts?.ready.then(fitStrokes);
})();
