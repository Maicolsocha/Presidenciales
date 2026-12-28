# Contexto para agentes de IA

Este archivo explica el proyecto a cualquier agente (Claude Code, Codex, Cursor,
etc.) antes de que toque el código. `CLAUDE.md` lo importa, así que hay una sola
fuente de verdad: **si cambias algo importante del proyecto, actualiza este archivo.**

## Qué es este proyecto

Un sitio web que presenta los resultados de las **elecciones presidenciales de
Colombia a través del tiempo** (de 1949 a 2026), con mapas por departamento y,
más adelante, por municipio.

El dueño del proyecto, Maicol, **está aprendiendo** mientras lo construye
(Astro, TypeScript, Tailwind y, más adelante, Go). Eso cambia cómo trabajar:

- Escribe en **español**: comentarios, mensajes de commit, nombres de variables
  y funciones (`sumarTerritorios`, `votosBlanco`), textos de la interfaz y PR.
- Explica el **porqué** de cada cambio, no solo el qué. Los comentarios del
  código existente ya siguen ese estilo: imítalo.
- Prefiere la solución **más simple que se entienda**. Nada de dependencias,
  abstracciones o "magia" que no hagan falta hoy.
- Cambios pequeños y revisables, cada uno en su rama y con su pull request.

## Cómo enseñar (léelo antes de escribir código)

Maicol quiere **avanzar rápido para tener proyectos que mostrar** y, a la vez,
entender cómo funcionan y cómo se hicieron. El agente escribe el código y
Maicol debe poder explicarlo. Cada paso sigue este ciclo:

1. **Construir el paso completo** en una rama, con comentarios que expliquen el
   porqué, y comprobar que `pnpm run build` pasa.
2. **Abrir un pull request** que se pueda revisar de una sentada.
3. **Explicar cada pieza** en español sencillo: qué hace, por qué se hizo así y
   en qué archivo está, de forma que él pueda contarlo al mostrar el proyecto.
   No des por sabido un concepto que no se le haya explicado.
4. **Él revisa, pregunta y fusiona.** Nada llega a `main` sin su aprobación.

Los ejercicios son opcionales: propónlos solo si los pide. Si dice que quiere
escribir una parte él mismo, explícale el concepto, dale pistas y revisa su
código sin corregirlo por él.

## Estado actual

- Sitio en **Astro + TypeScript**, 100 % estático (`output: 'static'`).
- La Urna usa una portada de periódico. En el inicio aparece la última elección
  disponible y la hemeroteca enlaza a `/elecciones/[anio]/` por año.
- Las fuentes se sirven localmente con Fontsource. En `public/imagenes/` están el
  grabado de la urna y los retratos ficticios identificados por candidato.
  Mostrar estos retratos solo en elecciones con `esEjemplo: true`.
- Datos de **2018 y 2022 INVENTADOS** (`"esEjemplo": true`) para construir la
  interfaz. Los nombres de candidatos son ficticios ("Candidato D"). No los
  presentes como reales ni inventes datos "reales".
- Las geometrías de los departamentos **sí son reales** (DANE, MGN 2018).
- **Tailwind v4** está instalado (fase 0, paso 1) con los tokens de color en
  `@theme` de `src/styles/global.css`, sus valores oscuros bajo `.dark`, y
  **sin el preflight** para no romper el diseño actual. Los componentes usan
  `var(--color-tinta)`, `var(--color-fondo)`, etc.; no inventes colores sueltos.
- **Modo oscuro** (fase 0, paso 2): `SelectorTema.astro` guarda la elección
  (`claro`, `oscuro` o `sistema`) en `localStorage`, y el script en el `<head>`
  de `Base.astro` pone o quita `.dark` en `<html>` antes de dibujar la página.
  Los grabados llevan su propio fondo `--color-papel` en los dos modos.
- Todavía **no** hay i18n, pruebas, backend en Go ni
  despliegue. Están planeados (ver "Hoja de ruta").

## Cómo correrlo

Requiere Node 22 o más reciente.

```bash
pnpm install
pnpm run dev       # servidor de desarrollo en http://localhost:4321
pnpm run build     # astro check (tipos) + astro build → dist/
pnpm run preview   # sirve dist/ como quedará publicado
```

`pnpm run build` es la verificación principal: corre `astro check` y valida
todos los JSON contra el esquema zod. **Debe pasar antes de abrir un PR.**

## Estructura

```
src/
├── content.config.ts          ← esquema zod de los datos (el "contrato")
├── data/
│   ├── elecciones/AAAA.json   ← una elección = un archivo
│   └── geo/departamentos.json ← GeoJSON simplificado del DANE
├── lib/                       ← lógica pura, sin Astro (fácil de probar)
│   ├── tipos.ts               ← tipos derivados del esquema (no escribir a mano)
│   ├── resultados.ts          ← totales, porcentajes, ganador, formatos
│   └── geo.ts                 ← carga del GeoJSON
├── components/                ← solo dibujan: reciben props ya calculadas
│   ├── MapaColombia.astro     ← mapa SVG coroplético hecho al compilar (d3-geo)
│   ├── PaginaEleccion.astro   ← portada compartida por el inicio y el archivo
│   ├── ResultadosNacionales.astro
│   ├── SelectorTema.astro     ← botón sistema / claro / oscuro
│   └── TablaTerritorios.astro
├── layouts/Base.astro         ← <head>, encabezado y pie
├── pages/
│   ├── index.astro
│   └── elecciones/[anio].astro← getStaticPaths: una página por JSON
└── styles/global.css
scripts/preparar-geo.mjs       ← limpia un GeoJSON del DANE para el sitio
```

### Las tres capas (respétalas)

1. **Páginas** (`src/pages/`): cargan datos con `getCollection` y deciden qué mostrar.
2. **Lógica pura** (`src/lib/`): funciones de TypeScript que reciben datos y
   devuelven datos. No importan nada de Astro salvo tipos.
3. **Componentes** (`src/components/`): reciben props tipadas (`interface Props`)
   y solo dibujan. No llaman a `getCollection` ni hacen cálculos de resultados.

## Formato de los datos

Cada archivo `src/data/elecciones/AAAA.json` es una elección. El esquema
completo está en `src/content.config.ts`; si cambias el formato, cambia el
esquema y los tipos se actualizan solos.

```jsonc
{
  "anio": 2022,
  "titulo": "Elección presidencial 2022",
  "resumen": "…",                       // opcional
  "fuente": "Registraduría Nacional del Estado Civil",
  "esEjemplo": false,                   // true muestra un aviso de datos inventados
  "vueltas": [                          // 1 o 2 vueltas
    {
      "numero": 1,
      "fecha": "2022-05-29",
      "candidatos": [
        { "id": "candidato-x", "nombre": "…", "partido": "…", "color": "#2b6cb0" }
      ],
      "departamentos": [
        { "codigo": "05", "nombre": "Antioquia",
          "votos": { "candidato-x": 123456 },
          "votosBlanco": 1000, "votosNulos": 500 }
      ],
      "municipios": []                  // mismo formato, códigos de 5 dígitos
    }
  ]
}
```

Reglas de los datos:

- **El código DANE es la llave**, nunca el nombre: `"05"` = Antioquia,
  `"05001"` = Medellín. Los códigos son texto (conservan el cero inicial).
- Las llaves de `votos` son los `id` de `candidatos`.
- **Votos válidos = votos por candidatos + voto en blanco** (como los cuenta la
  Registraduría). Los porcentajes se calculan sobre votos válidos.
- Hoy el total nacional se calcula sumando departamentos (`sumarTerritorios`).
- Agregar una elección = agregar `AAAA.json`. La página aparece sola.
- No edites a mano datos reales que vengan de una fuente: se transforman con
  código que se pueda volver a ejecutar (ver "Pipeline de datos").

## Fuentes de datos

| Qué | Fuente | Uso |
|---|---|---|
| Resultados 1958–2023 | CEDE, Universidad de los Andes | Fuente base, un solo formato para todos los años |
| Resultados 1949 y 2026 | Registraduría Nacional del Estado Civil | Lo que CEDE no cubre |
| Límites de departamentos y municipios | DANE, Marco Geoestadístico Nacional (vía [caticoa3/colombia_mapa](https://github.com/caticoa3/colombia_mapa) para los departamentos) | Mapas |

Pendiente de confirmar: qué años del CEDE traen datos por municipio y si sus
códigos ya están homologados al DANE actual.

## Decisiones de arquitectura

Estas decisiones ya se tomaron con Maicol. No las cambies por tu cuenta; si
crees que una debe cambiar, propónlo y explica por qué.

| Tema | Decisión |
|---|---|
| Renderizado | SSG puro. JavaScript en el navegador solo en islas pequeñas y justificadas (`client:visible`). Antes, probar con un enlace, HTML nativo (`<details>`, `<dialog>`) o un `<script>` corto. |
| Datos | Dos capas: `datos-crudos/` (tal como se descargan, nunca se editan) → programa en Go → `src/data/elecciones/*.json` (va en Git). |
| Esquema | Colecciones de contenido con zod. Tipos derivados del esquema. zod también valida lo que escribe Go. |
| Mapas | SVG dibujado al compilar con `d3-geo`, sin mapa base. Mapa actual del DANE + tabla de equivalencias (`src/data/geo/equivalencias.json`) para territorios que cambiaron (ej. Caldas, que en los años sesenta se dividió en Caldas, Risaralda y Quindío). |
| Color del mapa | Color = ganador del territorio; intensidad = margen de victoria. Los colores de partidos son datos, no clases de Tailwind. |
| Estilos | Tailwind v4 con `@tailwindcss/vite` (`npx astro add tailwind`). Sin `tailwind.config.js`: tokens en `@theme` dentro de `global.css`. |
| Modo oscuro | Desde el inicio. Tokens semánticos (`fondo`, `tinta`, `tinta-suave`, `borde`, `sin-datos`, `realce`) que cambian de valor bajo `.dark`; `dark:` solo para excepciones. Botón sistema/claro/oscuro con `localStorage` y script anti-parpadeo en el `<head>`. |
| Idiomas | Solo **español** (sin prefijo, idioma por defecto) e **inglés** (`/en/`). i18n nativo de Astro. Textos de interfaz en `src/i18n/es.ts` y `en.ts`; `en` debe tener exactamente las mismas claves (`satisfies`). Nombres de candidatos y lugares no se traducen. |
| Rutas | Las URLs en inglés se traducen: `/elecciones/2022/antioquia/` ↔ `/en/elections/2022/antioquia/`. Una única tabla de rutas en `src/i18n/rutas.ts`; ninguna URL se escribe a mano. Slugs en la URL, código DANE por dentro. |
| Vueltas | Cada vuelta es un objeto dentro de la elección. En la página, la segunda vuelta va primero, con anclas `#vuelta-1` y `#vuelta-2`. |
| Backend | Go con la librería estándar, en `backend/` (`cmd/preparar`, `cmd/validar`, `cmd/api`, `internal/`). Primero la herramienta de datos; después una API de solo lectura en `api.<dominio>`. El sitio funciona aunque la API esté apagada. |
| Pruebas | Vitest para `src/lib/`, `go test ./...` para Go, `astro check` y validación de datos en CI. |
| Despliegue | Cloudflare Workers con archivos estáticos (`wrangler.jsonc`, sin adaptador), dominio propio. La API en Cloudflare Containers (plan Workers Paid). GitHub Actions publica solo si todo pasa. |
| Accesibilidad | Cada mapa va con una tabla con los mismos números. Color nunca es la única señal. Contraste WCAG AA. |

**Reglas que requieren permiso de Maicol:** agregar otro idioma, crear otra
tabla de rutas, o añadir un framework de interfaz o una dependencia grande.

## Hoja de ruta

- **Fase 0, fundamentos:** Tailwind + tokens, modo oscuro, i18n (es/en) y tabla
  de rutas, Vitest con
  una primera prueba de `conteo()`, `wrangler.jsonc` y workflow de GitHub Actions.
- **Fase 1:** primer programa en Go que convierte datos reales (CEDE /
  Registraduría) en JSON. Ampliar el esquema (participación, total nacional
  oficial, código original, metadatos de fuente).
- **Fase 2:** toda la historia, 1949–2026, con la tabla de equivalencias.
- **Fase 3:** mapas por municipio, una página por departamento.
- **Fase 4:** API en Go en Cloudflare Containers y buscador de municipios.
- **Fase 5:** pulido, interacción y pruebas de extremo a extremo.

## Convenciones

- TypeScript estricto (`astro/tsconfigs/strict`). Nada de `any`.
- Los cálculos viven en `src/lib/` como funciones puras con comentario JSDoc.
- Los números se formatean con `Intl` (`es-CO` hoy; recibirán el idioma con i18n).
- En el SVG del mapa, estilos con una regla CSS en el componente, no clases
  repetidas en cada `<path>`.
- No subas `node_modules/`, `dist/` ni `.astro/` (ya están en `.gitignore`).
