// Compara los escenarios (AS-IS y alternativas TO-BE) con las mismas canastas
// y las mismas semillas. Se ejecuta con:  node scripts/comparar.js
//
// Guarda docs/resultados.csv con una fila por replica y escenario.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { correrReplicas } from '../src/sim/replicas.js';
import { resumirReplicas } from '../src/sim/metricas.js';
import { parsearCanastas } from '../src/sim/canastas.js';
import { NUM_REPLICAS, SEMILLA_BASE } from '../src/sim/config.js';

// Solo cambia el archivo de layout: el codigo de simulacion es el mismo.
const ESCENARIOS = [
  { nombre: 'AS-IS', archivo: 'data/layout_asis.json' },
  { nombre: 'TO-BE 1', archivo: 'data/layout_toba.json' },
  { nombre: 'TO-BE 2', archivo: 'data/layout_tob2.json' },
];

const canastas = parsearCanastas(readFileSync('data/canastas.csv', 'utf8'));

const resultados = [];
for (const escenario of ESCENARIOS) {
  const layout = JSON.parse(readFileSync(escenario.archivo, 'utf8'));
  const replicas = correrReplicas(canastas, layout.zonas);
  const resumen = resumirReplicas(replicas, layout.zonas);
  resultados.push({ ...escenario, resumen });
}

// Tabla comparativa en la terminal.
console.log(
  `Replicas: ${NUM_REPLICAS} | Compras por replica: ${canastas.length} | Semilla base: ${SEMILLA_BASE}`
);
console.log('');
console.log(
  'Escenario | Dist. prom (m) | Desv. est. | Tiempo prom (s) | Desv. est. | Mejora dist. | Mejora tiempo'
);
console.log(
  '----------+----------------+------------+-----------------+------------+--------------+--------------'
);

const base = resultados[0].resumen;

for (const r of resultados) {
  const s = r.resumen;
  const mejoraDistancia = ((base.distanciaPromedio - s.distanciaPromedio) / base.distanciaPromedio) * 100;
  const mejoraTiempo = ((base.tiempoPromedio - s.tiempoPromedio) / base.tiempoPromedio) * 100;

  const nombre = r.nombre.padEnd(9);
  const dist = s.distanciaPromedio.toFixed(2).padStart(14);
  const distDesv = s.distanciaDesviacion.toFixed(2).padStart(10);
  const tiempo = s.tiempoPromedio.toFixed(2).padStart(15);
  const tiempoDesv = s.tiempoDesviacion.toFixed(2).padStart(10);
  const mejoraD = `${mejoraDistancia.toFixed(1)}%`.padStart(12);
  const mejoraT = `${mejoraTiempo.toFixed(1)}%`.padStart(12);

  console.log(`${nombre} |${dist} |${distDesv} |${tiempo} |${tiempoDesv} |${mejoraD} |${mejoraT}`);
}

// Visitas por zona del escenario con menor distancia.
const mejor = resultados.reduce((a, b) =>
  b.resumen.distanciaPromedio < a.resumen.distanciaPromedio ? b : a
);
console.log('');
console.log(`Zonas mas visitadas en ${mejor.nombre}:`);
const visitas = [...mejor.resumen.visitas].sort((a, b) => b.veces - a.veces).slice(0, 4);
for (const v of visitas) {
  console.log(`  ${v.nombre.padEnd(18)} ${v.porcentaje.toFixed(1)}% de las compras`);
}

// Archivo para el informe y para el analisis en Python.
mkdirSync('docs', { recursive: true });
const filas = ['escenario,replica,distancia_promedio_m,tiempo_promedio_s'];
for (const r of resultados) {
  r.resumen.distanciasPorReplica.forEach((distancia, i) => {
    filas.push(
      `${r.nombre},${i + 1},${distancia.toFixed(4)},${r.resumen.tiemposPorReplica[i].toFixed(4)}`
    );
  });
}
writeFileSync('docs/resultados.csv', filas.join('\n') + '\n', 'utf8');

console.log('');
console.log('Resultados guardados en docs/resultados.csv');
