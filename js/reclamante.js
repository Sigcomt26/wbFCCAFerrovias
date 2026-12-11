/* =========================================================
   reclamante.js → flujo del reclamante en la web (solo español)
   - FV-12b Constancia: muestra el ticket del reclamo recién enviado
   - FV-12c Acceso a expediente: correo + contraseña del correo de
     constancia; 5 intentos fallidos → bloqueo de 15 minutos;
     el enlace del correo llega con ?u=…&k=… y carga los datos
   - FV-12d Mi expediente: cabecera, datos, línea de tiempo, archivos
     enviados, documentos PÚBLICOS del expediente y Subir nuevas pruebas
     (solo en estado En consideración)
   Demo: los datos vienen de reclamos-data.js (mismos que el gestor).
   Angular: ExpedienteService + guard de sesión del reclamante.
   ========================================================= */
(function () {
  'use strict';
  const R = window.FVCA_RECLAMOS;
  const $ = (s, c) => (c || document).querySelector(s);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SVG = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const SESSION = 'fvca-rc-session', LOCK = 'fvca-rc-lock';
  const store = {
    get: (s, k) => { try { return JSON.parse(s.getItem(k)); } catch (e) { return null; } },
    set: (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch (e) { /* sin storage */ } },
    del: (s, k) => { try { s.removeItem(k); } catch (e) { /* sin storage */ } }
  };
  function toast(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 2800); }

  /* ---------- FV-12b · Constancia ---------- */
  const tk = $('#rcTicket');
  if (tk) {
    const q = new URLSearchParams(location.search).get('t') || (store.get(sessionStorage, 'fvca-rc-ticket') || {}).ticket;
    if (q) document.querySelectorAll('#rcTicket, [data-rc-ticket]').forEach((e) => { e.textContent = String(q).padStart(6, '0'); });
  }

  /* ---------- FV-12c · Acceso a expediente ---------- */
  const form = $('#rcLogin');
  if (form) {
    const err = $('.gmodal__err', form), eye = $('[data-rc-eye]', form);
    const q = new URLSearchParams(location.search);
    if (q.get('u')) form.u.value = q.get('u');           // enlace del correo: datos ya cargados
    if (q.get('k')) form.p.value = q.get('k');
    eye.addEventListener('click', () => {
      const show = form.p.type === 'password';
      form.p.type = show ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(show));
      $('span', eye).textContent = show ? 'ocultar' : 'ver';
    });
    const fail = (msg) => { err.textContent = msg; err.hidden = false; form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake'); };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const lock = store.get(localStorage, LOCK) || { n: 0, until: 0 };
      if (lock.until > Date.now()) return fail('Acceso bloqueado por 5 intentos fallidos. Vuelva a intentarlo en ' + Math.ceil((lock.until - Date.now()) / 60000) + ' minutos.');
      const u = form.u.value.trim().toLowerCase(), p = form.p.value;
      if (!u || !p) return fail('Complete su usuario (correo electrónico) y su contraseña.');
      const rec = R.all().find((r) => r.acceso && r.acceso.usuario === u);
      if (rec && rec.estado === 'NUL') return fail('El reclamo fue anulado: su expediente ya no está disponible.');
      if (!rec || rec.acceso.clave !== p) {
        lock.n += 1;
        if (lock.n >= 5) { lock.until = Date.now() + 15 * 60000; lock.n = 0; }
        store.set(localStorage, LOCK, lock);
        return fail(lock.until > Date.now() ? 'Acceso bloqueado por 5 intentos fallidos durante 15 minutos.' : 'Usuario o contraseña incorrectos. Le quedan ' + (5 - lock.n) + ' intentos.');
      }
      store.del(localStorage, LOCK);
      store.set(sessionStorage, SESSION, { id: rec.id });
      location.href = 'mi-expediente.html';
    });
  }

  /* ---------- FV-12d · Mi expediente ---------- */
  const box = $('#rcExp');
  if (!box) return;
  const ses = store.get(sessionStorage, SESSION);
  const rec = ses && R.get(ses.id);
  if (!rec || rec.estado === 'NUL') { location.replace('consultar-expediente.html'); return; }

  // Descripción de cada etapa para el reclamante (sin usuarios internos)
  const PUBLIC = { REG: 'Reclamo registrado en la web', REC: 'FVCA recibió el reclamo', EVA: 'Se inició la evaluación y se asignó el código de reclamo',
    RES: 'FVCA emitió la resolución', CON: 'FVCA solicita información adicional', RES2: 'FVCA emitió la segunda resolución',
    APE: 'Se registró su apelación', ELV: 'El expediente se elevó a OSITRAN', CER: 'Expediente cerrado', NUL: 'No constituye un reclamo', PRB: 'Usted envió nuevas pruebas' };
  const ext = (n) => (n.split('.').pop() || '').toLowerCase();
  const sample = (n) => ['jpg', 'jpeg', 'png'].includes(ext(n)) ? 'assets/reclamos/ejemplo.jpg' : 'assets/reclamos/ejemplo.pdf';
  const fileRow = (f, i, src) => '<li class="rc-file"><span class="rc-file__ext">' + esc(ext(f.n).toUpperCase()) + '</span>' +
    '<span><b>' + esc(f.n) + '</b><small>' + esc(f.f) + (f.tipo ? ' · ' + esc(f.tipo) : '') + '</small></span>' +
    '<span class="rc-file__act"><button type="button" class="btn btn--outline btn--sm" data-view="' + src + ':' + i + '">Ver</button>' +
    '<a class="btn btn--outline btn--sm" href="' + sample(f.n) + '" download="' + esc(f.n) + '">Descargar</a></span></li>';

  function render() {
    const st = R.estado(rec);
    const pub = rec.docs.filter((d) => d.vis === 'Público');
    const canUpload = rec.estado === 'CON';
    const steps = rec.timeline.slice().reverse();   // del más antiguo al más reciente
    box.innerHTML =
      '<header class="rc-head reveal is-in">' +
        '<div><h1>' + esc(R.label(rec)) + (rec.codigo ? '<small>Ticket ' + esc(rec.ticket) + '</small>' : '') + '</h1>' +
          '<span class="pill pc-' + st.c + '">' + esc(st.n) + '</span></div>' +
        '<dl><div><dt>Fecha de registro</dt><dd>' + esc(rec.registro) + '</dd></div></dl>' +
        '<dl><div><dt>Documento</dt><dd>' + esc(R.mask(rec.cliente.doc)) + '</dd></div></dl>' +
        '<dl><div><dt>Teléfono</dt><dd>' + esc(R.mask(rec.cliente.movil)) + '</dd></div></dl>' +
        '<button type="button" class="btn btn--outline btn--sm rc-head__out" data-rc-out>' + SVG('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>') + 'Salir</button>' +
      '</header>' +
      '<section class="rc-card rc-sec"><h2>Datos y detalle del reclamo</h2>' +
        '<dl class="rc-dl"><div><dt>Materia</dt><dd>' + esc(rec.materia) + '</dd></div><div><dt>Tipo</dt><dd>' + esc(rec.tipo) + '</dd></div><div><dt>Fecha del evento</dt><dd>' + esc(rec.fechaEvento) + '</dd></div></dl>' +
        '<p class="rc-desc">' + esc(rec.descripcion) + '</p></section>' +
      '<section class="rc-card rc-sec"><h2>Línea de tiempo</h2><ol class="rc-tl">' +
        steps.map((s) => { const e = R.LIBROS.FVCA.estados[s.e] || { n: 'Nuevas pruebas', c: 'gold' };
          return '<li class="pc-' + e.c + '"><time>' + esc(s.f) + '</time><span><span class="pill pc-' + e.c + '">' + esc(e.n) + '</span></span><p>' + esc(PUBLIC[s.p || s.e] || s.a) + (s.n ? ' · ' + s.n + (s.n === 1 ? ' archivo' : ' archivos') : '') + '</p></li>'; }).join('') +
      '</ol></section>' +
      '<div class="rc-two">' +
        '<section class="rc-card rc-sec"><h2>Archivos enviados por usted</h2>' +
          (rec.archivosCliente.length ? '<ul class="rc-files">' + rec.archivosCliente.map((f, i) => fileRow(f, i, 'c')).join('') + '</ul>' : '<p class="rc-empty">No envió archivos.</p>') + '</section>' +
        '<section class="rc-card rc-sec"><h2>Documentos del expediente</h2>' +
          (pub.length ? '<ul class="rc-files">' + pub.map((f, i) => fileRow(f, i, 'd')).join('') + '</ul>' : '<p class="rc-empty">Aún no hay documentos públicos en su expediente.</p>') + '</section>' +
      '</div>' +
      '<section class="rc-card rc-sec rc-up' + (canUpload ? '' : ' is-locked') + '"><h2>Subir nuevas pruebas</h2>' +
        '<div class="rc-up__row">' +
          '<label class="btn btn--outline' + (canUpload ? '' : ' is-disabled') + '">' + SVG('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>') + 'Seleccionar archivos' +
            '<input type="file" id="rcFiles" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" hidden' + (canUpload ? '' : ' disabled') + ' /></label>' +
          '<p class="rc-up__hint">' + (canUpload ? 'Hasta 5 archivos PDF, JPG, PNG, Word o Excel de máximo 5 MB cada uno.' : 'Podrá subir nuevas pruebas cuando FVCA se lo solicite (estado En consideración).') + '</p>' +
          '<button type="button" class="btn btn--gold" id="rcSend" disabled>Subir nuevas pruebas</button>' +
        '</div><ul class="rc-up__list" id="rcList"></ul></section>';
    if (window.FVCA_I18N) window.FVCA_I18N.apply(document.documentElement.lang);
  }
  render();

  // Ver (visor del sitio) · Salir · Subir nuevas pruebas
  const OK = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'];
  let picked = [];
  box.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]');
    if (v) {
      const [src, i] = v.dataset.view.split(':');
      const f = src === 'c' ? rec.archivosCliente[+i] : rec.docs.filter((d) => d.vis === 'Público')[+i];
      if (window.FVCA_VIEWER) window.FVCA_VIEWER.open({ nombre: f.n, ext: ext(f.n), url: sample(f.n), publico: true });
    }
    if (e.target.closest('[data-rc-out]')) { store.del(sessionStorage, SESSION); location.href = 'consultar-expediente.html'; }
    if (e.target.closest('#rcSend') && picked.length) {
      const now = new Date(), pad = (n) => String(n).padStart(2, '0');
      const f = pad(now.getDate()) + '/' + pad(now.getMonth() + 1) + '/' + now.getFullYear() + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
      picked.forEach((p) => rec.archivosCliente.push({ n: p.name, f: f, por: 'Reclamante (web)' }));
      rec.timeline.unshift({ f: f, u: 'Reclamante (web)', e: rec.estado, p: 'PRB', a: 'Nuevas pruebas del reclamante', n: picked.length });
      R.save(); picked = []; render();
      toast('Pruebas enviadas: FVCA recibió un aviso por correo.');
    }
  });
  box.addEventListener('change', (e) => {
    if (e.target.id !== 'rcFiles') return;
    const files = Array.from(e.target.files).slice(0, 5);
    const list = $('#rcList'), send = $('#rcSend');
    picked = files.filter((f) => OK.includes(ext(f.name)) && f.size <= 5 * 1048576);
    list.innerHTML = (e.target.files.length > 5 ? '<li class="is-bad">Solo se toman los 5 primeros archivos.</li>' : '') +
      files.map((f) => { const bad = !OK.includes(ext(f.name)) ? 'formato no permitido' : f.size > 5 * 1048576 ? 'supera 5 MB' : '';
        return '<li class="' + (bad ? 'is-bad' : '') + '"><span>' + esc(f.name) + '</span><span>' + (bad || (f.size / 1048576).toFixed(1) + ' MB') + '</span></li>'; }).join('');
    send.disabled = !picked.length;
  });
})();
