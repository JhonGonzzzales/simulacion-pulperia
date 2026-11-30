// Muestra por terminal el recorrido de UNA canasta de ejemplo.
// Se ejecuta con:  node scripts/recorrido_ejemplo.js
//
// Lee el layout AS-IS y la primera canasta de data/canastas.csv.

import { readFileSync } from 'node:fs';
import { calcularRecorrido } from '../src/sim/recorrido.js';
import { parsearCanastas } from '../src/sim/canastas.js';

const layout = JSON.parse(readFileSync('data/layout_asis.json', 'utf8'));
const canastas = parsearCanastas(readFileSync('data/canastas.csv', 'utf8'));

const canasta = canastas[0];
const r = calcularRecorrido(canasta, layout.zonas);

const nombreDe = (id) => layout.zonas.find((z) => z.id === id).nombre;

console.log('Canasta:', canasta.map(nombreDe).join(', '));
console.log('Ruta:', ['Entrada', ...r.orden.map(nombreDe), 'Caja', 'Salida'].join(' -> '));
console.log('Distancia:', r.distancia.toFixed(2), 'm');
console.log('Tiempo:', r.tiempo.toFixed(2), 's');
