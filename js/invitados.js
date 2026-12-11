/* =========================================================
   invitados.js → acceso de invitados a PROYECTOS PRIVADOS (FV-06b) · GLOBAL
   - Proyectos es el ÚNICO menú con candado. Sin sesión se ven solo los
     proyectos Públicos; con sesión, además, SOLO los Privados asignados.
   - El modal se abre con "Acceso invitados" (aviso de Proyectos) o al abrir
     un proyecto privado sin sesión (en ese caso, cerrar vuelve a Proyectos).
   - 5 intentos fallidos → bloqueo de 15 minutos.
   - Sesión: hasta cerrar el navegador, "Cerrar sesión" o 30 min sin actividad.
   - Permisos: Ver (siempre) · Descargar · Cargar (checks del Gestor 2.2.2.13).
   - Los invitados se crean en el Gestor Web Ferrovías, NO en Seguridad.
   - NO es el acceso del botón Intranet (ese es del personal de FVCA).

   OJO — MAQUETA: la validación corre en el navegador y las credenciales de
   demo se leen aquí: NO protegen nada. En producción el login lo valida el
   servidor y los documentos privados se entregan solo con sesión válida.
   Angular: GuestAuthService + GuestLoginDialogComponent (MatDialog).
   ========================================================= */
window.FVCA_GUEST = (function () {
  'use strict';

  /* Invitados de demostración (en producción: Gestor › Invitados 2.2.2.13) */
  const DEMO = [
    { usuario: 'invitado', clave: 'fvca2026', nombre: 'Juan Pérez', empresa: 'Minera Andes',
      permisos: { ver: true, descargar: true, cargar: true }, proyectos: ['01', '04'] },
    { usuario: 'consulta', clave: 'fvca2026', nombre: 'María Torres', empresa: 'Consultora Vial',
      permisos: { ver: true, descargar: false, cargar: false }, proyectos: ['01', '05'] }
  ];
  const KEY = 'fvcaGuest', LOCK_KEY = 'fvcaGuestLock';
  const MAX_FAILS = 5, LOCK_MS = 15 * 60 * 1000, IDLE_MS = 30 * 60 * 1000;

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const root = document.documentElement;
  const st = {
    get(t, k) { try { return JSON.parse(window[t].getItem(k)); } catch (e) { return null; } },
    set(t, k, v) { try { window[t].setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
    del(t, k) { try { window[t].removeItem(k); } catch (e) { /* sin almacenamiento */ } }
  };

  function session() {
    const s = st.get('sessionStorage', KEY);
    if (!s) return null;
    if (Date.now() - s.last > IDLE_MS) { st.del('sessionStorage', KEY); return null; }
    return s;
  }
  function touch() { const s = session(); if (s) { s.last = Date.now(); st.set('sessionStorage', KEY, s); } }
  const lockInfo = () => st.get('localStorage', LOCK_KEY) || { fails: 0, until: 0 };
  const lockedFor = () => Math.max(0, lockInfo().until - Date.now());

  /* ---------- Modal FV-06b ---------- */
  const SVG = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const modal = document.createElement('div');
  modal.className = 'gmodal';
  modal.hidden = true;
  modal.innerHTML =
    '<div class="gmodal__shade" data-g-close></div>' +
    '<form class="gmodal__card" role="dialog" aria-modal="true" aria-labelledby="gTitle" novalidate>' +
      '<button type="button" class="gmodal__x" data-g-close aria-label="Cerrar">' + SVG('<path d="M6 6l12 12M18 6 6 18"/>') + '</button>' +
      '<span class="gmodal__badge">' + SVG('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>') + '</span>' +
      '<h2 id="gTitle" data-i18n="guest.title">Acceso a proyectos privados</h2>' +
      '<p class="gmodal__lead" data-i18n="guest.lead">Ingresa tu usuario y contraseña de invitado para ver los proyectos privados que se te asignaron.</p>' +
      '<p class="gmodal__notice" id="gNotice" hidden></p>' +
      '<label class="gfield"><span><span data-i18n="guest.user">Usuario</span> *</span>' +
        '<input name="usuario" type="text" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="50" required /></label>' +
      '<label class="gfield"><span><span data-i18n="guest.pass">Contraseña</span> *</span>' +
        '<span class="gfield__pw"><input name="clave" type="password" autocomplete="current-password" required />' +
        '<button type="button" class="gfield__eye" aria-label="Mostrar contraseña" aria-pressed="false">' +
          SVG('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>') + '<span data-i18n="guest.show">ver</span></button></span></label>' +
      '<p class="gmodal__err" id="gErr" role="alert" hidden></p>' +
      '<button type="submit" class="btn btn--gold gmodal__submit"><span data-i18n="guest.enter">Ingresar</span>' + SVG('<path d="M5 12h14M13 6l6 6-6 6"/>') + '</button>' +
      '<p class="gmodal__help"><span data-i18n="guest.help">¿No tienes acceso u olvidaste tu contraseña? Escríbenos a</span> <a href="mailto:mesadepartesfvca@fcca.com.pe">mesadepartesfvca@fcca.com.pe</a></p>' +
      '<a class="gmodal__back" href="proyectos.html" data-g-back hidden data-i18n="guest.back">Volver a Proyectos</a>' +
      // Ayuda SOLO para la demo (se elimina en producción)
      '<p class="gmodal__demo"><b>Demo</b> · <code>invitado</code> / <code>fvca2026</code> (ver, descargar y cargar · proyectos 01 y 04) · <code>consulta</code> / <code>fvca2026</code> (solo ver · 01 y 05)</p>' +
    '</form>';
  document.body.appendChild(modal);

  const form = $('form', modal), inU = $('[name=usuario]', form), inP = $('[name=clave]', form);
  const err = $('#gErr', modal), notice = $('#gNotice', modal), submit = $('.gmodal__submit', form), eye = $('.gfield__eye', form);
  let blocking = false, opener = null, lockTimer = null;

  function showErr(msg) {
    err.textContent = msg; err.hidden = false;
    form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake');
  }
  function refreshLock() {
    clearInterval(lockTimer);
    const tick = () => {
      const ms = lockedFor();
      submit.disabled = ms > 0;
      if (ms > 0) {
        const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
        err.textContent = 'Demasiados intentos fallidos. Vuelve a intentarlo en ' + m + ':' + String(s).padStart(2, '0') + ' min.';
        err.hidden = false; err.dataset.lock = '1';
      } else if (err.dataset.lock) { err.hidden = true; delete err.dataset.lock; clearInterval(lockTimer); }
    };
    tick();
    if (lockedFor() > 0) lockTimer = setInterval(tick, 1000);
  }

  /** Abre el acceso. block = proyecto privado sin sesión (cerrar vuelve a Proyectos) */
  function open(opts) {
    opts = opts || {};
    blocking = !!opts.block;
    opener = document.activeElement;
    modal.classList.toggle('gmodal--block', blocking);
    $('[data-g-back]', modal).hidden = !blocking;
    form.reset(); err.hidden = true; inP.type = 'password'; eye.setAttribute('aria-pressed', 'false');
    notice.hidden = !opts.msg; notice.textContent = opts.msg || '';
    modal.hidden = false;
    document.body.classList.add('is-locked');
    if (window.FVCA_I18N && root.lang === 'en') window.FVCA_I18N.apply('en');
    requestAnimationFrame(() => { modal.classList.add('is-open'); inU.focus(); });
    refreshLock();
  }
  function close(force) {
    if (blocking && !session() && !force) { location.href = 'proyectos.html'; return; }
    modal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => { modal.hidden = true; }, 300);
    if (opener && opener.focus) opener.focus();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (lockedFor() > 0) return refreshLock();
    if (!inU.value.trim() || !inP.value) return showErr('Completa usuario y contraseña.');
    const g = DEMO.find((x) => x.usuario === inU.value.trim().toLowerCase() && x.clave === inP.value);
    if (!g) {
      const li = lockInfo();
      li.fails += 1;
      if (li.fails >= MAX_FAILS) { li.until = Date.now() + LOCK_MS; li.fails = 0; }
      st.set('localStorage', LOCK_KEY, li);
      inP.value = ''; inP.focus();
      if (lockedFor() > 0) return refreshLock();
      const left = MAX_FAILS - li.fails;
      return showErr('Usuario o contraseña incorrectos.' + (left <= 2 ? ' Te quedan ' + left + (left === 1 ? ' intento.' : ' intentos.') : ''));
    }
    st.del('localStorage', LOCK_KEY);
    st.set('sessionStorage', KEY, { usuario: g.usuario, nombre: g.nombre, empresa: g.empresa, permisos: g.permisos, proyectos: g.proyectos, last: Date.now() });
    submit.classList.add('is-ok');
    setTimeout(() => {
      submit.classList.remove('is-ok');
      close(true);
      syncUI();
      document.dispatchEvent(new CustomEvent('fvca:guest'));   // la página vuelve a pintar su contenido
    }, 450);
  });
  eye.addEventListener('click', () => {
    const show = inP.type === 'password';
    inP.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
    eye.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
    inP.focus();
  });
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-g-close]')) close(); });
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {   // el foco se queda dentro del modal
      const f = $$('input, button, a[href]', form).filter((x) => !x.disabled && x.offsetParent !== null);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-guest-open]')) open(); });

  /* ---------- Barra de sesión (FV-06c / FV-07b) ---------- */
  const PERMS = [['ver', 'Ver'], ['descargar', 'Descargar'], ['cargar', 'Cargar']];
  function renderBar(s) {
    const bar = $('#guestBar');
    if (!bar) return;
    bar.hidden = !s;
    if (!s) { bar.innerHTML = ''; return; }
    bar.innerHTML =
      '<div class="container guestbar__in">' +
        '<span class="guestbar__who"><i>' + s.nombre.split(' ').map((w) => w[0]).join('').slice(0, 2) + '</i>' +
          '<span><small data-i18n="guest.session">Sesión de invitado</small><b>' + s.nombre + ' · ' + s.empresa + '</b></span></span>' +
        '<span class="guestbar__perms"><small data-i18n="guest.perms">Permisos</small>' +
          PERMS.map(([k, t]) => '<em class="' + (s.permisos[k] ? 'is-on' : 'is-off') + '" title="' + (s.permisos[k] ? 'Permitido' : 'Sin permiso') + '">' + t + '</em>').join('') +
        '</span>' +
        '<button type="button" class="btn btn--outline btn--sm guestbar__out" data-g-logout>' +
          SVG('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>') + '<span data-i18n="guest.logout">Cerrar sesión</span></button>' +
      '</div>';
    if (window.FVCA_I18N && root.lang === 'en') window.FVCA_I18N.apply('en');
  }
  function syncUI() { const s = session(); root.classList.toggle('is-guest', !!s); renderBar(s); }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-g-logout]')) logout(); });

  function logout(msg) {
    st.del('sessionStorage', KEY);
    syncUI();
    document.dispatchEvent(new CustomEvent('fvca:guest-out', { detail: msg }));
  }

  /* ---------- Inactividad: 30 minutos ---------- */
  let lastTouch = 0;
  ['click', 'keydown', 'scroll', 'mousemove', 'touchstart'].forEach((ev) => window.addEventListener(ev, () => {
    if (Date.now() - lastTouch > 15000) { lastTouch = Date.now(); touch(); }
  }, { passive: true }));
  setInterval(() => {
    const raw = st.get('sessionStorage', KEY);
    if (raw && Date.now() - raw.last > IDLE_MS) logout('Tu sesión se cerró por 30 minutos de inactividad. Vuelve a ingresar.');
  }, 30000);

  syncUI();

  return {
    get: session,
    can: (perm) => { const s = session(); return !!(s && s.permisos[perm]); },
    asignado: (id) => { const s = session(); return !!(s && (s.proyectos || []).includes(id)); },
    open, close, logout
  };
})();
