# Elecciones presidenciales de Colombia

Sitio estático hecho con **Astro + TypeScript** que muestra los resultados de las
elecciones presidenciales de Colombia, elección por elección, con mapas por
departamento (y, más adelante, por municipio).

> ⚠️ Por ahora los resultados en `src/data/elecciones/` son **inventados**
> (`"esEjemplo": true`). Las geometrías de los departamentos sí son reales (DANE).

## Cómo correrlo

```bash
pnpm install
pnpm run dev       # servidor de desarrollo en http://localhost:4321
pnpm run build     # revisa tipos (astro check) y genera el sitio en dist/
pnpm run preview   # sirve dist/ para verlo como quedará publicado
```

## Estructura

```
src/
├── content.config.ts         ← el "contrato" de los datos (esquema zod)
├── data/
│   ├── elecciones/2018.json  ← una elección = un archivo JSON
│   └── geo/departamentos.json← mapa de Colombia (DANE, simplificado)
├── lib/
│   ├── tipos.ts              ← tipos TS derivados del esquema
│   ├── resultados.ts         ← cálculos: totales, porcentajes, ganador
│   └── geo.ts                ← carga del GeoJSON
├── components/
│   ├── MapaColombia.astro    ← mapa SVG coroplético (sin JS en el navegador)
│   ├── PaginaEleccion.astro ← edición de La Urna
│   ├── ResultadosNacionales.astro ← retratos, porcentajes y votos
│   └── TablaTerritorios.astro← tabla desplegable por departamento
├── layouts/Base.astro        ← <head>, encabezado y pie comunes
└── pages/
    ├── index.astro           ← última elección y hemeroteca
    └── elecciones/[anio].astro ← una página por elección (ruta dinámica)
scripts/preparar-geo.mjs      ← limpia GeoJSON del DANE para usarlo aquí
```

## Decisiones (y por qué)

1. **Colecciones de contenido de Astro.** Los datos viven en JSON y un esquema
   (`src/content.config.ts`) los valida al compilar. Si un número viene mal,
   el build falla con un mensaje claro. Y los tipos de TypeScript salen
   del esquema solos (`src/lib/tipos.ts`), así nunca se desincronizan.
2. **Una página por año con `getStaticPaths`.** Agregar una elección es
   agregar un archivo `AAAA.json`: la página `/elecciones/AAAA/` aparece sola.
3. **Mapa con `d3-geo` dibujado en el servidor.** Solo usamos la parte de D3
   que convierte coordenadas en trazos SVG. El navegador recibe un `<svg>`
   ya hecho: carga rápido, no necesita JavaScript y se estiliza con CSS.
   Para mapas con zoom o mapa base de calles, Leaflet o MapLibre serían mejores,
   pero para un coroplético "limpio y sencillo" el SVG es lo más simple.
4. **Códigos DANE como llave.** Cada territorio se identifica por su código
   (`"05"` = Antioquia, `"05001"` = Medellín). Así se unen resultados y mapa
   sin depender de cómo se escriba el nombre (tildes, "D.C.", etc.).
5. **Color = ganador, intensidad = margen.** El color del departamento es el del
   candidato que ganó ahí; más intenso cuanto más amplia fue la victoria.
6. **Funciones puras en `src/lib/`.** Los cálculos no dependen de Astro, así
   que se pueden probar o reutilizar en cualquier componente.

## Formato de un archivo de elección

```jsonc
{
  "anio": 2022,
  "titulo": "Elección presidencial 2022",
  "fuente": "Registraduría Nacional del Estado Civil",
  "esEjemplo": false,
  "vueltas": [
    {
      "numero": 1,
      "fecha": "2022-05-29",
      "candidatos": [
        { "id": "candidato-x", "nombre": "…", "partido": "…", "color": "#2b6cb0" }
      ],
      "departamentos": [
        { "codigo": "05", "nombre": "Antioquia",
          "votos": { "candidato-x": 123456 }, "votosBlanco": 1000, "votosNulos": 500 }
      ],
      "municipios": []   // mismo formato, con códigos de 5 dígitos
    }
  ]
}
```

## Siguientes pasos

- Reemplazar los JSON de ejemplo por datos oficiales (fuentes y hoja de ruta en [`AGENTS.md`](AGENTS.md)).
- Mapa por municipio: descargar el MGN de municipios del DANE, pasarlo por
  `scripts/preparar-geo.mjs` (campos `MPIO_CDPMP` y `MPIO_CNMBR`) y usar
  el mismo `MapaColombia` con `vuelta.municipios`.
- Elecciones antiguas: los departamentos cambiaron con el tiempo (antes de 1991
  existían intendencias y comisarías), así que puede hacer falta un mapa por época.

## Créditos

- Geometrías: DANE, Marco Geoestadístico Nacional 2018 (vía
  [caticoa3/colombia_mapa](https://github.com/caticoa3/colombia_mapa)).
