// Replicas y resumen del modelo nuevo (plano con grafo).
//
// Una replica es un "dia" de compras: se eligen al azar tantas canastas como
// ventas tenga el archivo (con repeticion) y se calcula la ruta de cada una.
// Cada replica usa una semilla distinta. Es la misma idea que en la etapa 4,
// pero la ruta ahora se calcula sobre el grafo del plano.

import { NUM_REPLICAS, SEMILLA_BASE } from './config.js';
import { crearRng, elegirAlAzar } from './rng.js';
import { calcularRuta } from './ruta.js';
import { promedio, desviacionEstandar } from './metricas.js';

// Devuelve [{ semilla, compras: [resultado de calcularRuta, ...] }, ...]
export function correrReplicas(canastas, escenario, grafo, opciones = {}) {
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
      compras.push(calcularRuta(canasta, escenario, grafo));
    }

    replicas.push({ semilla, compras });
  }

  return replicas;
}

// Resume las replicas en los numeros que van al panel y al informe.
// Las visitas se cuentan por ESTANTE (no por categoria): asi el mismo informe
// sirve para cualquier asignacion, porque la categoria cambia de estante.
export function resumirReplicas(replicas, escenario) {
  const distanciasPorReplica = replicas.map((r) =>
    promedio(r.compras.map((c) => c.distanciaTotal))
  );
  const distanciasCompraPorReplica = replicas.map((r) =>
    promedio(r.compras.map((c) => c.distanciaCompra))
  );
  const distanciasSalidaPorReplica = replicas.map((r) =>
    promedio(r.compras.map((c) => c.distanciaSalida))
  );
  const tiemposPorReplica = replicas.map((r) =>
    promedio(r.compras.map((c) => c.tiempo))
  );

  const totalCompras = replicas.reduce(
    (total, r) => total + r.compras.length,
    0
  );

  // Visitas por estante: solo los estantes que tienen categoria asignada.
  const conteoEstantes = new Map();
  for (const parada of escenario.paradas.values()) {
    conteoEstantes.set(parada.estante, 0);
  }

  // Visitas por nodo de pago (P1, P1W, P2).
  const conteoPagos = new Map(escenario.nodosPago.map((nodo) => [nodo, 0]));

  for (const replica of replicas) {
    for (const compra of replica.compras) {
      for (const parada of compra.paradas) {
        conteoEstantes.set(
          parada.estante,
          (conteoEstantes.get(parada.estante) ?? 0) + 1
        );
      }
      conteoPagos.set(
        compra.nodoPago,
        (conteoPagos.get(compra.nodoPago) ?? 0) + 1
      );
    }
  }

  const visitas = [...conteoEstantes.entries()]
    .map(([estante, veces]) => {
      const parada = [...escenario.paradas.values()].find(
        (p) => p.estante === estante
      );
      return {
        estante,
        categoria: parada ? parada.categoria : null,
        veces,
        porcentaje: totalCompras === 0 ? 0 : (veces / totalCompras) * 100,
      };
    })
    .sort((a, b) => b.veces - a.veces);

  const pagos = [...conteoPagos.entries()].map(([nodo, veces]) => ({
    nodo,
    veces,
    porcentaje: totalCompras === 0 ? 0 : (veces / totalCompras) * 100,
  }));

  return {
    distanciaPromedio: promedio(distanciasPorReplica),
    distanciaDesviacion: desviacionEstandar(distanciasPorReplica),
    compraPromedio: promedio(distanciasCompraPorReplica),
    salidaPromedio: promedio(distanciasSalidaPorReplica),
    tiempoPromedio: promedio(tiemposPorReplica),
    tiempoDesviacion: desviacionEstandar(tiemposPorReplica),
    totalCompras,
    distanciasPorReplica,
    distanciasCompraPorReplica,
    distanciasSalidaPorReplica,
    tiemposPorReplica,
    visitas,
    pagos,
  };
}
