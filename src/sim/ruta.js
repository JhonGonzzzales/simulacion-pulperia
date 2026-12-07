// Ruta de UN cliente sobre el grafo de pasillos del plano.
//
// Regla (vecino mas cercano, igual que antes): desde donde esta, va a la
// categoria pendiente cuya parada queda mas cerca en el grafo. Cuando termina
// de comprar, va al nodo de pago mas cercano y desde ahi sale por la entrada.
//
// La distancia se parte en tres, porque no significan lo mismo:
//   compra  -> entrada hasta el nodo de pago (lo que tarda en comprar)
//   salida  -> nodo de pago hasta la entrada (lo que tarda en irse)
//   total   -> compra + salida
// El tiempo se calcula con la distancia total: el cliente tambien camina al
// salir. La comparacion entre escenarios usa la misma regla para los tres.

import { dijkstra } from './grafo.js';
import { VELOCIDAD_CAMINATA, TIEMPO_FIJO_POR_CATEGORIA } from './config.js';

// Parametros:
//   canasta   -> ids de categoria, por ejemplo ['bebidas', 'snacks']
//   escenario -> resultado de crearEscenario() (paradas, entrada, nodos de pago)
//   grafo     -> resultado de crearGrafo() para el plano del escenario
//   opciones  -> velocidad y tiempoPorCategoria (los tests usan numeros redondos)
//
// Devuelve:
//   orden          -> categorias en el orden en que se visitaron
//   paradas        -> [{ categoria, estante, nodo }] en ese orden
//   indicesParadas -> posicion de cada parada dentro de `camino` (para las pausas)
//   nodoPago       -> nodo de pago elegido (P1, P1W o P2)
//   camino         -> ids de nodo, de la entrada a la salida (sin repetir uniones)
//   caminoCompra   -> igual, pero cortado en el nodo de pago
//   distanciaCompra / distanciaSalida / distanciaTotal -> en metros
//   tiempo         -> en segundos
export function calcularRuta(canasta, escenario, grafo, opciones = {}) {
  const velocidad = opciones.velocidad ?? VELOCIDAD_CAMINATA;
  const tiempoPorCategoria =
    opciones.tiempoPorCategoria ?? TIEMPO_FIJO_POR_CATEGORIA;

  // Una persona no visita dos veces la misma categoria.
  const pendientes = [...new Set(canasta)];
  for (const categoria of pendientes) {
    if (!escenario.paradas.has(categoria)) {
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

  // Compras: siempre a la parada pendiente mas cercana.
  while (pendientes.length > 0) {
    let elegida = null;

    for (const categoria of pendientes) {
      const parada = escenario.paradas.get(categoria);
      const ruta = dijkstra(grafo, nodoActual, parada.nodo);

      if (!Number.isFinite(ruta.distancia)) continue;
      if (elegida === null || ruta.distancia < elegida.ruta.distancia) {
        elegida = { categoria, parada, ruta };
      }
    }

    if (elegida === null) {
      throw new Error(
        `No hay camino desde "${nodoActual}" a ninguna categoria pendiente`
      );
    }

    agregarTramo(camino, elegida.ruta.camino);
    orden.push(elegida.categoria);
    paradas.push(elegida.parada);
    indicesParadas.push(camino.length - 1);
    distanciaCompra += elegida.ruta.distancia;
    nodoActual = elegida.parada.nodo;
    pendientes.splice(pendientes.indexOf(elegida.categoria), 1);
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
