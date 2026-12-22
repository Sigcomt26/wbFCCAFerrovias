/* =========================================================
   gestor.js → GESTOR DE RECLAMACIONES (2.3)
   GR-01 Ingreso · GR-02 Bandeja · GR-03 Expediente · GR-04 Indicadores

   - Una sola aplicación para los libros FVCA (OSITRAN) y FCCA (INDECOPI);
     el selector de libro muestra SOLO los libros del rol del usuario.
   - Los botones dependen del estado del reclamo y de los permisos del
     rol en SigOne Legal (grupo Gestor de Reclamaciones, FVA-02c).
   - En el gestor solo se atiende: plazos, feriados, estados, avisos y
     correos se configuran en SigOne Legal (no aquí).
   - Cada acción queda en la línea de tiempo con usuario, fecha y hora.
   DEMO sin back: datos de reclamos-data.js (localStorage).
   Angular: GestorShellComponent, BandejaComponent, ExpedienteComponent,
   IndicadoresComponent + ReclamosService + AuthService.
   ========================================================= */
(function () {
  'use strict';
  const R = window.FVCA_RECLAMOS, A = window.FVCA_GR_AUTH;
  const PAGE = document.body.dataset.gr;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SVG = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const ICO = {
    dl: SVG('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'), eye: SVG('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    up: SVG('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>'), search: SVG('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    back: SVG('<path d="M19 12H5M11 6l-6 6 6 6"/>'), arrow: SVG('<path d="M5 12h14M13 6l6 6-6 6"/>'), x: SVG('<path d="M6 6l12 12M18 6 6 18"/>'),
    xls: SVG('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M9 13l5 5M14 13l-5 5"/>'), chev: SVG('<path d="m9 6 6 6-6 6"/>'),
    pen: SVG('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>')
  };
  const pad = (n) => String(n).padStart(2, '0');
  const nowTxt = () => { const d = new Date(); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const ext = (n) => (String(n).split('.').pop() || '').toLowerCase();
  const sample = (n) => ['jpg', 'jpeg', 'png'].includes(ext(n)) ? '../assets/reclamos/ejemplo.jpg' : '../assets/reclamos/ejemplo.pdf';

  function toast(msg) { const t = $('#grToast'); if (!t) return; t.textContent = msg; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 3200); }

  /* =====================================================
     GR-01 · INGRESO
     ===================================================== */
  if (PAGE === 'ingreso') {
    const f = $('#grLogin'), err = $('.gmodal__err', f), eye = $('[data-gr-eye]', f);
    const next = new URLSearchParams(location.search).get('next');
    if (A.session(false)) { location.replace(next || 'bandeja.html'); return; }
    if (new URLSearchParams(location.search).get('exp')) { err.textContent = 'Tu sesión venció por 30 minutos de inactividad. Vuelve a ingresar.'; err.hidden = false; }
    const step = (n) => $$('[data-step]', f).forEach((s) => { s.hidden = s.dataset.step !== n; });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const r = A.login(f.u.value, f.p.value);
      if (!r.ok) { err.textContent = r.msg; err.hidden = false; f.classList.remove('is-shake'); void f.offsetWidth; f.classList.add('is-shake'); return; }
      location.href = next || 'bandeja.html';
    });
    eye.addEventListener('click', () => { const s = f.p.type === 'password'; f.p.type = s ? 'text' : 'password'; eye.textContent = s ? 'ocultar' : 'ver'; eye.setAttribute('aria-pressed', String(s)); });
    f.addEventListener('click', (e) => {
    });
    return;
  }

  /* =====================================================
     SHELL (barra superior, selector de libro, menú, sesión)
     ===================================================== */
  const S = A.session();
  if (!S) { location.replace('ingreso.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search)); return; }
  const can = (p) => S.perms.indexOf(p) > -1;
  const q = new URLSearchParams(location.search);
  let LIB = q.get('libro') || (function () { try { return localStorage.getItem('fvca-gr-libro'); } catch (e) { return null; } })() || S.libros[0];
  if (S.libros.indexOf(LIB) < 0) LIB = S.libros[0];
  const setLib = (l) => { LIB = l; try { localStorage.setItem('fvca-gr-libro', l); } catch (e) { /* sin storage */ } };
  setLib(LIB);

  const AV = S.nombre.split(' ').map((w) => w[0]).slice(0, 2).join('');
  $('#grName').textContent = S.nombre;
  $('#grRol').textContent = 'Rol: ' + S.rol;
  $('#grAv').textContent = AV;
  /* Menú del usuario (clic en el nombre): Cerrar sesión (la contraseña solo la restablece el administrador) */
  const uBtn = $('#grUserBtn'), uMenu = $('#grUserMenu');
  $('[data-av]', uMenu).textContent = AV; $('[data-name]', uMenu).textContent = S.nombre;
  $('[data-user]', uMenu).textContent = 'Usuario SigOne Legal: ' + S.u + ' · ' + S.rol;
  const menu = (open) => { uMenu.hidden = !open; uBtn.setAttribute('aria-expanded', String(open)); if (open) $('[role=menuitem]', uMenu).focus(); };
  uBtn.addEventListener('click', (e) => { e.stopPropagation(); menu(uMenu.hidden); });
  uMenu.addEventListener('keydown', (e) => {
    const items = $$('[role=menuitem]', uMenu), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus(); }
    if (e.key === 'Escape') { menu(false); uBtn.focus(); }
  });
  document.addEventListener('click', (e) => { if (!uMenu.hidden && !e.target.closest('.gr-user')) menu(false); });

  const libBox = $('#grLibro'), libSel = $('select', libBox);
  libSel.innerHTML = S.libros.map((l) => '<option value="' + l + '">' + esc(R.LIBROS[l].nombre + ' (' + R.LIBROS[l].ente + ')') + '</option>').join('');
  libSel.value = LIB; libBox.dataset.libro = LIB;

  /* Panel desplegable propio (el desplegable nativo del navegador sale cuadrado y corta el texto).
     Accesible como listbox: Enter/Espacio/flechas abren, flechas/Inicio/Fin mueven, Enter elige, Esc cierra. */
  const libBtn = $('.gr-libro__btn', libBox), libVal = $('#grLibroVal'), libList = $('.gr-libro__list', libBox);
  const CHECK = '<svg class="gr-libro__check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  libList.innerHTML = S.libros.map((l) => '<li role="option" id="grLib-' + l + '" data-libro="' + l + '" aria-selected="false">' +
    '<i aria-hidden="true"></i><span><b>' + esc(R.LIBROS[l].nombre) + '</b><small>Libro de Reclamaciones · ' + esc(R.LIBROS[l].ente) + '</small></span>' + CHECK + '</li>').join('');
  const opts = $$('[role=option]', libList);
  let act = 0;
  const paintLib = () => {
    libVal.textContent = R.LIBROS[LIB].nombre + ' (' + R.LIBROS[LIB].ente + ')';
    opts.forEach((o) => o.setAttribute('aria-selected', String(o.dataset.libro === LIB)));
  };
  const mark = (i) => { act = (i + opts.length) % opts.length; opts.forEach((o, k) => o.classList.toggle('is-act', k === act)); libList.setAttribute('aria-activedescendant', opts[act].id); };
  const libOpen = (open) => {
    libList.hidden = !open; libBtn.setAttribute('aria-expanded', String(open)); libBox.classList.toggle('is-open', open);
    if (open) { mark(Math.max(0, S.libros.indexOf(LIB))); libList.focus(); }
  };
  const choose = (l) => {
    libOpen(false); libBtn.focus();
    if (l === LIB) return;
    libSel.value = l; libSel.dispatchEvent(new Event('change'));
  };
  paintLib();
  libBtn.addEventListener('click', (e) => { e.stopPropagation(); if (S.libros.length > 1) libOpen(libList.hidden); });
  libBtn.addEventListener('keydown', (e) => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && S.libros.length > 1) { e.preventDefault(); libOpen(true); } });
  libList.addEventListener('click', (e) => { const o = e.target.closest('[role=option]'); if (o) choose(o.dataset.libro); });
  libList.addEventListener('mousemove', (e) => { const o = e.target.closest('[role=option]'); if (o) mark(opts.indexOf(o)); });
  libList.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); mark(act + (k === 'ArrowDown' ? 1 : -1)); }
    else if (k === 'Home' || k === 'End') { e.preventDefault(); mark(k === 'Home' ? 0 : opts.length - 1); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(opts[act].dataset.libro); }
    else if (k === 'Escape') { e.preventDefault(); libOpen(false); libBtn.focus(); }
    else if (k === 'Tab') libOpen(false);
  });
  document.addEventListener('click', (e) => { if (!libList.hidden && !e.target.closest('.gr-libro')) libOpen(false); });

  if (S.libros.length < 2) { libSel.disabled = true; libBox.classList.add('is-single'); libBtn.setAttribute('aria-disabled', 'true'); libBtn.removeAttribute('aria-haspopup'); }
  libSel.addEventListener('change', () => {
    setLib(libSel.value); libBox.dataset.libro = LIB; paintLib();
    if (PAGE === 'expediente') { location.href = 'bandeja.html?libro=' + LIB; return; }
    history.replaceState(null, '', '?libro=' + LIB);
    draw();
  });
  $$('.gr-nav a').forEach((a) => {
    a.classList.toggle('is-on', a.dataset.nav === PAGE || (PAGE === 'expediente' && a.dataset.nav === 'bandeja'));
    a.addEventListener('click', () => { a.href = a.getAttribute('href').split('?')[0] + '?libro=' + LIB; });
  });
  if (!can('indicadores')) $('[data-nav="indicadores"]').hidden = true;
  const updCount = () => { $('#grCount').textContent = R.byLibro(LIB).filter((r) => ['CER', 'NUL'].indexOf(r.estado) < 0).length; };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-gr-out]')) { A.logout(); location.href = 'ingreso.html'; }
    if (e.target.closest('[data-gr-menu]')) document.body.classList.toggle('is-menu');
    else if (!e.target.closest('.gr-side')) document.body.classList.remove('is-menu');
  });
  // Sesión: vence tras 30 min sin actividad
  let lastTouch = Date.now();
  ['click', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { if (Date.now() - lastTouch > 30000) { lastTouch = Date.now(); A.session(); } }));
  setInterval(() => { if (!A.session(false)) location.replace('ingreso.html?exp=1'); }, 60000);

  /* ---------- Plazos y semáforo ---------- */
  function plazo(r) {
    if (r.libro === 'FVCA') {
      if (r.estado === 'REG' || r.estado === 'REC') return 2;
      if (r.estado === 'EVA' || r.estado === 'CON') return r.ampliado ? 30 : 15;
      return null;
    }
    return (r.estado === 'RCB' || r.estado === 'EVA') ? 15 : null;
  }
  function semaforo(r) {
    const p = plazo(r);
    if (p == null || r.dias == null) return null;
    let sc;
    if (r.libro === 'FCCA') sc = r.dias <= 10 ? 'ok' : r.dias <= 13 ? 'warn' : r.dias <= 15 ? 'hot' : 'over';   // regla INDECOPI del documento FCCA
    else { const x = r.dias / p; sc = r.dias > p ? 'over' : x >= .85 ? 'hot' : x >= .6 ? 'warn' : 'ok'; }
    return { p: p, sc: sc, w: Math.min(100, Math.round(r.dias / p * 100)) };
  }
  const daysCell = (r) => { const s = semaforo(r); return s ? '<span class="gr-days sc-' + s.sc + '" style="--w:' + s.w + '%">' + r.dias + ' / ' + s.p + '<i></i></span>' : '<span class="mono">—</span>'; };
  const pill = (r) => { const e = R.estado(r); return '<span class="pill pc-' + e.c + '">' + esc(e.n) + '</span>'; };
  const docsN = (r) => r.archivosCliente.length + r.docs.length;
  const parseD = (s) => { const m = /(\d+)\/(\d+)\/(\d+)/.exec(s); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : new Date(); };
  const addBiz = (d, n) => { d = new Date(d); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };

  /* ---------- Diálogos y visor ---------- */
  function dialog(o) {
    return new Promise((res) => {
      const d = document.createElement('div');
      d.className = 'gr-dlg' + (o.cls ? ' ' + o.cls : '');
      d.innerHTML = '<div class="gr-dlg__shade" data-c></div><form class="gr-dlg__box" role="dialog" aria-modal="true" aria-labelledby="dlgT" novalidate>' +
        '<h2 id="dlgT">' + esc(o.title) + '</h2><p>' + o.text + '</p>' + (o.body || '') +
        '<p class="gmodal__err" role="alert" hidden></p>' +
        '<div class="gr-dlg__row"><button type="button" class="btn btn--outline btn--sm" data-c>Cancelar</button><button type="submit" class="btn btn--gold btn--sm">' + esc(o.ok || 'Confirmar') + '</button></div></form>';
      document.body.appendChild(d);
      const f = $('form', d), err = $('.gmodal__err', f);
      const end = (v) => { d.remove(); res(v); };
      d.addEventListener('click', (e) => { if (e.target.closest('[data-c]')) end(null); });
      d.addEventListener('keydown', (e) => { if (e.key === 'Escape') end(null); });
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = o.validate ? o.validate(f) : '';
        if (msg) { err.textContent = msg; err.hidden = false; return; }
        end(f);
      });
      if (o.onOpen) o.onOpen(f);
      (f.querySelector('textarea, input, select') || f.querySelector('[type=submit]')).focus();
    });
  }
  function viewer(name) {
    const d = document.createElement('div');
    d.className = 'gr-dlg gr-dlg--viewer';
    const isImg = ['jpg', 'jpeg', 'png'].includes(ext(name));
    d.innerHTML = '<div class="gr-dlg__shade" data-c></div><div class="gr-dlg__box" role="dialog" aria-modal="true" aria-label="' + esc(name) + '">' +
      '<header><b>' + esc(name) + '</b><span><a class="btn btn--gold btn--sm" href="' + sample(name) + '" download="' + esc(name) + '">' + ICO.dl + 'Descargar</a> ' +
      '<button type="button" class="gr-x" data-c aria-label="Cerrar">' + ICO.x + '</button></span></header>' +
      (isImg ? '<img src="' + sample(name) + '" alt="" />' : '<iframe src="' + sample(name) + '#toolbar=0" title="' + esc(name) + '"></iframe>') + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target.closest('[data-c]')) d.remove(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { d.remove(); document.removeEventListener('keydown', k); } });
  }
  function exportXls(name, head, rows) {
    const html = '<html><head><meta charset="UTF-8"></head><body><table border="1"><tr>' + head.map((h) => '<th>' + esc(h) + '</th>').join('') + '</tr>' +
      rows.map((r) => '<tr>' + r.map((c) => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</table></body></html>';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel' }));
    a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast('Se descargó ' + name);
  }

  const KICO = {
    REG: SVG('<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h5"/>'), RCB: SVG('<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h5"/>'),
    REC: SVG('<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6H3v-6z"/>'), EVA: SVG('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    ELV: SVG('<path d="M12 19V5M5 12l7-7 7 7"/>'), RSL: SVG('<path d="M4 12l5 5L20 6"/>'), CER: SVG('<path d="M4 12l5 5L20 6"/>'),
    NUL: SVG('<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>'), VENCE: SVG('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>')
  };
  const MAIN = $('#grMain');
  function draw() { updCount(); if (PAGE === 'bandeja') bandeja(); else if (PAGE === 'expediente') expediente(); else if (PAGE === 'indicadores') indicadores(); }

  /* =====================================================
     GR-02 · BANDEJA DE RECLAMOS
     ===================================================== */
  const F = { kpi: null, q: '', estado: '', tipo: '', plazo: '', page: 1 };
  function bandeja() {
    const L = R.LIBROS[LIB], fv = LIB === 'FVCA';
    const all = R.byLibro(LIB);
    const match = (r) => {
      const s = semaforo(r);
      if (F.kpi === 'VENCE') { if (!s || s.sc === 'ok') return false; } else if (F.kpi && r.estado !== F.kpi) return false;
      if (F.estado && r.estado !== F.estado) return false;
      if (F.tipo && r.tipo !== F.tipo) return false;
      if (F.plazo === 'ok' && (!s || s.sc !== 'ok')) return false;
      if (F.plazo === 'vence' && (!s || (s.sc !== 'warn' && s.sc !== 'hot'))) return false;
      if (F.plazo === 'over' && (!s || s.sc !== 'over')) return false;
      if (F.plazo === 'none' && s) return false;
      if (F.q) { const t = [r.ticket, r.codigo, r.cliente.nombres, r.cliente.doc].join(' ').toLowerCase(); if (t.indexOf(F.q.toLowerCase()) < 0) return false; }
      return true;
    };
    const rows = all.filter(match);
    const PER = 8, pages = Math.max(1, Math.ceil(rows.length / PER));
    F.page = Math.min(F.page, pages);
    const view = rows.slice((F.page - 1) * PER, F.page * PER);
    const kc = (k) => k === 'VENCE' ? all.filter((r) => { const s = semaforo(r); return s && s.sc !== 'ok'; }).length : all.filter((r) => r.estado === k).length;
    const kColor = (k) => k === 'VENCE' ? 'red' : (L.estados[k] || {}).c;
    const cols = fv ? ['Ticket / código', 'Cliente', 'Materia', '¿Reclamo?', 'Estado', 'Registro', 'Días hábiles', 'Docs', 'Acciones'] : ['Código', 'Consumidor', 'Tipo', 'Bien o servicio', 'Estado', 'Registro', 'Días hábiles', 'Docs', 'Acciones'];
    const cell = (r) => fv
      ? ['<b class="mono">' + esc(r.codigo || 'Ticket ' + r.ticket) + '</b>' + (r.codigo ? '<small>Ticket ' + esc(r.ticket) + '</small>' : ''), who(r, r.tipo), esc(r.materia), esc(r.constituye)]
      : ['<b class="mono">' + esc(r.codigo) + '</b>', who(r, r.cliente.correo), esc(r.tipo), esc(r.servicio)];
    /* Acciones por fila: Ver (siempre) y Atender (solo roles con permiso Editar).
       Reclamo Cerrado o Anulado: Atender se muestra DESHABILITADO (ya no se edita); queda Ver.
       Angular: mat-icon-button + matTooltip. */
    function acts(r) {
      const url = 'expediente.html?libro=' + LIB + '&id=' + r.id, id = esc(r.codigo || 'Ticket ' + r.ticket);
      const closed = ['CER', 'NUL'].indexOf(r.estado) > -1, why = r.estado === 'NUL' ? 'Anulado' : 'Cerrado';
      return '<span class="gr-acts__in"><a class="gr-act gr-act--view" href="' + url + '" aria-label="Ver expediente ' + id + '" data-tip="Ver expediente">' + ICO.eye + '</a>' +
        (!can('editar') ? '' : closed
          ? '<span class="gr-act gr-act--edit is-off" role="img" aria-label="Atender no disponible: reclamo ' + why.toLowerCase() + '" data-tip="' + why + ': no editable">' + ICO.pen + '</span>'
          : '<a class="gr-act gr-act--edit" href="' + url + '&modo=atender" aria-label="Atender ' + id + '" data-tip="Atender">' + ICO.pen + '</a>') + '</span>';
    }
    function who(r, sub) { return '<span class="gr-who"><span class="gr-who__av">' + esc(ini(r.cliente.nombres)) + '</span><span><b>' + esc(r.cliente.nombres) + '</b><small>' + esc(sub) + '</small></span></span>'; }
    const ini = (n) => String(n).replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ ]/g, '').split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('');
    MAIN.innerHTML =
      '<div class="gr-head"><div><p class="gr-hello">Hola, ' + esc(S.nombre.split(' ')[0]) + ' · Libro ' + LIB + ' (' + L.ente + ')</p><h1>Bandeja de reclamos</h1><p>' + (fv ? 'Panel del Libro de Reclamaciones de FVCA: reclamos, quejas y consultas con su estado y plazo OSITRAN.' : 'Bandeja del Libro de Reclamaciones de FCCA (INDECOPI) con su estado y su plazo de atención.') + '</p></div>' +
        '<div class="gr-head__act">' + (can('exportar') ? '<button type="button" class="btn btn--outline btn--sm" data-export>' + ICO.xls + 'Exportar Excel</button>' : '') + '</div></div>' +
      '<div class="gr-kpis">' + L.kpis.map(([k, n]) => '<button type="button" class="gr-kpi pc-' + kColor(k) + (F.kpi === k ? ' is-on' : '') + '" data-kpi="' + k + '" aria-pressed="' + (F.kpi === k) + '"><i>' + (KICO[k] || KICO.REG) + '</i><span>' + n + '</span><b>' + kc(k) + '</b></button>').join('') + '</div>' +
      '<section class="gr-card">' +
        '<div class="gr-filters">' +
          '<label class="gr-search">' + ICO.search + '<input type="search" data-f="q" value="' + esc(F.q) + '" placeholder="' + (fv ? 'Buscar cliente, documento, ticket o código…' : 'Buscar consumidor, documento o código…') + '" aria-label="Buscar" /></label>' +
          '<select class="gr-select" data-f="estado" aria-label="Estado"><option value="">Estado: Todos</option>' + Object.keys(L.estados).map((k) => '<option value="' + k + '"' + (F.estado === k ? ' selected' : '') + '>' + L.estados[k].n + '</option>').join('') + '</select>' +
          '<select class="gr-select" data-f="tipo" aria-label="Tipo"><option value="">Tipo: Todos</option>' + (fv ? ['Reclamo', 'Queja', 'Consulta'] : ['Reclamo', 'Queja']).map((t) => '<option' + (F.tipo === t ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>' +
          '<select class="gr-select" data-f="plazo" aria-label="Plazo">' + [['', 'Plazo: Todos'], ['ok', 'En plazo'], ['vence', 'Por vencer'], ['over', 'Vencidos'], ['none', 'Sin plazo en curso']].map(([v, n]) => '<option value="' + v + '"' + (F.plazo === v ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
        '</div>' +
        '<div class="gr-table-wrap"><table class="gr-table"><thead><tr>' + cols.map((c) => '<th' + (c === 'Acciones' ? ' class="gr-th-acts"' : '') + '>' + c + '</th>').join('') + '</tr></thead><tbody>' +
          (view.length ? view.map((r) => '<tr class="gr-row' + (r.estado === 'NUL' ? ' is-null' : '') + '" data-href="expediente.html?libro=' + LIB + '&id=' + r.id + '">' + cell(r).map((c) => '<td>' + c + '</td>').join('') +
            '<td>' + pill(r) + '</td><td class="mono">' + esc(r.registro.split(' ')[0]) + '</td><td>' + daysCell(r) + '</td><td class="mono">' + docsN(r) + '</td>' +
            '<td class="gr-td-acts">' + acts(r) + '</td></tr>').join('')
            : '<tr><td colspan="9" class="gr-empty">No hay reclamos con estos filtros.</td></tr>') +
        '</tbody></table></div>' +
        '<div class="gr-foot"><span>' + (fv ? 'Plazos OSITRAN: 2 días hábiles para revisar requisitos (Registrado / Recepcionado) y 15 para resolver (ampliable a 30). Las filas anuladas se muestran en rojo.' : 'Semáforo INDECOPI: verde hasta 10 días hábiles, ámbar de 11 a 13, rojo de 14 a 15 y vencido después de 15. Incluye los reclamos históricos migrados.') + '</span>' +
          '<nav class="gr-pager" aria-label="Paginador"><button type="button" data-pg="' + (F.page - 1) + '"' + (F.page === 1 ? ' disabled' : '') + ' aria-label="Anterior">«</button>' +
          Array.from({ length: pages }, (_, i) => '<button type="button" data-pg="' + (i + 1) + '" class="' + (F.page === i + 1 ? 'is-on' : '') + '">' + (i + 1) + '</button>').join('') +
          '<button type="button" data-pg="' + (F.page + 1) + '"' + (F.page === pages ? ' disabled' : '') + ' aria-label="Siguiente">»</button></nav></div>' +
      '</section>';
    MAIN.onclick = (e) => {
      const row = e.target.closest('tr[data-href]');
      if (row && !e.target.closest('a, button')) { location.href = row.dataset.href; return; }
      const k = e.target.closest('[data-kpi]');
      if (k) { F.kpi = F.kpi === k.dataset.kpi ? null : k.dataset.kpi; F.page = 1; bandeja(); }
      const p = e.target.closest('[data-pg]');
      if (p && !p.disabled) { F.page = +p.dataset.pg; bandeja(); }
      if (e.target.closest('[data-export]')) exportXls('reclamos-' + LIB + '.xls', cols.slice(0, 8), rows.map((r) => (fv ? [r.codigo || 'Ticket ' + r.ticket, r.cliente.nombres, r.materia, r.constituye] : [r.codigo, r.cliente.nombres, r.tipo, r.servicio])
        .concat([R.estado(r).n, r.registro, semaforo(r) ? r.dias + ' / ' + semaforo(r).p : '—', docsN(r)])));
    };
    MAIN.oninput = (e) => {
      const f = e.target.dataset.f;
      if (!f) return;
      F[f] = e.target.value; F.page = 1;
      const pos = e.target.selectionStart; bandeja();
      if (f === 'q') { const i = $('[data-f="q"]'); i.focus(); i.setSelectionRange(pos, pos); }
    };
  }

  /* =====================================================
     GR-03 · EXPEDIENTE DEL RECLAMO
     ===================================================== */
  // Acciones por estado (flujo OSITRAN / INDECOPI) → permiso del rol
  const FLOW = {
    FVCA: {
      REG: [['REC', 'Recepcionar reclamo', 'estado']], REC: [['EVA', 'Iniciar evaluación', 'estado']],
      EVA: [['RES', 'Resolución emitida', 'resolver'], ['CON', 'Solicitar consideración', 'estado']],
      CON: [['RES2', 'Segunda resolución', 'resolver']],
      RES: [['APE', 'Apelación', 'estado'], ['CER', 'Cerrar expediente', 'cerrar']], RES2: [['APE', 'Apelación', 'estado'], ['CER', 'Cerrar expediente', 'cerrar']],
      APE: [['ELV', 'Elevar a OSITRAN', 'estado']], ELV: [['CER', 'Cerrar expediente', 'cerrar']], CER: [['EVA', 'Reabrir', 'cerrar']], NUL: []
    },
    FCCA: {
      RCB: [['EVA', 'Pasar a evaluación', 'estado'], ['NUL', 'Anular', 'anular']], EVA: [['RSL', 'Resolver y responder al consumidor', 'resolver'], ['NUL', 'Anular', 'anular']],
      RSL: [['CER', 'Cerrar', 'cerrar']], CER: [['EVA', 'Reabrir', 'cerrar']], NUL: []
    }
  };
  const ALL_ACTIONS = {
    FVCA: ['Recepcionar reclamo', 'Iniciar evaluación', 'Resolución emitida', 'Solicitar consideración', 'Segunda resolución', 'Apelación', 'Elevar a OSITRAN', 'Cerrar expediente'],
    FCCA: ['Pasar a evaluación', 'Resolver y responder al consumidor', 'Cerrar', 'Anular']
  };

  let TAB = 'datos';      // pestaña activa del expediente (se conserva al guardar)
  function expediente() {
    const r = R.get(q.get('id'));
    if (!r || S.libros.indexOf(r.libro) < 0) {
      MAIN.innerHTML = '<div class="gr-head"><div><h1>Reclamo no disponible</h1><p>No existe o tu rol no tiene acceso a su libro.</p></div><a class="btn btn--outline btn--sm" href="bandeja.html">' + ICO.back + 'Volver a la bandeja</a></div>';
      return;
    }
    if (r.libro !== LIB) { setLib(r.libro); libSel.value = LIB; libBox.dataset.libro = LIB; paintLib(); updCount(); }
    const fv = r.libro === 'FVCA', L = R.LIBROS[r.libro], st = R.estado(r), s = semaforo(r);
    const locked = ['CER', 'NUL'].indexOf(r.estado) > -1;   // Cerrado o Anulado: el expediente queda en solo lectura
    const canEd = can('editar') && !locked;
    const ed = canEd ? '' : ' disabled';
    const field = (lbl, name, val, c, type) => '<label class="gr-f" style="--c:' + (c || 3) + '"><span class="gr-lbl">' + lbl + '</span>' +
      (type === 'area' ? '<textarea class="gr-input" name="' + name + '"' + ed + '>' + esc(val) + '</textarea>' : '<input class="gr-input" name="' + name + '" value="' + esc(val) + '"' + ed + ' />') + '</label>';
    const select = (lbl, name, val, opts, c) => '<label class="gr-f" style="--c:' + (c || 3) + '"><span class="gr-lbl">' + lbl + '</span><select class="gr-select" name="' + name + '"' + ed + '>' +
      opts.map((o) => '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select></label>';
    const check = (lbl, name, on, c) => '<label class="gr-f gr-f--check" style="--c:' + (c || 12) + '"><span class="gr-check"><input type="checkbox" name="' + name + '"' + (on ? ' checked' : '') + ed + ' /> ' + lbl + '</span></label>';
    const fileList = (list, src, isDocs) => list.length
      ? '<ul class="gr-files">' + list.map((f, i) => '<li class="gr-file"><span class="gr-file__ext" data-ext="' + esc(ext(f.n)) + '">' + esc(ext(f.n).toUpperCase()) + '</span>' +
          '<span class="gr-file__txt"><b>' + esc(f.n) + '</b><small>' + (isDocs ? esc(f.tipo) + ' · ' : esc(f.por) + ' · ') + esc(f.f) + '</small></span>' +
          (isDocs ? '<span class="vis vis--' + (f.vis === 'Público' ? 'pub' : 'int') + '">' + esc(f.vis) + '</span>' : '') +
          '<span class="gr-file__act"><button type="button" class="gr-ibtn" data-view="' + src + ':' + i + '" aria-label="Ver ' + esc(f.n) + '" title="Ver">' + ICO.eye + '</button>' +
          '<a class="gr-ibtn" href="' + sample(f.n) + '" download="' + esc(f.n) + '" aria-label="Descargar ' + esc(f.n) + '" title="Descargar">' + ICO.dl + '</a>' +
          (isDocs && can('subir') ? '<button type="button" class="btn btn--outline btn--sm" data-vis="' + i + '">Hacer ' + (f.vis === 'Público' ? 'interno' : 'público') + '</button>' : '') + '</span></li>').join('') + '</ul>'
      : '<p class="gr-noperm">' + (isDocs ? 'Aún no hay documentos en el expediente.' : 'El ' + (fv ? 'cliente' : 'consumidor') + ' no envió archivos.') + '</p>';
    const acts = (FLOW[r.libro][r.estado] || []).filter((a) => can(a[2]));
    const c = r.cliente;
    const nFiles = r.archivosCliente.length + r.docs.length;
    const ini = (n) => String(n || '?').replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ ]/g, '').split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '·';

    /* Proceso: pasos del flujo con hecho / actual / pendiente */
    const reached = r.timeline.map((t) => t.e);
    const steps = Object.keys(L.estados).filter((k) => k !== 'NUL');
    const curIdx = steps.indexOf(r.estado);
    const stepHtml = steps.map((k, i) => {
      const done = r.estado === 'NUL' ? reached.indexOf(k) > -1 : (i < curIdx || (r.estado === 'CER' && i <= curIdx));
      const on = k === r.estado && r.estado !== 'CER';
      const when = r.timeline.find((t) => t.e === k);
      return '<li class="' + (done ? 'is-done' : '') + (on ? ' is-on' : '') + '"><i aria-hidden="true">' + (done ? SVG('<path d="m5 12 5 5 9-10"/>') : '') + '</i><span><b>' + esc(L.estados[k].n) + '</b>' +
        (when ? '<small>' + esc(when.f) + '</small>' : on ? '<small>En curso</small>' : '') + '</span></li>';
    }).join('') + (r.estado === 'NUL' ? '<li class="is-null"><i aria-hidden="true">' + ICO.x + '</i><span><b>Anulado</b><small>' + esc((r.timeline.find((t) => t.e === 'NUL') || {}).f || '') + '</small></span></li>' : '');

    /* Plazo: anillo de días hábiles */
    const ring = s
      ? '<div class="gr-ring sc-' + s.sc + '" style="--p:' + s.w + '"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" class="gr-ring__v"/></svg>' +
        '<span><b>' + r.dias + '</b><small>de ' + s.p + ' días háb.</small></span></div>' +
        '<p class="gr-ring__txt">' + ({ ok: 'En plazo', warn: 'Por vencer', hot: 'Vence pronto', over: 'Plazo vencido' })[s.sc] +
          ' · vence el <b>' + addBiz(parseD(r.registro), s.p) + '</b>' + (fv && s.p >= 15 ? (r.ampliado ? ' (ampliado a 30)' : ' (ampliable a 30)') : '') + '</p>'
      : '<p class="gr-noperm">Sin plazo en curso en el estado ' + esc(st.n) + '.</p>';

    const tabs = [['datos', fv ? 'Datos del reclamo' : 'Datos del consumidor', ''], ['tiempo', fv ? 'Línea de tiempo' : 'Historial', r.timeline.length],
      ['docs', 'Archivos y documentos', nFiles], ['coment', 'Comentarios', r.comentarios.length]];
    if (!tabs.some((t) => t[0] === TAB)) TAB = 'datos';

    MAIN.innerHTML =
      '<div class="gr-head gr-head--exp"><div><a class="gr-back" href="bandeja.html?libro=' + LIB + '">' + ICO.back + 'Bandeja de reclamos</a>' +
        '<h1>' + esc(R.label(r)) + '</h1><p class="gr-chips">' + pill(r) + '<span class="gr-chip">' + esc(r.tipo) + '</span><span class="gr-chip">Libro ' + LIB + ' · ' + L.ente + '</span>' +
        (fv && r.codigo ? '<span class="gr-chip mono">Ticket ' + esc(r.ticket) + '</span>' : '') + '</p></div></div>' +
      '<form class="gr-x2" id="grExp" novalidate>' +
      '<div class="gr-x2__main">' +
        // Resumen del reclamante
        '<section class="gr-card gr-sum">' +
          '<span class="gr-sum__av">' + esc(ini(c.nombres)) + '</span>' +
          '<div class="gr-sum__who"><b>' + esc(c.nombres) + '</b><small>' + esc(c.tipoDoc) + ' ' + esc(c.doc) + ' · ' + esc(c.correo) + '</small></div>' +
          '<dl class="gr-sum__meta"><div><dt>Registro</dt><dd class="mono">' + esc(r.registro) + '</dd></div>' +
            '<div><dt>' + (fv ? 'Materia' : 'Bien o servicio') + '</dt><dd>' + esc(fv ? r.materia : r.servicio) + '</dd></div>' +
            '<div><dt>Confirmación de recepción</dt><dd>' + (r.confirmacion ? '<span class="gr-ok">' + SVG('<path d="m5 12 5 5 9-10"/>') + esc(r.confirmacion) + '</span>' : 'Pendiente') + '</dd></div></dl>' +
          '<div class="gr-sum__vis">' + visibilidad(r, fv) + '</div>' +
        '</section>' +
        // Pestañas
        '<div class="gr-tabs" role="tablist" aria-label="Expediente">' + tabs.map((t) => '<button type="button" role="tab" id="tab-' + t[0] + '" aria-controls="pan-' + t[0] + '" aria-selected="' + (TAB === t[0]) + '" tabindex="' + (TAB === t[0] ? 0 : -1) + '" data-tab="' + t[0] + '">' + t[1] + (t[2] !== '' ? '<em>' + t[2] + '</em>' : '') + '</button>').join('') + '</div>' +
        // Panel · datos
        '<div class="gr-pan" role="tabpanel" id="pan-datos" aria-labelledby="tab-datos"' + (TAB === 'datos' ? '' : ' hidden') + '>' +
          '<section class="gr-card gr-sec"><h2>' + (fv ? 'Datos del cliente' : 'Consumidor reclamante') + (canEd ? '<small>Editable</small>' : locked ? '<small>Solo lectura: reclamo ' + (r.estado === 'NUL' ? 'anulado' : 'cerrado') + '</small>' : '<small>Solo lectura para tu rol</small>') + '</h2><div class="gr-grid">' +
            (fv ? select('Tipo de documento', 'tipoDoc', c.tipoDoc, ['DNI', 'CE', 'Pasaporte', 'RUC'], 2) + field('N.º de documento', 'doc', c.doc, 2) + select('Sexo', 'sexo', c.sexo, ['Masculino', 'Femenino', 'Otro', '—'], 2) +
                  field('Teléfono móvil', 'movil', c.movil, 2) + field('Correo electrónico', 'correo', c.correo, 4) + field('Nombres y apellidos', 'nombres', c.nombres, 6) +
                  field('Dirección legal', 'direccion', c.direccion, 6) + check('Autoriza ser notificado por correo electrónico', 'autoriza', c.autoriza)
                : field('Nombre completo', 'nombres', c.nombres, 6) + select('Tipo de documento', 'tipoDoc', c.tipoDoc, ['DNI', 'CE', 'Pasaporte'], 2) + field('N.º de documento', 'doc', c.doc, 4) +
                  field('Domicilio', 'direccion', c.direccion, 6) + field('Teléfono', 'movil', c.movil, 3) + field('Correo', 'correo', c.correo, 3) +
                  check('Menor de edad (con los datos del apoderado)', 'menor', c.menor)) +
          '</div></section>' +
          '<section class="gr-card gr-sec"><h2>' + (fv ? 'Materia y detalle del reclamo' : 'Bien contratado y detalle') + '</h2><div class="gr-grid">' +
            (fv ? select('Materia (13 opciones)', 'materia', r.materia, R.MATERIAS, 5) + field('Especifique (si es Otros)', 'especifique', r.especifique, 3) +
                  select('Tipo', 'tipo', r.tipo, ['Reclamo', 'Queja', 'Consulta'], 2) + field('Fecha del evento', 'fechaEvento', r.fechaEvento, 2) + field('Descripción', 'descripcion', r.descripcion, 12, 'area')
                : field('Servicio contratado', 'servicio', r.servicio, 6) + field('Monto reclamado', 'monto', r.monto, 3) + select('Tipo', 'tipo', r.tipo, ['Reclamo', 'Queja'], 3) +
                  field('Detalle', 'descripcion', r.descripcion, 6, 'area') + field('Pedido', 'pedido', r.pedido, 6, 'area') +
                  field('Observaciones y acciones adoptadas por el proveedor', 'observaciones', r.observaciones || '', 12, 'area')) +
          '</div></section>' +
        '</div>' +
        // Panel · línea de tiempo
        '<div class="gr-pan" role="tabpanel" id="pan-tiempo" aria-labelledby="tab-tiempo"' + (TAB === 'tiempo' ? '' : ' hidden') + '>' +
          '<section class="gr-card gr-sec"><ol class="gr-feed">' + r.timeline.map((t) => { const e = L.estados[t.e] || { n: t.e, c: 'slate' };
            return '<li class="pc-' + e.c + '"><span class="gr-feed__av">' + esc(ini(t.u)) + '</span><div><p><b>' + esc(t.u) + '</b> · ' + esc(t.a) + '</p>' +
              '<p class="gr-feed__meta"><span class="pill pc-' + e.c + '">' + esc(e.n) + '</span><time>' + esc(t.f) + '</time>' +
              (t.n ? '<a href="#" data-view="tl:0">' + ICO.eye + t.n + (t.n === 1 ? ' archivo adjunto' : ' archivos adjuntos') + '</a>' : '') + '</p></div></li>'; }).join('') + '</ol></section>' +
        '</div>' +
        // Panel · archivos y documentos
        '<div class="gr-pan" role="tabpanel" id="pan-docs" aria-labelledby="tab-docs"' + (TAB === 'docs' ? '' : ' hidden') + '>' +
          '<section class="gr-card gr-sec"><h2>Archivos enviados por el ' + (fv ? 'cliente' : 'consumidor') + '</h2>' + fileList(r.archivosCliente, 'c', false) + '</section>' +
          '<section class="gr-card gr-sec"><h2>Documentos del expediente<small>El ' + (fv ? 'reclamante' : 'consumidor') + ' solo ve los Públicos</small></h2>' + fileList(r.docs, 'd', true) +
            (can('subir') ? '<label class="gr-drop">' + ICO.up + '<span><b>' + (fv ? 'Subir documento' : 'Adjuntar documento') + '</b><small>Arrastra o elige hasta 5 archivos de máximo 5 MB' + (fv ? ' (con antivirus)' : '') + '. Se agregan como Internos.</small></span>' +
              '<input type="file" id="grUp" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" /></label>' : '') +
          '</section>' +
        '</div>' +
        // Panel · comentarios
        '<div class="gr-pan" role="tabpanel" id="pan-coment" aria-labelledby="tab-coment"' + (TAB === 'coment' ? '' : ' hidden') + '>' +
          '<section class="gr-card gr-sec"><h2>Comentarios internos<small>No los ve el ' + (fv ? 'reclamante' : 'consumidor') + '</small></h2>' +
            (can('comentar') ? '<div class="gr-newc"><label class="gr-f"><span class="gr-lbl">Nuevo comentario (mínimo 3 caracteres)</span><input class="gr-input" id="grCom" maxlength="500" placeholder="Escribe un comentario para el equipo…" /></label><button type="button" class="btn btn--gold btn--sm" data-com>Agregar</button></div>' : '') +
            '<div class="gr-comments">' + (r.comentarios.length ? r.comentarios.map((m) => '<div class="gr-comment"><span class="gr-feed__av">' + esc(ini(m.u)) + '</span><div><b>' + esc(m.u) + '</b><time>' + esc(m.f) + '</time><p>' + esc(m.t) + '</p></div></div>').join('') : '<p class="gr-noperm">Sin comentarios.</p>') + '</div>' +
          '</section>' +
        '</div>' +
      '</div>' +
      // Panel lateral del proceso (sticky)
      '<aside class="gr-x2__side">' +
        '<section class="gr-card gr-side-card"><h3>Proceso del reclamo</h3><ol class="gr-steps">' + stepHtml + '</ol></section>' +
        '<section class="gr-card gr-side-card"><h3>' + (fv ? 'Plazo para resolver' : 'Plazo de respuesta') + '</h3>' + ring + '</section>' +
        '<section class="gr-card gr-side-card gr-side-card--acts"><h3>Siguiente paso</h3>' +
          (acts.length ? '<div class="gr-actions">' + acts.map((a, i) => '<button type="button" class="btn ' + (a[0] === 'NUL' ? 'btn--outline' : i === 0 ? 'btn--gold' : 'btn--outline') + '" data-act="' + a[0] + '">' + esc(a[1]) + (i === 0 && a[0] !== 'NUL' ? ICO.arrow : '') + '</button>').join('') + '</div>'
            : '<p class="gr-noperm">' + (r.estado === 'NUL' ? 'Reclamo anulado: no tiene acciones.' : 'Tu rol no tiene acciones habilitadas en el estado ' + esc(st.n) + '.') + '</p>') +
          (canEd ? '<button type="submit" class="btn btn--outline gr-save">Guardar cambios</button>' : '') +
          '<p class="gr-side-card__foot">Solo ves los botones que tu rol permite en este estado (' + ALL_ACTIONS[r.libro].length + ' acciones posibles en el libro ' + LIB + '). Cada acción queda en la línea de tiempo y envía los correos de Configuración › Gestor Web › Estados y avisos.</p>' +
        '</section>' +
      '</aside></form>';

    const form = $('#grExp');
    const log = (estado, accion, n) => r.timeline.unshift({ f: nowTxt(), u: S.u, e: estado, a: accion, n: n || 0 });
    const commit = (msg) => { R.save(); expediente(); updCount(); toast(msg); window.scrollTo({ top: 0, behavior: 'smooth' }); };

    // Pestañas (clic y flechas del teclado)
    const tabBtns = $$('[data-tab]', form);
    const show = (k, focus) => { TAB = k; tabBtns.forEach((b) => { const on = b.dataset.tab === k; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
      $$('.gr-pan', form).forEach((p) => { p.hidden = p.id !== 'pan-' + k; }); };
    tabBtns.forEach((b, i) => {
      b.addEventListener('click', () => show(b.dataset.tab));
      b.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabBtns[(i + (e.key === 'ArrowRight' ? 1 : tabBtns.length - 1)) % tabBtns.length]; show(n.dataset.tab, true); } });
    });

    form.addEventListener('submit', (e) => {            // Guardar cambios (datos editables)
      e.preventDefault();
      let n = 0;
      $$('[name]', form).forEach((el) => {
        const k = el.name, v = el.type === 'checkbox' ? el.checked : el.value;
        if (k === 'visible') return;
        const tgt = ['tipoDoc', 'doc', 'sexo', 'movil', 'correo', 'nombres', 'direccion', 'autoriza', 'menor'].indexOf(k) > -1 ? r.cliente : r;
        if (tgt[k] !== v && !(tgt[k] == null && v === '')) { tgt[k] = v; n++; }
      });
      if (!n) { toast('No hay cambios por guardar.'); return; }
      log(r.estado, 'Datos actualizados (' + n + (n === 1 ? ' campo' : ' campos') + ')');
      commit('Cambios guardados: quedan en la línea de tiempo y en la bitácora.');
    });

    form.addEventListener('click', async (e) => {
      const v = e.target.closest('[data-view]');
      if (v) { e.preventDefault(); const [src, i] = v.dataset.view.split(':'); const f = src === 'c' ? r.archivosCliente[+i] : src === 'd' ? r.docs[+i] : (r.archivosCliente[0] || r.docs[0] || { n: 'adjunto.pdf' }); viewer(f.n); }
      const vis = e.target.closest('[data-vis]');
      if (vis) { const d = r.docs[+vis.dataset.vis]; d.vis = d.vis === 'Público' ? 'Interno' : 'Público'; log(r.estado, 'Documento «' + d.n + '» ahora es ' + d.vis); commit('«' + d.n + '» ahora es ' + d.vis + '.'); }
      if (e.target.closest('[data-com]')) {
        const i = $('#grCom'), t = i.value.trim();
        if (t.length < 3) { i.focus(); toast('El comentario debe tener al menos 3 caracteres.'); return; }
        r.comentarios.unshift({ u: S.u, f: nowTxt(), t: t }); R.save(); expediente(); toast('Comentario agregado.');
      }
      const a = e.target.closest('[data-act]');
      if (a) {
        const to = a.dataset.act, info = (FLOW[r.libro][r.estado] || []).find((x) => x[0] === to);
        const resol = ['RES', 'RES2', 'RSL'].indexOf(to) > -1, anul = to === 'NUL';
        const body = anul ? '<label class="gr-f"><span class="gr-lbl">Motivo *</span><select class="gr-select" name="motivo"><option value="">Seleccione</option><option>No constituye reclamo</option><option>Duplicado</option><option>Spam</option></select></label>'
          : '<label class="gr-f"><span class="gr-lbl">' + (resol ? 'Respuesta / resolución' : 'Comentario (opcional)') + '</span><textarea class="gr-input" name="txt" rows="3"></textarea></label>' +
            (resol ? '<label class="gr-f" style="margin-top:10px"><span class="gr-lbl">Documento (PDF opcional)</span><input type="file" name="pdf" accept=".pdf" /></label>' : '');
        const f = await dialog({ title: info[1], ok: info[1], body: body,
          text: 'El reclamo pasa a <b>' + esc(L.estados[to].n) + '</b>. Se enviarán los avisos por correo definidos en Configuración › Gestor Web › Gestor de Reclamaciones › Estados y avisos.',
          validate: (fm) => anul && !fm.motivo.value ? 'Seleccione el motivo.' : resol && r.libro === 'FCCA' && !fm.txt.value.trim() ? 'Escriba la respuesta al consumidor.' : '' });
        if (!f) return;
        let n = 0;
        if (resol && f.pdf && f.pdf.files[0]) { r.docs.push({ n: f.pdf.files[0].name, tipo: r.libro === 'FCCA' ? 'Respuesta' : 'Resolución', f: nowTxt().split(' ')[0], vis: 'Público' }); n = 1; }
        if (fv && to === 'EVA' && !r.codigo) { r.codigo = '2027-FV-00' + r.id; r.constituye = 'Sí'; }
        if (anul) { r.visible = false; r.constituye = 'No'; r.motivo = f.motivo.value; }
        r.estado = to;
        if (['CER', 'RES', 'RES2', 'RSL', 'APE', 'ELV', 'NUL'].indexOf(to) > -1) r.dias = null; else if (to === 'EVA' || to === 'REC') r.dias = 0;
        log(to, info[1] + (fv && to === 'EVA' && r.codigo ? ' · se asigna el código ' + r.codigo : '') + (anul ? ': ' + f.motivo.value : '') + (f.txt && f.txt.value.trim() ? ' — ' + f.txt.value.trim() : ''), n);
        commit(info[1] + ': el reclamo pasó a ' + L.estados[to].n + '. Se enviaron los avisos por correo.');
      }
    });
    form.addEventListener('change', async (e) => {
      if (e.target.id === 'grUp') {
        const OK = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'];
        const files = Array.from(e.target.files);
        if (files.length > 5) { toast('Máximo 5 archivos por envío.'); return; }
        const bad = files.find((f) => OK.indexOf(ext(f.name)) < 0 || f.size > 5 * 1048576);
        if (bad) { toast('«' + bad.name + '» no es un formato permitido o supera 5 MB.'); return; }
        files.forEach((f) => r.docs.push({ n: f.name, tipo: 'Documento', f: nowTxt().split(' ')[0], vis: 'Interno' }));
        log(r.estado, 'Documentos subidos al expediente (Internos)', files.length);
        TAB = 'docs';
        commit(files.length + (files.length === 1 ? ' documento subido' : ' documentos subidos') + ' como Internos.');
      }
      if (e.target.name === 'visible') {
        if (fv) {               // desmarcar = No constituye un reclamo → Anulado
          e.target.checked = true;
          const f = await dialog({ title: 'No constituye un reclamo', ok: 'Anular', text: 'Al desmarcar la visibilidad el caso queda como <b>No constituye un reclamo</b> y pasa a <b>Anulado</b>. Esta acción se avisa al reclamante.' });
          if (!f) return;
          r.visible = false; r.constituye = 'No'; r.estado = 'NUL'; r.dias = null;
          log('NUL', 'No constituye un reclamo → Anulado');
          commit('El caso pasó a Anulado (no constituye un reclamo).');
        } else {
          r.visible = e.target.checked; log(r.estado, r.visible ? 'Visible en el listado público' : 'Oculto del listado público'); commit(r.visible ? 'El reclamo es visible en el listado público.' : 'El reclamo se ocultó del listado público.');
        }
      }
    });
    // Arrastrar y soltar en la zona de carga
    const drop = $('.gr-drop', form);
    if (drop) {
      ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
      ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('is-over')));
      drop.addEventListener('drop', (e) => { e.preventDefault(); const inp = $('#grUp', form); inp.files = e.dataTransfer.files; inp.dispatchEvent(new Event('change', { bubbles: true })); });
    }
  }
  function visibilidad(r, fv) {
    if (fv) {
      const ok = !r.codigo && r.estado !== 'NUL' && can('estado');
      return '<label class="gr-check' + (ok ? '' : ' is-disabled') + '"><input type="checkbox" name="visible"' + (r.visible ? ' checked' : '') + (ok ? '' : ' disabled') + ' /> <span><b>Visibilidad:</b> Visible al público (desmarcar = No constituye un reclamo → Anulado)' +
        (r.codigo ? ' <small>· ya tiene código de reclamo</small>' : '') + '</span></label>';
    }
    const ok = can('editar') && r.estado !== 'NUL';
    return '<label class="gr-check' + (ok ? '' : ' is-disabled') + '"><input type="checkbox" name="visible"' + (r.visible ? ' checked' : '') + (ok ? '' : ' disabled') + ' /> <span><b>Visible</b> en el listado público</span></label>' +
      (r.motivo ? '<span>Motivo de anulación: <b>' + esc(r.motivo) + '</b></span>' : '');
  }

  /* =====================================================
     GR-04 · INDICADORES (solo consulta)
     ===================================================== */
  const IND = {   // valores de ejemplo por libro y periodo
    FVCA: { 2027: { meses: ['Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar'], v: [4, 7, 3, 9, 6, 6], ok: '92 %', prom: '11.4 días háb.' }, 2026: { meses: ['Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'], v: [5, 3, 6, 4, 7, 3], ok: '88 %', prom: '12.9 días háb.' } },
    FCCA: { 2027: { meses: ['Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar'], v: [9, 12, 15, 11, 8, 10], ok: '95 %', prom: '8.2 días háb.' }, 2026: { meses: ['Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'], v: [14, 10, 9, 9, 12, 15], ok: '90 %', prom: '9.6 días háb.' } }
  };
  let PER = '2027';
  function indicadores() {
    if (!can('indicadores')) { location.replace('bandeja.html?libro=' + LIB); return; }
    const L = R.LIBROS[LIB], d = IND[LIB][PER], all = R.byLibro(LIB);
    const due = all.filter((r) => { const s = semaforo(r); return s && s.sc !== 'ok'; });
    const over = due.filter((r) => semaforo(r).sc === 'over').length;
    const max = Math.max.apply(null, d.v), total = d.v.reduce((a, b) => a + b, 0);
    MAIN.innerHTML =
      '<div class="gr-head"><div><h1>Indicadores</h1><p>Resumen y control de los plazos ' + L.ente + ' del libro ' + LIB + ' (solo consulta).</p></div>' +
        '<div class="gr-head__act"><select class="gr-select" id="grPer" aria-label="Periodo"><option value="2027"' + (PER === '2027' ? ' selected' : '') + '>Periodo: 2027</option><option value="2026"' + (PER === '2026' ? ' selected' : '') + '>Periodo: 2026</option></select>' +
        (can('exportar') ? '<button type="button" class="btn btn--outline btn--sm" data-export>' + ICO.xls + 'Exportar</button>' : '') + '</div></div>' +
      '<div class="gr-stats">' +
        '<div class="gr-card gr-stat"><span>Reclamos registrados</span><b>' + total + '</b><small>Últimos 6 meses del periodo</small></div>' +
        '<div class="gr-card gr-stat"><span>Resueltos dentro del plazo</span><b>' + d.ok + '</b><small>Meta: 100 %</small></div>' +
        '<div class="gr-card gr-stat"><span>Tiempo promedio de resolución</span><b>' + d.prom + '</b><small>Plazo ' + L.ente + ': ' + L.plazo + ' días hábiles</small></div>' +
        '<div class="gr-card gr-stat"><span>Por vencer / vencidos</span><b>' + (due.length - over) + ' / ' + over + '</b><small>Según el semáforo de la bandeja</small></div>' +
      '</div>' +
      '<div class="gr-two">' +
        '<section class="gr-card gr-sec"><h2>Reclamos por mes</h2>' +
          '<div class="gr-chart" role="img" aria-label="Reclamos registrados por mes: ' + d.meses.map((m, i) => m + ' ' + d.v[i]).join(', ') + '">' +
            d.v.map((v, i) => '<div class="gr-bar" tabindex="0" data-i="' + i + '" style="--h:' + Math.round(v / max * 88) + '%"><span>' + v + '</span><i></i></div>').join('') + '</div>' +
          '<div class="gr-axis">' + d.meses.map((m) => '<span>' + m + '</span>').join('') + '</div>' +
          '<details style="margin-top:12px;font-size:.82rem"><summary style="cursor:pointer;color:var(--c-ink-2)">Ver como tabla</summary><table class="gr-table" style="margin-top:8px"><thead><tr><th>Mes</th><th>Registrados</th><th>Cerrados</th><th>En curso</th></tr></thead><tbody>' +
            d.meses.map((m, i) => { const c = Math.round(d.v[i] * .7); return '<tr><td>' + m + '</td><td class="mono">' + d.v[i] + '</td><td class="mono">' + c + '</td><td class="mono">' + (d.v[i] - c) + '</td></tr>'; }).join('') + '</tbody></table></details>' +
        '</section>' +
        '<section class="gr-card gr-sec"><h2>Plazos ' + L.ente + ' vigentes (días hábiles)</h2>' +
          '<div class="gr-table-wrap"><table class="gr-table"><thead><tr><th>Etapa</th><th>Plazo</th><th>Alerta</th></tr></thead><tbody>' +
            L.plazos.map((p) => '<tr><td>' + esc(p[0]) + '</td><td class="mono">' + p[1] + '</td><td class="mono">' + p[2] + '</td></tr>').join('') + '</tbody></table></div>' +
          '<p class="gr-note">Se configuran en la Intranet: Configuración › Gestor Web › Gestor de Reclamaciones › Plazos y feriados (no se editan en el gestor). Si FVCA no resuelve en plazo aplica el silencio administrativo positivo: por eso se envían alertas.</p>' +
        '</section>' +
      '</div>' +
      '<section class="gr-card"><div class="gr-sec" style="padding-bottom:6px"><h2>Reclamos por vencer</h2></div>' +
        '<div class="gr-table-wrap"><table class="gr-table"><thead><tr><th>Código</th><th>' + (LIB === 'FVCA' ? 'Cliente' : 'Consumidor') + '</th><th>Estado</th><th>Vence</th><th>Días hábiles</th><th class="gr-th-acts">Acciones</th></tr></thead><tbody>' +
          (due.length ? due.map((r) => '<tr><td class="mono"><b>' + esc(r.codigo || 'Ticket ' + r.ticket) + '</b></td><td>' + esc(r.cliente.nombres) + '</td><td>' + pill(r) + '</td>' +
            '<td class="mono">' + addBiz(parseD(r.registro), semaforo(r).p) + '</td><td>' + daysCell(r) + '</td><td class="gr-td-acts"><span class="gr-acts__in"><a class="gr-act gr-act--view" href="expediente.html?libro=' + LIB + '&id=' + r.id + '" aria-label="Ver expediente ' + esc(r.codigo || 'Ticket ' + r.ticket) + '" data-tip="Ver expediente">' + ICO.eye + '</a></span></td></tr>').join('')
            : '<tr><td colspan="6" class="gr-empty">No hay reclamos por vencer.</td></tr>') +
        '</tbody></table></div></section>';

    $('#grPer').addEventListener('change', (e) => { PER = e.target.value; indicadores(); });
    const ex = $('[data-export]');
    if (ex) ex.addEventListener('click', () => exportXls('indicadores-' + LIB + '-' + PER + '.xls', ['Mes', 'Reclamos registrados'], d.meses.map((m, i) => [m, d.v[i]])));
    // Tooltip de cada barra (hover y foco)
    const chart = $('.gr-chart'); let tip = null;
    const show = (b) => {
      const i = +b.dataset.i, c = Math.round(d.v[i] * .7);
      if (!tip) { tip = document.createElement('div'); tip.className = 'gr-tip'; chart.appendChild(tip); }
      tip.innerHTML = '<b>' + d.meses[i] + ' ' + PER + '</b>' + d.v[i] + ' registrados · ' + c + ' cerrados · ' + (d.v[i] - c) + ' en curso';
      tip.style.left = (b.offsetLeft + b.offsetWidth / 2) + 'px';
      tip.style.top = (b.offsetTop + b.offsetHeight * (1 - d.v[i] / max * .88) - 8) + 'px';
    };
    $$('.gr-bar', chart).forEach((b) => { b.addEventListener('mouseenter', () => show(b)); b.addEventListener('focus', () => show(b)); });
    chart.addEventListener('mouseleave', () => { if (tip) { tip.remove(); tip = null; } });
  }

  draw();
  /* Desde la bandeja con «Atender»: baja al formulario del expediente y enfoca el primer campo editable */
  if (PAGE === 'expediente' && q.get('modo') === 'atender' && $('#grExp .gr-save')) {
    const fm = $('#grExp'), f1 = fm && fm.querySelector('input:not([disabled]):not([type=checkbox]), textarea:not([disabled]), select:not([disabled])');
    if (fm) { fm.scrollIntoView({ block: 'start' }); if (f1) f1.focus({ preventScroll: true }); }
  }
})();
