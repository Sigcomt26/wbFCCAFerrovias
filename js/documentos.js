/* =========================================================
   documentos.js → listas de documentos y enlaces de las páginas
   informativas (públicas): OSITRAN (D-02), Info al Usuario (D-02),
   Procedimientos (R-02) y Tren de Cercanías (T-06)
   - <ul class="docs" data-docs="clave"> se llena con window.FVCA_DOCS[clave]
   - PDF: Ver y Descargar siempre · Enlace externo: botón Abrir
   Angular: DocListComponent (reutilizable, recibe la lista del API)
   ========================================================= */
(function () {
  'use strict';
  const DATA = window.FVCA_DOCS || {};
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const size = (b) => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  const T = (k, es) => (window.FVCA_I18N ? window.FVCA_I18N.t(k, es) : es);
  const svg = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const EYE = 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z';
  const DOWN = 'M12 4v11M7 11l5 5 5-5M5 20h14';
  const EXT = 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5';

  function paint() {
    document.querySelectorAll('[data-docs]').forEach((ul) => {
      const docs = DATA[ul.dataset.docs] || [];
      ul.innerHTML = docs.map((d, i) => d.web
        ? '<li class="doc reveal is-in" style="--d:' + (i * .06) + 's"><span class="doc__ico doc__ico--web">WEB</span>' +
            '<div class="doc__info"><b>' + esc(d.nombre) + '</b><span>' + esc(d.meta) + '</span></div>' +
            '<div class="doc__act"><a class="btn btn--gold btn--xs" href="' + d.web + '" target="_blank" rel="noopener">' + svg(EXT) + '<span>' + T('prj.open', 'Abrir') + '</span></a></div></li>'
        : '<li class="doc reveal is-in" style="--d:' + (i * .06) + 's"><span class="doc__ico">PDF</span>' +
            '<div class="doc__info"><b>' + esc(d.nombre) + '</b><span>' + esc(d.meta) + ' · ' + size(d.size) + '</span></div>' +
            '<div class="doc__act"><button type="button" class="btn btn--outline btn--xs" data-k="' + ul.dataset.docs + '" data-view="' + i + '">' + svg(EYE) + '<span>' + T('prj.view', 'Ver') + '</span></button>' +
            '<button type="button" class="btn btn--gold btn--xs" data-k="' + ul.dataset.docs + '" data-dl="' + i + '">' + svg(DOWN) + '<span>' + T('prj.download', 'Descargar') + '</span></button></div></li>').join('');
    });
  }
  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view][data-k]'), d = e.target.closest('[data-dl][data-k]');
    if (v) window.FVCA_VIEWER.open(Object.assign({ ext: 'pdf', publico: true }, DATA[v.dataset.k][+v.dataset.view]));
    if (d) window.FVCA_VIEWER.download(Object.assign({ ext: 'pdf' }, DATA[d.dataset.k][+d.dataset.dl]));
  });
  document.addEventListener('fvca:lang', paint);
  paint();
})();
