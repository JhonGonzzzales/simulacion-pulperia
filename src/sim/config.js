// Parametros del modelo.
//
// SUPUESTO: las medidas del local NO han sido tomadas con cinta metrica
// todavia. Se usan valores plausibles para poder avanzar y se deben
// verificar en el local. Al medir, solo se cambian los numeros de aqui.

// El local se representa como una cuadricula en metros.
// X = ancho del local (de pared a pared).
// Y = profundidad del local (desde la entrada hacia el fondo).
export const MEDIDAS_LOCAL = {
  ancho: 8, // SUPUESTO: 8 metros
  profundidad: 6, // SUPUESTO: 6 metros
};

// Altura con la que se dibujan los estantes de las zonas.
// SUPUESTO: estanteria de 1.5 metros de alto.
export const ALTO_ESTANTE = 1.5;

// Puntos fijos del recorrido de compra, en metros.
// La entrada y la salida son el mismo punto porque el cliente entra y sale
// por la misma puerta.
// La caja se ubica a un costado de la puerta, para no bloquear el paso.
export const PUNTOS_FIJOS = {
  entrada: { x: 4, y: 0 },
  caja: { x: 6.3, y: 1.2 },
  salida: { x: 4, y: 0 },
};

// Velocidad de caminata del cliente dentro del local, en metros por segundo.
// SUPUESTO: 1.0 m/s, una persona caminando sin apuro en un local pequeno.
// Debe verificarse midiendo un recorrido conocido con cronometro.
export const VELOCIDAD_CAMINATA = 1.0;

// Tiempo fijo que se suma por cada categoria de la canasta: buscar el
// producto, tomarlo y volver al pasillo. NO incluye el tiempo de pago.
// SUPUESTO: 12 segundos por categoria. Debe verificarse con cronometro.
export const TIEMPO_FIJO_POR_CATEGORIA = 12;
