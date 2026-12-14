import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearEscenario } from '../src/sim/escenario.js';
import { crearGrafo } from '../src/sim/grafo.js';
import { calcularRuta } from '../src/sim/ruta.js';

// Las canastas de ejemplo del modo simple se comparan con la MISMA canasta en
// AS-IS y TO-BE A. Estos numeros son los que muestra la interfaz.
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
const toba = escenario('asignacion_tobe_a.json');

function casiIgual(obtenido, esperado) {
  assert.ok(
    Math.abs(obtenido - esperado) < 0.005,
    `se esperaba ${esperado} y se obtuvo ${obtenido}`
  );
}

test('ejemplo despensa, aseo y pan: 29.92 m en AS-IS y 23.40 m en TO-BE A', () => {
  const canasta = ['pan', 'abarrotes', 'cuidado_personal'];
  const a = calcularRuta(canasta, asis, grafo);
  const b = calcularRuta(canasta, toba, grafo);

  casiIgual(a.distanciaTotal, 29.92);
  casiIgual(a.tiempo, 65.92);
  casiIgual(b.distanciaTotal, 23.4);
  casiIgual(b.tiempo, 59.4);
  casiIgual(a.distanciaTotal - b.distanciaTotal, 6.52);
  casiIgual(a.tiempo - b.tiempo, 6.52);
});

test('ejemplo despensa, limpieza y aseo: 31.68 m en AS-IS y 23.07 m en TO-BE A', () => {
  const canasta = ['abarrotes', 'limpieza', 'cuidado_personal'];
  const a = calcularRuta(canasta, asis, grafo);
  const b = calcularRuta(canasta, toba, grafo);

  casiIgual(a.distanciaTotal, 31.68);
  casiIgual(a.tiempo, 67.68);
  casiIgual(b.distanciaTotal, 23.07);
  casiIgual(b.tiempo, 59.07);
  casiIgual(a.distanciaTotal - b.distanciaTotal, 8.61);
  casiIgual(a.tiempo - b.tiempo, 8.61);
});
