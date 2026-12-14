// Reglas fisicas de los estantes para el editor.
//
// El modelo de recorrido no necesita saber de que material es cada mueble: solo
// mira que categorias tiene. Pero el editor si debe respetar la realidad del
// local. Estas reglas evitan que el usuario proponga algo imposible, por ejemplo
// guardar congelados en una gondola normal o mover el congelador de helados a un
// pasillo comun.
//
// Las reglas salen de la metadata del plano (data/plano_asis.json):
//   tipo: "normal" | "refrigerado" | "congelador"
//   solo_frio: el mueble es exclusivo para productos que necesitan frio.
//   techo_plastico: esta bajo el techo amarillo y no admite productos frios.
//
// Todo lo que no este marcado se considera gondola normal. El autor confirmo
// CARNES (refrigerado), HELADOS (congelador) y T2 (refri pequeno); I4 e I5A
// estan bajo el techo de plastico amarillo.

const TIPOS_VALIDOS = new Set(['normal', 'refrigerado', 'congelador']);

// Categorias que necesitan un mueble de frio. El autor confirmo que T2 es un
// refri pequeno donde estan lacteos y congelados, asi que ambas categorias se
// tratan como frias. En la AS-IS los lacteos solo estan en T2, por lo que la
// distribucion actual sigue siendo valida.
const CATEGORIAS_FRIAS = new Set(['congelados', 'lacteos']);

export function tipoEstante(estante) {
  return TIPOS_VALIDOS.has(estante?.tipo) ? estante.tipo : 'normal';
}

export function categoriaNecesitaFrio(categoria) {
  return CATEGORIAS_FRIAS.has(categoria);
}

export function admiteFrio(estante) {
  return tipoEstante(estante) !== 'normal';
}

// Texto corto para la interfaz. No se usa en la simulacion.
export function describirTipoEstante(estante) {
  if (estante?.techo_plastico) {
    return 'Techo de plástico: no admite frío';
  }
  switch (tipoEstante(estante)) {
    case 'refrigerado':
      return estante?.solo_frio
        ? 'Mueble refrigerado: solo frío'
        : 'Mueble refrigerado';
    case 'congelador':
      return 'Congelador';
    default:
      return 'Góndola normal';
  }
}

export function buscarEstante(plano, id) {
  return (plano.estantes ?? []).find((estante) => estante.id === id) ?? null;
}

// Valida un movimiento de UNA categoria entre dos estantes.
// Devuelve { ok: true } o { ok: false, mensaje, codigo }.
export function validarMovimiento(plano, distribucion, { desde, hasta, categoria }) {
  if (!plano || !distribucion?.estantes) {
    return { ok: false, codigo: 'datos', mensaje: 'Todavía no hay una distribución cargada.' };
  }
  if (!desde || !hasta || !categoria) {
    return { ok: false, codigo: 'datos', mensaje: 'Falta el estante o la categoría.' };
  }
  if (desde === hasta) {
    return { ok: false, codigo: 'mismo', mensaje: 'Ese ya es el estante de origen.' };
  }

  const origen = buscarEstante(plano, desde);
  const destino = buscarEstante(plano, hasta);
  if (!origen || !destino) {
    return { ok: false, codigo: 'estante', mensaje: 'El estante no existe en el plano.' };
  }

  const categoriasOrigen = distribucion.estantes[desde] ?? [];
  const categoriasDestino = distribucion.estantes[hasta] ?? [];

  if (!categoriasOrigen.includes(categoria)) {
    return {
      ok: false,
      codigo: 'origen',
      mensaje: `El estante ${desde} no tiene esa categoría.`,
    };
  }
  if (categoriasDestino.includes(categoria)) {
    return {
      ok: false,
      codigo: 'duplicado',
      mensaje: `El estante ${hasta} ya tiene esa categoría.`,
    };
  }

  const frio = categoriaNecesitaFrio(categoria);

  if (frio) {
    if (destino.techo_plastico) {
      return {
        ok: false,
        codigo: 'techo',
        mensaje: `${hasta} está bajo el techo de plástico amarillo: no admite productos que necesiten frío.`,
      };
    }
    if (!admiteFrio(destino)) {
      return {
        ok: false,
        codigo: 'frio',
        mensaje: `${hasta} es una góndola normal: los productos que necesitan frío solo pueden ir a un mueble refrigerado o a un congelador.`,
      };
    }
  } else if (destino.solo_frio) {
    return {
      ok: false,
      codigo: 'solo_frio',
      mensaje: `${hasta} es un mueble exclusivo de frío: no admite productos normales.`,
    };
  }

  return { ok: true };
}

// Lista de estantes a los que SI se puede mover la categoria. Se usa para
// pintar en verde los destinos validos y en rojo los que no lo son.
export function destinosCompatibles(plano, distribucion, { desde, categoria }) {
  const validos = [];
  const invalidos = [];
  for (const estante of plano.estantes ?? []) {
    if (estante.id === desde) continue;
    const resultado = validarMovimiento(plano, distribucion, {
      desde,
      hasta: estante.id,
      categoria,
    });
    if (resultado.ok) validos.push(estante.id);
    else
      invalidos.push({
        id: estante.id,
        codigo: resultado.codigo,
        mensaje: resultado.mensaje,
      });
  }
  return { validos, invalidos };
}
