// Muestra por terminal la ruta de UNA canasta de ejemplo (AS-IS).
// Se ejecuta con:  node scripts/recorrido_ejemplo.js
//
// Lee el plano, la asignacion AS-IS y la primera canasta de data/canastas.csv.

import { calcularRuta } from '../src/sim/ruta.js';
import { cargarBase, cargarEscenario } from './lib/escenarios.js';

const { plano, canastas, grafo } = cargarBase();
const escenario = cargarEscenario(plano, 'data/asignacion_asis.json');

const canasta = canastas[0];
const r = calcularRuta(canasta, escenario, grafo);

const paradas = r.paradas.map(
  (p) => `${p.nodo} (${p.cubiertas.join(' + ')})`
);

console.log('Canasta:', canasta.join(', '));
console.log(
  'Ruta:',
  ['ENT', ...paradas, `${r.nodoPago} (pago)`, 'ENT'].join(' -> ')
);
console.log(
  'Paradas:',
  r.paradas.length,
  '| Categorias cubiertas:',
  r.orden.length
);
console.log(
  'Compra:',
  r.distanciaCompra.toFixed(2),
  'm | Salida:',
  r.distanciaSalida.toFixed(2),
  'm | Total:',
  r.distanciaTotal.toFixed(2),
  'm'
);
console.log('Tiempo:', r.tiempo.toFixed(2), 's');
