/* =========================================================
   proyectos.js → PROYECTOS (FV-06 sin sesión · FV-06c con sesión de invitado)
   - Sin sesión: proyectos Públicos y Privados (con candado). Al abrir un
     Privado se muestra el modal Acceso de invitados; al ingresar se abre el
     proyecto (o el aviso "No tienes acceso" si no está asignado)
   - Con sesión: Públicos + SOLO los Privados asignados al invitado; aparece
     la barra de sesión (el filtro Visibilidad está siempre)
   - Buscador, Estado y Ordenar por (N.º, fecha, prioridad, estado, título)
   - 6 proyectos por página con paginador
   - Resumen en PDF de los proyectos que se muestran (visor)
   - Estado de la búsqueda en la URL (?q=&e=&v=&o=&p=)
   Angular: ProjectsComponent (+ MatPaginator, MatSelect)
   ========================================================= */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const G = window.FVCA_GUEST;
  const ALL = window.FVCA_PROJECTS || [];
  const PER = 6;
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const fmt = (iso) => { const [y, m, d] = iso.split('-'); return +d + ' ' + MES[+m - 1] + ' ' + y; };
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const cls = (s) => norm(s).replace(/\s+/g, '-');
  const PRI = { Alta: 0, Media: 1, Baja: 2 }, EST = { 'En consulta': 0, Aprobado: 1, Archivado: 2 };
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  const list = $('#projList'), pager = $('#projPager'), empty = $('#projEmpty'), count = $('#projCount');
  const fS = $('#pSearch'), fE = $('#pState'), fV = $('#pVis'), fO = $('#pSort');
  const qs = new URLSearchParams(location.search);
  fS.value = qs.get('q') || ''; fE.value = qs.get('e') || ''; fV.value = qs.get('v') || ''; fO.value = qs.get('o') || 'num';
  let page = Math.max(1, parseInt(qs.get('p'), 10) || 1);

  // Sin sesión: todos (los privados con candado). Con sesión: públicos + privados asignados
  const visibles = () => G.get() ? ALL.filter((p) => p.visibilidad === 'Público' || G.asignado(p.id)) : ALL.slice();
  let pending = null;   // proyecto privado que se quiso abrir sin sesión
  const mine = (p) => { const g = G.get(); return g ? (window.FVCA_SEED_UPLOADS || []).filter((u) => u.proyecto === p.id && u.usuario === g.usuario).length : 0; };

  function card(p, i) {
    const n = p.documentos.length + mine(p), priv = p.visibilidad === 'Privado';
    const locked = priv && !G.get();   // privado sin sesión → pide acceso
    return '<article class="pcard pcard--' + cls(p.estado) + (priv ? ' pcard--priv' : '') + '" style="--d:' + (i * 0.06) + 's">' +
      '<a href="proyecto.html?p=' + p.id + '"' + (locked ? ' data-priv="' + p.id + '"' : '') + '>' +
        '<span class="pcard__num num" aria-hidden="true">' + p.id + '</span>' +
        '<div class="pcard__tags"><span class="pcard__id num">Proyecto ' + p.id + '</span>' +
          '<span class="badge badge--' + cls(p.estado) + '">' + p.estado + '</span>' +
          '<span class="prio prio--' + cls(p.prioridad) + '"><i></i><i></i><i></i>Prioridad ' + p.prioridad.toLowerCase() + '</span>' +
          '<span class="vis' + (priv ? ' vis--priv' : '') + '">' + (priv ? LOCK : '') + p.visibilidad + '</span></div>' +
        '<h3>' + p.titulo + '</h3>' +
        '<p class="pcard__meta">Publicado: ' + fmt(p.fecha) + ' · ' + n + (n === 1 ? ' documento' : ' documentos') + '</p>' +
        (locked
          ? '<span class="pcard__go pcard__go--lock">' + LOCK + 'Ingresar para ver</span>'
          : '<span class="pcard__go">Ver proyecto <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>') +
      '</a></article>';
  }

  function render(scroll) {
    const logged = !!G.get();
    $('#privNote').hidden = logged;
    // Filtro Visibilidad siempre visible (Todos · Públicos · Privados)

    const q = norm(fS.value.trim());
    let items = visibles();
    if (q) items = items.filter((p) => norm(p.id + ' ' + p.titulo + ' ' + p.resumen).includes(q));
    if (fE.value) items = items.filter((p) => p.estado === fE.value);
    if (fV.value) items = items.filter((p) => p.visibilidad === fV.value);
    const by = {
      num: (a, b) => a.id.localeCompare(b.id),
      fecha: (a, b) => b.fecha.localeCompare(a.fecha) || a.id.localeCompare(b.id),
      prioridad: (a, b) => PRI[a.prioridad] - PRI[b.prioridad] || a.id.localeCompare(b.id),
      estado: (a, b) => EST[a.estado] - EST[b.estado] || a.id.localeCompare(b.id),
      titulo: (a, b) => a.titulo.localeCompare(b.titulo, 'es')
    };
    items.sort(by[fO.value] || by.num);

    const pages = Math.max(1, Math.ceil(items.length / PER));
    page = Math.min(page, pages);
    list.innerHTML = items.slice((page - 1) * PER, page * PER).map(card).join('');
    empty.hidden = items.length > 0;
    count.innerHTML = '<b>' + items.length + '</b> ' + (items.length === 1 ? 'proyecto' : 'proyectos');
    if (pages > 1) {
      let h = '<button type="button" data-p="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + ' aria-label="Página anterior">«</button>';
      for (let i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '"' + (i === page ? ' class="is-active" aria-current="page"' : '') + '>' + i + '</button>';
      h += '<button type="button" data-p="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + ' aria-label="Página siguiente">»</button>';
      pager.innerHTML = h;
    } else pager.innerHTML = '';

    const p = new URLSearchParams();
    if (fS.value.trim()) p.set('q', fS.value.trim());
    if (fE.value) p.set('e', fE.value);
    if (fV.value) p.set('v', fV.value);
    if (fO.value !== 'num') p.set('o', fO.value);
    if (page > 1) p.set('p', page);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    requestAnimationFrame(() => list.querySelectorAll('.pcard').forEach((c) => c.classList.add('is-in')));
    if (scroll) document.querySelector('.projects').scrollIntoView({ behavior: 'smooth' });
  }

  let t;
  fS.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { page = 1; render(); }, 250); });
  [fE, fV, fO].forEach((f) => f.addEventListener('change', () => { page = 1; render(); }));
  pager.addEventListener('click', (e) => { const b = e.target.closest('button[data-p]'); if (b && !b.disabled) { page = +b.dataset.p; render(true); } });
  $('#projReset').addEventListener('click', () => { fS.value = ''; fE.value = ''; fV.value = ''; page = 1; render(); });
  $('#pSummary').addEventListener('click', () => {
    const g = G.get();
    window.FVCA_VIEWER.open(g
      ? { nombre: 'Resumen de proyectos – ' + g.nombre, ext: 'pdf', url: window.FVCA_SUMMARY(g.usuario), publico: false }
      : { nombre: 'Resumen de proyectos públicos', ext: 'pdf', url: window.FVCA_SUMMARY(), publico: true });
  });
  // El botón general "Acceso invitados" no abre ningún proyecto al ingresar
  document.addEventListener('click', (e) => { if (e.target.closest('[data-guest-open]')) pending = null; }, true);
  // Privado sin sesión → modal Acceso de invitados (FV-06b)
  list.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-priv]');
    if (!a || G.get()) return;
    e.preventDefault();
    pending = a.dataset.priv;
    G.open({ msg: 'El Proyecto ' + pending + ' es privado. Ingresa con tu acceso de invitado para verlo.' });
  });
  // Submenú Proyectos (públicos / privados): marca el activo según el filtro
  function markSub() {
    document.querySelectorAll('a[href^="proyectos.html?v="]').forEach((a) => {
      const on = new URL(a.href).searchParams.get('v') === fV.value;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  fV.addEventListener('change', markSub);
  markSub();
  // Menú "Proyectos privados" sin sesión → abre directamente el acceso de invitados
  if (fV.value === 'Privado' && !G.get()) {
    document.addEventListener('fvca:ready', () => setTimeout(() =>
      G.open({ msg: 'Ingresa con tu acceso de invitado para ver los proyectos privados que FVCA te asignó.' }), 350), { once: true });
  }

  document.addEventListener('fvca:guest', () => {
    if (pending) { location.href = 'proyecto.html?p=' + pending; return; }   // abre el que eligió (o "No tienes acceso")
    page = 1; render();
  });
  document.addEventListener('fvca:guest-out', () => { page = 1; render(); });
  render();
})();
