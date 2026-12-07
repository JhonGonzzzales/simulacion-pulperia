// Ruta de UN cliente sobre el grafo de pasillos del plano.
//
// Regla (estante mas cercano): desde donde esta, busca entre los estantes que
// tienen al menos una categoria pendiente y va al mas cercano en el grafo. Al
// llegar a ese estante toma TODAS las categorias pendientes que hay en el. Si
// una categoria esta en varios estantes, le sirve el primero al que llegue.
//
// Al terminar de comprar va al nodo de pago mas cercano y desde ahi sale por la
// entrada. La distancia se parte en tres, porque no significan lo mismo:
//   compra  -> entrada hasta el nodo de pago (lo que tarda en comprar)
//   salida  -> nodo de pago hasta la entrada (lo que tarda en irse)
//   total   -> compra + salida
// El tiempo se calcula con la distancia total y suma un tiempo fijo por CADA
// categoria cubierta (no por parada): un estante con tres categorias demora lo
// mismo que tres busquedas.

import { dijkstra } from './grafo.js';
import { VELOCIDAD_CAMINATA, TIEMPO_FIJO_POR_CATEGORIA } from './config.js';

// Parametros:
//   canasta   -> ids de categoria, por ejemplo ['bebidas', 'snacks']
//   escenario -> resultado de crearEscenario() (paradas, entrada, nodos de pago)
//   grafo     -> resultado de crearGrafo() para el plano del escenario
//   opciones  -> velocidad y tiempoPorCategoria (los tests usan numeros redondos)
//
// Devuelve:
//   orden          -> categorias cubiertas, en el orden en que se obtuvieron
//   paradas        -> [{ estante, nodo, categorias, cubiertas }] en ese orden
//   indicesParadas -> posicion de cada parada dentro de `camino` (para las pausas)
//   nodoPago       -> nodo de pago elegido (P1, P1W o P2)
//   camino         -> ids de nodo, de la entrada a la salida
//   caminoCompra   -> igual, pero cortado en el nodo de pago
//   distanciaCompra / distanciaSalida / distanciaTotal -> en metros
//   tiempo         -> en segundos
export function calcularRuta(canasta, escenario, grafo, opciones = {}) {
  const velocidad = opciones.velocidad ?? VELOCIDAD_CAMINATA;
  const tiempoPorCategoria =
    opciones.tiempoPorCategoria ?? TIEMPO_FIJO_POR_CATEGORIA;

  // Una persona no busca dos veces la misma categoria.
  const pendientes = new Set(canasta);
  for (const categoria of pendientes) {
    if (!escenario.estantesPorCategoria.has(categoria)) {
      throw new Error(
        `La categoria "${categoria}" no esta asignada a ningun estante`
      );
    }
  }

  let nodoActual = escenario.entrada;
  const camino = [nodoActual];
  const orden = [];
  const paradas = [];
  const indicesParadas = [];
  let distanciaCompra = 0;

  // Compras: siempre al estante pendiente mas cercano. Al llegar se cubren
  // todas las categorias pendientes de ese estante.
  while (pendientes.size > 0) {
    let elegida = null;

    for (const parada of escenario.paradas.values()) {
      const cubiertas = parada.categorias.filter((c) => pendientes.has(c));
      if (cubiertas.length === 0) continue;

      const ruta = dijkstra(grafo, nodoActual, parada.nodo);
      if (!Number.isFinite(ruta.distancia)) continue;

      if (
        elegida === null ||
        ruta.distancia < elegida.ruta.distancia ||
        (ruta.distancia === elegida.ruta.distancia &&
          cubiertas.length > elegida.cubiertas.length)
      ) {
        elegida = { parada, ruta, cubiertas };
      }
    }

    if (elegida === null) {
      throw new Error(
        `No hay camino desde "${nodoActual}" a ningun estante pendiente`
      );
    }

    agregarTramo(camino, elegida.ruta.camino);
    for (const categoria of elegida.cubiertas) pendientes.delete(categoria);
    orden.push(...elegida.cubiertas);
    paradas.push({ ...elegida.parada, cubiertas: elegida.cubiertas });
    indicesParadas.push(camino.length - 1);
    distanciaCompra += elegida.ruta.distancia;
    nodoActual = elegida.parada.nodo;
  }

  // Pago: el nodo de pago mas cercano de cualquier caja del plano.
  let pago = null;
  for (const nodo of escenario.nodosPago) {
    const ruta = dijkstra(grafo, nodoActual, nodo);
    if (!Number.isFinite(ruta.distancia)) continue;
    if (pago === null || ruta.distancia < pago.ruta.distancia) {
      pago = { nodo, ruta };
    }
  }

  if (pago === null) {
    throw new Error('No hay camino desde la ultima compra al pago');
  }

  agregarTramo(camino, pago.ruta.camino);
  distanciaCompra += pago.ruta.distancia;
  const caminoCompra = [...camino];

  // Salida: vuelve a la entrada, que es la misma puerta.
  const salida = dijkstra(grafo, pago.nodo, escenario.salida);
  if (!Number.isFinite(salida.distancia)) {
    throw new Error(`No hay camino desde el pago "${pago.nodo}" a la salida`);
  }
  agregarTramo(camino, salida.camino);

  const distanciaTotal = distanciaCompra + salida.distancia;
  const tiempo =
    distanciaTotal / velocidad + orden.length * tiempoPorCategoria;

  return {
    orden,
    paradas,
    indicesParadas,
    nodoPago: pago.nodo,
    camino,
    caminoCompra,
    distanciaCompra,
    distanciaSalida: salida.distancia,
    distanciaTotal,
    tiempo,
  };
}

// Une el tramo al camino completo sin repetir el nodo de union.
// Ejemplo: camino [ENT, N1] + tramo [N1, N2] -> [ENT, N1, N2].
function agregarTramo(camino, tramo) {
  for (const nodo of tramo.slice(1)) camino.push(nodo);
}
