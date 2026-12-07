// Carga compartida por los scripts de terminal.
// Los tres escenarios comparten el mismo plano y las mismas canastas; solo
// cambia el archivo de asignacion de categorias.

import { readFileSync } from 'node:fs';
import { crearEscenario } from '../../src/sim/escenario.js';
import { crearGrafo } from '../../src/sim/grafo.js';
import { parsearCanastas } from '../../src/sim/canastas.js';

export const ESCENARIOS = [
  { nombre: 'AS-IS', archivo: 'data/asignacion_asis.json' },
  { nombre: 'TO-BE A', archivo: 'data/asignacion_tobe_a.json' },
  { nombre: 'TO-BE B', archivo: 'data/asignacion_tobe_b.json' },
];

// Plano, canastas y grafo: todo lo que no cambia entre escenarios.
export function cargarBase() {
  const plano = JSON.parse(readFileSync('data/plano_asis.json', 'utf8'));
  const canastas = parsearCanastas(readFileSync('data/canastas.csv', 'utf8'));
  return { plano, canastas, grafo: crearGrafo(plano) };
}

export function cargarEscenario(plano, archivo) {
  const asignacion = JSON.parse(readFileSync(archivo, 'utf8'));
  return crearEscenario(plano, asignacion);
}
