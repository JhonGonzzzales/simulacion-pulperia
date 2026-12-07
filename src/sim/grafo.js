// Grafo de pasillos del local y camino mas corto entre nodos.
// El plano trae dos partes:
//   "nodos":  { id: [x, y] }            -> cada nodo con su posicion en metros
//   "caminos": [[idA, idB, idC], ...]   -> polilineas de pasillo
// Los nodos consecutivos de una polilinea estan unidos por un tramo. El peso
// del tramo es su largo en metros y la distancia entre dos nodos es el camino
// mas corto por esos tramos (Dijkstra).

// Posicion [x, y] de un nodo; falla claro si el id no existe.
function nodoDe(plano, id) {
  const posicion = plano.nodos[id];
  if (!posicion) throw new Error(`El plano no tiene el nodo "${id}"`);
  return posicion;
}

// Largo en metros del tramo entre dos nodos del plano.
// Se usa la distancia euclidiana: es el largo real del pasillo. En este plano
// todos los tramos son horizontales o verticales, asi que coincide con la
// distancia Manhattan.
export function largoTramo(plano, idA, idB) {
  const a = nodoDe(plano, idA);
  const b = nodoDe(plano, idB);
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

// Lista de vecinos: Map<id, Array<{ nodo, peso }>>.
// Cada tramo se agrega en los dos sentidos porque el cliente puede caminar en
// cualquier direccion.
export function crearGrafo(plano) {
  const vecinos = new Map();
  for (const id of Object.keys(plano.nodos)) vecinos.set(id, []);

  for (const camino of plano.caminos) {
    for (let i = 1; i < camino.length; i++) {
      const a = camino[i - 1];
      const b = camino[i];
      const peso = largoTramo(plano, a, b);
      vecinos.get(a).push({ nodo: b, peso });
      vecinos.get(b).push({ nodo: a, peso });
    }
  }

  return vecinos;
}

// Dijkstra clasico: en cada paso toma el nodo pendiente de menor distancia
// acumulada. Con 31 nodos alcanza y sobra; no hace falta cola de prioridad.
// Devuelve { distancia, camino }:
//   camino = ids desde el origen hasta el destino, por ejemplo
//            ["ENT", "B_E", "S_I"].
// Si el destino no se puede alcanzar, distancia es Infinity y camino es [].
export function dijkstra(vecinos, origen, destino) {
  if (!vecinos.has(origen)) throw new Error(`Nodo de origen desconocido: "${origen}"`);
  if (!vecinos.has(destino)) throw new Error(`Nodo de destino desconocido: "${destino}"`);

  const distancia = new Map();
  const anterior = new Map();
  const pendientes = new Set(vecinos.keys());

  for (const id of pendientes) distancia.set(id, Infinity);
  distancia.set(origen, 0);

  while (pendientes.size > 0) {
    let actual = null;
    for (const id of pendientes) {
      if (actual === null || distancia.get(id) < distancia.get(actual)) actual = id;
    }

    // Lo que queda no se puede alcanzar desde el origen.
    if (distancia.get(actual) === Infinity) break;

    pendientes.delete(actual);
    if (actual === destino) break;

    for (const { nodo, peso } of vecinos.get(actual)) {
      if (!pendientes.has(nodo)) continue;
      const nueva = distancia.get(actual) + peso;
      if (nueva < distancia.get(nodo)) {
        distancia.set(nodo, nueva);
        anterior.set(nodo, actual);
      }
    }
  }

  if (destino !== origen && !anterior.has(destino)) {
    return { distancia: Infinity, camino: [] };
  }

  // Se reconstruye el camino hacia atras: del destino al origen.
  const camino = [destino];
  while (camino[0] !== origen) camino.unshift(anterior.get(camino[0]));

  return { distancia: distancia.get(destino), camino };
}

// Atajo para una consulta suelta: arma el grafo y busca el camino.
export function caminoMasCorto(plano, origen, destino) {
  return dijkstra(crearGrafo(plano), origen, destino);
}

// Nodo de parada de un estante (donde se detiene el cliente).
export function paradaDe(plano, idEstante) {
  const estante = plano.estantes.find((e) => e.id === idEstante);
  if (!estante) throw new Error(`El plano no tiene el estante "${idEstante}"`);
  return estante.nodo_parada;
}
