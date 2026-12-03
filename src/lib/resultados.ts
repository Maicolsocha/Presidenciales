// Funciones puras para calcular resultados. No dependen de Astro,
// así que son fáciles de probar y reutilizar en cualquier componente.
import type { Candidato, ConteoCandidato, ResultadoTerritorial, Vuelta } from './tipos';

/** Suma los votos de varios territorios (ej. todos los departamentos = total nacional). */
export function sumarTerritorios(territorios: ResultadoTerritorial[]): Omit<ResultadoTerritorial, 'codigo' | 'nombre'> {
  const votos: Record<string, number> = {};
  let votosBlanco = 0;
  let votosNulos = 0;
  for (const t of territorios) {
    for (const [id, n] of Object.entries(t.votos)) votos[id] = (votos[id] ?? 0) + n;
    votosBlanco += t.votosBlanco;
    votosNulos += t.votosNulos;
  }
  return { votos, votosBlanco, votosNulos };
}

/** Votos válidos = votos por candidatos + voto en blanco (como lo cuenta la Registraduría). */
export function votosValidos(r: Pick<ResultadoTerritorial, 'votos' | 'votosBlanco'>): number {
  return Object.values(r.votos).reduce((a, b) => a + b, 0) + r.votosBlanco;
}

/** Ordena candidatos de mayor a menor votación, con su porcentaje. */
export function conteo(
  candidatos: Candidato[],
  r: Pick<ResultadoTerritorial, 'votos' | 'votosBlanco'>,
): ConteoCandidato[] {
  const validos = votosValidos(r);
  return candidatos
    .map((candidato) => {
      const votos = r.votos[candidato.id] ?? 0;
      return { candidato, votos, porcentaje: validos > 0 ? (votos / validos) * 100 : 0 };
    })
    .sort((a, b) => b.votos - a.votos);
}

/** Total nacional de una vuelta, ya ordenado. */
export function resultadoNacional(vuelta: Vuelta): ConteoCandidato[] {
  return conteo(vuelta.candidatos, sumarTerritorios(vuelta.departamentos));
}

/** Candidato con más votos en un territorio (o undefined si no hay votos). */
export function ganador(candidatos: Candidato[], r: ResultadoTerritorial): ConteoCandidato | undefined {
  const [primero] = conteo(candidatos, r);
  return primero && primero.votos > 0 ? primero : undefined;
}

export const formatoNumero = new Intl.NumberFormat('es-CO');
export const formatoPorcentaje = (n: number) => `${n.toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`;
export const formatoFecha = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'UTC' });
