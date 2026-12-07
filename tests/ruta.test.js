import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearEscenario } from '../src/sim/escenario.js';
import { crearGrafo } from '../src/sim/grafo.js';
import { calcularRuta } from '../src/sim/ruta.js';

// Plano inventado y chico para poder calcular a mano:
//
//   P2 (0,4)
//    |
//   ENT (0,0) --2-- N1 (0,2) --4-- N2 (4,2) --2-- P1 (4,0)
//
//   E1 (bebidas) se para en N1; E2 (snacks) se para en N2.
//   C1 paga en P1; C2 paga en P2.
const plano = {
  entrada: { nodo: 'ENT' },
  cajas: [
    { id: 'C1', nodos_pago: ['P1'] },
    { id: 'C2', nodos_pago: ['P2'] },
  ],
  estantes: [
    { id: 'E1', nodo_parada: 'N1' },
    { id: 'E2', nodo_parada: 'N2' },
  ],
  nodos: {
    ENT: [0, 0],
    N1: [0, 2],
    N2: [4, 2],
    P1: [4, 0],
    P2: [0, 4],
  },
  caminos: [
    ['ENT', 'N1', 'N2', 'P1'],
    ['N1', 'P2'],
  ],
};

const asignacion = {
  escenario: 'prueba',
  asignacion: { bebidas: 'E1', snacks: 'E2' },
};

const escenario = crearEscenario(plano, asignacion);
const grafo = crearGrafo(plano);
const opciones = { velocidad: 1, tiempoPorCategoria: 12 };

test('va a la parada mas cercana, paga en P1 y vuelve: 8 + 8 = 16 m', () => {
  // A mano:
  //   ENT -> N1 (bebidas) = 2   (snacks esta a 6, va primero bebidas)
  //   N1  -> N2 (snacks)  = 4
  //   N2  -> P1 (pago)    = 2   (P2 esta a 6)
  //   compra = 2 + 4 + 2 = 8 m
  //   P1  -> ENT          = 2 + 4 + 2 = 8 m
  //   total = 16 m; tiempo = 16 + 2 * 12 = 40 s
  const r = calcularRuta(['snacks', 'bebidas'], escenario, grafo, opciones);

  assert.deepEqual(r.orden, ['bebidas', 'snacks']);
  assert.deepEqual(r.paradas.map((p) => p.estante), ['E1', 'E2']);
  assert.equal(r.nodoPago, 'P1');
  assert.equal(r.distanciaCompra, 8);
  assert.equal(r.distanciaSalida, 8);
  assert.equal(r.distanciaTotal, 16);
  assert.equal(r.tiempo, 40);
});

test('camino completo y camino de compra siguen el grafo', () => {
  const r = calcularRuta(['snacks', 'bebidas'], escenario, grafo, opciones);

  assert.deepEqual(r.caminoCompra, ['ENT', 'N1', 'N2', 'P1']);
  assert.deepEqual(r.camino, ['ENT', 'N1', 'N2', 'P1', 'N2', 'N1', 'ENT']);
  // Las pausas caen en la parada de cada estante, no en el pago ni en la salida.
  assert.deepEqual(r.indicesParadas, [1, 2]);
  assert.deepEqual(
    r.indicesParadas.map((i) => r.camino[i]),
    ['N1', 'N2']
  );
});

test('el pago elegido es el nodo mas cercano a la ultima compra', () => {
  // Solo bebidas: termina en N1. P2 esta a 2 y P1 a 6.
  //   compra = 2 + 2 = 4 m; salida P2 -> ENT = 2 + 2 = 4 m
  //   total = 8 m; tiempo = 8 + 12 = 20 s
  const r = calcularRuta(['bebidas'], escenario, grafo, opciones);

  assert.equal(r.nodoPago, 'P2');
  assert.equal(r.distanciaCompra, 4);
  assert.equal(r.distanciaSalida, 4);
  assert.equal(r.distanciaTotal, 8);
  assert.equal(r.tiempo, 20);
});

test('canasta vacia: va directo al pago mas cercano y sale', () => {
  // ENT -> P2 = 2 + 2 = 4 m (P1 esta a 8); P2 -> ENT = 4 m
  // total = 8 m; tiempo = 8 + 0 categorias = 8 s
  const r = calcularRuta([], escenario, grafo, opciones);

  assert.deepEqual(r.orden, []);
  assert.equal(r.nodoPago, 'P2');
  assert.equal(r.distanciaCompra, 4);
  assert.equal(r.distanciaTotal, 8);
  assert.equal(r.tiempo, 8);
});

test('una categoria repetida se visita una sola vez', () => {
  const r = calcularRuta(['bebidas', 'bebidas'], escenario, grafo, opciones);
  const una = calcularRuta(['bebidas'], escenario, grafo, opciones);

  assert.deepEqual(r.orden, ['bebidas']);
  assert.equal(r.distanciaTotal, una.distanciaTotal);
});

test('si una categoria no esta asignada, avisa con un error claro', () => {
  assert.throws(
    () => calcularRuta(['panaderia'], escenario, grafo, opciones),
    /no esta asignada/
  );
});

test('la asignacion no puede usar un estante inexistente', () => {
  assert.throws(
    () => crearEscenario(plano, { asignacion: { bebidas: 'NO_EXISTE' } }),
    /no existe en el plano/
  );
});

test('un estante no puede tener dos categorias', () => {
  assert.throws(
    () => crearEscenario(plano, { asignacion: { bebidas: 'E1', snacks: 'E1' } }),
    /mas de una categoria/
  );
});

// Los tres archivos de asignacion deben cubrir todas las categorias del plano
// y producir rutas alcanzables para cada una.
const planoReal = JSON.parse(
  readFileSync(new URL('../data/plano_asis.json', import.meta.url), 'utf8')
);
const grafoReal = crearGrafo(planoReal);
const archivos = [
  'asignacion_asis.json',
  'asignacion_tobe_a.json',
  'asignacion_tobe_b.json',
];

for (const archivo of archivos) {
  test(`plano real + ${archivo}: toda categoria tiene ruta`, () => {
    const datos = JSON.parse(
      readFileSync(new URL(`../data/${archivo}`, import.meta.url), 'utf8')
    );
    const real = crearEscenario(planoReal, datos);

    for (const categoria of real.paradas.keys()) {
      const r = calcularRuta([categoria], real, grafoReal);
      assert.ok(Number.isFinite(r.distanciaTotal) && r.distanciaTotal > 0);
      assert.equal(r.camino[0], 'ENT');
      assert.equal(r.camino.at(-1), 'ENT');
      assert.equal(r.caminoCompra.at(-1), r.nodoPago);
    }
  });
}
