// Carga de geometrías. Los archivos viven en src/data/geo/ y se leen al
// COMPILAR (no en el navegador): el mapa sale como SVG ya dibujado.
import type { FeatureCollection, Geometry } from 'geojson';
import departamentosJson from '../data/geo/departamentos.json';

/** Propiedades que dejamos en cada territorio (ver scripts/preparar-geo.mjs). */
export interface PropiedadesTerritorio {
  codigo: string;
  nombre: string;
}

export type MapaTerritorios = FeatureCollection<Geometry, PropiedadesTerritorio>;

export const departamentos = departamentosJson as MapaTerritorios;

// Cuando tengamos municipios:
// import municipiosJson from '../data/geo/municipios.json';
// export const municipios = municipiosJson as MapaTerritorios;
