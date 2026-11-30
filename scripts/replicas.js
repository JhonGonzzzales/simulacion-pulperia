// Corre las replicas del layout AS-IS y muestra las metricas en la terminal.
// Se ejecuta con:  node scripts/replicas.js
//
// Tambien guarda la tabla por replica en docs/resultados_asis.csv

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { correrReplicas } from '../src/sim/replicas.js';
import { resumirReplicas } from '../src/sim/metricas.js';
import { parsearCanastas } from '../src/sim/canastas.js';
import { NUM_REPLICAS, SEMILLA_BASE } from '../src/sim/config.js';

const layout = JSON.parse(readFileSync('data/layout_asis.json', 'utf8'));
const canastas = parsearCanastas(readFileSync('data/canastas.csv', 'utf8'));

const replicas = correrReplicas(canastas, layout.zonas);
const resumen = resumirReplicas(replicas, layout.zonas);

console.log(`Escenario: ${layout.nombre}`);
console.log(
  `Replicas: ${NUM_REPLICAS} | Compras por replica: ${canastas.length} | Semilla base: ${SEMILLA_BASE}`
);
console.log('');

// Tabla por replica.
console.log('Replica | Distancia prom. (m) | Tiempo prom. (s)');
console.log('--------+---------------------+-----------------');
resumen.distanciasPorReplica.forEach((distancia, i) => {
  const numero = String(i + 1).padStart(7);
  const d = distancia.toFixed(2).padStart(19);
  const t = resumen.tiemposPorReplica[i].toFixed(2).padStart(15);
  console.log(`${numero} |${d} |${t}`);
});
console.log('');

// Resumen.
console.log('RESUMEN');
console.log(
  `  Distancia promedio por compra: ${resumen.distanciaPromedio.toFixed(2)} m` +
    `  (desv. est. entre replicas: ${resumen.distanciaDesviacion.toFixed(2)} m)`
);
console.log(
  `  Tiempo promedio por compra:    ${resumen.tiempoPromedio.toFixed(2)} s` +
    `  (desv. est. entre replicas: ${resumen.tiempoDesviacion.toFixed(2)} s)`
);
console.log(`  Compras simuladas en total:    ${resumen.totalCompras}`);
console.log('');

// Visitas por zona.
console.log('VISITAS POR ZONA (sobre el total de compras)');
const visitasOrdenadas = [...resumen.visitas].sort((a, b) => b.veces - a.veces);
for (const v of visitasOrdenadas) {
  const nombre = v.nombre.padEnd(18);
  const veces = String(v.veces).padStart(6);
  console.log(
    `  ${nombre} ${veces} veces  (${v.porcentaje.toFixed(1)}% de las compras)`
  );
}

// Evidencia para el informe: una fila por replica.
mkdirSync('docs', { recursive: true });
const filas = ['replica,distancia_promedio_m,tiempo_promedio_s'];
resumen.distanciasPorReplica.forEach((distancia, i) => {
  filas.push(
    `${i + 1},${distancia.toFixed(4)},${resumen.tiemposPorReplica[i].toFixed(4)}`
  );
});
writeFileSync('docs/resultados_asis.csv', filas.join('\n') + '\n', 'utf8');
console.log('');
console.log('Tabla guardada en docs/resultados_asis.csv');
