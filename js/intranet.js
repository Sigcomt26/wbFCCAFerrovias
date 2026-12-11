/* =========================================================
   intranet.js → botón INTRANET de la barra superior (FV-16) · GLOBAL
   Ingreso al GESTOR DE RECLAMACIONES (2.1.14): aplicación única alojada
   en Ferrovías donde se atienden los libros FVCA (OSITRAN) y FCCA
   (INDECOPI).
   - Usuario y contraseña de SigOne Legal (rol con el grupo de permisos
     Gestor de Reclamaciones); no es el acceso de invitados de Proyectos.
   - Ingresar abre la bandeja del gestor con el libro FVCA en una pestaña
     nueva (el gestor tiene su propia dirección en el servidor de FVCA).
   - Sin autoservicio de contraseña: la restablece el administrador en Intranet › Configuración › Usuarios.
   - 5 intentos fallidos → 15 minutos de bloqueo (gr-auth.js).
   Angular: IntranetLoginDialogComponent (MatDialog) + AuthService.
   ========================================================= */
(function () {
  'use strict';

  const GESTOR = 'gestor-reclamaciones/bandeja.html?libro=FVCA';
  const SVG = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const m = document.createElement('div');
  m.className = 'gmodal gmodal--intranet';
  m.hidden = true;
  m.innerHTML =
    '<div class="gmodal__shade" data-i-close></div>' +
    '<form class="gmodal__card" role="dialog" aria-modal="true" aria-labelledby="iTitle" novalidate>' +
      '<button type="button" class="gmodal__x" data-i-close aria-label="Cerrar">' + SVG('<path d="M6 6l12 12M18 6 6 18"/>') + '</button>' +
      // Paso 1 · ingreso
      '<div class="gmodal__form" data-step="login">' +
        '<img class="gmodal__logo" src="assets/logo-fvca.png" alt="Ferrovías Central Andina S.A." />' +
        '<h2 id="iTitle" data-i18n="intra.title">Intranet – Gestor de Reclamaciones</h2>' +
        '<p class="gmodal__lead" data-i18n="intra.lead">Ingreso con el usuario de SigOne Legal (rol con el permiso Gestor de Reclamaciones).</p>' +
        '<label class="gfield"><span><span data-i18n="guest.user">Usuario</span> *</span><input name="u" autocomplete="username" autocapitalize="off" spellcheck="false" required /></label>' +
        '<label class="gfield"><span><span data-i18n="guest.pass">Contraseña</span> *</span>' +
          '<span class="gfield__pw"><input name="p" type="password" autocomplete="current-password" required />' +
          '<button type="button" class="gfield__eye" data-i-eye aria-label="Mostrar contraseña" aria-pressed="false">' +
            SVG('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>') + '<span data-i18n="guest.show">ver</span></button></span></label>' +
        '<p class="gmodal__err" role="alert" hidden></p>' +
        '<button type="submit" class="btn btn--gold gmodal__submit"><span data-i18n="guest.enter">Ingresar</span>' + SVG('<path d="M5 12h14M13 6l6 6-6 6"/>') + '</button>' +
        '<p class="gmodal__help gmodal__help--txt" data-i18n="intra.forgot">¿Olvidaste tu contraseña? Pídela al administrador: se restablece en la Intranet › Configuración › Usuarios.</p>' +
        '<p class="gmodal__info">' + SVG('<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>') +
          '<span data-i18n="intra.info">Ingrese con su usuario y contraseña de SigOne Legal.</span></p>' +
        '<p class="gmodal__demo">Demo: <code>nmolero</code> / <code>sigone2026</code> (ambos libros) · <code>mrojas</code> / <code>sigone2026</code> (solo FVCA, consulta)</p>' +
      '</div>' +
      // Paso 3 · gestor abierto
      '<div class="gmodal__done" data-step="done" hidden><span>' + SVG('<path d="m5 12 5 5 9-10"/>') + '</span>' +
        '<h2 data-i18n="intra.done">Bienvenido al Gestor de Reclamaciones</h2>' +
        '<p data-i18n="intra.doned">Se abrió la bandeja del libro FVCA en una pestaña nueva.</p>' +
        '<div class="gmodal__row"><a class="btn btn--gold" href="' + GESTOR + '" target="_blank" rel="noopener" data-i18n="intra.open">Abrir el gestor</a>' +
        '<button type="button" class="btn btn--outline" data-i-close data-i18n="intra.close">Cerrar</button></div></div>' +
    '</form>';
  document.body.appendChild(m);

  const $ = (s) => m.querySelector(s);
  const form = $('form'), err = $('.gmodal__err'), eye = $('[data-i-eye]');
  let opener = null;
  const step = (name) => m.querySelectorAll('[data-step]').forEach((s) => { s.hidden = s.dataset.step !== name; });

  function open() {
    opener = document.activeElement;
    form.reset(); err.hidden = true; step('login');
    form.p.type = 'password'; eye.setAttribute('aria-pressed', 'false');
    m.hidden = false;
    document.body.classList.add('is-locked');
    if (window.FVCA_I18N && document.documentElement.lang === 'en') window.FVCA_I18N.apply('en');
    requestAnimationFrame(() => { m.classList.add('is-open'); form.u.focus(); });
  }
  function close() {
    m.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => { m.hidden = true; }, 300);
    if (opener && opener.focus) opener.focus();
  }
  const shake = () => { form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake'); };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const r = window.FVCA_GR_AUTH.login(form.u.value, form.p.value);
    if (!r.ok) { err.textContent = r.msg; err.hidden = false; shake(); return; }
    window.open(GESTOR, '_blank', 'noopener');          // el gestor se abre en una pestaña nueva
    step('done');
  });
  eye.addEventListener('click', () => {
    const show = form.p.type === 'password';
    form.p.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
  });
  m.addEventListener('click', (e) => {
    if (e.target.closest('[data-i-close]')) close();
  });
  document.addEventListener('keydown', (e) => { if (!m.hidden && e.key === 'Escape') close(); });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-intranet]')) setTimeout(open, document.body.classList.contains('is-locked') ? 300 : 0); });

  // V1.2 · Redirección desde el Libro de Reclamaciones de la web de Ferrocarril (FCCA):
  // si la URL trae ?intranet=1 se abre directamente este login y se limpia la dirección.
  if (/[?&]intranet=1\b/.test(location.search)) {
    window.addEventListener('load', () => {
      setTimeout(open, 400);
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
    });
  }
})();
