/* =========================================================
   gr-auth.js → acceso al GESTOR DE RECLAMACIONES (2.1.14 / 2.3.1)
   Lo usan el modal Intranet de la web (intranet.js) y la pantalla de
   Ingreso del gestor (GR-01).

   - Usuario y contraseña de SigOne Legal (ya no contra el ERP ZICO).
   - Entra cualquier rol con el grupo de permisos Gestor de Reclamaciones
     (SigOne › Seguridad › Roles, FVA-02c); los LIBROS marcados en el rol
     son los del selector. Un rol sin libros no puede ingresar.
   - 5 intentos fallidos → bloqueo de 15 minutos.
   - La sesión vence tras 30 minutos de inactividad.
   - Sin cambio de contraseña propio: la restablece el administrador en
     Intranet › Configuración › Usuarios.
   DEMO (sin back): usuarios de ejemplo; la sesión va en localStorage para
   que la pestaña nueva del gestor la reciba.
   Angular: AuthService (SigOne SSO) + guard + interceptor de sesión.
   ========================================================= */
window.FVCA_GR_AUTH = (function () {
  'use strict';
  const SES = 'fvca-gr-session', LOCK = 'fvca-gr-lock', IDLE = 30 * 60000;
  const ALL = ['ver', 'indicadores', 'exportar', 'editar', 'subir', 'comentar', 'estado', 'resolver', 'anular', 'cerrar'];

  /* Usuarios de ejemplo (en producción: SigOne Legal) */
  const USERS = {
    nmolero: { clave: 'sigone2026', nombre: 'Nicolás Molero', rol: 'Administrador', libros: ['FVCA', 'FCCA'], perms: ALL },
    jctume: { clave: 'sigone2026', nombre: 'Juan Carlos Tume', rol: 'Atención de Reclamos', libros: ['FVCA', 'FCCA'],
      perms: ['ver', 'indicadores', 'exportar', 'editar', 'subir', 'comentar', 'estado', 'resolver', 'cerrar'] },
    mrojas: { clave: 'sigone2026', nombre: 'María Rojas', rol: 'Consulta FVCA', libros: ['FVCA'], perms: ['ver', 'indicadores'] },
    sinlibro: { clave: 'sigone2026', nombre: 'Usuario sin libros', rol: 'General', libros: [], perms: [] }
  };

  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin storage */ } };
  const drop = (k) => { try { localStorage.removeItem(k); } catch (e) { /* sin storage */ } };

  /** Valida credenciales. Devuelve { ok, msg } */
  function login(u, p) {
    u = String(u || '').trim().toLowerCase();
    const lock = read(LOCK) || { n: 0, until: 0 };
    if (lock.until > Date.now()) return { ok: false, msg: 'Acceso bloqueado por 5 intentos fallidos. Inténtalo de nuevo en ' + Math.ceil((lock.until - Date.now()) / 60000) + ' minutos.' };
    if (!u || !p) return { ok: false, msg: 'Completa usuario y contraseña.' };
    const usr = USERS[u];
    if (!usr || clave(u) !== p) {
      lock.n += 1;
      if (lock.n >= 5) { lock.n = 0; lock.until = Date.now() + 15 * 60000; }
      write(LOCK, lock);
      return { ok: false, msg: lock.until > Date.now() ? 'Acceso bloqueado por 5 intentos fallidos durante 15 minutos.' : 'Usuario o contraseña incorrectos. Te quedan ' + (5 - lock.n) + ' intentos.' };
    }
    drop(LOCK);
    if (!usr.libros.length) return { ok: false, msg: 'Tu rol de SigOne Legal no tiene libros asignados en el grupo Gestor de Reclamaciones.' };
    write(SES, { u: u, nombre: usr.nombre, rol: usr.rol, libros: usr.libros, perms: usr.perms, t: Date.now() });
    return { ok: true };
  }
  function clave(u) { return USERS[u] && USERS[u].clave; }

  /** Sesión vigente (y la renueva) o null */
  function session(touch) {
    const s = read(SES);
    if (!s) return null;
    if (Date.now() - s.t > IDLE) { drop(SES); return null; }
    if (touch !== false) { s.t = Date.now(); write(SES, s); }
    return s;
  }
  return { login: login, session: session, logout: () => drop(SES), can: (p) => { const s = session(false); return !!s && s.perms.indexOf(p) > -1; }, IDLE: IDLE };
})();
