import { NUM_REPLICAS, SEMILLA_BASE } from './config.js';
import { calcularRecorrido } from './recorrido.js';
import { crearRng, elegirAlAzar } from './rng.js';

// Corre varias replicas del experimento.
//
// Una replica representa un "dia" de compras: se eligen al azar tantas
// canastas como ventas tenga el archivo (con repeticion) y se calcula el
// recorrido de cada una. Cada replica usa una semilla distinta, asi que los
// dias no son identicos.
//
// Devuelve: [{ semilla, compras: [ { orden, distancia, tiempo }, ... ] }, ...]
export function correrReplicas(canastas, zonas, opciones = {}) {
  const numReplicas = opciones.numReplicas ?? NUM_REPLICAS;
  const semillaBase = opciones.semillaBase ?? SEMILLA_BASE;
  const comprasPorReplica = opciones.comprasPorReplica ?? canastas.length;

  const replicas = [];

  for (let i = 0; i < numReplicas; i++) {
    const semilla = semillaBase + i;
    const rng = crearRng(semilla);
    const compras = [];

    for (let j = 0; j < comprasPorReplica; j++) {
      const canasta = elegirAlAzar(rng, canastas);
      compras.push(calcularRecorrido(canasta, zonas));
    }

    replicas.push({ semilla, compras });
  }

  return replicas;
}
