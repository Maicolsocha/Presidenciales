// Tipos de TypeScript derivados del esquema de contenido.
// No los escribimos a mano: Astro los genera a partir de src/content.config.ts,
// así el esquema y los tipos nunca se desincronizan.
import type { CollectionEntry } from 'astro:content';

export type Eleccion = CollectionEntry<'elecciones'>['data'];
export type Vuelta = Eleccion['vueltas'][number];
export type Candidato = Vuelta['candidatos'][number];
export type ResultadoTerritorial = Vuelta['departamentos'][number];

/** Resultado ya procesado de un candidato: votos y porcentaje. */
export interface ConteoCandidato {
  candidato: Candidato;
  votos: number;
  /** Porcentaje sobre votos válidos (candidatos + blanco), de 0 a 100. */
  porcentaje: number;
}
