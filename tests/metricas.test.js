import test from 'node:test';
import assert from 'node:assert/strict';
import { promedio, desviacionEstandar } from '../src/sim/metricas.js';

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
