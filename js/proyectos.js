/* =========================================================
   Ferrovías · listado de PROYECTOS
   - 13 proyectos (títulos reales de la web actual)
   - "Ordenar por" con animación FLIP (las cards se deslizan a su nueva posición)
   - Miniaturas ilustradas generadas en SVG (se reemplazan por fotos reales)
   ========================================================= */
(() => {
  'use strict';
  const grid = document.getElementById('pGrid');
  if (!grid) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BASE = 'https://www.ferroviasperu.com.pe/main/extras/pdfs/';

  /* DATOS · título oficial y PDF son reales. Fecha, estado y prioridad son
     de EJEMPLO (la web actual no los publica): se completan con el cliente. */
  const PROYECTOS = [
    { n: 1,  cat: 'doc',        tema: 'A', fecha: '2020-02-18', estado: 'consulta', prio: 'alta',  titulo: 'Reglamento de acceso a la infraestructura',  desc: 'Condiciones para que terceros operadores usen la vía férrea.', pdf: 'remafvcaultproy.pdf' },
    { n: 2,  cat: 'tarifa',     tema: 'C', fecha: '2020-03-05', estado: 'aprobado', prio: 'alta',  titulo: 'Tarifario FVCA S.A.',                         desc: 'Tarifas según el Reglamento General de Tarifas de OSITRAN.', pdf: 'tarifariofvca.pdf' },
    { n: 3,  cat: 'doc',        tema: 'B', fecha: '2020-04-22', estado: 'revision', prio: 'alta',  titulo: 'Reglamento de acceso · adecuación',          desc: 'Adecuación del reglamento para Ferrovías Central Andina.', pdf: 'proyectoreafvca.pdf' },
    { n: 4,  cat: 'almacen',    tema: 'A', fecha: '2020-05-14', estado: 'aprobado', prio: 'media', titulo: 'Addendum A · Almacén Gran Bretaña',          desc: 'Uso del almacén de la estación Gran Bretaña.', pdf: 'proyecto%20addendum%20a%20almacen%20estacion%20gran%20bretana.pdf' },
    { n: 5,  cat: 'balanza',    tema: 'C', fecha: '2020-06-02', estado: 'revision', prio: 'media', titulo: 'Addendum A · Equipo de balanzas',            desc: 'Equipamiento de pesaje para la operación de carga.', pdf: 'proyecto%20addendum%20a%20equipo%20balanzas.pdf' },
    { n: 6,  cat: 'transbordo', tema: 'B', fecha: '2020-06-25', estado: 'consulta', prio: 'media', titulo: 'Addendum A · Transbordo Caripa – Cut Off',   desc: 'Transbordo en Caripa, Pachacayo, Llocllapampa y Cut Off.', pdf: 'proyecto%20addendum%20a%20transbordo%20caripa%20pachac%20lloclla%20cutoff.pdf' },
    { n: 7,  cat: 'transbordo', tema: 'A', fecha: '2020-07-09', estado: 'consulta', prio: 'media', titulo: 'Addendum A · Transbordo Santa Clara',        desc: 'Transbordo en Santa Clara, Monserrate y Yauli.', pdf: 'proyecto%20addendum%20a%20transbordo%20staclara%20monserrate%20yauli.pdf' },
    { n: 8,  cat: 'surtidor',   tema: 'C', fecha: '2020-08-11', estado: 'aprobado', prio: 'baja',  titulo: 'Addendum B · Surtidor Chosica',              desc: 'Surtidor de combustible en la estación Chosica.', pdf: 'proyecto%20addendum%20b%20surtidor%20chosica.pdf' },
    { n: 9,  cat: 'surtidor',   tema: 'B', fecha: '2020-08-11', estado: 'aprobado', prio: 'baja',  titulo: 'Addendum B · Surtidor La Oroya',             desc: 'Surtidor de combustible en la estación La Oroya.', pdf: 'proyecto%20addendum%20b%20surtidor%20oroya.pdf' },
    { n: 10, cat: 'oficinas',   tema: 'A', fecha: '2020-09-03', estado: 'revision', prio: 'baja',  titulo: 'Addendum B · Oficinas Chosica – La Oroya',   desc: 'Oficinas en las estaciones de Chosica y La Oroya.', pdf: 'proyecto%20addendum%20b%20oficinas%20chosica%20oroya.pdf' },
    { n: 11, cat: 'via',        tema: 'B', fecha: '2020-10-15', estado: 'aprobado', prio: 'alta',  titulo: 'Addendum N° 1 · Acceso a la línea férrea',   desc: 'Condiciones de acceso a la vía para terceros.', pdf: 'proyecto%20addendum%201%20acceso%20linea%20ferrea.pdf' },
    { n: 12, cat: 'rampa',      tema: 'C', fecha: '2020-11-20', estado: 'consulta', prio: 'media', titulo: 'Addendum N° 2 · Rampa de transbordo',        desc: 'Rampa de transbordo en la oficina de Cerro de Pasco.', pdf: 'proyecto%20addendum%202%20rampa%20transbordo%20oficina%20cerro%20pasco.pdf' },
    { n: 13, cat: 'telecom',    tema: 'A', fecha: '2020-12-07', estado: 'revision', prio: 'media', titulo: 'Addendum N° 3 · Telecomunicaciones',         desc: 'Acceso al sistema de telecomunicaciones de la vía.', pdf: 'proyecto%20addendum%203%20acceso%20sistema%20telecomunicaciones.pdf' },
  ];
  const ESTADO = { consulta: 'En consulta', revision: 'En revisión', aprobado: 'Aprobado' };
  const PRIO   = { alta: 'Alta', media: 'Media', baja: 'Baja' };
  const ORD_ESTADO = { consulta: 0, revision: 1, aprobado: 2 };
  const ORD_PRIO   = { alta: 0, media: 1, baja: 2 };
  const fmt = iso => new Date(iso + 'T12:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '');

  /* ---------- Miniaturas SVG (estilo plano técnico, colores de marca) ---------- */
  const TEMAS = {
    A: { b1: '#f3f5f7', b2: '#dde3ea', ink: '#0f2236', acc: '#1f4a7a', gold: '#e9a825', panel: '#ffffff', dark: false },
    B: { b1: '#17375f', b2: '#0b1a2c', ink: '#ffffff', acc: '#e9a825', gold: '#e9a825', panel: '#2f5f93', dark: true },
    C: { b1: '#f9ecd0', b2: '#ecc873', ink: '#14283f', acc: '#1f4a7a', gold: '#e9a825', panel: '#ffffff', dark: false },
  };
  const wheels = (xs, y, t) => xs.map(x => `<circle cx="${x}" cy="${y}" r="7" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2"/>`).join('');
  const MOTIVOS = {
    doc: t => `<g transform="translate(108 26)"><rect width="104" height="136" rx="9" fill="${t.panel}" stroke="${t.ink}" stroke-width="2"/><path d="M18 30h50M18 46h68M18 62h68M18 78h46" stroke="${t.ink}" stroke-width="3" stroke-linecap="round" opacity=".5"/><circle cx="72" cy="108" r="17" fill="${t.acc}"/><path d="M64 108l6 6 11-12" stroke="${t.dark ? '#0b1a2c' : '#fff'}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    tarifa: t => `<g transform="translate(102 40) scale(.9)"><rect width="116" height="136" rx="9" fill="${t.panel}" stroke="${t.ink}" stroke-width="2"/><rect width="116" height="34" rx="9" fill="${t.acc}"/><text x="58" y="25" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="800" font-size="19" fill="${t.dark ? '#0b1a2c' : '#fff'}">S/ TARIFAS</text><path d="M16 56h84M16 76h84M16 96h84M16 116h84M62 46v82" stroke="${t.ink}" stroke-width="1.6" opacity=".4"/><circle cx="36" cy="66" r="4" fill="${t.acc}"/><circle cx="36" cy="106" r="4" fill="${t.acc}"/></g>`,
    almacen: t => `<path d="M64 166V100L160 58l96 42v66z" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" stroke-linejoin="round"/><path d="M64 100h192" stroke="${t.ink}" stroke-width="2"/><rect x="124" y="112" width="72" height="54" fill="${t.acc}"/><path d="M160 112v54M124 139h72" stroke="${t.panel}" stroke-width="2.4"/><circle cx="160" cy="84" r="9" fill="${t.gold}" stroke="${t.ink}" stroke-width="2"/>`,
    balanza: t => `<rect x="56" y="140" width="208" height="14" rx="3" fill="${t.ink}"/><rect x="90" y="88" width="140" height="48" rx="7" fill="${t.acc}"/><path d="M90 110h140" stroke="${t.gold}" stroke-width="4"/>${wheels([114, 206], 142, t)}<g transform="translate(160 46)"><circle r="23" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2"/><path d="M0 2L12 -11" stroke="${t.acc}" stroke-width="3.4" stroke-linecap="round"/><path d="M-16 8a19 19 0 0 1 32 0" stroke="${t.ink}" stroke-width="1.6" fill="none" opacity=".4"/></g>`,
    transbordo: t => `<rect x="26" y="96" width="120" height="46" rx="6" fill="${t.acc}"/><path d="M26 118h120" stroke="${t.gold}" stroke-width="4"/>${wheels([54, 118], 146, t)}<rect x="186" y="104" width="62" height="38" rx="4" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2"/><path d="M248 112h20l14 18v12h-34z" fill="${t.ink}"/>${wheels([204, 268], 146, t)}<path d="M104 78C128 44 172 44 196 76" stroke="${t.ink}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-dasharray="2 8"/><path d="M184 70l13 7-4 14" stroke="${t.ink}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    surtidor: t => `<rect x="112" y="52" width="72" height="106" rx="10" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2"/><rect x="124" y="66" width="48" height="26" rx="4" fill="${t.acc}"/><path d="M148 100c9 11 13 17 13 24a13 13 0 0 1-26 0c0-7 4-13 13-24z" fill="${t.gold}" stroke="${t.ink}" stroke-width="2"/><path d="M184 84h14c11 0 16 7 16 16v34" stroke="${t.ink}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M214 134l-7 12h14z" fill="${t.ink}"/><rect x="100" y="156" width="96" height="10" rx="3" fill="${t.ink}"/>`,
    oficinas: t => {
      let w = '';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) w += `<rect x="${106 + c * 38}" y="${60 + r * 30}" width="24" height="18" rx="2" fill="${(r + c) % 2 ? t.gold : t.acc}"/>`;
      return `<rect x="92" y="44" width="136" height="122" rx="4" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2"/><path d="M84 44h152" stroke="${t.ink}" stroke-width="4" stroke-linecap="round"/>${w}<rect x="148" y="136" width="24" height="30" fill="${t.ink}"/>`;
    },
    via: t => {
      let s = '';
      [78, 96, 118, 144].forEach(y => { const h = 12 + (y - 62) * .52; s += `<path d="M${160 - h} ${y}H${160 + h}" stroke="${t.ink}" stroke-width="${2 + (y - 62) / 30}" opacity=".6" stroke-linecap="round"/>`; });
      return `<path d="M152 62L92 166M168 62L228 166" stroke="${t.acc}" stroke-width="5" stroke-linecap="round"/>${s}<rect x="246" y="92" width="6" height="74" fill="${t.ink}"/><path d="M178 100h74" stroke="${t.gold}" stroke-width="8" stroke-linecap="round"/><path d="M190 100l10 0M212 100l10 0M234 100l10 0" stroke="${t.acc}" stroke-width="8"/><circle cx="249" cy="88" r="7" fill="${t.acc}" stroke="${t.ink}" stroke-width="2"/>`;
    },
    rampa: t => `<path d="M150 166L228 110H298V166Z" fill="${t.panel}" stroke="${t.ink}" stroke-width="2.2" stroke-linejoin="round"/><path d="M150 166L228 110" stroke="${t.acc}" stroke-width="4"/><rect x="26" y="122" width="112" height="40" rx="6" fill="${t.acc}"/><path d="M26 142h112" stroke="${t.gold}" stroke-width="4"/>${wheels([52, 112], 166, t)}<rect x="236" y="80" width="50" height="28" rx="4" fill="${t.ink}"/>${wheels([250, 274], 111, t)}<path d="M146 108l-10-8M160 96l-10-8" stroke="${t.gold}" stroke-width="3" stroke-linecap="round"/>`,
    telecom: t => {
      let br = '';
      [80, 104, 128, 150].forEach((y, i) => { const h = (y - 36) * .25; br += `<path d="M${160 - h} ${y}H${160 + h}M${160 - h} ${y}L${160 + h} ${y + 24 > 166 ? 166 : y + 24}" stroke="${t.ink}" stroke-width="1.8" opacity=".7"/>`; });
      return `<path d="M160 38L128 166M160 38L192 166" stroke="${t.ink}" stroke-width="3.2" stroke-linecap="round"/>${br}<circle cx="160" cy="34" r="6" fill="${t.gold}" stroke="${t.ink}" stroke-width="2"/><path d="M176 28a22 22 0 0 1 0 22M190 20a36 36 0 0 1 0 38M144 28a22 22 0 0 0 0 22M130 20a36 36 0 0 0 0 38" stroke="${t.acc}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    },
  };
  function thumb(p) {
    const t = TEMAS[p.tema], id = 'g' + p.n;
    let topo = '';
    for (let k = 0; k < 4; k++) topo += `<path d="M-10 ${40 + k * 26} C 50 ${14 + k * 26}, 110 ${74 + k * 20}, 170 ${42 + k * 26} S 290 ${20 + k * 28}, 340 ${50 + k * 24}" stroke="${t.ink}" stroke-width="1.2" fill="none" opacity=".13"/>`;
    return `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustración: ${p.titulo}" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.b1}"/><stop offset="1" stop-color="${t.b2}"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#${id})"/>${topo}
      <g stroke="${t.ink}" stroke-width="2" opacity=".45"><path d="M0 170H320M0 177H320"/></g><path d="M0 184H320" stroke="${t.ink}" stroke-width="6" stroke-dasharray="3 10" opacity=".3"/>
      ${MOTIVOS[p.cat](t)}</svg>`;
  }

  /* ---------- Render ---------- */
  const arrow = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const els = new Map();
  PROYECTOS.forEach((p, i) => {
    const el = document.createElement('article');
    el.className = `pcard reveal${TEMAS[p.tema].dark ? ' pcard--dark' : ''}`;
    el.style.setProperty('--d', (i % 4) * .09 + 's');
    el.dataset.id = p.n;
    const href = p.n === 1 ? 'proyecto-01.html' : '#';
    el.innerHTML = `
      <svg class="pcard__stroke" aria-hidden="true"><path pathLength="1"/></svg>
      <div class="pcard__img">${thumb(p)}<span class="pstate pstate--${p.estado}">${ESTADO[p.estado]}</span><span class="pcard__num">N.º ${String(p.n).padStart(2, '0')}</span></div>
      <div class="pcard__body">
        <div class="pmeta"><time datetime="${p.fecha}">${fmt(p.fecha)}</time><span class="prio prio--${p.prio}" title="Prioridad ${PRIO[p.prio]}"><i><b></b><b></b><b></b></i>${PRIO[p.prio]}</span></div>
        <h3>${p.titulo}</h3>
        <p>${p.desc}</p>
        <a class="pcard__more" href="${href}" ${p.n === 1 ? '' : 'data-demo'} aria-label="Ver más: ${p.titulo}">Ver + <span>${arrow}</span></a>
      </div>`;
    els.set(p.n, el);
    grid.append(el);
  });

  /* ---------- Ordenar (con FLIP) ---------- */
  const sorters = {
    'fecha-desc': (a, b) => b.fecha.localeCompare(a.fecha) || a.n - b.n,
    'fecha-asc':  (a, b) => a.fecha.localeCompare(b.fecha) || a.n - b.n,
    'prioridad':  (a, b) => ORD_PRIO[a.prio] - ORD_PRIO[b.prio] || b.fecha.localeCompare(a.fecha),
    'estado':     (a, b) => ORD_ESTADO[a.estado] - ORD_ESTADO[b.estado] || ORD_PRIO[a.prio] - ORD_PRIO[b.prio],
    'titulo':     (a, b) => a.titulo.localeCompare(b.titulo, 'es'),
    'original':   (a, b) => a.n - b.n,
  };
  function sortBy(key) {
    const first = new Map([...els].map(([n, el]) => [n, el.getBoundingClientRect()]));   // posición anterior
    [...PROYECTOS].sort(sorters[key]).forEach(p => grid.append(els.get(p.n)));           // nuevo orden en el DOM
    if (!reduceMotion) els.forEach((el, n) => {                                          // desliza desde la posición anterior
      const a = first.get(n), b = el.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      el.animate([{ transform: `translate(${dx}px,${dy}px) scale(.96)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
    window.FVCA?.fitStrokes();
  }
  const sel = document.getElementById('pSort');
  sel.addEventListener('change', () => sortBy(sel.value));
  sortBy('original');                                                                    // orden inicial (sin animar: aún no hay "antes")
  document.getElementById('pCount').textContent = PROYECTOS.length;

  /* ---------- Proyectos sin detalle en la demo ---------- */
  const toast = document.getElementById('toast');
  let tm;
  grid.addEventListener('click', e => {
    const a = e.target.closest('[data-demo]');
    if (!a) return;
    e.preventDefault();
    toast.textContent = 'En esta demo solo está desarrollado el detalle del Proyecto 01.';
    toast.classList.add('is-on');
    clearTimeout(tm); tm = setTimeout(() => toast.classList.remove('is-on'), 2800);
  });

  window.FVCA?.fitStrokes();
  document.fonts?.ready.then(() => window.FVCA?.fitStrokes());
})();
