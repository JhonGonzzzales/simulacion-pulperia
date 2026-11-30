# 3.1. Recolección de datos

El modelo necesita cuatro grupos de datos: dónde están las cosas (layout), qué
se compra junto (canastas), cuánto se camina (velocidad) y cuánto se tarda en
tomar un producto (tiempo por categoría).

## Variables y fuentes

| Variable | Fuente prevista | Estado actual |
|---|---|---|
| Largo y ancho del local | Medición con cinta métrica | **Supuesto:** 8 m × 6 m |
| Ubicación de la entrada y la caja | Croquis del local | **Supuesto** |
| Categorías y su ubicación | Levantamiento en el local (croquis) | **Supuesto:** 8 zonas típicas |
| Canastas de compra (categorías por venta) | Sistema de ventas de la pulpería | **Datos de prueba** (45 ventas generadas) |
| Velocidad de caminata | Cronómetro sobre una distancia conocida | **Supuesto:** 1.0 m/s |
| Tiempo de tomar un producto | Cronómetro durante la atención | **Supuesto:** 12 s por categoría |
| Recorridos reales para validar | Observación directa de 10 a 15 compras | Pendiente |

## Formato de las canastas

El sistema de ventas entrega el detalle de cada venta. Para el modelo se usa una
fila por categoría:

```
venta_id,categoria
1,bebidas
1,snacks
2,panaderia
```

Al leerlo, el programa agrupa por `venta_id` y obtiene la canasta de cada
compra: la venta 1 compró bebidas y snacks. Este formato es el que permite
trabajar con ventas reales sin transformar los datos a mano.

## Tratamiento de los datos faltantes

Mientras un dato no esté medido, se usa un valor supuesto y se declara:

- En el código, los supuestos están marcados con la palabra `SUPUESTO` en
  `src/sim/config.js`.
- En los datos, el archivo de canastas empieza con la advertencia
  `DATOS DE PRUEBA`.
- En `docs/decisiones.md` hay una tabla con cada supuesto y el archivo donde se
  cambia.

Cuando se obtenga el dato real, se reemplaza el valor y se vuelve a correr el
simulador. **El código de la simulación no cambia**, porque todos los datos
entran por archivos o por parámetros.

[PENDIENTE: completar la tabla con los datos reales una vez medidos, e indicar
la fecha y la persona que hizo cada medición.]
