import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  crearGrafo,
  dijkstra,
  caminoMasCorto,
  paradaDe,
  largoTramo,
} from '../src/sim/grafo.js';

// Plano real del local (6 x 12 m) con sus nodos y pasillos.
const plano = JSON.parse(
  readFileSync(new URL('../data/plano_asis.json', import.meta.url), 'utf8')
);
const grafo = crearGrafo(plano);

// Compara numeros con decimales: en JavaScript 1.8 + 1.7 no da exactamente 3.5.
function casiIgual(obtenido, esperado) {
  assert.ok(
    Math.abs(obtenido - esperado) < 1e-9,
    `se esperaba ${esperado} y se obtuvo ${obtenido}`
  );
}

test('ENT -> L3 son 3.50 m (caso obligatorio del plano)', () => {
  // A mano: 1.6 (ENT->B_E) + 0.6 + 0.7 + 0.6 = 3.5
  const r = caminoMasCorto(plano, 'ENT', paradaDe(plano, 'L3'));
  casiIgual(r.distancia, 3.5);
  assert.equal(r.camino[0], 'ENT');
  assert.equal(r.camino.at(-1), paradaDe(plano, 'L3'));
});

test('ENT -> B1 son 4.50 m (caso obligatorio del plano)', () => {
  // A mano: 1.6 + 0.6 + 1.7 + 0.6 = 4.5
  const r = caminoMasCorto(plano, 'ENT', paradaDe(plano, 'B1'));
  casiIgual(r.distancia, 4.5);
  assert.deepEqual(r.camino, ['ENT', 'B_E', 'P1', 'P2', 'N_B1']);
});

test('la distancia de ida y de vuelta es la misma', () => {
  const ida = caminoMasCorto(plano, 'ENT', 'N_B1');
  const vuelta = caminoMasCorto(plano, 'N_B1', 'ENT');
  casiIgual(vuelta.distancia, ida.distancia);
  assert.deepEqual([...vuelta.camino].reverse(), ida.camino);
});

test('todas las paradas del plano se alcanzan desde la entrada', () => {
  for (const estante of plano.estantes) {
    const { distancia } = dijkstra(grafo, 'ENT', estante.nodo_parada);
    assert.ok(
      Number.isFinite(distancia),
      `la parada de ${estante.id} (${estante.nodo_parada}) no se alcanza`
    );
  }
});

test('largo de un tramo: (0,0) a (3,4) son 5 m', () => {
  const planoMini = { nodos: { A: [0, 0], B: [3, 4] }, caminos: [['A', 'B']] };
  casiIgual(largoTramo(planoMini, 'A', 'B'), 5);
});

test('un nodo sin camino devuelve distancia infinita', () => {
  const planoMini = {
    nodos: { A: [0, 0], B: [1, 0], C: [9, 9] },
    caminos: [['A', 'B']],
  };
  const r = caminoMasCorto(planoMini, 'A', 'C');
  assert.equal(r.distancia, Infinity);
  assert.deepEqual(r.camino, []);
});

test('un nodo que no existe en el plano da error claro', () => {
  assert.throws(() => dijkstra(grafo, 'ENT', 'NO_EXISTE'), /NO_EXISTE/);
  assert.throws(() => paradaDe(plano, 'NO_EXISTE'), /NO_EXISTE/);
});
