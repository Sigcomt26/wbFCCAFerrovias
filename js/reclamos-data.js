/* =========================================================
   reclamos-data.js → DATOS DE EJEMPLO del Gestor de Reclamaciones
   (2.3) y del expediente del reclamante en la web (2.1.11.5).

   Lo usan:
   - La web de Ferrovías: Mi expediente (FV-12d).
   - El Gestor de Reclamaciones (GR-02 a GR-04), libros FVCA y FCCA.
   En producción vienen de la API del gestor (una base de datos por
   libro, en la misma nube). Aquí se guardan en localStorage para que
   los cambios hechos en el gestor (estado, documentos públicos…) se
   vean también en Mi expediente durante la demo.

   Angular: ReclamosService (HttpClient) + modelos Reclamo / Libro.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Libros ---------- */
  const LIBROS = {
    FVCA: {
      id: 'FVCA', nombre: 'FVCA – Ferrovías', ente: 'OSITRAN', plazo: 15,
      // 10 estados de OSITRAN (Estados y avisos, 2.2.3.2)
      estados: {
        REG: { n: 'Registrado', c: 'slate' }, REC: { n: 'Recepcionado', c: 'amber' },
        EVA: { n: 'En evaluación', c: 'blue' }, RES: { n: 'Resolución', c: 'teal' },
        CON: { n: 'En consideración', c: 'gold' }, RES2: { n: 'Segunda resolución', c: 'teal' },
        APE: { n: 'Apelación', c: 'violet' }, ELV: { n: 'Elevado a OSITRAN', c: 'violet' },
        CER: { n: 'Cerrado', c: 'green' }, NUL: { n: 'Anulado', c: 'red' }
      },
      // Tarjetas de la bandeja (clic = filtro)
      kpis: [['REG', 'Registrados'], ['REC', 'Recepcionados'], ['EVA', 'En evaluación'], ['ELV', 'Elevados a OSITRAN'], ['CER', 'Cerrados'], ['NUL', 'Anulados']],
      // Plazos OSITRAN vigentes (se configuran en Intranet › Configuración › Gestor Web › Gestor de Reclamaciones › Plazos y feriados)
      plazos: [['Presentar el reclamo (desde el hecho)', 60, '—'], ['Revisar requisitos (Registrado / Recepcionado)', 2, 1],
        ['Resolver (ampliable a 30 por complejidad)', 15, 3], ['Reconsideración o apelación del usuario', 15, '—'], ['Elevar la apelación a OSITRAN', 15, 3]]
    },
    FCCA: {
      id: 'FCCA', nombre: 'FCCA – Ferrocarril', ente: 'INDECOPI', plazo: 15,
      estados: {
        RCB: { n: 'Recibido', c: 'slate' }, EVA: { n: 'En evaluación', c: 'blue' },
        RSL: { n: 'Resuelto', c: 'teal' }, CER: { n: 'Cerrado', c: 'green' }, NUL: { n: 'Anulado', c: 'red' }
      },
      kpis: [['RCB', 'Recibidos'], ['EVA', 'En evaluación'], ['RSL', 'Resueltos'], ['CER', 'Cerrados'], ['NUL', 'Anulados'], ['VENCE', 'Por vencer / vencidos']],
      plazos: [['Responder al consumidor (Código de Protección al Consumidor)', 15, 5]]
    }
  };

  const MATERIAS = [
    'Facturación y cobro de servicios por uso de la infraestructura', 'Condicionamiento de la atención de reclamos al pago previo',
    'Calidad y oportuna prestación de los servicios', 'Daños o pérdidas por negligencia, incompetencia o dolo',
    'Reclamos derivados de la aplicación del REMA', 'Acceso a la infraestructura o limitaciones de acceso individual',
    'Defectos en la información sobre tarifas o condiciones del servicio', 'Prestación del servicio esencial',
    'Forma de uso de la facilidad esencial y sus efectos', 'Libre acceso cuando hay más de una Entidad Prestadora',
    'Aspecto técnico de los servicios públicos supervisados por OSITRAN', 'Desacuerdos sobre el contrato o el mandato de acceso', 'Otros'
  ];

  /* ---------- Reclamos de ejemplo ---------- */
  const tl = (f, u, e, a, n) => ({ f: f, u: u, e: e, a: a, n: n || 0 });
  const BASE = [
    // ===== Libro FVCA (OSITRAN) =====
    { id: 45, libro: 'FVCA', ticket: '000123', codigo: '2027-FV-0045', estado: 'CON', registro: '03/03/2027 10:15', dias: 8, ampliado: false,
      tipo: 'Reclamo', constituye: 'Sí', confirmacion: '03/03/2027 12:02', visible: true,
      cliente: { tipoDoc: 'DNI', doc: '45678128', sexo: 'Masculino', movil: '987654321', correo: 'luis.ramos@correo.com', nombres: 'LUIS RAMOS CCAHUA', direccion: 'Jr. Ica 412, Huancayo', autoriza: true },
      materia: 'Calidad y oportuna prestación de los servicios', especifique: '', fechaEvento: '28/02/2027',
      descripcion: 'El 28/02/2027 el tren de carga programado en el tramo Huancayo – La Oroya no pudo usar la vía por más de 6 horas sin aviso previo, lo que retrasó la entrega de nuestra mercadería. Solicito se informe la causa y las medidas adoptadas.',
      timeline: [tl('12/03/2027 11:30', 'nmolero', 'CON', 'Solicitar consideración: se pide información adicional al reclamante', 1), tl('04/03/2027 09:10', 'nmolero', 'EVA', 'Iniciar evaluación · se asigna el código 2027-FV-0045'),
        tl('03/03/2027 16:40', 'jctume', 'REC', 'Recepcionar reclamo'), tl('03/03/2027 10:15', 'Reclamante (web)', 'REG', 'Registro del reclamo', 2)],
      archivosCliente: [{ n: 'foto-boleto.jpg', f: '03/03/2027 10:15', por: 'Reclamante (web)' }, { n: 'guia-de-remision.pdf', f: '03/03/2027 10:15', por: 'Reclamante (web)' }],
      docs: [{ n: 'Carta de solicitud de información.pdf', tipo: 'Carta', f: '12/03/2027', vis: 'Público' }, { n: 'Informe del área de operaciones.pdf', tipo: 'Informe', f: '05/03/2027', vis: 'Interno' }],
      comentarios: [{ u: 'nmolero', f: '05/03/2027 15:02', t: 'Se pidió el informe al área de operaciones; llega el 06/03.' }],
      // acceso del reclamante a Mi expediente (se envía en el correo de constancia)
      acceso: { usuario: 'luis.ramos@correo.com', clave: 'FV45-k8q2' } },
    { id: 50, libro: 'FVCA', ticket: '000124', codigo: null, estado: 'REG', registro: '15/03/2027 09:02', dias: 0, tipo: 'Consulta', constituye: '—', confirmacion: null, visible: true,
      cliente: { tipoDoc: 'DNI', doc: '70112233', sexo: 'Femenino', movil: '912345678', correo: 'rosa.quispe@correo.com', nombres: 'ROSA QUISPE LAZO', direccion: 'Av. Ferrocarril 1020, Huancayo', autoriza: true },
      materia: 'Defectos en la información sobre tarifas o condiciones del servicio', especifique: '', fechaEvento: '14/03/2027',
      descripcion: 'Quisiera saber dónde se publica el tarifario vigente para el uso de la vía por terceros.',
      timeline: [tl('15/03/2027 09:02', 'Reclamante (web)', 'REG', 'Registro del reclamo', 1)], archivosCliente: [{ n: 'captura-web.png', f: '15/03/2027 09:02', por: 'Reclamante (web)' }], docs: [], comentarios: [] },
    { id: 49, libro: 'FVCA', ticket: '000122', codigo: null, estado: 'REC', registro: '14/03/2027 17:44', dias: 1, tipo: 'Reclamo', constituye: '—', confirmacion: '14/03/2027 18:10', visible: true,
      cliente: { tipoDoc: 'RUC', doc: '20512345671', sexo: '—', movil: '998877665', correo: 'logistica@andescarga.pe', nombres: 'ANDES CARGA S.A.C.', direccion: 'Calle Real 210, La Oroya', autoriza: true },
      materia: 'Facturación y cobro de servicios por uso de la infraestructura', especifique: '', fechaEvento: '10/03/2027',
      descripcion: 'La factura de febrero incluye un cargo por maniobras que no se realizaron.', timeline: [tl('14/03/2027 18:30', 'jctume', 'REC', 'Recepcionar reclamo'), tl('14/03/2027 17:44', 'Reclamante (web)', 'REG', 'Registro del reclamo', 1)],
      archivosCliente: [{ n: 'factura-F001-2231.pdf', f: '14/03/2027 17:44', por: 'Reclamante (web)' }], docs: [], comentarios: [] },
    { id: 44, libro: 'FVCA', ticket: '000119', codigo: '2027-FV-0044', estado: 'EVA', registro: '25/02/2027 11:20', dias: 13, tipo: 'Reclamo', constituye: 'Sí', confirmacion: '25/02/2027 13:00', visible: true,
      cliente: { tipoDoc: 'RUC', doc: '20498765432', sexo: '—', movil: '955112233', correo: 'operaciones@transcentro.pe', nombres: 'TRANSPORTES CENTRO S.A.C.', direccion: 'Av. Huancavelica 300, Huancayo', autoriza: true },
      materia: 'Acceso a la infraestructura o limitaciones de acceso individual', especifique: '', fechaEvento: '20/02/2027',
      descripcion: 'Se nos negó el acceso a la vía en el horario asignado en el mandato de acceso.', timeline: [tl('26/02/2027 10:00', 'nmolero', 'EVA', 'Iniciar evaluación · se asigna el código 2027-FV-0044'), tl('25/02/2027 15:20', 'jctume', 'REC', 'Recepcionar reclamo'), tl('25/02/2027 11:20', 'Reclamante (web)', 'REG', 'Registro del reclamo', 2)],
      archivosCliente: [{ n: 'mandato-acceso.pdf', f: '25/02/2027 11:20', por: 'Reclamante (web)' }, { n: 'correo-programacion.pdf', f: '25/02/2027 11:20', por: 'Reclamante (web)' }],
      docs: [{ n: 'Programación de trenes 20-02.xlsx', tipo: 'Informe', f: '27/02/2027', vis: 'Interno' }], comentarios: [] },
    { id: 41, libro: 'FVCA', ticket: '000110', codigo: '2027-FV-0041', estado: 'ELV', registro: '02/02/2027 08:55', dias: null, tipo: 'Reclamo', constituye: 'Sí', confirmacion: '02/02/2027 10:40', visible: true,
      cliente: { tipoDoc: 'RUC', doc: '20100099887', sexo: '—', movil: '944556677', correo: 'legal@mineraandes.pe', nombres: 'MINERA ANDES S.A.', direccion: 'Av. Central 500, Cerro de Pasco', autoriza: true },
      materia: 'Desacuerdos sobre el contrato o el mandato de acceso', especifique: '', fechaEvento: '28/01/2027', descripcion: 'Desacuerdo con la tarifa aplicada según el mandato de acceso vigente.',
      timeline: [tl('10/03/2027 12:00', 'nmolero', 'ELV', 'Elevar a OSITRAN'), tl('03/03/2027 09:15', 'Reclamante (web)', 'APE', 'Apelación del reclamante', 1), tl('18/02/2027 16:00', 'nmolero', 'RES', 'Resolución emitida', 1), tl('03/02/2027 09:00', 'nmolero', 'EVA', 'Iniciar evaluación · se asigna el código 2027-FV-0041'), tl('02/02/2027 11:00', 'jctume', 'REC', 'Recepcionar reclamo'), tl('02/02/2027 08:55', 'Reclamante (web)', 'REG', 'Registro del reclamo', 4)],
      archivosCliente: [{ n: 'contrato.pdf', f: '02/02/2027', por: 'Reclamante (web)' }], docs: [{ n: 'Resolución 2027-FV-0041.pdf', tipo: 'Resolución', f: '18/02/2027', vis: 'Público' }, { n: 'Oficio de elevación a OSITRAN.pdf', tipo: 'Oficio', f: '10/03/2027', vis: 'Público' }], comentarios: [] },
    { id: 38, libro: 'FVCA', ticket: '000101', codigo: '2027-FV-0038', estado: 'CER', registro: '15/01/2027 12:10', dias: null, tipo: 'Queja', constituye: 'Sí', confirmacion: '15/01/2027 12:40', visible: true,
      cliente: { tipoDoc: 'DNI', doc: '41223344', sexo: 'Femenino', movil: '966778899', correo: 'carmen.lopez@correo.com', nombres: 'CARMEN LÓPEZ VEGA', direccion: 'Jr. Lima 88, Jauja', autoriza: true },
      materia: 'Calidad y oportuna prestación de los servicios', especifique: '', fechaEvento: '12/01/2027', descripcion: 'Demora en la atención en Mesa de Partes.',
      timeline: [tl('29/01/2027 10:00', 'nmolero', 'CER', 'Cerrar expediente'), tl('27/01/2027 17:30', 'nmolero', 'RES', 'Resolución emitida', 1), tl('16/01/2027 09:00', 'nmolero', 'EVA', 'Iniciar evaluación'), tl('15/01/2027 14:00', 'jctume', 'REC', 'Recepcionar reclamo'), tl('15/01/2027 12:10', 'Reclamante (web)', 'REG', 'Registro del reclamo')],
      archivosCliente: [], docs: [{ n: 'Resolución 2027-FV-0038.pdf', tipo: 'Resolución', f: '27/01/2027', vis: 'Público' }], comentarios: [] },
    { id: 47, libro: 'FVCA', ticket: '000118', codigo: null, estado: 'NUL', registro: '20/01/2027 22:41', dias: null, tipo: 'Reclamo', constituye: 'No', confirmacion: null, visible: false,
      cliente: { tipoDoc: 'DNI', doc: '00000000', sexo: 'Otro', movil: '900000000', correo: 'qrxxax@mail.com', nombres: 'QRXXAX', direccion: '—', autoriza: false },
      materia: 'Otros', especifique: 'asdf', fechaEvento: '20/01/2027', descripcion: 'Texto sin sentido (spam).', timeline: [tl('21/01/2027 08:30', 'jctume', 'NUL', 'No constituye un reclamo → Anulado'), tl('20/01/2027 22:41', 'Reclamante (web)', 'REG', 'Registro del reclamo')], archivosCliente: [], docs: [], comentarios: [] },
    { id: 42, libro: 'FVCA', ticket: '000114', codigo: '2027-FV-0042', estado: 'RES', registro: '10/02/2027 09:30', dias: null, tipo: 'Reclamo', constituye: 'Sí', confirmacion: '10/02/2027 10:02', visible: true,
      cliente: { tipoDoc: 'CE', doc: '001234567', sexo: 'Masculino', movil: '933221100', correo: 'pedro.alvarez@correo.com', nombres: 'PEDRO ÁLVAREZ RUIZ', direccion: 'Av. Giráldez 150, Huancayo', autoriza: true },
      materia: 'Prestación del servicio esencial', especifique: '', fechaEvento: '05/02/2027', descripcion: 'Interrupción del servicio esencial sin comunicación previa.',
      timeline: [tl('01/03/2027 16:20', 'nmolero', 'RES', 'Resolución emitida', 1), tl('11/02/2027 09:00', 'nmolero', 'EVA', 'Iniciar evaluación'), tl('10/02/2027 12:00', 'jctume', 'REC', 'Recepcionar reclamo'), tl('10/02/2027 09:30', 'Reclamante (web)', 'REG', 'Registro del reclamo')],
      archivosCliente: [], docs: [{ n: 'Resolución 2027-FV-0042.pdf', tipo: 'Resolución', f: '01/03/2027', vis: 'Público' }], comentarios: [] },

    // ===== Libro FCCA (INDECOPI) =====
    { id: 210, libro: 'FCCA', ticket: null, codigo: 'FC-2027-0031', estado: 'RCB', registro: '15/03/2027 08:20', dias: 1, tipo: 'Reclamo', constituye: 'Sí', confirmacion: '15/03/2027 08:40', visible: true,
      cliente: { tipoDoc: 'DNI', doc: '46112299', sexo: 'Femenino', movil: '987001122', correo: 'ana.torres@correo.com', nombres: 'ANA TORRES MEZA', direccion: 'Av. Arequipa 1450, Lima', autoriza: true, menor: false },
      servicio: 'Tren turístico Lima – Huancayo', monto: 'S/ 450.00', descripcion: 'El tren salió con 3 horas de retraso y no hubo información a los pasajeros.', pedido: 'Devolución parcial del pasaje.',
      timeline: [tl('15/03/2027 08:20', 'Consumidor (web)', 'RCB', 'Registro del reclamo', 1)], archivosCliente: [{ n: 'boleto-FC-8821.pdf', f: '15/03/2027 08:20', por: 'Consumidor (web)' }], docs: [], comentarios: [] },
    { id: 208, libro: 'FCCA', ticket: null, codigo: 'FC-2027-0029', estado: 'EVA', registro: '03/03/2027 19:05', dias: 11, tipo: 'Reclamo', constituye: 'Sí', confirmacion: '03/03/2027 19:30', visible: true,
      cliente: { tipoDoc: 'DNI', doc: '72334455', sexo: 'Masculino', movil: '955443322', correo: 'jorge.paz@correo.com', nombres: 'JORGE PAZ ROJAS', direccion: 'Jr. Junín 200, Huancayo', autoriza: true, menor: false },
      servicio: 'Coche turístico – clase Turista', monto: 'S/ 260.00', descripcion: 'No se respetó el asiento comprado.', pedido: 'Reembolso de la diferencia de clase.',
      timeline: [tl('04/03/2027 10:00', 'nmolero', 'EVA', 'Pasar a evaluación'), tl('03/03/2027 19:05', 'Consumidor (web)', 'RCB', 'Registro del reclamo', 1)], archivosCliente: [{ n: 'foto-asiento.jpg', f: '03/03/2027', por: 'Consumidor (web)' }], docs: [], comentarios: [] },
    { id: 206, libro: 'FCCA', ticket: null, codigo: 'FC-2027-0027', estado: 'EVA', registro: '26/02/2027 11:11', dias: 14, tipo: 'Queja', constituye: 'Sí', confirmacion: '26/02/2027 11:40', visible: true,
      cliente: { tipoDoc: 'DNI', doc: '40998877', sexo: 'Femenino', movil: '944001122', correo: 'lucia.mendoza@correo.com', nombres: 'LUCÍA MENDOZA ARCE', direccion: 'Av. Brasil 900, Lima', autoriza: true, menor: false },
      servicio: 'Atención en estación Desamparados', monto: '—', descripcion: 'Trato inadecuado del personal de embarque.', pedido: 'Disculpas y medidas correctivas.',
      timeline: [tl('27/02/2027 09:00', 'nmolero', 'EVA', 'Pasar a evaluación'), tl('26/02/2027 11:11', 'Consumidor (web)', 'RCB', 'Registro del reclamo')], archivosCliente: [], docs: [], comentarios: [] },
    { id: 203, libro: 'FCCA', ticket: null, codigo: 'FC-2027-0024', estado: 'RSL', registro: '12/02/2027 14:30', dias: null, tipo: 'Reclamo', constituye: 'Sí', confirmacion: '12/02/2027 15:00', visible: true,
      cliente: { tipoDoc: 'Pasaporte', doc: 'X1234567', sexo: 'Masculino', movil: '+5491155', correo: 'm.garcia@mail.com', nombres: 'MARTÍN GARCÍA', direccion: 'Miraflores, Lima', autoriza: true, menor: false },
      servicio: 'Tren turístico Lima – Huancayo', monto: 'S/ 650.00', descripcion: 'Cancelación del viaje por mantenimiento de la vía.', pedido: 'Devolución total.',
      timeline: [tl('24/02/2027 12:00', 'nmolero', 'RSL', 'Resolver y responder al consumidor', 1), tl('13/02/2027 09:00', 'nmolero', 'EVA', 'Pasar a evaluación'), tl('12/02/2027 14:30', 'Consumidor (web)', 'RCB', 'Registro del reclamo')],
      archivosCliente: [], docs: [{ n: 'Respuesta FC-2027-0024.pdf', tipo: 'Respuesta', f: '24/02/2027', vis: 'Público' }], comentarios: [] },
    { id: 200, libro: 'FCCA', ticket: null, codigo: 'FC-2027-0020', estado: 'CER', registro: '28/01/2027 10:00', dias: null, tipo: 'Reclamo', constituye: 'Sí', confirmacion: '28/01/2027 10:20', visible: true,
      cliente: { tipoDoc: 'DNI', doc: '10203040', sexo: 'Femenino', movil: '911223344', correo: 'elena.salas@correo.com', nombres: 'ELENA SALAS PRADO', direccion: 'Av. Javier Prado 100, Lima', autoriza: true, menor: false },
      servicio: 'Venta de pasajes web', monto: 'S/ 180.00', descripcion: 'Doble cobro en la tarjeta.', pedido: 'Extorno del cobro duplicado.',
      timeline: [tl('10/02/2027 11:00', 'nmolero', 'CER', 'Cerrar'), tl('05/02/2027 17:00', 'nmolero', 'RSL', 'Resolver y responder al consumidor', 1), tl('28/01/2027 10:00', 'Consumidor (web)', 'RCB', 'Registro del reclamo')],
      archivosCliente: [], docs: [{ n: 'Constancia de extorno.pdf', tipo: 'Respuesta', f: '05/02/2027', vis: 'Público' }], comentarios: [] },
    { id: 198, libro: 'FCCA', ticket: null, codigo: 'FC-2027-0018', estado: 'NUL', registro: '20/01/2027 03:12', dias: null, tipo: 'Reclamo', constituye: 'No', confirmacion: null, visible: false, motivo: 'Duplicado de FC-2027-0017',
      cliente: { tipoDoc: 'DNI', doc: '55667788', sexo: 'Masculino', movil: '922110099', correo: 'r.vargas@correo.com', nombres: 'RAÚL VARGAS', direccion: 'Lima', autoriza: true, menor: false },
      servicio: 'Tren turístico', monto: '—', descripcion: 'Reclamo duplicado.', pedido: '—', timeline: [tl('20/01/2027 09:00', 'nmolero', 'NUL', 'Anular: duplicado'), tl('20/01/2027 03:12', 'Consumidor (web)', 'RCB', 'Registro del reclamo')], archivosCliente: [], docs: [], comentarios: [] }
  ];

  const KEY = 'fvca-gr-data-v1';
  function load() {
    try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) { /* sin storage */ }
    return JSON.parse(JSON.stringify(BASE));
  }
  let DATA = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DATA)); } catch (e) { /* sin storage */ } }

  /* Documento y teléfono enmascarados (como el Registro de Reclamos y Mi expediente) */
  const mask = (s) => { s = String(s || ''); return s.length < 3 ? s : s[0] + '*'.repeat(Math.max(3, s.length - 3)) + s.slice(-2); };

  window.FVCA_RECLAMOS = {
    LIBROS: LIBROS, MATERIAS: MATERIAS, mask: mask,
    all: () => DATA,
    byLibro: (lib) => DATA.filter((r) => r.libro === lib),
    get: (id) => DATA.find((r) => String(r.id) === String(id)),
    save: save,
    reset: () => { DATA = JSON.parse(JSON.stringify(BASE)); save(); },
    // Etiqueta del reclamo: Ticket mientras no se admite; código desde la evaluación
    label: (r) => r.codigo ? (r.libro === 'FVCA' ? 'Reclamo ' : '') + r.codigo : 'Ticket ' + r.ticket,
    estado: (r) => (LIBROS[r.libro].estados[r.estado] || { n: r.estado, c: 'slate' })
  };
})();
