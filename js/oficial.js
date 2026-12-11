/* =========================================================
   oficial.js → LIBRO DE RECLAMACIONES y REGISTRO DE RECLAMOS
   (FORMATOS OFICIALES · FV-12 / FV-13)
   En producción se integra el formulario y la consulta ACTUALES, con sus
   campos, validaciones y funcionamiento sin cambios. Aquí solo se simula el
   envío para la demo (validación nativa del navegador, como el formato actual)
   y se pasa a la Constancia de registro (FV-12b).
   ========================================================= */
(function () {
  'use strict';
  const form = document.getElementById('libroForm');
  if (form) {
    const msg = document.getElementById('libroMsg');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const corr = form.elements.correo;
      corr.required = true;   // el formato actual pide correo
      if (!form.checkValidity()) { form.reportValidity(); return; }
      // Al enviar se muestra la constancia con el ticket (FV-12b). Demo: no se envía a ningún servidor
      const ticket = String(125 + Math.floor(Math.random() * 20)).padStart(6, '0');
      try { sessionStorage.setItem('fvca-rc-ticket', JSON.stringify({ ticket: ticket })); } catch (err) { /* sin storage */ }
      location.href = 'reclamo-constancia.html?t=' + ticket;
    });
    form.addEventListener('reset', () => { msg.hidden = true; });
  }
  // Registro de Reclamos: los enlaces Ver / Descargar son de ejemplo
  document.querySelectorAll('[data-of-view]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
})();
