/* =========================================================
   publicaciones-data.js → Publicaciones: Contratos, Reglamentos aprobados,
   Tarifarios, Modificaciones y Convocatorias (Gestor › Documentos publicados 2.2.2.10)
   - hijos: adendas / anexos anidados bajo el documento principal
   - cierre (Convocatorias): define si es Vigente o Cerrada
   - acceso: 'descargar' (Ver y descargar, por defecto) o 'ver' (Solo visualizar, sin Descargar) · FVA-12
   GENERADO · contenido de EJEMPLO (V2). En Angular estos datos
   llegan del API del Gestor Web Ferrovías.
   ========================================================= */
window.FVCA_PUBS = {
 "contratos": {
  "key": "contratos",
  "titulo": "Contratos de acceso",
  "menu": "Contratos",
  "word": "CONTRATOS",
  "lead": "Contratos de acceso a la infraestructura ferroviaria con sus adendas y anexos.",
  "foto": "hero-lima.jpg",
  "docs": [
   {
    "id": "ct-01",
    "nombre": "1. Contrato de acceso – Operador A",
    "meta": "PDF · 2019",
    "ext": "pdf",
    "url": "assets/publicaciones/ct-01.pdf",
    "anio": 2019,
    "hijos": [
     {
      "id": "ct-01a",
      "nombre": "ADENDA N.º 1",
      "meta": "PDF · 2020",
      "ext": "pdf",
      "url": "assets/publicaciones/ct-01a.pdf",
      "size": 108308
     },
     {
      "id": "ct-01b",
      "acceso": "ver",
      "nombre": "ADENDA N.º 2",
      "meta": "PDF · 2021",
      "ext": "pdf",
      "url": "assets/publicaciones/ct-01b.pdf",
      "size": 108308
     },
     {
      "id": "ct-01c",
      "nombre": "ANEXO",
      "meta": "PDF",
      "ext": "pdf",
      "url": "assets/publicaciones/ct-01c.pdf",
      "size": 108278
     }
    ],
    "size": 108268
   },
   {
    "id": "ct-02",
    "nombre": "2. Contrato de acceso – Operador B",
    "meta": "PDF · 2020",
    "ext": "pdf",
    "url": "assets/publicaciones/ct-02.pdf",
    "anio": 2020,
    "hijos": [
     {
      "id": "ct-02a",
      "nombre": "ADENDA “A”",
      "meta": "PDF · 2022",
      "ext": "pdf",
      "url": "assets/publicaciones/ct-02a.pdf",
      "size": 108311
     }
    ],
    "size": 108269
   },
   {
    "id": "ct-03",
    "nombre": "3. Contrato de acceso – Operador C",
    "meta": "PDF · 2023",
    "ext": "pdf",
    "url": "assets/publicaciones/ct-03.pdf",
    "anio": 2023,
    "hijos": [],
    "size": 108269
   }
  ]
 },
 "reglamentos": {
  "key": "reglamentos",
  "titulo": "Reglamentos aprobados",
  "menu": "Reglamentos aprobados",
  "word": "REGLAMENTOS",
  "lead": "Reglamentos vigentes aprobados por OSITRAN, con su resolución y modificatorias.",
  "foto": "hero-andes.jpg",
  "docs": [
   {
    "id": "rg-01",
    "nombre": "Reglamento de Acceso a la Infraestructura – FVCA",
    "meta": "PDF · Aprobado 2021 · Resolución N.º 0xx-2021-CD-OSITRAN",
    "ext": "pdf",
    "url": "assets/publicaciones/rg-01.pdf",
    "anio": 2021,
    "hijos": [],
    "size": 108354
   },
   {
    "id": "rg-02",
    "acceso": "ver",
    "nombre": "Reglamento de Tarifas",
    "meta": "PDF · Aprobado 2020",
    "ext": "pdf",
    "url": "assets/publicaciones/rg-02.pdf",
    "anio": 2020,
    "hijos": [],
    "size": 108272
   },
   {
    "id": "rg-03",
    "nombre": "Reglamento de Atención de Reclamos",
    "meta": "PDF · Aprobado 2019",
    "ext": "pdf",
    "url": "assets/publicaciones/rg-03.pdf",
    "anio": 2019,
    "hijos": [
     {
      "id": "rg-03a",
      "nombre": "Modificatoria 2022",
      "meta": "PDF · 2022",
      "ext": "pdf",
      "url": "assets/publicaciones/rg-03a.pdf",
      "size": 108339
     }
    ],
    "size": 108298
   }
  ]
 },
 "tarifarios": {
  "key": "tarifarios",
  "titulo": "Tarifarios",
  "menu": "Tarifarios",
  "word": "TARIFARIOS",
  "lead": "Tarifario vigente, tarifarios históricos y documentos relacionados.",
  "foto": "hero-estacion.jpg",
  "docs": [
   {
    "id": "tf-01",
    "nombre": "Tarifario vigente 2026",
    "meta": "PDF · Vigente desde 01/01/2026",
    "ext": "pdf",
    "url": "assets/publicaciones/tf-01.pdf",
    "anio": 2026,
    "hijos": [
     {
      "id": "tf-01a",
      "acceso": "ver",
      "nombre": "Memoria de cálculo",
      "meta": "PDF · 2026",
      "ext": "pdf",
      "url": "assets/publicaciones/tf-01a.pdf",
      "size": 108296
     }
    ],
    "size": 108260
   },
   {
    "id": "tf-02",
    "nombre": "Tarifario 2025",
    "meta": "PDF · Histórico",
    "ext": "pdf",
    "url": "assets/publicaciones/tf-02.pdf",
    "anio": 2025,
    "hijos": [],
    "size": 108240
   },
   {
    "id": "tf-03",
    "nombre": "Tarifario 2024",
    "meta": "PDF · Histórico",
    "ext": "pdf",
    "url": "assets/publicaciones/tf-03.pdf",
    "anio": 2024,
    "hijos": [],
    "size": 108240
   }
  ]
 },
 "modificaciones": {
  "key": "modificaciones",
  "titulo": "Modificaciones",
  "menu": "Modificaciones",
  "word": "CAMBIOS",
  "lead": "Modificaciones a contratos, reglamentos y tarifarios, con su sustento.",
  "foto": "hero-valle.jpg",
  "docs": [
   {
    "id": "md-01",
    "nombre": "Modificación del Reglamento de Acceso",
    "meta": "PDF · 2024",
    "ext": "pdf",
    "url": "assets/publicaciones/md-01.pdf",
    "anio": 2024,
    "hijos": [
     {
      "id": "md-01a",
      "nombre": "Informe de sustento",
      "meta": "PDF · 2024",
      "ext": "pdf",
      "url": "assets/publicaciones/md-01a.pdf",
      "size": 108323
     }
    ],
    "size": 108276
   },
   {
    "id": "md-02",
    "acceso": "ver",
    "nombre": "Modificación del Tarifario 2023",
    "meta": "PDF · 2023",
    "ext": "pdf",
    "url": "assets/publicaciones/md-02.pdf",
    "anio": 2023,
    "hijos": [],
    "size": 108262
   }
  ]
 },
 "convocatorias": {
  "key": "convocatorias",
  "titulo": "Convocatorias",
  "menu": "Convocatorias",
  "word": "CONVOCATORIAS",
  "lead": "Convocatorias y procesos vigentes y cerrados, con sus bases y la absolución de consultas.",
  "foto": "hero-ciudad.jpg",
  "docs": [
   {
    "id": "cv-01",
    "nombre": "Convocatoria N.º 01-2026 – Servicio de mantenimiento de vía",
    "meta": "PDF · Vigente hasta 15/12/2026",
    "ext": "pdf",
    "url": "assets/publicaciones/cv-01.pdf",
    "anio": 2026,
    "cierre": "2026-12-15",
    "hijos": [
     {
      "id": "cv-01a",
      "nombre": "Bases",
      "meta": "PDF",
      "ext": "pdf",
      "url": "assets/publicaciones/cv-01a.pdf",
      "size": 108354
     },
     {
      "id": "cv-01b",
      "nombre": "Absolución de consultas",
      "meta": "PDF",
      "ext": "pdf",
      "url": "assets/publicaciones/cv-01b.pdf",
      "size": 108386
     }
    ],
    "size": 108369
   },
   {
    "id": "cv-02",
    "nombre": "Convocatoria N.º 02-2026 – Suministro de durmientes",
    "meta": "PDF · Vigente hasta 20/01/2027",
    "ext": "pdf",
    "url": "assets/publicaciones/cv-02.pdf",
    "anio": 2026,
    "cierre": "2027-01-20",
    "hijos": [
     {
      "id": "cv-02a",
      "nombre": "Bases",
      "meta": "PDF",
      "ext": "pdf",
      "url": "assets/publicaciones/cv-02a.pdf",
      "size": 108329
     }
    ],
    "size": 108337
   },
   {
    "id": "cv-03",
    "nombre": "Convocatoria N.º 03-2025 – Pintura de puentes",
    "meta": "PDF · Cerrada",
    "ext": "pdf",
    "url": "assets/publicaciones/cv-03.pdf",
    "anio": 2025,
    "cierre": "2025-11-30",
    "hijos": [
     {
      "id": "cv-03a",
      "nombre": "Bases",
      "meta": "PDF",
      "ext": "pdf",
      "url": "assets/publicaciones/cv-03a.pdf",
      "size": 108310
     }
    ],
    "size": 108306
   }
  ]
 }
};
