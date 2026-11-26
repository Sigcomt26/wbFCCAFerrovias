/* =========================================================
   Ferrovías · documentos de un proyecto
   1) Lista: ver sin descargar (visor), descargar y eliminar los subidos
   2) Subida: arrastrar o elegir archivos (se guardan en IndexedDB)

   OJO — MAQUETA: los archivos subidos se guardan SOLO en el navegador de quien
   los sube (IndexedDB). No viajan a ningún servidor ni los ve otra persona.
   En producción, `almacen` se reemplaza por llamadas a la API del servidor.
   ========================================================= */
(() => {
  'use strict';
  const root = document.getElementById('documento');
  if (!root) return;

  const $  = (s, c = root) => c.querySelector(s);
  const $$ = (s, c = root) => [...c.querySelectorAll(s)];
  const PROYECTO = root.dataset.proyecto || '01';
  const MAX_BYTES = 10 * 1024 * 1024;
  const EXT_OK = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'];
  const EXT_IMG = ['jpg', 'jpeg', 'png'];
  const USUARIO = 'cliente';
  // Permisos del usuario (definidos en acceso.js). Sin datos, solo ver.
  const PERM = (window.FVCA_ACCESO && window.FVCA_ACCESO.permisos) || { ver: true, descargar: false, cargar: false };

  /* Documentos que ya vienen con el proyecto (el oficial es real; la ficha es de ejemplo). */
  const SEMILLAS = {
    '01': [
      { id: 'oficial', nombre: 'Reglamento de acceso a la infraestructura FVCA S.A.', tipo: 'Proyecto de reglamento', fecha: '2020-02-18',
        ext: 'pdf', size: 336016, origen: 'oficial', url: 'https://www.ferroviasperu.com.pe/main/extras/pdfs/remafvcaultproy.pdf', remoto: true },
      { id: 'ficha', nombre: 'Ficha del proyecto 01', tipo: 'Ficha', ext: 'pdf', size: 167898, origen: 'oficial', url: 'assets/proyecto-01-ficha.pdf' },
    ],
  };

  /* ---------- Almacén (IndexedDB, con respaldo en memoria) ---------- */
  const almacen = (() => {
    let db = null, memoria = [], persistente = true;
    const abrir = () => new Promise(res => {
      if (!('indexedDB' in window)) { persistente = false; return res(); }
      try {
        const rq = indexedDB.open('fvca-documentos', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('docs', { keyPath: 'id' }).createIndex('proyecto', 'proyecto');
        rq.onsuccess = () => { db = rq.result; res(); };
        rq.onerror = rq.onblocked = () => { persistente = false; res(); };
      } catch (e) { persistente = false; res(); }
    });
    const tx = (modo, fn) => new Promise((res, rej) => {
      const t = db.transaction('docs', modo), s = t.objectStore('docs'), r = fn(s);
      t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => rej(t.error);
    });
    return {
      listo: abrir(),
      get persistente() { return persistente; },
      async listar() {
        if (!db) return memoria.filter(d => d.proyecto === PROYECTO);
        try { return (await tx('readonly', s => s.index('proyecto').getAll(PROYECTO))) || []; }
        catch (e) { persistente = false; return memoria.filter(d => d.proyecto === PROYECTO); }
      },
      async guardar(doc) {
        if (db) { try { await tx('readwrite', s => s.put(doc)); return; } catch (e) { persistente = false; } }
        memoria.push(doc);
      },
      async borrar(id) {
        memoria = memoria.filter(d => d.id !== id);
        if (db) { try { await tx('readwrite', s => s.delete(id)); } catch (e) {} }
      },
    };
  })();

  /* ---------- Utilidades ---------- */
  const extDe = n => (n.split('.').pop() || '').toLowerCase();
  const peso = b => b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1024 / 1024).toFixed(1).replace('.0', '') + ' MB';
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const fmtFecha = iso => { const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso); return `${String(d.getDate()).padStart(2, '0')} ${MES[d.getMonth()]} ${d.getFullYear()}`; };
  const idNuevo = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2));
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const svg = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); return s; };
  const IC = { ver: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', bajar: 'M12 4v11M7 11l5 5 5-5M5 20h14',
    borrar: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', subir: 'M12 16V5M7 9l5-5 5 5M5 20h14', cerrar: 'M6 6l12 12M18 6L6 18' };

  /* ---------- Lista ---------- */
  const lista = $('#docsList'), contador = $('#docsCount');
  let docs = [];

  const urlDe = d => d.blob ? URL.createObjectURL(d.blob) : d.url;

  function descargar(d) {
    const a = document.createElement('a');
    if (d.blob) { a.href = URL.createObjectURL(d.blob); a.download = d.nombre; }
    else { a.href = d.url; a.download = d.nombre.replace(/[^\w.\- ]+/g, '') + '.' + d.ext; if (d.remoto) { a.target = '_blank'; a.rel = 'noopener'; } }
    document.body.append(a); a.click(); a.remove();
    if (d.blob) setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  function fila(d) {
    const li = el('li', 'doc');
    const ico = el('span', 'doc__ico doc__ico--' + (d.ext === 'docx' ? 'doc' : d.ext === 'xlsx' ? 'xls' : d.ext === 'jpeg' ? 'jpg' : d.ext), d.ext.slice(0, 4).toUpperCase());
    const info = el('div', 'doc__info');
    const t = el('b', 'doc__name', d.nombre);
    const meta = el('span', 'doc__meta');
    meta.append(el('em', 'doc__tag doc__tag--' + d.origen, d.origen === 'oficial' ? 'Oficial' : 'Subido'));
    const partes = [d.tipo, d.fecha ? fmtFecha(d.fecha) : null, peso(d.size)];
    if (d.origen === 'subido') partes.push('por ' + d.usuario);
    meta.append(document.createTextNode(partes.filter(Boolean).join(' · ')));
    info.append(t, meta);

    const acc = el('div', 'doc__act');
    const bVer = el('button', 'btn btn--outline btn--sm'); bVer.type = 'button'; bVer.append(svg(IC.ver), document.createTextNode('Ver'));
    bVer.setAttribute('aria-label', 'Ver ' + d.nombre);
    bVer.addEventListener('click', () => visor.abrir(d, bVer));
    const bDl = el('button', 'btn btn--outline btn--sm'); bDl.type = 'button'; bDl.append(svg(IC.bajar), document.createTextNode('Descargar'));
    bDl.setAttribute('aria-label', 'Descargar ' + d.nombre);
    bDl.addEventListener('click', () => descargar(d));
    acc.append(bVer);
    if (PERM.descargar) acc.append(bDl);   // Descargar solo con permiso

    if (d.origen === 'subido' && PERM.cargar) {
      const bDel = el('button', 'doc__del'); bDel.type = 'button'; bDel.append(svg(IC.borrar));
      bDel.setAttribute('aria-label', 'Eliminar ' + d.nombre); bDel.title = 'Eliminar';
      let t2;
      bDel.addEventListener('click', async () => {
        if (!bDel.classList.contains('is-sure')) {
          bDel.classList.add('is-sure'); bDel.setAttribute('aria-label', 'Confirmar: eliminar ' + d.nombre); bDel.title = 'Clic otra vez para confirmar';
          t2 = setTimeout(() => { bDel.classList.remove('is-sure'); bDel.title = 'Eliminar'; }, 3000); return;
        }
        clearTimeout(t2);
        await almacen.borrar(d.id); mensaje('Documento eliminado.', 'ok'); await refrescar();
      });
      acc.append(bDel);
    }
    li.append(ico, info, acc);
    return li;
  }

  async function refrescar() {
    await almacen.listo;
    const subidos = (await almacen.listar()).sort((a, b) => b.fecha.localeCompare(a.fecha));
    docs = [...(SEMILLAS[PROYECTO] || []), ...subidos];
    lista.replaceChildren(...docs.map(fila));
    contador.textContent = docs.length + (docs.length === 1 ? ' documento' : ' documentos');
  }

  /* ---------- Visor (ver sin descargar) ---------- */
  const visor = (() => {
    const m = el('div', 'visor'); m.hidden = true;
    m.innerHTML = `
      <div class="visor__backdrop" data-cerrar></div>
      <div class="visor__panel" role="dialog" aria-modal="true" aria-labelledby="visorTitulo">
        <header class="visor__bar">
          <div class="visor__ttl"><b id="visorTitulo"></b><span id="visorMeta"></span></div>
          <div class="visor__act">
            <a class="btn btn--outline btn--sm" id="visorTab" target="_blank" rel="noopener">Abrir en pestaña</a>
            <button type="button" class="btn btn--primary btn--sm" id="visorDl">Descargar</button>
            <button type="button" class="visor__x" data-cerrar aria-label="Cerrar visor"></button>
          </div>
        </header>
        <div class="visor__body" id="visorBody"></div>
      </div>`;
    document.body.append(m);
    $('.visor__x', m).append(svg(IC.cerrar));
    let actual = null, abridor = null, blobUrl = null;

    const limpiar = () => { if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; } $('#visorBody', m).replaceChildren(); };
    const cerrar = () => {
      m.classList.remove('is-open'); document.documentElement.classList.remove('visor-open');
      setTimeout(() => { m.hidden = true; limpiar(); }, 200);
      abridor && abridor.focus && abridor.focus();
    };
    function abrir(d, desde) {
      actual = d; abridor = desde; limpiar();
      $('#visorTitulo', m).textContent = d.nombre;
      $('#visorMeta', m).textContent = [d.tipo, peso(d.size)].join(' · ');
      const cuerpo = $('#visorBody', m), url = urlDe(d);
      if (d.blob) blobUrl = url;
      const tab = $('#visorTab', m) || {}; tab.href = url;
      if (d.ext === 'pdf') {
        const f = el('iframe', 'visor__frame'); f.title = d.nombre;
        f.src = url + (url.includes('#') ? '' : '#toolbar=0&navpanes=0');   // sin la barra de descarga del visor
        cuerpo.append(f);
      } else if (EXT_IMG.includes(d.ext)) {
        const i = el('img', 'visor__img'); i.alt = d.nombre; i.src = url; cuerpo.append(i);
      } else {
        const n = el('div', 'visor__nopreview');
        n.append(el('b', null, 'Este formato no tiene vista previa'), el('p', null, 'Los archivos Word y Excel se abren con su programa. Descárgalo para verlo.'));
        cuerpo.append(n);
        tab.hidden = true;
      }
      if (d.ext === 'pdf' || EXT_IMG.includes(d.ext)) tab.hidden = false;
      m.hidden = false; document.documentElement.classList.add('visor-open');
      requestAnimationFrame(() => { m.classList.add('is-open'); ($('#visorDl', m) || $('.visor__x', m)).focus(); });
    }
    if (!PERM.descargar) { $('#visorDl', m).remove(); $('#visorTab', m).remove(); }   // solo ver: sin forma de bajar el archivo
    else $('#visorDl', m).addEventListener('click', () => actual && descargar(actual));
    m.addEventListener('click', e => { if (e.target.closest('[data-cerrar]')) cerrar(); });
    document.addEventListener('keydown', e => {
      if (m.hidden) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'Tab') {
        const f = [...m.querySelectorAll('button, a[href]')].filter(x => !x.hidden && !x.disabled && x.offsetParent !== null);
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    return { abrir };
  })();

  // Texto de ayuda según permisos
  const lead = $('#docsLead');
  if (lead) lead.textContent = PERM.cargar ? 'Consulta cada documento sin descargarlo, descárgalo, o sube los tuyos relacionados con este proyecto.'
    : PERM.descargar ? 'Consulta cada documento sin descargarlo o descárgalo.'
    : 'Consulta cada documento en el visor. Tu acceso es solo de lectura.';

  /* ---------- Subida (solo con permiso Cargar) ---------- */
  if (!PERM.cargar || !$('#upZone')) { refrescar(); return; }
  const input = $('#upFile'), zona = $('#upZone'), tipoSel = $('#upTipo'), msg = $('#upMsg');
  let tMsg;
  function mensaje(txt, clase) {
    msg.textContent = txt; msg.className = 'upload__msg is-' + (clase || 'ok'); msg.hidden = !txt;
    clearTimeout(tMsg); if (txt && clase !== 'err') tMsg = setTimeout(() => { msg.hidden = true; }, 5000);
  }

  async function recibir(files) {
    const ok = [], errores = [];
    for (const f of files) {
      const ext = extDe(f.name);
      if (!EXT_OK.includes(ext)) errores.push(`${f.name}: formato no permitido (usa PDF, Word, Excel, JPG o PNG).`);
      else if (f.size > MAX_BYTES) errores.push(`${f.name}: supera los 10 MB (${peso(f.size)}).`);
      else if (f.size === 0) errores.push(`${f.name}: el archivo está vacío.`);
      else ok.push(f);
    }
    for (const f of ok) {
      await almacen.guardar({ id: idNuevo(), proyecto: PROYECTO, nombre: f.name.replace(/\.[^.]+$/, ''), tipo: tipoSel.value, ext: extDe(f.name),
        mime: f.type, size: f.size, fecha: new Date().toISOString(), origen: 'subido', usuario: USUARIO, blob: f });
    }
    await almacen.listo;
    if (ok.length) await refrescar();
    const partes = [];
    if (ok.length) partes.push(ok.length === 1 ? '1 documento subido.' : `${ok.length} documentos subidos.`);
    if (ok.length && !almacen.persistente) partes.push('Este navegador no permite guardarlos: se perderán al recargar.');
    partes.push(...errores);
    if (partes.length) mensaje(partes.join(' '), errores.length ? 'err' : 'ok');
    input.value = '';
  }

  input.addEventListener('change', () => recibir([...input.files]));
  zona.addEventListener('click', () => input.click());
  ['dragenter', 'dragover'].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.add('is-drag'); }));
  ['dragleave', 'drop'].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.remove('is-drag'); }));
  zona.addEventListener('drop', e => recibir([...e.dataTransfer.files]));
  $('.upload__zone svg', root) || zona.prepend(svg(IC.subir));

  refrescar();
})();
