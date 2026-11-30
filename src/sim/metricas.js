// Calculos estadisticos basicos y resumen de las replicas.

export function promedio(valores) {
  if (valores.length === 0) return 0;
  const suma = valores.reduce((total, v) => total + v, 0);
  return suma / valores.length;
}

// Desviacion estandar muestral (divide entre n - 1).
// Mide cuanto se separan las replicas del promedio: si es chica, el resultado
// es estable; si es grande, el promedio depende mucho del azar de cada dia.
export function desviacionEstandar(valores) {
  if (valores.length < 2) return 0;
  const media = promedio(valores);
  const sumaCuadrados = valores.reduce(
    (total, v) => total + (v - media) ** 2,
    0
  );
  return Math.sqrt(sumaCuadrados / (valores.length - 1));
}

// Resume todas las replicas en los numeros que van al informe.
export function resumirReplicas(replicas, zonas) {
  const distanciasPorReplica = replicas.map((r) =>
    promedio(r.compras.map((c) => c.distancia))
  );
  const tiemposPorReplica = replicas.map((r) =>
    promedio(r.compras.map((c) => c.tiempo))
  );

  const totalCompras = replicas.reduce((total, r) => total + r.compras.length, 0);

  // Cuantas veces se visita cada zona, sumando todas las compras.
  const conteo = new Map(zonas.map((z) => [z.id, 0]));
  for (const replica of replicas) {
    for (const compra of replica.compras) {
      for (const id of compra.orden) {
        conteo.set(id, conteo.get(id) + 1);
      }
    }
  }

  const visitas = zonas.map((zona) => {
    const veces = conteo.get(zona.id);
    return {
      id: zona.id,
      nombre: zona.nombre,
      veces,
      // Porcentaje de compras que pasan por esa zona.
      porcentaje: totalCompras === 0 ? 0 : (veces / totalCompras) * 100,
    };
  });

  return {
    distanciaPromedio: promedio(distanciasPorReplica),
    distanciaDesviacion: desviacionEstandar(distanciasPorReplica),
    tiempoPromedio: promedio(tiemposPorReplica),
    tiempoDesviacion: desviacionEstandar(tiemposPorReplica),
    totalCompras,
    distanciasPorReplica,
    tiemposPorReplica,
    visitas,
  };
}
