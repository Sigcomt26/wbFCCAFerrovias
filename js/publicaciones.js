/* =========================================================
   publicaciones.js → Contratos, Reglamentos aprobados, Tarifarios,
   Modificaciones y Convocatorias (FV-05a … FV-05e) · PÚBLICAS
   - La categoría sale de data-subpage del <body>
   - Documento principal con adendas / anexos anidados debajo
   - Buscador (también busca en adendas) y filtro Año
   - Convocatorias: filtro Estado (Vigentes por defecto · Cerradas · Todas)
     y etiqueta Vigente / Cerrada según la fecha de cierre
   - Ver (visor sin descarga del navegador): siempre
   - Descargar: según el acceso de cada documento (FVA-12, pedido del cliente dic. 2026):
     acceso 'descargar' = Ver y descargar (por defecto) · 'ver' = Solo visualizar (sin botón Descargar)
   Angular: PublicationsComponent (una ruta por categoría: /publicaciones/:cat)
   ========================================================= */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const cat = (window.FVCA_PUBS || {})[document.body.dataset.subpage];
  if (!cat) return;

  const list = $('#pubList'), empty = $('#pubEmpty'), count = $('#dCount');
  const fS = $('#dSearch'), fY = $('#dYear'), fE = $('#dState');
  const today = new Date().toISOString().slice(0, 10);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const size = (b) => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  const estado = (d) => d.cierre ? (d.cierre >= today ? 'vigente' : 'cerrada') : '';
  const T = (k, es) => (window.FVCA_I18N ? window.FVCA_I18N.t(k, es) : es);

  [...new Set(cat.docs.map((d) => d.anio))].sort((a, b) => b - a).forEach((y) => fY.add(new Option(y, y)));

  const svg = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const EYE = 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z';
  const DOWN = 'M12 4v11M7 11l5 5 5-5M5 20h14';
  // Acceso por documento: 'ver' = Solo visualizar (sin Descargar); sin dato = Ver y descargar
  const canDl = (d) => d.acceso !== 'ver';
  let index = {};

  function row(d, child) {
    index[d.id] = d;
    const st = child ? '' : estado(d);
    return '<div class="doc' + (child ? ' doc--child' : '') + '">' +
      '<span class="doc__ico' + (child ? ' doc__ico--sm' : '') + '">PDF</span>' +
      '<div class="doc__info"><b>' + esc(d.nombre) + '</b><span>' + esc(d.meta) + ' · ' + size(d.size) + '</span></div>' +
      (st ? '<span class="badge badge--' + st + '">' + (st === 'vigente' ? 'Vigente' : 'Cerrada') + '</span>' : '') +
      '<div class="doc__act">' +
        '<button type="button" class="btn btn--outline btn--xs" data-view="' + d.id + '">' + svg(EYE) + '<span>' + T('prj.view', 'Ver') + '</span></button>' +
        (canDl(d) ? '<button type="button" class="btn btn--gold btn--xs" data-dl="' + d.id + '">' + svg(DOWN) + '<span>' + T('prj.download', 'Descargar') + '</span></button>' : '') +
      '</div></div>';
  }

  function render() {
    index = {};
    const q = norm(fS.value.trim());
    const items = cat.docs.filter((d) => {
      if (fY.value && String(d.anio) !== fY.value) return false;
      if (fE && fE.value && estado(d) !== fE.value) return false;
      return !q || norm(d.nombre + ' ' + d.meta + ' ' + (d.hijos || []).map((h) => h.nombre).join(' ')).includes(q);
    });
    list.innerHTML = items.map((d, i) =>
      '<li class="pubtree__item" style="--d:' + (i * 0.07) + 's">' + row(d) +
        ((d.hijos || []).length ? '<ul class="pubtree__children">' + d.hijos.map((h) => '<li>' + row(h, true) + '</li>').join('') + '</ul>' : '') +
      '</li>').join('');
    empty.hidden = items.length > 0;
    const n = items.reduce((s, d) => s + 1 + (d.hijos || []).length, 0);
    count.innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'documento' : 'documentos');
    requestAnimationFrame(() => list.querySelectorAll('.pubtree__item').forEach((li) => li.classList.add('is-in')));
  }

  list.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'), dl = e.target.closest('[data-dl]');
    if (v) window.FVCA_VIEWER.open(Object.assign({ publico: true }, index[v.dataset.view], { descargable: canDl(index[v.dataset.view]) }));
    if (dl && canDl(index[dl.dataset.dl])) window.FVCA_VIEWER.download(index[dl.dataset.dl]);
  });
  let t;
  fS.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 250); });
  fY.addEventListener('change', render);
  if (fE) fE.addEventListener('change', render);
  $('#pubReset').addEventListener('click', () => { fS.value = ''; fY.value = ''; if (fE) fE.value = ''; render(); });
  document.addEventListener('fvca:lang', render);
  render();
})();
