import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearEscenario } from '../src/sim/escenario.js';
import { crearGrafo } from '../src/sim/grafo.js';
import { calcularRuta } from '../src/sim/ruta.js';

// Las canastas de ejemplo del modo simple se comparan con la MISMA canasta en
// AS-IS y TO-BE B (la mejor propuesta con las ventas reales). Estos numeros
// son los que muestra la interfaz.
const plano = JSON.parse(
  readFileSync(new URL('../data/plano_asis.json', import.meta.url), 'utf8')
);
const grafo = crearGrafo(plano);

function escenario(archivo) {
  return crearEscenario(
    plano,
    JSON.parse(
      readFileSync(new URL(`../data/${archivo}`, import.meta.url), 'utf8')
    )
  );
}

const asis = escenario('asignacion_asis.json');
const tobb = escenario('asignacion_tobe_b.json');

function casiIgual(obtenido, esperado) {
  assert.ok(
    Math.abs(obtenido - esperado) < 0.005,
    `se esperaba ${esperado} y se obtuvo ${obtenido}`
  );
}

test('ejemplo despensa, aseo y pan: 29.92 m en AS-IS y 25.08 m en TO-BE B', () => {
  const canasta = ['pan', 'abarrotes', 'cuidado_personal'];
  const a = calcularRuta(canasta, asis, grafo);
  const b = calcularRuta(canasta, tobb, grafo);

  casiIgual(a.distanciaTotal, 29.92);
  casiIgual(a.tiempo, 65.92);
  casiIgual(b.distanciaTotal, 25.08);
  casiIgual(b.tiempo, 61.08);
  casiIgual(a.distanciaTotal - b.distanciaTotal, 4.84);
  casiIgual(a.tiempo - b.tiempo, 4.84);
});

test('ejemplo despensa, limpieza y aseo: 27.41 m en AS-IS y 24.40 m en TO-BE B', () => {
  const canasta = ['abarrotes', 'limpieza', 'cuidado_personal'];
  const a = calcularRuta(canasta, asis, grafo);
  const b = calcularRuta(canasta, tobb, grafo);

  casiIgual(a.distanciaTotal, 27.41);
  casiIgual(a.tiempo, 63.41);
  casiIgual(b.distanciaTotal, 24.4);
  casiIgual(b.tiempo, 60.4);
  casiIgual(a.distanciaTotal - b.distanciaTotal, 3.01);
  casiIgual(a.tiempo - b.tiempo, 3.01);
});
