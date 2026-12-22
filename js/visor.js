/* =========================================================
   visor.js → VISOR DE DOCUMENTO (FV-07c) · GLOBAL
   - Muestra PDF e imágenes a pantalla completa SIN la barra de descarga
     del navegador (#toolbar=0)
   - Botón Descargar: en Publicaciones, Tren de Cercanías, OSITRAN e
     Info al Usuario SIEMPRE; en proyectos públicos NUNCA (solo Ver); en
     proyectos privados solo si el invitado tiene el permiso Descargar
   - doc.descargable (true/false) manda sobre la regla anterior
   - Word / Excel no tienen vista previa en el navegador: se avisa
   - Cierra con X, Esc o clic fuera
   Uso: FVCA_VIEWER.open({ nombre, ext, url, blob, publico })
   OJO: ocultar la barra no impide técnicamente guardar el archivo; en
   producción el servidor entrega los privados solo con sesión válida.
   Angular: DocViewerDialogComponent (MatDialog a pantalla completa)
   ========================================================= */
window.FVCA_VIEWER = (function () {
  'use strict';

  const IMG = ['jpg', 'jpeg', 'png', 'webp'];
  const v = document.createElement('div');
  v.className = 'viewer';
  v.hidden = true;
  v.setAttribute('role', 'dialog');
  v.setAttribute('aria-modal', 'true');
  v.setAttribute('aria-labelledby', 'vTitle');
  v.innerHTML =
    '<header class="viewer__bar">' +
      '<span class="viewer__ico" id="vIco">PDF</span>' +
      '<b class="viewer__title" id="vTitle">Documento</b>' +
      '<a class="btn btn--gold btn--sm viewer__dl" id="vDl" href="#" download hidden>' +
        '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg><span data-i18n="prj.download">Descargar</span></a>' +
      '<button type="button" class="viewer__x" id="vClose" aria-label="Cerrar visor">' +
        '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
    '</header>' +
    '<div class="viewer__stage" id="vStage"></div>';
  document.body.appendChild(v);

  const stage = v.querySelector('#vStage'), dl = v.querySelector('#vDl');
  let lastFocus = null, objUrl = null;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const canDownload = (doc) => typeof doc.descargable === 'boolean' ? doc.descargable
    : doc.publico !== false || (window.FVCA_GUEST && window.FVCA_GUEST.can('descargar'));

  function open(doc) {
    lastFocus = document.activeElement;
    const ext = (doc.ext || 'pdf').toLowerCase();
    const src = doc.blob ? (objUrl = URL.createObjectURL(doc.blob)) : doc.url;
    v.querySelector('#vTitle').textContent = doc.nombre;
    const ico = v.querySelector('#vIco');
    ico.textContent = ext.toUpperCase().slice(0, 4);
    ico.className = 'viewer__ico doc-ico--' + ext;

    if (ext === 'pdf') stage.innerHTML = '<iframe title="' + esc(doc.nombre) + '" src="' + src + '#toolbar=0&navpanes=0&view=FitH"></iframe>';
    else if (IMG.includes(ext)) stage.innerHTML = '<img src="' + src + '" alt="' + esc(doc.nombre) + '" />';
    else stage.innerHTML = '<div class="viewer__nopreview"><b>Vista previa no disponible</b><span>Los archivos de Word y Excel no se pueden mostrar en el navegador.' +
      (canDownload(doc) ? ' Descárgalo para revisarlo.' : '') + '</span></div>';

    dl.hidden = !canDownload(doc);
    if (!dl.hidden) { dl.href = src; dl.setAttribute('download', doc.nombre + '.' + ext); }
    v.hidden = false;
    document.body.classList.add('is-locked');
    if (window.FVCA_I18N && document.documentElement.lang === 'en') window.FVCA_I18N.apply('en');
    requestAnimationFrame(() => v.classList.add('is-open'));
    v.querySelector('#vClose').focus();
  }

  function close() {
    v.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => {
      v.hidden = true;
      stage.innerHTML = '';
      if (objUrl) { URL.revokeObjectURL(objUrl); objUrl = null; }
    }, 300);
    if (lastFocus) lastFocus.focus();
  }

  /** Descarga directa (botón Descargar de las listas) */
  function download(doc) {
    const a = document.createElement('a');
    a.href = doc.blob ? URL.createObjectURL(doc.blob) : doc.url;
    a.download = doc.nombre.replace(/[\\/:*?"<>|]+/g, '') + '.' + (doc.ext || 'pdf');
    document.body.appendChild(a); a.click(); a.remove();
    if (doc.blob) setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  v.querySelector('#vClose').addEventListener('click', close);
  v.addEventListener('click', (e) => { if (e.target === v || e.target === stage) close(); });
  document.addEventListener('keydown', (e) => { if (!v.hidden && e.key === 'Escape') close(); });

  return { open, close, download };
})();
