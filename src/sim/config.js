// Parametros del modelo.
//
// La geometria del local ya no esta aca: sale de data/plano_asis.json.
// Los parametros de tiempo se toman como valores reales aproximados por
// indicacion del autor (diciembre 2026).

// Altura con la que se dibujan los estantes.
// Aproximada: estanteria de 1.5 metros de alto (solo visual).
export const ALTO_ESTANTE = 1.5;

// Velocidad de caminata del cliente dentro del local, en metros por segundo.
// Valor real aproximado indicado por el autor: 1.0 m/s.
export const VELOCIDAD_CAMINATA = 1.0;

// Tiempo fijo que se suma por cada categoria de la canasta: buscar el
// producto, tomarlo y volver al pasillo. NO incluye el tiempo de pago.
// Valor real aproximado indicado por el autor: 12 s por categoria (acepta
// un promedio de 12 a 15 s; se usa 12 s).
export const TIEMPO_FIJO_POR_CATEGORIA = 12;

// Repeticiones del experimento (etapa 4). Cada replica es un "dia" de compras:
// se toman al azar tantas canastas como ventas haya en el archivo, con una
// semilla distinta. Asi se ve cuanto varia el promedio de un dia a otro.
// Decision de diseno: 30 replicas alcanzan para estabilizar el promedio.
export const NUM_REPLICAS = 30;

// Semilla de la primera replica. Las siguientes usan semillaBase + 1, + 2, ...
// Con esto, cualquiera que corra el programa obtiene los mismos resultados.
export const SEMILLA_BASE = 1;
