// Genera una tabla de validación EXTERNA SIMULADA.
//
// ATENCIÓN: estas no son mediciones del local. Las distancias y los tiempos
// "observados" se generan a partir de la propia simulación con un ruido fijo,
// solo para probar el procedimiento y el formato de la tabla de la sección 3.4.
// No deben presentarse como validación real. La validación real necesita 10 a
// 15 recorridos medidos con cinta y cronómetro.
//
// Se ejecuta con:  npm run validacion-simulada

import { mkdirSync, writeFileSync } from 'node:fs';
import { calcularRuta } from '../src/sim/ruta.js';
import { cargarBase, cargarEscenario } from './lib/escenarios.js';

const { plano, canastas, grafo } = cargarBase();
const escenario = cargarEscenario(plano, 'data/asignacion_asis.json');

// Factores fijos para que la tabla sea reproducible. Simulan el error normal
// de una medición: algunas observaciones quedan por encima y otras por debajo.
const FACTORES_DISTANCIA = [
  1.03, 0.97, 1.05, 0.99, 1.02, 0.96, 1.04, 1.01, 0.98, 1.06, 1.0, 1.02,
];
const FACTORES_TIEMPO = [
  1.04, 0.98, 0.97, 1.03, 1.01, 1.05, 0.99, 1.02, 1.0, 0.96, 1.03, 1.01,
];

const filas = [];
const errores = [];

for (let i = 0; i < FACTORES_DISTANCIA.length; i++) {
  const canasta = canastas[i % canastas.length];
  const ruta = calcularRuta(canasta, escenario, grafo);

  const distanciaSimulada = ruta.distanciaTotal;
  const tiempoSimulado = ruta.tiempo;
  const distanciaObservada = distanciaSimulada * FACTORES_DISTANCIA[i];
  const tiempoObservado = tiempoSimulado * FACTORES_TIEMPO[i];
  const error = ((distanciaSimulada - distanciaObservada) / distanciaObservada) * 100;

  errores.push(Math.abs(error));
  filas.push({
    recorrido: i + 1,
    canasta: canasta.join(' + '),
    paradas: ruta.paradas.length,
    distanciaSimulada,
    distanciaObservada,
    tiempoSimulado,
    tiempoObservado,
    error,
  });
}

const errorPromedio = errores.reduce((a, b) => a + b, 0) / errores.length;
const numero = (valor, decimales = 2) => valor.toFixed(decimales).replace('.', ',');
// El CSV usa punto decimal para que las columnas no se partan con la coma.
const numeroCsv = (valor, decimales = 2) => valor.toFixed(decimales);

const lineas = [
  '# DATOS SIMULADOS: no son mediciones del local.',
  '# Las distancias y tiempos observados se generaron desde la simulacion con ruido fijo.',
  '# Solo sirven para probar el procedimiento de la seccion 3.4. Reemplazar por mediciones reales.',
  'recorrido,canasta,paradas,distancia_simulada_m,distancia_observada_simulada_m,tiempo_simulado_s,tiempo_observado_simulado_s,error_pct',
];

for (const fila of filas) {
  lineas.push(
    [
      fila.recorrido,
      `"${fila.canasta}"`,
      fila.paradas,
      numeroCsv(fila.distanciaSimulada),
      numeroCsv(fila.distanciaObservada),
      numeroCsv(fila.tiempoSimulado),
      numeroCsv(fila.tiempoObservado),
      numeroCsv(fila.error),
    ].join(',')
  );
}

mkdirSync('docs', { recursive: true });
writeFileSync('docs/validacion_simulada.csv', `${lineas.join('\n')}\n`, 'utf8');

console.log('Validacion SIMULADA (no son mediciones reales)');
console.log('Recorrido | Dist. sim. | Dist. obs. simulada | Error % | Tiempo sim. | Tiempo obs. sim.');
for (const fila of filas) {
  console.log(
    [
      String(fila.recorrido).padStart(9),
      numero(fila.distanciaSimulada).padStart(10),
      numero(fila.distanciaObservada).padStart(20),
      numero(fila.error).padStart(8),
      numero(fila.tiempoSimulado).padStart(11),
      numero(fila.tiempoObservado).padStart(17),
    ].join(' | ')
  );
}
console.log(`\nError absoluto promedio de distancia: ${numero(errorPromedio)} %`);
console.log('Archivo: docs/validacion_simulada.csv');
