// Une el plano (geometria) con la asignacion (que categoria va en que estante).
//
// El plano no cambia entre escenarios: los estantes y los pasillos son los
// mismos. Lo unico que cambia es el archivo de asignacion, que dice en que
// estante esta cada categoria. Asi la comparacion AS-IS / TO-BE es justa:
// mismas canastas, mismas semillas, mismo local.

// Devuelve el escenario listo para calcular rutas:
//   nombre    -> texto del escenario
//   entrada   -> nodo donde entra y sale el cliente (ENT)
//   paradas   -> Map<categoria, { categoria, estante, nodo }>
//   nodosPago -> nodos de pago de todas las cajas del plano
//   plano     -> el plano completo, para consultar posiciones
export function crearEscenario(plano, asignacion) {
  const paradas = new Map();
  const estantesUsados = new Set();

  for (const [categoria, idEstante] of Object.entries(asignacion.asignacion)) {
    const estante = plano.estantes.find((e) => e.id === idEstante);

    if (!estante) {
      throw new Error(
        `La asignacion pone "${categoria}" en el estante "${idEstante}", que no existe en el plano`
      );
    }
    if (estantesUsados.has(idEstante)) {
      throw new Error(
        `El estante "${idEstante}" tiene mas de una categoria en la asignacion`
      );
    }
    if (!plano.nodos[estante.nodo_parada]) {
      throw new Error(
        `El estante "${idEstante}" tiene un nodo_parada invalido: "${estante.nodo_parada}"`
      );
    }

    estantesUsados.add(idEstante);
    paradas.set(categoria, {
      categoria,
      estante: idEstante,
      nodo: estante.nodo_parada,
    });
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
    nombre: asignacion.escenario ?? 'sin nombre',
    entrada: plano.entrada.nodo,
    salida: plano.entrada.nodo,
    paradas,
    nodosPago,
    plano,
  };
}
