/* =========================================================
   Ferrovías · acceso a Publicaciones (candado + modal de usuario y clave)

   OJO — MAQUETA: la validación es solo visual y corre en el navegador.
   Las credenciales de abajo se pueden leer en el código fuente, así que
   NO protegen nada. En producción se reemplaza `validar()` por una llamada
   al servidor (login real) y las páginas protegidas se sirven con sesión.
   ========================================================= */
(() => {
  'use strict';

  const CREDENCIALES = { usuario: 'cliente', clave: 'ferrovias2026' };   // solo para la demo
  // Permisos del usuario (en producción los asigna el gestor a cada invitado).
  // 'cliente' solo puede VER: sin botones de descarga ni zona para subir documentos.
  const PERMISOS = { ver: true, descargar: false, cargar: false };
  window.FVCA_ACCESO = { permisos: PERMISOS };   // lo usa documentos.js

  // Quita de la página lo que el usuario no tiene permitido (elementos con data-permiso="descargar" | "cargar")
  document.querySelectorAll('[data-permiso]').forEach(el => { if (!PERMISOS[el.dataset.permiso]) el.remove(); });
  const KEY = 'fvcaAcceso';
  const DESTINO_POR_DEFECTO = 'proyectos.html';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const autenticado = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  const guardar = () => { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} };
  const validar = (u, p) => u.trim().toLowerCase() === CREDENCIALES.usuario && p === CREDENCIALES.clave;

  const ICONO_LOCK = `<svg class="lock" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2"/>
      <path class="lock__closed" d="M8 11V8a4 4 0 018 0v3"/>
      <path class="lock__open" d="M8 11V8a4 4 0 017.6-1.7"/>
    </svg>`;
  const ICONO_OJO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const ICONO_FLECHA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------- 1. Candado junto a "Publicaciones" ---------- */
  const btnPub = $('.dropdown__btn');
  const actualizarCandado = () => {
    if (!btnPub) return;
    const ok = autenticado();
    btnPub.classList.toggle('is-unlocked', ok);
    btnPub.setAttribute('aria-label', ok ? 'Publicaciones (acceso concedido)' : 'Publicaciones (requiere usuario y clave)');
    btnPub.title = ok ? 'Acceso concedido' : 'Requiere usuario y clave';
  };
  if (btnPub) {
    const chevron = $('svg', btnPub);
    const tpl = document.createElement('template');
    tpl.innerHTML = ICONO_LOCK;
    btnPub.insertBefore(tpl.content.firstElementChild, chevron);
    actualizarCandado();
  }

  /* ---------- 2. Modal ---------- */
  const protegida = document.body.dataset.acceso === 'requerido';
  const root = document.createElement('div');
  root.className = 'acceso' + (protegida ? ' acceso--bloqueo' : '');
  root.hidden = true;
  root.innerHTML = `
    <div class="acceso__backdrop"${protegida ? '' : ' data-cerrar'}></div>
    <form class="acceso__card" role="dialog" aria-modal="true" aria-labelledby="accesoTitulo" novalidate>
      <svg class="acceso__badge" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>
      <p class="eyebrow"><span></span> Acceso restringido</p>
      <h2 class="acceso__title" id="accesoTitulo">Publicaciones</h2>
      <p class="acceso__lead">Ingresa tu usuario y clave para ver los documentos publicados.</p>
      <label class="acceso__field"><span>Usuario</span>
        <input name="usuario" type="text" autocomplete="username" autocapitalize="off" spellcheck="false" required />
      </label>
      <label class="acceso__field"><span>Clave</span>
        <div class="acceso__pw">
          <input name="clave" type="password" autocomplete="current-password" required />
          <button type="button" class="acceso__eye" aria-label="Mostrar clave" aria-pressed="false">${ICONO_OJO}</button>
        </div>
      </label>
      <p class="acceso__err" role="alert" hidden></p>
      <button class="btn btn--primary acceso__submit" type="submit">Ingresar ${ICONO_FLECHA}</button>
      ${protegida
        ? '<a class="acceso__back" href="index.html">Volver al inicio</a>'
        : '<button type="button" class="acceso__back" data-cerrar>Cancelar</button>'}
    </form>`;
  document.body.append(root);

  const form = $('.acceso__card', root);
  const err = $('.acceso__err', root);
  const inpU = $('[name=usuario]', form), inpP = $('[name=clave]', form);
  const eye = $('.acceso__eye', form);
  let destino = DESTINO_POR_DEFECTO, abridor = null;

  const abrir = (href, desde) => {
    destino = href || DESTINO_POR_DEFECTO;
    abridor = desde || document.activeElement;
    err.hidden = true;
    form.reset();
    inpP.type = 'password'; eye.setAttribute('aria-pressed', 'false');
    root.hidden = false;
    document.documentElement.classList.add('acceso-open');
    requestAnimationFrame(() => { root.classList.add('is-open'); inpU.focus(); });
  };
  const cerrar = () => {
    if (protegida && !autenticado()) return;
    root.classList.remove('is-open');
    document.documentElement.classList.remove('acceso-open');
    setTimeout(() => { root.hidden = true; }, 250);
    abridor && abridor.focus && abridor.focus();
  };
  const error = msg => {
    err.textContent = msg; err.hidden = false;
    form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake');
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!inpU.value.trim() || !inpP.value) return error('Completa usuario y clave.');
    if (!validar(inpU.value, inpP.value)) { inpP.value = ''; inpP.focus(); return error('Usuario o clave incorrectos.'); }
    guardar();
    actualizarCandado();
    if (protegida) { root.classList.remove('is-open'); document.documentElement.classList.remove('acceso-open'); setTimeout(() => { root.hidden = true; }, 250); return; }
    cerrar();
    if (destino && destino !== '#') location.href = destino;
  });

  eye.addEventListener('click', () => {
    const ver = inpP.type === 'password';
    inpP.type = ver ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(ver));
    eye.setAttribute('aria-label', ver ? 'Ocultar clave' : 'Mostrar clave');
    inpP.focus();
  });

  root.addEventListener('click', e => { if (e.target.closest('[data-cerrar]')) cerrar(); });
  document.addEventListener('keydown', e => {
    if (root.hidden) return;
    if (e.key === 'Escape') cerrar();
    if (e.key === 'Tab') {   // el foco se queda dentro del modal
      const f = $$('input, button, a[href]', form).filter(x => !x.disabled && x.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- 3. Qué abre el modal ---------- */
  // El botón "Publicaciones", cualquier enlace de su submenú y la tarjeta "Publicaciones" del inicio.
  document.addEventListener('click', e => {
    if (autenticado()) return;
    const t = e.target.closest('.dropdown__btn, .dropdown__panel a, .qcard--doc');
    if (!t) return;
    e.preventDefault();
    abrir(t.matches('a') ? t.getAttribute('href') : DESTINO_POR_DEFECTO, t);
  });

  // Páginas protegidas: si entran directo por la URL, se pide la clave antes de mostrar nada.
  if (protegida && !autenticado()) abrir(location.pathname.split('/').pop() || DESTINO_POR_DEFECTO);
})();
