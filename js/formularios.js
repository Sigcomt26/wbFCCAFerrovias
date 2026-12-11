/* =========================================================
   formularios.js → CONTÁCTENOS (K-01) y BUZÓN DE DENUNCIAS (B-01)
   Contáctenos: Nombres y Apellidos (≤100), Correo, Teléfono (numérico ≤15),
     Empresa (≤150, opcional), Asunto, Mensaje (≤1,000) y Política (obligatoria).
     Al enviar: confirmación (en producción: correo + Mensajes recibidos 2.2.2.15)
   Buzón: Tipo, Envío anónimo (oculta nombre y correo), Descripción (≤2,000),
     Adjuntar archivo (opcional, ≤10 MB) y Política. Al enviar: código de seguimiento
   El envío es SIMULADO (sin servidor). En producción: reCAPTCHA u otro anti-spam.
   Angular: ReactiveForms + mat-form-field / mat-error / mat-checkbox / mat-radio
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const MSG = {
    required: 'Este campo es obligatorio.', email: 'Ingresa un correo válido (ej. nombre@empresa.com).',
    digits: 'Solo números (hasta 15 dígitos).', policy: 'Debes aceptar la Política de Tratamiento de Datos Personales.',
    file: 'El archivo supera los 10 MB.'
  };

  function setErr(field, msg) {
    const wrap = field.closest('.ff') || field.closest('form');
    const out = field.type === 'checkbox' ? $('[data-err-for="' + field.name + '"]', field.form) : $('.ff__err', wrap);
    if (wrap.classList.contains('ff')) wrap.classList.toggle('is-invalid', !!msg);
    if (out) out.textContent = msg || '';
    field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  function check(field) {
    if (field.disabled || field.closest('[hidden]')) return setErr(field, '');
    const v = (field.value || '').trim();
    if (field.type === 'checkbox') return setErr(field, field.required && !field.checked ? MSG.policy : '');
    if (field.type === 'radio') return true;
    if (field.required && !v) return setErr(field, MSG.required);
    if (v && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return setErr(field, MSG.email);
    if (v && field.hasAttribute('data-digits') && !/^\d{6,15}$/.test(v)) return setErr(field, MSG.digits);
    return setErr(field, '');
  }

  function wire(form, onSend) {
    if (!form) return;
    const fields = $$('input:not([type=file]), select, textarea', form);
    fields.forEach((f) => {
      f.addEventListener('blur', () => check(f));
      f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
      if (f.hasAttribute('data-digits')) f.addEventListener('input', () => { f.value = f.value.replace(/\D/g, '').slice(0, 15); });
    });
    // Contadores de caracteres
    $$('[data-count-for]', form).forEach((b) => { const ta = form.elements[b.dataset.countFor]; const up = () => { b.textContent = ta.value.length.toLocaleString('en-US'); }; ta.addEventListener('input', up); up(); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = fields.map(check).every(Boolean) && (!form._fileOk || form._fileOk());
      if (!ok) { const bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
      const btn = $('button[type=submit]', form);
      btn.disabled = true; btn.classList.add('is-sending');
      setTimeout(() => {   // envío simulado
        btn.disabled = false; btn.classList.remove('is-sending');
        onSend && onSend();
        form.classList.add('is-sent');
        $('.fdone', form).hidden = false;
        $('.fdone', form).scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 900);
    });
    $('[data-form-again]', form).addEventListener('click', () => {
      form.reset(); form.classList.remove('is-sent'); $('.fdone', form).hidden = true;
      fields.forEach((f) => setErr(f, '')); $$('[data-count-for]', form).forEach((b) => { b.textContent = '0'; });
      form.dispatchEvent(new Event('change'));
    });
  }

  /* ---------- Contáctenos ---------- */
  wire($('#contactForm'));

  /* ---------- Buzón de Denuncias ---------- */
  const bz = $('#buzonForm');
  if (bz) {
    const anon = $('#anon'), who = $('#whoFields');
    const syncAnon = () => {   // anónimo: no se piden nombre ni correo
      who.hidden = anon.checked;
      $$('input', who).forEach((i) => { i.required = !anon.checked; if (anon.checked) setErr(i, ''); });
    };
    anon.addEventListener('change', syncAnon);
    bz.addEventListener('change', syncAnon);
    const file = $('#bFile'), fname = $('#bFileName'), ferr = $('#bFileErr');
    file.addEventListener('change', () => {
      const f = file.files[0];
      fname.textContent = f ? f.name + ' · ' + (f.size / 1048576).toFixed(1) + ' MB' : 'Seleccionar archivo';
      ferr.textContent = f && f.size > 10 * 1048576 ? MSG.file : '';
    });
    bz._fileOk = () => !(file.files[0] && file.files[0].size > 10 * 1048576);
    wire(bz, () => {
      const n = String(Math.floor(Math.random() * 900000) + 100000);
      $('#bCode').textContent = 'BD-' + new Date().getFullYear() + '-' + n;
    });
    syncAnon();
  }
})();
