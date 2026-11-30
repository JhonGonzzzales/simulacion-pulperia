import test from 'node:test';
import assert from 'node:assert/strict';
import { distanciaManhattan, distanciaTotal } from '../src/sim/distancia.js';

// Compara numeros con decimales: en JavaScript 1.8 + 4.9 no da exactamente 6.7.
function casiIgual(obtenido, esperado) {
  assert.ok(
    Math.abs(obtenido - esperado) < 1e-9,
    `se esperaba ${esperado} y se obtuvo ${obtenido}`
  );
}

test('distancia Manhattan: de (0,0) a (3,4) son 7 metros', () => {
  // A mano: |0-3| + |0-4| = 3 + 4 = 7
  assert.equal(distanciaManhattan({ x: 0, y: 0 }, { x: 3, y: 4 }), 7);
});

test('distancia Manhattan: de un punto a si mismo es 0', () => {
  assert.equal(distanciaManhattan({ x: 2, y: 5 }, { x: 2, y: 5 }), 0);
});

test('distancia Manhattan: entrada (4,0) a la parada de bebidas (2.2,4.9)', () => {
  // A mano: |4 - 2.2| + |0 - 4.9| = 1.8 + 4.9 = 6.7 metros
  casiIgual(distanciaManhattan({ x: 4, y: 0 }, { x: 2.2, y: 4.9 }), 6.7);
});

test('distancia Manhattan no depende del orden de los puntos', () => {
  const a = { x: 1, y: 1 };
  const b = { x: 4, y: 6 };
  assert.equal(distanciaManhattan(a, b), distanciaManhattan(b, a));
});

test('distancia total de una lista de puntos suma los tramos', () => {
  // (0,0) -> (0,3) -> (4,3) -> (4,0)
  // A mano: 3 + 4 + 3 = 10 metros
  const puntos = [
    { x: 0, y: 0 },
    { x: 0, y: 3 },
    { x: 4, y: 3 },
    { x: 4, y: 0 },
  ];
  assert.equal(distanciaTotal(puntos), 10);
});

test('distancia total de un solo punto es 0', () => {
  assert.equal(distanciaTotal([{ x: 2, y: 2 }]), 0);
});
