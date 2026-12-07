// Corre las replicas del escenario AS-IS y muestra las metricas en la terminal.
// Se ejecuta con:  node scripts/replicas.js
//
// Tambien guarda la tabla por replica en docs/resultados_asis.csv

import { writeFileSync, mkdirSync } from 'node:fs';
import { correrReplicas, resumirReplicas } from '../src/sim/simulacion.js';
import { NUM_REPLICAS, SEMILLA_BASE } from '../src/sim/config.js';
import { cargarBase, cargarEscenario } from './lib/escenarios.js';

const { plano, canastas, grafo } = cargarBase();
const escenario = cargarEscenario(plano, 'data/asignacion_asis.json');

const replicas = correrReplicas(canastas, escenario, grafo);
const resumen = resumirReplicas(replicas, escenario);

console.log(`Escenario: ${escenario.nombre}`);
console.log(
  `Replicas: ${NUM_REPLICAS} | Compras por replica: ${canastas.length} | Semilla base: ${SEMILLA_BASE}`
);
console.log('');

// Tabla por replica: compra, salida y total, porque significan cosas distintas.
console.log('Replica | Compra (m) | Salida (m) | Total (m) | Tiempo (s)');
console.log('--------+------------+------------+-----------+-----------');
resumen.distanciasPorReplica.forEach((total, i) => {
  const numero = String(i + 1).padStart(7);
  const compra = resumen.distanciasCompraPorReplica[i].toFixed(2).padStart(10);
  const salida = resumen.distanciasSalidaPorReplica[i].toFixed(2).padStart(10);
  const dist = total.toFixed(2).padStart(9);
  const tiempo = resumen.tiemposPorReplica[i].toFixed(2).padStart(9);
  console.log(`${numero} |${compra} |${salida} |${dist} |${tiempo}`);
});
console.log('');

// Resumen.
console.log('RESUMEN');
console.log(
  `  Distancia total promedio:  ${resumen.distanciaPromedio.toFixed(2)} m` +
    `  (desv. est.: ${resumen.distanciaDesviacion.toFixed(2)} m)`
);
console.log(
  `  Compra / salida promedio:  ${resumen.compraPromedio.toFixed(2)} m / ${resumen.salidaPromedio.toFixed(2)} m`
);
console.log(
  `  Tiempo promedio:           ${resumen.tiempoPromedio.toFixed(2)} s` +
    `  (desv. est.: ${resumen.tiempoDesviacion.toFixed(2)} s)`
);
console.log(`  Compras simuladas:         ${resumen.totalCompras}`);
console.log('');

// Visitas por estante (no por categoria: un estante puede tener varias).
console.log('VISITAS POR ESTANTE (sobre el total de compras)');
for (const v of resumen.visitas) {
  console.log(
    `  ${v.estante.padEnd(5)} ${v.categorias.join(' + ').padEnd(28)} ${String(v.veces).padStart(5)} veces  (${v.porcentaje.toFixed(1)}%)`
  );
}
console.log('');
console.log(
  `  Promedio por compra: ${resumen.paradasPromedio.toFixed(2)} estantes y ${resumen.categoriasPromedio.toFixed(2)} categorias`
);
console.log('');

// Pagos por nodo.
console.log('PAGOS POR NODO');
for (const p of resumen.pagos) {
  console.log(
    `  ${p.nodo.padEnd(5)} ${String(p.veces).padStart(5)} compras  (${p.porcentaje.toFixed(1)}%)`
  );
}

// Evidencia para el informe: una fila por replica.
mkdirSync('docs', { recursive: true });
const filas = [
  'replica,distancia_compra_m,distancia_salida_m,distancia_total_m,tiempo_s',
];
resumen.distanciasPorReplica.forEach((total, i) => {
  filas.push(
    [
      i + 1,
      resumen.distanciasCompraPorReplica[i].toFixed(4),
      resumen.distanciasSalidaPorReplica[i].toFixed(4),
      total.toFixed(4),
      resumen.tiemposPorReplica[i].toFixed(4),
    ].join(',')
  );
});
writeFileSync('docs/resultados_asis.csv', filas.join('\n') + '\n', 'utf8');
console.log('');
console.log('Tabla guardada en docs/resultados_asis.csv');
