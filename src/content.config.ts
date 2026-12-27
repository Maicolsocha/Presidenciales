// Colecciones de contenido de Astro.
// Cada archivo JSON en src/data/elecciones/ es UNA elección (un año).
// El esquema (zod) valida los datos al compilar: si un JSON tiene un error
// (por ejemplo, un voto escrito como texto), `pnpm run build` falla con un
// mensaje claro, en vez de mostrar una página rota.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Código DANE: 2 dígitos para departamento ("05"), 5 para municipio ("05001"). */
const codigoDane = z.string().regex(/^\d{2}(\d{3})?$/, 'Código DANE inválido');

/** Votos por candidato: { "id-candidato": número de votos } */
const votosPorCandidato = z.record(z.string(), z.number().int().nonnegative());

const candidato = z.object({
  id: z.string(),
  nombre: z.string(),
  partido: z.string(),
  /** Color con el que se pinta en mapas y barras, ej. "#1f77b4". */
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

const resultadoTerritorial = z.object({
  codigo: codigoDane,
  nombre: z.string(),
  votos: votosPorCandidato,
  votosBlanco: z.number().int().nonnegative().default(0),
  votosNulos: z.number().int().nonnegative().default(0),
  mesasInformadas: z.number().optional(),
});

const vuelta = z.object({
  numero: z.union([z.literal(1), z.literal(2)]),
  fecha: z.coerce.date(),
  candidatos: z.array(candidato).min(1),
  departamentos: z.array(resultadoTerritorial),
  /** Opcional: se llena cuando tengamos datos por municipio. */
  municipios: z.array(resultadoTerritorial).default([]),
});

const elecciones = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/data/elecciones' }),
  schema: z.object({
    anio: z.number().int().min(1900),
    titulo: z.string(),
    resumen: z.string().optional(),
    fuente: z.string(),
    /** true mientras usemos datos inventados. Muestra un aviso en la página. */
    esEjemplo: z.boolean().default(false),
    vueltas: z.array(vuelta).min(1).max(2),
  }),
});

export const collections = { elecciones };
