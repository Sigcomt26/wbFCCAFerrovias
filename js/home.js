/* =========================================================
   home.js → INICIO (FV-01)
   0. Carrusel de banners (I-01): cambio automático cada 7 s con barra de
      progreso, flechas, pausa, teclado y deslizar en móvil
   1. Altímetro de la ruta (I-01): sube de Lima a Galera al cargar;
      al elegir una estación el altímetro va a su altitud
   2. Curvas de nivel de fondo en ¿Quiénes somos? (I-03)
   3. Línea de tiempo de Historia (I-05): la línea amarilla se llena
   Angular: HomeComponent + HeroCarouselComponent + AltimeterComponent
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX = 5000;
  const fmt = (n) => n.toLocaleString('en-US');

  /* ---------- 0. CARRUSEL DE BANNERS ---------- */
  (function heroCarousel() {
    const hero = $('#hero');
    if (!hero) return;
    const imgs = $$('.hero__media > *', hero);
    const texts = $$('.hero__text', hero);
    const n = texts.length;
    if (n < 2) return;
    const DUR = 7000;                       // tiempo de cada banner
    const barsBox = $('#heroBars'), cur = $('#heroCur');
    $('#heroTot').textContent = String(n).padStart(2, '0');
    hero.style.setProperty('--dur', DUR / 1000 + 's');
    // una barra (botón) por banner
    barsBox.innerHTML = texts.map((_, i) => '<button type="button" class="hero__bar" aria-label="Ir al banner ' + (i + 1) + '"><i></i></button>').join('');
    const bars = $$('.hero__bar', barsBox);
    let index = 0, timer = null, started = 0, left = DUR;
    let paused = reduce;                    // con movimiento reducido no avanza solo

    function paint() {
      bars.forEach((b, i) => {
        b.classList.toggle('is-done', i < index);
        b.classList.remove('is-active');
        b.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
      void barsBox.offsetWidth;            // reinicia la animación de la barra
      bars[index].classList.add('is-active');
      cur.textContent = String(index + 1).padStart(2, '0');
    }
    function go(i) {
      i = (i + n) % n;
      if (i === index) return;
      const prev = index;
      imgs.forEach((im) => im.classList.remove('is-prev'));
      imgs[prev].classList.add('is-prev');               // la foto anterior queda debajo
      imgs[prev].classList.remove('is-active');
      imgs[i].classList.add('is-active');                 // la nueva entra con cortina
      setTimeout(() => imgs[prev].classList.remove('is-prev'), 1200);
      texts.forEach((t, k) => {
        const on = k === i;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-hidden', on ? 'false' : 'true');
        $$('a, button', t).forEach((a) => a.tabIndex = on ? 0 : -1);
      });
      index = i; left = DUR;
      paint(); schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (paused) return;
      started = performance.now();
      timer = setTimeout(() => go(index + 1), left);
    }
    function hold(on) {                     // pausa temporal (hover en controles, pestaña oculta)
      if (paused) return;
      if (on) { clearTimeout(timer); left = Math.max(400, left - (performance.now() - started)); }
      else schedule();
    }

    $('#heroPrev').addEventListener('click', () => go(index - 1));
    $('#heroNext').addEventListener('click', () => go(index + 1));
    bars.forEach((b, i) => b.addEventListener('click', () => go(i)));
    const pauseBtn = $('#heroPause');
    function setPaused(p) {
      paused = p;
      hero.classList.toggle('is-paused', p);
      pauseBtn.setAttribute('aria-pressed', String(p));
      pauseBtn.setAttribute('aria-label', p ? 'Reanudar banners' : 'Pausar banners');
      if (p) { clearTimeout(timer); left = DUR; bars[index].classList.remove('is-active'); }
      else { left = DUR; paint(); schedule(); }
    }
    pauseBtn.addEventListener('click', () => setPaused(!paused));
    const controls = $('.hero__controls', hero);
    controls.addEventListener('mouseenter', () => hold(true));
    controls.addEventListener('mouseleave', () => hold(false));
    document.addEventListener('visibilitychange', () => hold(document.hidden));
    hero.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });
    let x0 = null;
    hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
    });

    // arranca cuando la página está lista (después del loader / transición)
    document.addEventListener('fvca:ready', () => {
      if (reduce) hero.classList.add('is-paused');
      paint(); if (reduce) bars[index].classList.remove('is-active'); schedule();
    }, { once: true });
  })();

  /* ---------- 1. ALTÍMETRO ---------- */
  const num = $('#altNum'), stName = $('#altSt'), fill = $('#altFill'), zz = $('#altZz');
  const btns = $$('#altScale button');
  const stations = btns.map((b) => ({ alt: +b.dataset.alt, name: b.firstChild.textContent.trim(), btn: b }));
  let current = 150, raf = 0;
  if (zz) { zz.style.strokeDasharray = 1; zz.style.strokeDashoffset = 1; }

  function paint(alt) {
    num.textContent = fmt(Math.round(alt));
    fill.style.height = (alt / MAX * 100) + '%';
    const p = (alt - 150) / (4781 - 150);
    if (zz) zz.style.strokeDashoffset = 1 - Math.max(0, Math.min(1, p));
    const passed = stations.filter((s) => alt >= s.alt - 1);
    const last = passed[passed.length - 1] || stations[0];
    stName.textContent = last.name;
    stations.forEach((s) => s.btn.classList.toggle('is-on', s === last));
  }
  function goTo(target, dur) {
    cancelAnimationFrame(raf);
    const from = current, t0 = performance.now();
    dur = reduce ? 1 : dur || 1200;
    (function step(now) {
      const r = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - r, 3);
      current = from + (target - from) * e;
      paint(current);
      if (r < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  btns.forEach((b) => b.addEventListener('click', () => goTo(+b.dataset.alt)));
  paint(150);

  /* ---------- 2. CURVAS DE NIVEL (referencia a los planos topográficos) ---------- */
  const svg = $('#contours');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    for (let k = 1; k <= 11; k++) {
      const r0 = k * 34, pts = [];
      for (let a = 0; a < 360; a += 6) {
        const t = a * Math.PI / 180;
        const n = Math.sin(t * 3 + k * .5) * 14 + Math.sin(t * 5 - k * .8) * 8 + Math.sin(t * 2 + 1) * 18;
        const r = r0 + n * (k / 6);
        pts.push([400 + Math.cos(t) * r * 1.12, 400 + Math.sin(t) * r * .92]);
      }
      const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      let d = 'M' + mid(pts[pts.length - 1], pts[0]).join(' ');
      pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % pts.length]); d += ' Q' + p.join(' ') + ' ' + m.join(' '); });
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d + 'Z');
      svg.append(path);
    }
  }

  /* ---------- 3. LÍNEA DE TIEMPO I-05 ---------- */
  const htl = $('#htl');
  if (htl) {
    const io = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting) return;
      htl.classList.add('is-in');
      io.disconnect();
    }, { threshold: .35 });
    io.observe(htl);
  }

  document.addEventListener('fvca:ready', () => setTimeout(() => goTo(4781, 2600), 500));
})();
