import {
  PUNTOS_FIJOS,
  VELOCIDAD_CAMINATA,
  TIEMPO_FIJO_POR_CATEGORIA,
} from './config.js';
import { distanciaManhattan, distanciaTotal } from './distancia.js';

// Calcula el recorrido de UN cliente con una canasta.
//
// Regla (vecino mas cercano): desde donde esta, va siempre a la categoria
// pendiente mas cercana. Cuando termina, va a la caja y luego a la salida.
//
// Parametros:
//   canasta -> lista de ids de categoria, por ejemplo ['bebidas', 'snacks']
//   zonas   -> lista de zonas del layout (cada una con id y parada)
//   opciones-> permite cambiar puntos fijos, velocidad y tiempo por categoria
//              (se usa en los tests para tener numeros redondos)
//
// Devuelve: orden de visita, puntos recorridos, distancia (m) y tiempo (s).
export function calcularRecorrido(canasta, zonas, opciones = {}) {
  const puntosFijos = opciones.puntosFijos ?? PUNTOS_FIJOS;
  const velocidad = opciones.velocidad ?? VELOCIDAD_CAMINATA;
  const tiempoPorCategoria =
    opciones.tiempoPorCategoria ?? TIEMPO_FIJO_POR_CATEGORIA;

  // Se quitan repetidos: una persona no visita dos veces la misma categoria.
  const pendientes = [...new Set(canasta)];
  const orden = [];
  const puntos = [puntosFijos.entrada];

  let actual = puntosFijos.entrada;

  while (pendientes.length > 0) {
    let mejorIndice = 0;
    let mejorDistancia = Infinity;

    for (let i = 0; i < pendientes.length; i++) {
      const zona = buscarZona(zonas, pendientes[i]);
      const distancia = distanciaManhattan(actual, zona.parada);
      if (distancia < mejorDistancia) {
        mejorDistancia = distancia;
        mejorIndice = i;
      }
    }

    const idElegido = pendientes[mejorIndice];
    const zonaElegida = buscarZona(zonas, idElegido);

    orden.push(idElegido);
    puntos.push(zonaElegida.parada);
    actual = zonaElegida.parada;
    pendientes.splice(mejorIndice, 1);
  }

  // Al terminar las compras, el cliente paga y se retira.
  puntos.push(puntosFijos.caja);
  puntos.push(puntosFijos.salida);

  const distancia = distanciaTotal(puntos);
  const tiempo = distancia / velocidad + orden.length * tiempoPorCategoria;

  return { orden, puntos, distancia, tiempo };
}

// Busca una zona por su id. Si la canasta tiene una categoria que no existe
// en el layout, se avisa con un error claro en vez de devolver numeros falsos.
function buscarZona(zonas, id) {
  const zona = zonas.find((z) => z.id === id);
  if (!zona) {
    throw new Error(`La categoria "${id}" no existe en el layout`);
  }
  return zona;
}
