import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearEscenario } from '../src/sim/escenario.js';
import { crearGrafo } from '../src/sim/grafo.js';
import { calcularRuta } from '../src/sim/ruta.js';
import { parsearCanastas } from '../src/sim/canastas.js';

// Plano inventado y chico para poder calcular a mano:
//
//   P2 (0,4)
//    |
//   ENT (0,0) --2-- N1 (0,2) --4-- N2 (4,2) --2-- P1 (4,0)
//
//   E1 se para en N1; E2 se para en N2.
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

const distribucion = {
  escenario: 'prueba',
  estantes: { E1: ['bebidas'], E2: ['snacks'] },
};

const escenario = crearEscenario(plano, distribucion);
const grafo = crearGrafo(plano);
const opciones = { velocidad: 1, tiempoPorCategoria: 12 };

test('va al estante pendiente mas cercano, paga en P1 y vuelve: 8 + 8 = 16 m', () => {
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
  assert.deepEqual(r.paradas.map((p) => p.cubiertas), [
    ['bebidas'],
    ['snacks'],
  ]);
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

test('un estante con varias categorias se visita una vez y cubre todas', () => {
  // E1 tiene bebidas y snacks. ENT -> N1 = 2; N1 -> P2 = 2.
  // compra = 4 m; salida = 4 m; total = 8 m; tiempo = 8 + 2 * 12 = 32 s
  const juntos = crearEscenario(plano, {
    estantes: { E1: ['bebidas', 'snacks'] },
  });
  const r = calcularRuta(['bebidas', 'snacks'], juntos, grafo, opciones);

  assert.equal(r.paradas.length, 1);
  assert.equal(r.paradas[0].estante, 'E1');
  assert.deepEqual(r.paradas[0].cubiertas, ['bebidas', 'snacks']);
  assert.deepEqual(r.orden, ['bebidas', 'snacks']);
  assert.equal(r.distanciaTotal, 8);
  assert.equal(r.tiempo, 32);
});

test('una categoria puede estar en varios estantes y se usa el mas cercano', () => {
  // bebidas esta en E1 (2 m) y en E2 (6 m). Va primero a E1 por bebidas; luego
  // a E2 por snacks. El resto es igual al primer test: 16 m y 40 s.
  const repartido = crearEscenario(plano, {
    estantes: { E1: ['bebidas'], E2: ['bebidas', 'snacks'] },
  });
  const r = calcularRuta(['bebidas', 'snacks'], repartido, grafo, opciones);

  assert.deepEqual(r.paradas.map((p) => p.estante), ['E1', 'E2']);
  assert.deepEqual(r.paradas[0].cubiertas, ['bebidas']);
  assert.deepEqual(r.paradas[1].cubiertas, ['snacks']);
  assert.deepEqual(r.orden, ['bebidas', 'snacks']);
  assert.equal(r.distanciaTotal, 16);
});

test('si una categoria no esta asignada, avisa con un error claro', () => {
  assert.throws(
    () => calcularRuta(['panaderia'], escenario, grafo, opciones),
    /no esta asignada/
  );
});

test('la distribucion no puede usar un estante inexistente', () => {
  assert.throws(
    () => crearEscenario(plano, { estantes: { NO_EXISTE: ['bebidas'] } }),
    /no existe en el plano/
  );
});

test('un estante debe tener al menos una categoria', () => {
  assert.throws(
    () => crearEscenario(plano, { estantes: { E1: [] } }),
    /al menos una categoria/
  );
});

test('una categoria no puede repetirse dentro del mismo estante', () => {
  assert.throws(
    () => crearEscenario(plano, { estantes: { E1: ['bebidas', 'bebidas'] } }),
    /repetida/
  );
});

test('la distribucion debe traer el objeto estantes', () => {
  assert.throws(() => crearEscenario(plano, {}), /objeto "estantes"/);
});

// Los tres archivos de distribucion deben cubrir las mismas categorias del
// modelo y producir rutas alcanzables para cada una. Son 11 categorias
// comerciales + "pan", que se separa solo para el recorrido porque tiene su
// punto de venta propio en la entrada (contablemente sigue siendo abarrotes).
const CATEGORIAS = [
  'pan',
  'abarrotes',
  'bebidas',
  'lacteos',
  'congelados',
  'golosinas',
  'snacks',
  'cuidado_personal',
  'limpieza',
  'hogar',
  'cigarrillos',
  'mascotas',
];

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
  test(`plano real + ${archivo}: las 12 categorias tienen ruta`, () => {
    const datos = JSON.parse(
      readFileSync(new URL(`../data/${archivo}`, import.meta.url), 'utf8')
    );
    const real = crearEscenario(planoReal, datos);

    assert.deepEqual([...real.categorias].sort(), [...CATEGORIAS].sort());

    for (const categoria of real.categorias) {
      const r = calcularRuta([categoria], real, grafoReal);
      assert.ok(Number.isFinite(r.distanciaTotal) && r.distanciaTotal > 0);
      assert.equal(r.camino[0], 'ENT');
      assert.equal(r.camino.at(-1), 'ENT');
      assert.equal(r.caminoCompra.at(-1), r.nodoPago);
    }
  });
}

test('todas las categorias de las canastas estan en la distribucion AS-IS', () => {
  const datos = JSON.parse(
    readFileSync(new URL('../data/asignacion_asis.json', import.meta.url), 'utf8')
  );
  const texto = readFileSync(
    new URL('../data/canastas.csv', import.meta.url),
    'utf8'
  );
  const real = crearEscenario(planoReal, datos);

  for (const canasta of parsearCanastas(texto)) {
    for (const categoria of canasta) {
      assert.ok(
        real.categorias.has(categoria),
        `la canasta usa "${categoria}", que no esta en la distribucion`
      );
    }
  }
});

test('la distribucion AS-IS conserva los estantes reales del levantamiento', () => {
  const datos = JSON.parse(
    readFileSync(new URL('../data/asignacion_asis.json', import.meta.url), 'utf8')
  );
  const real = crearEscenario(planoReal, datos);

  // Estantes confirmados por el autor en la ultima revision: L2 guarda
  // enlatados, sopas, cremas y bebidas en sachet o polvo (abarrotes); L4
  // snacks; L5 bebidas y cigarrillos.
  assert.deepEqual(real.paradas.get('L2').categorias, ['abarrotes']);
  assert.deepEqual(real.paradas.get('L4').categorias, ['snacks']);
  assert.deepEqual(real.paradas.get('L5').categorias, [
    'bebidas',
    'cigarrillos',
  ]);
  assert.deepEqual(real.paradas.get('L1').categorias, ['abarrotes']);
  // Congelados va con carnes y helados; T2 es un refri pequeno con lacteos.
  assert.ok(real.paradas.get('T2').categorias.includes('congelados'));
  assert.ok(real.paradas.get('T2').categorias.includes('lacteos'));
  assert.ok(real.paradas.get('CARNES').categorias.includes('congelados'));
  assert.ok(real.paradas.get('HELADOS').categorias.includes('congelados'));
  // Las mascotas estan en R1, no en T3 (confirmado por el autor).
  assert.deepEqual(real.paradas.get('T3').categorias, ['abarrotes']);
  assert.ok(real.paradas.get('R1').categorias.includes('mascotas'));
  // El pan casero se contabiliza en abarrotes, pero el recorrido lo separa
  // porque tiene su punto de venta propio en la entrada.
  assert.deepEqual(real.paradas.get('PAN').categorias, ['pan']);
  // Hogar queda en ELECTRO (antes B1).
  assert.deepEqual(real.paradas.get('ELECTRO').categorias, ['hogar']);
  // I5 era un solo estante con abarrotes y limpieza; el plano nuevo lo parte
  // en I5A (abarrotes) e I5B (limpieza).
  assert.deepEqual(real.paradas.get('I5A').categorias, ['abarrotes']);
  assert.deepEqual(real.paradas.get('I5B').categorias, ['limpieza']);
  // Una categoria en varios estantes: abarrotes ocupa 11 y bebidas 3.
  assert.equal(real.estantesPorCategoria.get('abarrotes').length, 11);
  assert.equal(real.estantesPorCategoria.get('bebidas').length, 3);
  // El pan tiene un solo punto de venta.
  assert.deepEqual(real.estantesPorCategoria.get('pan'), ['PAN']);
  // R5 fue confirmado como productos de cuidado personal: los 26 estantes del
  // plano tienen categoria y cuidado_personal ocupa 3 estantes.
  assert.deepEqual(real.paradas.get('R5').categorias, ['cuidado_personal']);
  assert.equal(real.estantesPorCategoria.get('cuidado_personal').length, 3);
  assert.equal(real.paradas.size, planoReal.estantes.length);
});
