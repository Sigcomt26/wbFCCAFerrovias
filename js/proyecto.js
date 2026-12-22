/* =========================================================
   proyecto.js → DETALLE DE PROYECTO · MISMA plantilla fija (P-01 a P-06)
     · Público  (FV-07): sin acceso · SOLO Ver (sin Descargar) · sin zona de carga
     · Privado  (FV-07b): requiere sesión de invitado y que el proyecto esté
       asignado; si no está asignado: "No tienes acceso a este proyecto".
       Permisos del invitado: Ver (siempre) · Descargar (botón) · Cargar (zona
       Subir documentos). Lo subido se marca "Subido por ti", llega a
       Documentos recibidos (2.2.2.12) y solo lo ven quien lo subió y FVCA.
   - Lee ?p=03 y pinta cabecera y bloques
   - "En esta página": índice que resalta la sección visible

   OJO — MAQUETA: lo subido se guarda SOLO en el navegador de quien lo sube
   (IndexedDB). En producción va al servidor.
   Angular: ProjectDetailComponent (ruta /proyectos/:id) + guard de invitado
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const G = window.FVCA_GUEST;
  const ALL = window.FVCA_PROJECTS || [];
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const fmt = (iso) => { const [y, m, d] = iso.slice(0, 10).split('-'); return +d + ' ' + MES[+m - 1] + ' ' + y; };
  const ddmmyyyy = (iso) => iso.slice(0, 10).split('-').reverse().join('/');
  const cls = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '-');
  const size = (b) => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = (k, es) => (window.FVCA_I18N ? window.FVCA_I18N.t(k, es) : es);
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  const id = new URLSearchParams(location.search).get('p') || '03';
  const P = ALL.find((x) => x.id === id);
  const PRIV = !!P && P.visibilidad === 'Privado';
  const canDl = () => PRIV && G.can('descargar');   // públicos: solo Ver
  const canUp = () => PRIV && G.can('cargar');

  /* ---------- 1. Cabecera y bloques P-01 a P-05 ---------- */
  function renderStatic() {
    document.title = 'Proyecto ' + P.id + ' · ' + P.titulo + ' · Ferrovías Central Andina';
    $('#prjTitle').textContent = P.titulo;
    $('#prjCrumb').textContent = 'Proyecto ' + P.id;
    $('#prjBg').src = P.portada || P.imagenes[0].src;
    $('#prjMeta').innerHTML =
      '<span class="badge badge--' + cls(P.estado) + '">' + P.estado + '</span>' +
      '<span class="prio prio--light prio--' + cls(P.prioridad) + '"><i></i><i></i><i></i>Prioridad ' + P.prioridad.toLowerCase() + '</span>' +
      '<span class="vis vis--light' + (PRIV ? ' vis--priv' : '') + '">' + (PRIV ? LOCK : '') + P.visibilidad + '</span>' +
      '<span class="prj-meta__txt num">' + fmt(P.fecha) + ' · Proyecto ' + P.id + '</span>';
    $('#prjSub').textContent = P.subtitulo;
    $('#prjRes').textContent = P.resumen;
    const f = P.ficha;
    $('#prjFicha').innerHTML = [['Entidad', f.entidad], ['Supervisión', f.supervision], ['Tipo', f.tipo], ['Visibilidad', f.visibilidad],
      ['Estado', '<span class="badge badge--' + cls(f.estado) + '">' + f.estado + '</span>'], ['Publicación', ddmmyyyy(f.publicacion)], ['Formato', f.formato]]
      .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('');
    $('#prjScope').innerHTML = P.alcance.map((a) => '<li><i><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></i>' + esc(a) + '</li>').join('');
    $('#prjAxes').innerHTML = P.ejes.map((e, i) => '<article class="axis" style="--d:' + (i * .08) + 's"><span class="axis__n num">' + String(i + 1).padStart(2, '0') + '</span><h3>' + esc(e.t) + '</h3><p>' + esc(e.d) + '</p></article>').join('');
    const now = P.proceso.actual, n = P.proceso.pasos.length;
    $('#prjSteps').style.setProperty('--progress', n > 1 ? now / (n - 1) : 0);
    $('#prjSteps').innerHTML = P.proceso.pasos.map((s, i) => {
      const st = i < now ? 'done' : i === now ? 'now' : 'next';
      return '<li class="step step--' + st + '"><span class="step__dot">' + (st === 'done' ? '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>' : (i + 1)) + '</span><b>' + esc(s) + '</b><small>' +
        (st === 'done' ? 'Completado' : st === 'now' ? 'En curso' : 'Pendiente') + '</small></li>';
    }).join('');
    $('#prjImgs').innerHTML = P.imagenes.map((im, i) => '<button type="button" class="pimg" data-i="' + i + '" aria-label="Ampliar imagen: ' + esc(im.alt) + '"><img src="' + im.src + '" alt="' + esc(im.alt) + '" loading="lazy" /><span>' + esc(im.alt) + '</span></button>').join('');
    $$('.pimg').forEach((b) => b.addEventListener('click', () => { const im = P.imagenes[+b.dataset.i]; window.FVCA_VIEWER.open({ nombre: im.alt, ext: 'jpg', url: im.src, descargable: canDl() }); }));
  }

  /* ---------- 2. Almacén de documentos subidos (IndexedDB con respaldo en memoria) ---------- */
  const store = (() => {
    let db = null; const mem = [];
    const ready = new Promise((res) => {
      try {
        const rq = indexedDB.open('fvca-proyectos', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('docs', { keyPath: 'id' });
        rq.onsuccess = () => { db = rq.result; res(); };
        rq.onerror = rq.onblocked = () => res();
      } catch (e) { res(); }
    });
    const tx = (mode, fn) => new Promise((res, rej) => { const t = db.transaction('docs', mode), r = fn(t.objectStore('docs')); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); });
    return {
      ready,
      async list(user) { let rows = mem; if (db) { try { rows = (await tx('readonly', (s) => s.getAll())) || []; } catch (e) { rows = mem; } } return rows.filter((d) => d.proyecto === P.id && d.usuario === user); },
      async put(doc) { if (db) { try { await tx('readwrite', (s) => s.put(doc)); return; } catch (e) { /* respaldo */ } } mem.push(doc); }
    };
  })();

  /* ---------- 3. Documentos del proyecto (P-06) ---------- */
  const svg = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const EYE = 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', DOWN = 'M12 4v11M7 11l5 5 5-5M5 20h14';
  let docs = [];
  async function renderDocs() {
    const g = PRIV ? G.get() : null;
    let seeded = [], mine = [];
    if (PRIV && g) {
      await store.ready;
      seeded = (window.FVCA_SEED_UPLOADS || []).filter((u) => u.proyecto === P.id && u.usuario === g.usuario).map((u, i) => Object.assign({ id: 'seed-' + i, origen: 'subido' }, u));
      mine = (await store.list(g.usuario)).map((d) => Object.assign({ origen: 'subido' }, d));
    }
    docs = P.documentos.concat(seeded, mine).map((d) => Object.assign({ publico: !PRIV }, d));
    const dl = canDl();
    $('#docsList').innerHTML = docs.map((d, i) => {
      const ext = d.ext.toLowerCase();
      const meta = d.origen === 'oficial'
        ? 'Documento oficial · ' + ext.toUpperCase() + ' · ' + size(d.size) + ' · ' + ddmmyyyy(d.fecha)
        : '<em class="mine">Subido por ti</em> · ' + esc(d.tipo) + ' · ' + ext.toUpperCase() + ' · ' + size(d.size) + ' · ' + ddmmyyyy(d.fecha) + ' · <em class="recv">' + (d.estado || 'Recibido') + '</em>';
      return '<li class="doc' + (d.origen === 'subido' ? ' doc--mine' : '') + '"><span class="doc__ico doc-ico--' + ext + '">' + ext.toUpperCase().slice(0, 4) + '</span>' +
        '<div class="doc__info"><b>' + esc(d.nombre) + '</b><span>' + meta + '</span></div><div class="doc__act">' +
        '<button type="button" class="btn btn--outline btn--xs" data-view="' + i + '">' + svg(EYE) + '<span>' + T('prj.view', 'Ver') + '</span></button>' +
        (dl ? '<button type="button" class="btn btn--gold btn--xs" data-dl="' + i + '">' + svg(DOWN) + '<span>' + T('prj.download', 'Descargar') + '</span></button>' : '') + '</div></li>';
    }).join('');
    const up = canUp();
    $('#docsLead').textContent = dl && up ? 'Consulta cada documento, descárgalo o sube los tuyos relacionados con este proyecto.'
      : dl ? 'Consulta cada documento o descárgalo.' : up ? 'Consulta cada documento o sube los tuyos relacionados con este proyecto.' : 'Consulta cada documento en el visor.';
    $('#upload').hidden = !up;
  }
  $('#docsList').addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'), d = e.target.closest('[data-dl]');
    if (v) window.FVCA_VIEWER.open(Object.assign({}, docs[+v.dataset.view], { descargable: canDl() }));
    if (d && canDl()) window.FVCA_VIEWER.download(docs[+d.dataset.dl]);
  });

  /* ---------- 4. Subir documentos (solo privados y con permiso Cargar) ---------- */
  const OK_EXT = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'], MAX = 10 * 1024 * 1024;
  let queue = [];
  const upErr = $('#upErr'), upList = $('#upList'), upSend = $('#upSend'), drop = $('#drop');
  function addFiles(files) {
    const bad = [];
    Array.from(files).forEach((f) => {
      const ext = f.name.split('.').pop().toLowerCase();
      if (!OK_EXT.includes(ext)) bad.push(f.name + ': formato no permitido');
      else if (f.size > MAX) bad.push(f.name + ': supera los 10 MB');
      else if (!queue.some((q) => q.name === f.name && q.size === f.size)) queue.push(f);
    });
    upErr.hidden = !bad.length; upErr.innerHTML = bad.map(esc).join('<br>');
    paintQueue();
  }
  function paintQueue() {
    upList.innerHTML = queue.map((f, i) => { const ext = f.name.split('.').pop().toLowerCase();
      return '<li><span class="doc__ico doc__ico--sm doc-ico--' + ext + '">' + ext.toUpperCase().slice(0, 4) + '</span><span class="upfiles__n">' + esc(f.name) + '<small>' + size(f.size) + '</small></span>' +
        '<button type="button" data-rm="' + i + '" aria-label="Quitar ' + esc(f.name) + '">×</button><i class="upfiles__bar"><s></s></i></li>'; }).join('');
    upSend.disabled = !queue.length;
  }
  upList.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { queue.splice(+b.dataset.rm, 1); paintQueue(); } });
  $('#upFiles').addEventListener('change', (e) => { addFiles(e.target.files); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
  $('#upload').addEventListener('submit', async (e) => {
    e.preventDefault();
    const g = G.get();
    if (!g || !canUp() || !queue.length) return;
    upSend.disabled = true; upList.classList.add('is-uploading');
    await new Promise((r) => setTimeout(r, 1100));
    const today = new Date().toISOString().slice(0, 10);
    for (const f of queue) await store.put({ id: 'u-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7), proyecto: P.id, usuario: g.usuario,
      nombre: f.name.replace(/\.[^.]+$/, ''), tipo: $('#upType').value, ext: f.name.split('.').pop().toLowerCase(), size: f.size, fecha: today, estado: 'Recibido', blob: f });
    const n = queue.length;
    queue = []; upList.classList.remove('is-uploading'); paintQueue();
    await renderDocs();
    $$('#docsList .doc--mine').slice(-n).forEach((li) => li.classList.add('is-new'));
    toast(n === 1 ? 'Documento enviado a FVCA' : n + ' documentos enviados a FVCA');
  });
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 2400); }

  /* ---------- 5. "En esta página" ---------- */
  const links = $$('.toc a[href^="#"]');
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-35% 0px -60% 0px' });
  $$('.pblock').forEach((s) => io.observe(s));

  /* ---------- ARRANQUE ---------- */
  function show(on) { $('#prjContent').hidden = !on; $('#prjHero').hidden = !on; }
  function denied(title, text) {
    show(false);
    const d = $('#prjDenied');
    d.hidden = false;
    d.querySelector('h1').textContent = title;
    d.querySelector('p').textContent = text;
  }
  let started = false;
  function init() {
    if (!P) return denied('Este proyecto no está disponible', 'El proyecto que buscas no existe o fue retirado.');
    if (PRIV) {
      if (!G.get()) { show(false); return G.open({ block: true }); }   // FV-06b: pide el acceso
      if (!G.asignado(P.id)) return denied('No tienes acceso a este proyecto', 'Este proyecto privado no está asignado a tu acceso de invitado. Si necesitas verlo, escríbenos a mesadepartesfvca@fcca.com.pe.');
    }
    $('#prjDenied').hidden = true;
    show(true);
    if (!started) { renderStatic(); started = true; }
    renderDocs();
  }
  document.addEventListener('fvca:guest', init);
  document.addEventListener('fvca:guest-out', (e) => {
    if (PRIV) { show(false); $('#docsList').innerHTML = ''; G.open({ block: true, msg: e.detail }); }
    else renderDocs();
  });
  document.addEventListener('fvca:lang', () => { if (!$('#prjContent').hidden) renderDocs(); });
  init();
})();
