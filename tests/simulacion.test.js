import test from 'node:test';
import assert from 'node:assert/strict';
import { crearEscenario } from '../src/sim/escenario.js';
import { crearGrafo } from '../src/sim/grafo.js';
import { correrReplicas, resumirReplicas } from '../src/sim/simulacion.js';

// Mismo plano chico que en ruta.test.js: numeros faciles de seguir.
const plano = {
  entrada: { nodo: 'ENT' },
  cajas: [{ id: 'C1', nodos_pago: ['P1'] }],
  estantes: [
    { id: 'E1', nodo_parada: 'N1' },
    { id: 'E2', nodo_parada: 'N2' },
  ],
  nodos: { ENT: [0, 0], N1: [0, 2], N2: [4, 2], P1: [4, 0] },
  caminos: [['ENT', 'N1', 'N2', 'P1']],
};

const escenario = crearEscenario(plano, {
  escenario: 'prueba',
  asignacion: { bebidas: 'E1', snacks: 'E2' },
});
const grafo = crearGrafo(plano);
const canastas = [['bebidas'], ['snacks'], ['bebidas', 'snacks']];

const opciones = { numReplicas: 4, comprasPorReplica: 5 };

test('la misma semilla produce exactamente las mismas replicas', () => {
  const a = correrReplicas(canastas, escenario, grafo, opciones);
  const b = correrReplicas(canastas, escenario, grafo, opciones);

  assert.deepEqual(
    a.map((r) => r.compras.map((c) => c.distanciaTotal)),
    b.map((r) => r.compras.map((c) => c.distanciaTotal))
  );
});

test('cada replica usa su semilla, empezando en la semilla base', () => {
  const replicas = correrReplicas(canastas, escenario, grafo, {
    ...opciones,
    semillaBase: 10,
  });

  assert.deepEqual(
    replicas.map((r) => r.semilla),
    [10, 11, 12, 13]
  );
});

test('semillas distintas producen replicas distintas', () => {
  const replicas = correrReplicas(canastas, escenario, grafo, {
    numReplicas: 5,
    comprasPorReplica: 20,
    semillaBase: 1,
  });

  const ordenes = replicas.map((r) =>
    JSON.stringify(r.compras.map((c) => c.orden))
  );
  assert.ok(new Set(ordenes).size > 1, 'todas las replicas salieron iguales');
});

test('el resumen cuenta una compra por fila y un pago por compra', () => {
  const replicas = correrReplicas(canastas, escenario, grafo, opciones);
  const resumen = resumirReplicas(replicas, escenario);

  assert.equal(resumen.totalCompras, 20);
  assert.equal(
    resumen.pagos.reduce((total, p) => total + p.veces, 0),
    resumen.totalCompras
  );
});

test('las visitas por estante suman las paradas de todas las compras', () => {
  const replicas = correrReplicas(canastas, escenario, grafo, opciones);
  const resumen = resumirReplicas(replicas, escenario);

  const esperadas = replicas.reduce(
    (total, r) =>
      total + r.compras.reduce((suma, c) => suma + c.paradas.length, 0),
    0
  );
  assert.equal(
    resumen.visitas.reduce((total, v) => total + v.veces, 0),
    esperadas
  );
  // Solo se listan los estantes con categoria asignada.
  assert.equal(resumen.visitas.length, 2);
});

test('el promedio de las distancias por replica es la distancia promedio', () => {
  const replicas = correrReplicas(canastas, escenario, grafo, opciones);
  const resumen = resumirReplicas(replicas, escenario);

  const media =
    resumen.distanciasPorReplica.reduce((a, b) => a + b, 0) /
    resumen.distanciasPorReplica.length;
  assert.ok(Math.abs(media - resumen.distanciaPromedio) < 1e-9);
});
