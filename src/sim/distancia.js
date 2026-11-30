// Distancias entre puntos del local.
// Un punto es un objeto { x, y } en metros.

// Distancia Manhattan: se suman los desplazamientos en x y en y, porque el
// cliente camina por pasillos en angulo recto y nunca en diagonal.
// Ejemplo: de (0,0) a (3,4) son 3 + 4 = 7 metros.
export function distanciaManhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

// Suma los tramos de una lista de puntos: [p1, p2, p3] -> p1->p2 + p2->p3.
export function distanciaTotal(puntos) {
  let total = 0;
  for (let i = 1; i < puntos.length; i++) {
    total += distanciaManhattan(puntos[i - 1], puntos[i]);
  }
  return total;
}
