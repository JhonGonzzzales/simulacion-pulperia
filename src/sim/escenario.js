// Une el plano (geometria) con la distribucion (que categorias hay en cada
// estante).
//
// La distribucion se guarda como ESTANTE -> LISTA DE CATEGORIAS. Un estante
// puede tener varias categorias (por ejemplo, L2: bebidas, cigarrillos y
// snacks) y una categoria puede ocupar varios estantes (abarrotes esta en
// varias gondolas). Eso refleja el local real y evita forzar la regla
// "una categoria = un estante", que no se cumplia en la pulperia.
//
// El plano no cambia entre escenarios: los estantes y los pasillos son los
// mismos. Lo unico que cambia es el archivo de distribucion. Asi la comparacion
// AS-IS / TO-BE es justa: mismas canastas, mismas semillas, mismo local.

// Devuelve el escenario listo para calcular rutas:
//   nombre               -> texto del escenario
//   entrada              -> nodo donde entra y sale el cliente (ENT)
//   paradas              -> Map<estante, { estante, nodo, categorias }>
//   categorias           -> Set de categorias asignadas
//   estantesPorCategoria -> Map<categoria, [idEstante, ...]>
//   nodosPago            -> nodos de pago de todas las cajas del plano
//   plano                -> el plano completo, para consultar posiciones
export function crearEscenario(plano, distribucion) {
  const estantes = distribucion.estantes;
  if (!estantes || typeof estantes !== 'object' || Array.isArray(estantes)) {
    throw new Error('La distribucion debe traer un objeto "estantes"');
  }

  const paradas = new Map();
  const estantesPorCategoria = new Map();
  const categorias = new Set();

  for (const [idEstante, listaCategorias] of Object.entries(estantes)) {
    const estante = plano.estantes.find((e) => e.id === idEstante);

    if (!estante) {
      throw new Error(
        `La distribucion usa el estante "${idEstante}", que no existe en el plano`
      );
    }
    if (!Array.isArray(listaCategorias) || listaCategorias.length === 0) {
      throw new Error(
        `El estante "${idEstante}" debe tener al menos una categoria`
      );
    }
    if (!plano.nodos[estante.nodo_parada]) {
      throw new Error(
        `El estante "${idEstante}" tiene un nodo_parada invalido: "${estante.nodo_parada}"`
      );
    }

    const limpias = [];
    for (const categoria of listaCategorias) {
      if (typeof categoria !== 'string' || categoria.trim() === '') {
        throw new Error(`El estante "${idEstante}" tiene una categoria vacia`);
      }
      if (limpias.includes(categoria)) {
        throw new Error(
          `La categoria "${categoria}" esta repetida en el estante "${idEstante}"`
        );
      }

      limpias.push(categoria);
      categorias.add(categoria);

      if (!estantesPorCategoria.has(categoria)) {
        estantesPorCategoria.set(categoria, []);
      }
      estantesPorCategoria.get(categoria).push(idEstante);
    }

    paradas.set(idEstante, {
      estante: idEstante,
      nodo: estante.nodo_parada,
      categorias: limpias,
    });
  }

  if (categorias.size === 0) {
    throw new Error('La distribucion no tiene categorias asignadas');
  }

  const nodosPago = [];
  for (const caja of plano.cajas ?? []) {
    for (const nodo of caja.nodos_pago ?? []) {
      if (!nodosPago.includes(nodo)) nodosPago.push(nodo);
    }
  }
  if (nodosPago.length === 0) {
    throw new Error('El plano no define nodos de pago en sus cajas');
  }

  return {
    nombre: distribucion.escenario ?? 'sin nombre',
    entrada: plano.entrada.nodo,
    salida: plano.entrada.nodo,
    paradas,
    categorias,
    estantesPorCategoria,
    nodosPago,
    plano,
  };
}
