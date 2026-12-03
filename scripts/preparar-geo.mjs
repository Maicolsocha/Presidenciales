// Limpia un GeoJSON del DANE (MGN) para usarlo en el sitio:
//  1. Deja solo las propiedades `codigo` y `nombre`.
//  2. Redondea coordenadas (menos decimales = archivo más liviano).
//  3. Corrige el sentido de los anillos para d3-geo, que espera el
//     sentido horario (al revés que la especificación GeoJSON).
//
// Uso:
//   node scripts/preparar-geo.mjs entrada.geojson salida.json CAMPO_CODIGO CAMPO_NOMBRE
// Ejemplo (departamentos):
//   node scripts/preparar-geo.mjs dpto.geojson public/geo/departamentos.json DPTO_CCDGO DPTO_CNMBR
import { readFileSync, writeFileSync } from 'node:fs';
import { geoArea } from 'd3-geo';

const [entrada, salida, campoCodigo, campoNombre, decimalesTxt = '3'] = process.argv.slice(2);
if (!entrada || !salida || !campoCodigo || !campoNombre) {
  console.error('Uso: node scripts/preparar-geo.mjs entrada salida CAMPO_CODIGO CAMPO_NOMBRE [decimales]');
  process.exit(1);
}
const factor = 10 ** Number(decimalesTxt);
const redondear = (n) => Math.round(n * factor) / factor;

/** Redondea y quita puntos repetidos consecutivos. */
const limpiarAnillo = (anillo) => {
  const out = [];
  for (const [x, y] of anillo) {
    const p = [redondear(x), redondear(y)];
    const prev = out.at(-1);
    if (!prev || prev[0] !== p[0] || prev[1] !== p[1]) out.push(p);
  }
  return out;
};

/** Si el polígono "cubre" más de media esfera, sus anillos van al revés. */
const corregirPoligono = (anillos) => {
  let poligono = anillos.map(limpiarAnillo).filter((a) => a.length >= 4);
  if (geoArea({ type: 'Polygon', coordinates: poligono }) > 2 * Math.PI) {
    poligono = poligono.map((a) => [...a].reverse());
  }
  return poligono;
};

const geo = JSON.parse(readFileSync(entrada, 'utf8'));
const features = geo.features.map((f) => {
  const g = f.geometry;
  const geometry =
    g.type === 'Polygon'
      ? { type: 'Polygon', coordinates: corregirPoligono(g.coordinates) }
      : { type: 'MultiPolygon', coordinates: g.coordinates.map(corregirPoligono).filter((p) => p.length) };
  return {
    type: 'Feature',
    properties: { codigo: String(f.properties[campoCodigo]), nombre: String(f.properties[campoNombre]) },
    geometry,
  };
});

writeFileSync(salida, JSON.stringify({ type: 'FeatureCollection', features }));
console.log(`${features.length} territorios escritos en ${salida}`);
