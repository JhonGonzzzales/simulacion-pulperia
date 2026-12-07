// Compara los escenarios (AS-IS y alternativas TO-BE) con el mismo plano, las
// mismas canastas y las mismas semillas. Se ejecuta con:
//   node scripts/comparar.js
//
// Guarda:
//   docs/resultados.csv -> una fila por replica y escenario
//   docs/visitas.csv    -> visitas por estante en cada escenario
//   docs/pagos.csv      -> pagos por nodo en cada escenario

import { writeFileSync, mkdirSync } from 'node:fs';
import { correrReplicas, resumirReplicas } from '../src/sim/simulacion.js';
import { NUM_REPLICAS, SEMILLA_BASE } from '../src/sim/config.js';
import { cargarBase, cargarEscenario, ESCENARIOS } from './lib/escenarios.js';

const { plano, canastas, grafo } = cargarBase();

// Solo cambia el archivo de asignacion: el resto es identico.
const resultados = ESCENARIOS.map((e) => {
  const escenario = cargarEscenario(plano, e.archivo);
  const replicas = correrReplicas(canastas, escenario, grafo);
  return {
    nombre: e.nombre,
    escenario,
    resumen: resumirReplicas(replicas, escenario),
  };
});

console.log(
  `Replicas: ${NUM_REPLICAS} | Compras por replica: ${canastas.length} | Semilla base: ${SEMILLA_BASE}`
);
console.log('');
console.log(
  'Escenario | Compra (m) | Salida (m) | Total (m) | Desv. | Tiempo (s) | Desv. | Mejora dist. | Mejora tiempo'
);
console.log(
  '----------+------------+------------+-----------+-------+------------+-------+--------------+--------------'
);

const base = resultados[0].resumen;

for (const r of resultados) {
  const s = r.resumen;
  const mejoraDistancia =
    ((base.distanciaPromedio - s.distanciaPromedio) / base.distanciaPromedio) *
    100;
  const mejoraTiempo =
    ((base.tiempoPromedio - s.tiempoPromedio) / base.tiempoPromedio) * 100;

  const nombre = r.nombre.padEnd(9);
  const compra = s.compraPromedio.toFixed(2).padStart(10);
  const salida = s.salidaPromedio.toFixed(2).padStart(10);
  const total = s.distanciaPromedio.toFixed(2).padStart(9);
  const totalDesv = s.distanciaDesviacion.toFixed(2).padStart(5);
  const tiempo = s.tiempoPromedio.toFixed(2).padStart(10);
  const tiempoDesv = s.tiempoDesviacion.toFixed(2).padStart(5);
  const mejoraD = `${mejoraDistancia.toFixed(1)}%`.padStart(12);
  const mejoraT = `${mejoraTiempo.toFixed(1)}%`.padStart(12);

  console.log(
    `${nombre} |${compra} |${salida} |${total} |${totalDesv} |${tiempo} |${tiempoDesv} |${mejoraD} |${mejoraT}`
  );
}

// Estantes y cajas del escenario con menor distancia total.
const mejor = resultados.reduce((a, b) =>
  b.resumen.distanciaPromedio < a.resumen.distanciaPromedio ? b : a
);

console.log('');
console.log(`Estantes mas visitados en ${mejor.nombre}:`);
for (const v of mejor.resumen.visitas.slice(0, 4)) {
  console.log(
    `  ${v.estante.padEnd(5)} ${v.categorias.join(' + ').padEnd(28)} ${v.porcentaje.toFixed(1)}% de las compras`
  );
}
console.log('');
console.log(
  `Promedio por compra en ${mejor.nombre}: ${mejor.resumen.paradasPromedio.toFixed(2)} estantes y ${mejor.resumen.categoriasPromedio.toFixed(2)} categorias`
);

console.log('');
console.log(`Pagos en ${mejor.nombre}:`);
for (const p of mejor.resumen.pagos) {
  console.log(
    `  ${p.nodo.padEnd(5)} ${p.porcentaje.toFixed(1)}% de las compras`
  );
}

// Archivos para el informe y para el analisis en Python.
mkdirSync('docs', { recursive: true });

const filas = [
  'escenario,replica,distancia_compra_m,distancia_salida_m,distancia_total_m,tiempo_s',
];
for (const r of resultados) {
  r.resumen.distanciasPorReplica.forEach((total, i) => {
    filas.push(
      [
        r.nombre,
        i + 1,
        r.resumen.distanciasCompraPorReplica[i].toFixed(4),
        r.resumen.distanciasSalidaPorReplica[i].toFixed(4),
        total.toFixed(4),
        r.resumen.tiemposPorReplica[i].toFixed(4),
      ].join(',')
    );
  });
}
writeFileSync('docs/resultados.csv', filas.join('\n') + '\n', 'utf8');

const filasVisitas = ['escenario,estante,categorias,veces,porcentaje'];
for (const r of resultados) {
  for (const v of r.resumen.visitas) {
    filasVisitas.push(
      [
        r.nombre,
        v.estante,
        v.categorias.join(';'),
        v.veces,
        v.porcentaje.toFixed(4),
      ].join(',')
    );
  }
}
writeFileSync('docs/visitas.csv', filasVisitas.join('\n') + '\n', 'utf8');

const filasCategorias = ['escenario,categoria,veces,porcentaje'];
for (const r of resultados) {
  for (const v of r.resumen.visitasCategoria) {
    filasCategorias.push(
      [r.nombre, v.categoria, v.veces, v.porcentaje.toFixed(4)].join(',')
    );
  }
}
writeFileSync(
  'docs/visitas_categoria.csv',
  filasCategorias.join('\n') + '\n',
  'utf8'
);

const filasPagos = ['escenario,nodo,veces,porcentaje'];
for (const r of resultados) {
  for (const p of r.resumen.pagos) {
    filasPagos.push(
      [r.nombre, p.nodo, p.veces, p.porcentaje.toFixed(4)].join(',')
    );
  }
}
writeFileSync('docs/pagos.csv', filasPagos.join('\n') + '\n', 'utf8');

console.log('');
console.log('Resultados guardados en docs/resultados.csv, docs/visitas.csv, docs/visitas_categoria.csv y docs/pagos.csv');
