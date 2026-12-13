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

// Plano real del local (6 x 13.1 m, en forma de L) con sus nodos y pasillos.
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

test('ENT -> L3 son 9.70 m (caso del plano corregido)', () => {
  // A mano, por el pasillo izquierdo:
  // 0.35 (ENT->EV) + 0.55 (EV->E0) + 0.19 (E0->E1) + 1.49 (E1->E2)
  // + 0.92 (E2->E3) + 1.70 (E3->E4) + 0.76 (E4->E5) + 1.43 (E5->E6)
  // + 1.22 (E6->E7) + 1.09 (E7->E8) = 9.70
  const r = caminoMasCorto(plano, 'ENT', paradaDe(plano, 'L3'));
  casiIgual(r.distancia, 9.7);
  assert.equal(r.camino[0], 'ENT');
  assert.equal(r.camino.at(-1), paradaDe(plano, 'L3'));
});

test('ENT -> PAN son 1.43 m (caso del plano corregido)', () => {
  // A mano: 0.35 + 0.55 + 0.19 + 0.34 = 1.43. El pan esta en la entrada.
  const r = caminoMasCorto(plano, 'ENT', paradaDe(plano, 'PAN'));
  casiIgual(r.distancia, 1.43);
  assert.deepEqual(r.camino, ['ENT', 'EV', 'E0', 'E1', 'N_PAN']);
});

test('la distancia de ida y de vuelta es la misma', () => {
  const ida = caminoMasCorto(plano, 'ENT', 'N_TC3');
  const vuelta = caminoMasCorto(plano, 'N_TC3', 'ENT');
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
