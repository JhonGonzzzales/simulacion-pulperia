// Generador de numeros aleatorios con semilla.
//
// Se usa en lugar de Math.random() porque Math.random() da una secuencia
// distinta en cada corrida. Con semilla, la misma semilla produce siempre los
// mismos numeros y los resultados del proyecto se pueden repetir.
//
// Es el algoritmo "mulberry32": recibe un numero entero y devuelve una funcion
// que entrega numeros entre 0 y 1 (sin incluir el 1).

export function crearRng(semilla) {
  let estado = semilla >>> 0;

  return function siguiente() {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Devuelve un elemento al azar de una lista, usando el generador recibido.
export function elegirAlAzar(rng, lista) {
  const indice = Math.floor(rng() * lista.length);
  return lista[indice];
}
