import test from 'node:test';
import assert from 'node:assert/strict';
import { promedio, desviacionEstandar } from '../src/sim/metricas.js';
import { correrReplicas } from '../src/sim/replicas.js';

function casiIgual(obtenido, esperado) {
  assert.ok(
    Math.abs(obtenido - esperado) < 1e-9,
    `se esperaba ${esperado} y se obtuvo ${obtenido}`
  );
}

test('promedio de [2, 4, 6] es 4', () => {
  // A mano: (2 + 4 + 6) / 3 = 12 / 3 = 4
  assert.equal(promedio([2, 4, 6]), 4);
});

test('promedio de una lista vacia es 0', () => {
  assert.equal(promedio([]), 0);
});

test('desviacion estandar muestral de [2, 4, 6] es 2', () => {
  // A mano: media = 4
  //   (2-4)^2 = 4, (4-4)^2 = 0, (6-4)^2 = 4  ->  suma = 8
  //   varianza = 8 / (3 - 1) = 4
  //   desviacion = raiz(4) = 2
  casiIgual(desviacionEstandar([2, 4, 6]), 2);
});

test('si todos los valores son iguales, la desviacion es 0', () => {
  assert.equal(desviacionEstandar([5, 5, 5, 5]), 0);
});

test('con un solo valor no se puede calcular desviacion: devuelve 0', () => {
  assert.equal(desviacionEstandar([7]), 0);
});

test('la misma semilla produce exactamente los mismos resultados', () => {
  // Dos corridas con la misma semilla deben dar lo mismo; es lo que permite
  // repetir la tabla del informe.
  const canastas = [['a'], ['b'], ['a', 'b']];
  const zonas = [
    { id: 'a', parada: { x: 0, y: 3 } },
    { id: 'b', parada: { x: 5, y: 3 } },
  ];

  const primera = correrReplicas(canastas, zonas, { numReplicas: 3, semillaBase: 7 });
  const segunda = correrReplicas(canastas, zonas, { numReplicas: 3, semillaBase: 7 });

  const distancias = (replicas) =>
    replicas.map((r) => r.compras.map((c) => c.distancia));

  assert.deepEqual(distancias(primera), distancias(segunda));
});

test('semillas distintas producen replicas distintas', () => {
  const canastas = [['a'], ['b'], ['a', 'b'], ['b', 'a']];
  const zonas = [
    { id: 'a', parada: { x: 0, y: 3 } },
    { id: 'b', parada: { x: 5, y: 3 } },
  ];

  const replicas = correrReplicas(canastas, zonas, {
    numReplicas: 5,
    semillaBase: 1,
    comprasPorReplica: 20,
  });

  const ordenes = replicas.map((r) => JSON.stringify(r.compras.map((c) => c.orden)));
  const distintos = new Set(ordenes);
  assert.ok(distintos.size > 1, 'todas las replicas salieron iguales');
});
