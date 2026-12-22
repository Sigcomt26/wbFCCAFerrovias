# FVCA · Ferrovías Central Andina — Diseño web V2 (HTML/CSS/JS)

Copia de trabajo de `Ferrovias WEB` (primer diseño presentado al cliente) rediseñada según el **Documento funcional V1.1** (FV-00 a FV-18) y el Balsamiq `FVCA_Ferrovias_Web_Prototipos.bmpr`. La demo original (`Ferrovias WEB`) no se modifica.

Es **solo diseño** (web pública). La maquetación será en **Angular + Angular Material** (ver al final). El Gestor Web Ferrovías (Configuración) se maqueta directo en Angular y no está aquí.

## Identidad (diferente a Ferrocarril)
- Logotipo oficial de FVCA (`assets/logo-fvca.png`) usado **sin modificar sus colores** y **sin fondo** (PNG transparente, sin la sombra negra del original); solo va sobre fondos claros (blanco o dorado). **Pedir el logo en vector (SVG/AI)**: el disponible mide 779×134 px
- Colores: uso **invertido** respecto a Ferrocarril: **dorado #F4C400 principal** (el amarillo #FFEC00 del logo se veía muy chillón: se usa el 3.er color de la marca, el mismo dorado de Ferrocarril) (barra superior, botones, fondos suaves, subrayado del menú) y **granate #B62424 acento** (textos destacados, cabeceras); **footer, pantalla de carga y transición en dorado #F4C400**; vino #3B0F0F solo en velos de fotos, franja del copyright y textos
- Lenguaje del primer diseño: Outfit + Plus Jakarta Sans, botones rectos en mayúsculas con relleno que se desliza, etiquetas en caja, banner a todo el ancho, accesos rápidos en una franja con divisores e historia con corte en diagonal
- Firma propia: pantalla de carga con **altímetro** (Lima 150 m → Galera 4,781 m) y vía en **zig-zag** que se dibuja en las cabeceras; transición entre páginas con franjas que suben

## Páginas (19) ↔ prototipos
| Página | FV | Bloques del gestor |
|---|---|---|
| `index.html` | FV-01 | I-01 Banner + altímetro · I-02 Accesos · I-03 ¿Quiénes somos? · I-04 Cifras · I-05 Historia (destacados) · I-06 Llamado |
| `quienes-somos.html` | FV-02 | Q-01 a Q-04 |
| `historia.html` | FV-03 | H-01 línea de tiempo alternada |
| `galeria.html` | FV-04 / 04b | Filtro por álbum, grilla, paginador y vista ampliada |
| `contratos.html` · `reglamentos.html` · `tarifarios.html` · `modificaciones.html` · `convocatorias.html` | FV-05a…e | Públicas · buscador, Año (y Estado en Convocatorias) · adendas/anexos anidados · Ver y Descargar |
| `proyectos.html` | FV-06 / 06b / 06c | Único menú con candado · sin sesión solo Públicos · con sesión + Privados asignados |
| `proyecto.html?p=03` | FV-07 / 07b / 07c | Misma plantilla P-01 a P-06 · público: solo Ver (sin Descargar ni Subir) · privado: permisos y Subir documentos · visor |
| `tren-de-cercanias.html` | FV-08 | T-01 a T-06 (estructura de proyecto, pública) |
| `ositran.html` · `info-al-usuario.html` | FV-09 / FV-10 | D-01 texto · D-02 documentos y enlaces |
| `procedimientos.html` | FV-11 | R-01 texto y 4 pasos · R-02 documentos |
| `libro-de-reclamaciones.html` · `registro-de-reclamos.html` | FV-12 / FV-13 | **Formatos oficiales: sin rediseño ni traducción** (solo cabecera y footer nuevos) |
| `contactenos.html` | FV-14 | K-01 formulario · K-02 canales y mapa |
| `buzon-de-denuncias.html` | FV-15 | Formulario propuesto + código de seguimiento |
| Botón **Intranet** (barra superior) | FV-16 | Solo el acceso al Gestor de Reclamaciones (sin back; tiene su propio documento) |
| Botón **Entidades** | FV-17 / 17b | Una fila (140 px + 12 px), “+ N más” y ventana con todas |
| Vista móvil | FV-18 | Menú hamburguesa desde 1279 px, bloques apilados |

## Estructura
- `css/base.css` tokens, tipografía, botones · `css/layout.css` globales (loader, cabecera, menú móvil, cabecera interna, footer, modales, Entidades, visor, filas de documento, filtros, paginador)
- CSS por módulo: `home` · `institucional` (Quiénes somos, Historia, Galería) · `documentos` (Publicaciones, OSITRAN, Info, Procedimientos) · `proyectos` (listado, detalle, Tren de Cercanías) · `formularios` (Contáctenos, Buzón) · `oficial` (formatos oficiales)
- JS global: `i18n.js` (textos EN) · `invitados.js` (acceso a Proyectos privados) · `intranet.js` · `visor.js` · `main.js` · `entidades.js`
- Datos de ejemplo (simulan el gestor): `proyectos-data.js` · `publicaciones-data.js` · `documentos-data.js` · galería dentro de `galeria.html`
- Cabecera, menú, menú móvil y footer son **idénticos en todas las páginas**: si se cambian, replicar en cada HTML (en Angular serán componentes únicos)
- PDF de ejemplo con diseño FVCA en `assets/proyectos`, `assets/publicaciones` y `assets/documentos`

## Proyectos — DEMO
- 12 proyectos: **Públicos** 02, 03, 06, 07, 09, 10, 11, 12 · **Privados** 01, 04, 05, 08
- Invitados (contraseña `fvca2026`):
  - `invitado` → Juan Pérez · Minera Andes · Ver, Descargar y Cargar · privados 01 y 04
  - `consulta` → María Torres · Consultora Vial · solo Ver · privados 01 y 05
  - 08 no está asignado: sirve para probar “No tienes acceso a este proyecto”
- 5 intentos fallidos bloquean 15 min; la sesión termina al cerrar el navegador, con Cerrar sesión o tras 30 min sin actividad
- OJO: la validación corre en el navegador (no protege nada) y lo subido queda solo en el navegador de quien lo sube

## Parámetros útiles en la presentación
- `?bloques=1` muestra la etiqueta amarilla de cada bloque del gestor (como en el Balsamiq)
- `?loader=1` vuelve a mostrar la pantalla de carga (normalmente solo en la primera visita de la sesión)
- ES | EN: se recuerda al navegar. No se traducen los PDF ni los formatos oficiales

---

## Guía para maquetar en Angular + Angular Material
**Tema (M3)** con paletas personalizadas: `primary` a partir del dorado #F4C400 (texto sobre primario #211819), `tertiary` #B62424, neutros desde #3B0F0F / #211819. Tipografía: `brand` = Outfit, `plain` = Plus Jakarta Sans. Radios: botones y campos 4 px, tarjetas 10 px, diálogos 16 px (`--mat-*` tokens o `mat.theme-overrides`).

**Rutas**: `/` · `/quienes-somos` · `/historia` · `/galeria` · `/publicaciones/:categoria` · `/proyectos` · `/proyectos/:id` · `/tren-de-cercanias` · `/ositran` · `/info-al-usuario` · `/libro-de-reclamaciones/procedimientos` · `/libro-de-reclamaciones/libro` · `/libro-de-reclamaciones/registro` · `/contactenos` · `/buzon-de-denuncias`

| Elemento del diseño | Angular Material / componente |
|---|---|
| Cabecera, barra superior y menú | `app-header` con `mat-toolbar`; submenús con `mat-menu` (o CDK Overlay para el hover) |
| Menú móvil | `mat-sidenav` (mode="over", position="end") + `mat-expansion-panel` para submenús |
| Botones `.btn--gold/.btn--maroon/.btn--outline` | `mat-flat-button` / `mat-stroked-button` + clase de apariencia |
| Pestañas de Publicaciones | `mat-tab-nav-bar` con `routerLinkActive` |
| Buscador y filtros | `mat-form-field appearance="outline"` + `mat-select` |
| Paginador | `mat-paginator` (estilo de `.pager`) |
| Acceso de invitados / Intranet / Entidades “todas” / Visor / Vista ampliada | `MatDialog` (visor y vista ampliada a pantalla completa) |
| Etiquetas de estado, prioridad y visibilidad | `mat-chip` (sin interacción) o componente propio `app-status-badge` |
| Formularios (Contáctenos, Buzón) | Reactive Forms + `mat-form-field`, `mat-error`, `mat-checkbox`, `mat-radio-group` |
| “En esta página” | componente propio con `IntersectionObserver` |
| Toast “documento enviado” | `MatSnackBar` |
| Loader, altímetro, zig-zag, transición | componentes propios (`app-loader`, `app-altimeter`) |
| Textos ES/EN | `@ngx-translate` (las claves de `i18n.js` sirven de base) |
| Sesión de invitado | `GuestAuthService` + guard en `/proyectos/:id` (solo privados) |

Libro de Reclamaciones y Registro de Reclamos: se integran **tal cual** (formulario y consulta actuales), dentro de la cabecera y el footer.

## Pendiente con el cliente
- Logo vectorial, fotos oficiales (las de galería y cabeceras son referenciales y algunas de baja resolución) y logos de entidades
- Textos de Misión y Visión (propuestos) y validar altitudes de las estaciones del altímetro (referenciales)
- Teléfono/correo: se usó el de la web actual (390-5858 anx. 202 · mesadepartesfvca@fcca.com.pe); el Balsamiq tenía otros de ejemplo
- Lista de asuntos de Contáctenos y el formulario del Buzón (propuestos)
- Enlaces de redes sociales, Política de Tratamiento de Datos Personales y URL de las entidades
- Contenido real de proyectos, publicaciones y documentos (los actuales son de ejemplo)

## Proyectos públicos y privados (demo)
- Sin sesión se listan **todos** los proyectos; los privados llevan candado y el botón *Ingresar para ver*, que abre el modal **Acceso de invitados**. Al ingresar se abre ese proyecto (o el aviso *No tienes acceso* si no está asignado al invitado).
- Con sesión: públicos + solo los privados asignados.

## Transición entre páginas
- Tres franjas (granate → vino → dorado con el logo) suben al hacer clic (~0,5 s) y salen hacia arriba en la página nueva (~0,6 s) apenas carga el HTML, sin esperar a las fotos. En Angular: `app-route-transition` con los eventos del Router.

## Libro de Reclamaciones · flujo del reclamante (2.1.11.3 – 2.1.11.5)
- Al enviar el formato oficial se abre `reclamo-constancia.html` (FV-12b) con el ticket.
- `consultar-expediente.html` (FV-12c): correo + contraseña del correo de constancia; 5 intentos → 15 min de bloqueo. Demo: `luis.ramos@correo.com` / `FV45-k8q2`.
- `mi-expediente.html` (FV-12d): cabecera, datos, línea de tiempo, archivos, documentos **públicos** y *Subir nuevas pruebas* (solo En consideración).
- Submenú del Libro de Reclamaciones: se agrega **Consultar expediente**. Solo en español (como los formatos oficiales).

## Intranet y Gestor de Reclamaciones (2.1.14 / 2.3)
- Botón **Intranet**: usuario y contraseña de SigOne Legal; abre `gestor-reclamaciones/bandeja.html` en una pestaña nueva. Incluye *¿Olvidaste tu contraseña?*.
- `gestor-reclamaciones/`: `ingreso.html` (GR-01), `bandeja.html` (GR-02), `expediente.html?id=` (GR-03), `indicadores.html` (GR-04).
- Selector de libro FVCA (OSITRAN) / FCCA (INDECOPI) según el rol; botones según estado y permisos (`js/gr-auth.js`).
- Demo: `nmolero` (ambos libros, todo), `jctume` (Atención de Reclamos), `mrojas` (solo FVCA, consulta) · contraseña `sigone2026`.
- Datos de ejemplo compartidos en `js/reclamos-data.js` (localStorage): lo que se hace en el gestor se ve en *Mi expediente*.
- Angular: GestorShell (mat-toolbar + mat-sidenav), Bandeja (mat-table + mat-paginator), Expediente (mat-card + mat-dialog), Indicadores.

## Cambios pedidos por el cliente (diciembre 2026)
- Publicaciones (Contratos, Reglamentos, Tarifarios, Modificaciones, Convocatorias · FVA-12): cada documento tiene acceso «Ver y descargar» o «Solo visualizar». Con «Solo visualizar» no aparece el botón Descargar ni en la lista ni en el visor (`acceso: 'ver'` en `js/publicaciones-data.js`; ejemplos: ct-01b, rg-02, tf-01a, md-02). Que un documento no se vea en la web se controla con el ojo del gestor.
- Historia (FVA-07): hitos sin límite y con ojo de visibilidad; la línea de tiempo crece según los hitos visibles.
