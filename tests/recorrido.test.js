import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularRecorrido } from '../src/sim/recorrido.js';

// Layout inventado y pequeño, solo para el test: así los numeros se pueden
// calcular a mano con papel y lapiz.
//
//   entrada (0,0)      caja (5,0)      salida (0,0)
//   zona c (0,2)       zona a (0,5)    zona b (10,0)
const zonas = [
  { id: 'a', parada: { x: 0, y: 5 } },
  { id: 'b', parada: { x: 10, y: 0 } },
  { id: 'c', parada: { x: 0, y: 2 } },
];

const opciones = {
  puntosFijos: {
    entrada: { x: 0, y: 0 },
    caja: { x: 5, y: 0 },
    salida: { x: 0, y: 0 },
  },
  velocidad: 1, // 1 m/s para que la distancia y el tiempo coincidan
  tiempoPorCategoria: 12, // 12 s por categoria
};

test('canasta [a, b]: va primero a la mas cercana y termina en la caja', () => {
  // A mano:
  //   entrada (0,0) -> a (0,5)   = 5
  //   a (0,5)       -> b (10,0)  = 10 + 5 = 15
  //   b (10,0)      -> caja (5,0)= 5
  //   caja (5,0)    -> salida (0,0) = 5
  //   distancia = 5 + 15 + 5 + 5 = 30 m
  //   tiempo = 30 / 1 + 2 categorias * 12 s = 54 s
  const r = calcularRecorrido(['a', 'b'], zonas, opciones);

  assert.deepEqual(r.orden, ['a', 'b']);
  assert.equal(r.distancia, 30);
  assert.equal(r.tiempo, 54);
});

test('canasta [c, a]: el orden lo decide la distancia, no la lista', () => {
  // A mano:
  //   entrada -> c (0,2)        = 2   (c esta a 2 y a esta a 5)
  //   c (0,2) -> a (0,5)        = 3
  //   a (0,5) -> caja (5,0)     = 5 + 5 = 10
  //   caja    -> salida (0,0)   = 5
  //   distancia = 2 + 3 + 10 + 5 = 20 m
  //   tiempo = 20 + 2 * 12 = 44 s
  const r = calcularRecorrido(['c', 'a'], zonas, opciones);

  assert.deepEqual(r.orden, ['c', 'a']);
  assert.equal(r.distancia, 20);
  assert.equal(r.tiempo, 44);
});

test('canasta vacia: solo entrada, caja y salida', () => {
  // A mano: entrada -> caja = 5, caja -> salida = 5, total 10 m
  // tiempo = 10 + 0 categorias = 10 s
  const r = calcularRecorrido([], zonas, opciones);

  assert.deepEqual(r.orden, []);
  assert.equal(r.distancia, 10);
  assert.equal(r.tiempo, 10);
});

test('los puntos recorridos empiezan en la entrada y terminan en la salida', () => {
  const r = calcularRecorrido(['a', 'b'], zonas, opciones);

  assert.deepEqual(r.puntos[0], { x: 0, y: 0 });
  assert.deepEqual(r.puntos[r.puntos.length - 1], { x: 0, y: 0 });
  // entrada + 2 categorias + caja + salida = 5 puntos
  assert.equal(r.puntos.length, 5);
});

test('una categoria repetida en la canasta se visita una sola vez', () => {
  // A mano: entrada -> b (10,0) = 10, b -> caja = 5, caja -> salida = 5
  // distancia = 20 m, tiempo = 20 + 1 * 12 = 32 s
  const r = calcularRecorrido(['b', 'b'], zonas, opciones);

  assert.deepEqual(r.orden, ['b']);
  assert.equal(r.distancia, 20);
  assert.equal(r.tiempo, 32);
});

test('si la canasta tiene una categoria que no esta en el layout, avisa', () => {
  assert.throws(
    () => calcularRecorrido(['bebidas'], zonas, opciones),
    /no existe en el layout/
  );
});
