# 3.1. Recolección de datos

El modelo necesita cinco grupos de datos: la geometría del local (plano), la
asignación de categorías a estantes, las canastas de compra, la velocidad de
caminata y el tiempo de tomar un producto.

## Variables y fuentes

| Variable | Fuente prevista | Estado actual |
|---|---|---|
| Ancho y largo del local | Medición con cinta métrica | **Aproximado:** 6 m × 12 m desde un croquis a mano |
| Nodos y pasillos del local | Croquis del local pasado a un plano | **Aproximado:** `data/plano_asis.json` |
| Estantes, islas, muro y cajas | Croquis del local | **Aproximado:** 17 estantes y 2 cajas |
| Entrada y salida | Croquis del local | **Aproximado:** nodo `ENT` |
| Categorías y su ubicación | Levantamiento en el local | **Datos de prueba:** tres asignaciones propuestas |
| Canastas de compra (categorías por venta) | Sistema de ventas de la pulpería | **Datos de prueba:** 45 ventas generadas |
| Velocidad de caminata | Cronómetro sobre una distancia conocida | **Supuesto:** 1.0 m/s |
| Tiempo de tomar un producto | Cronómetro durante la atención | **Supuesto:** 12 s por categoría |
| Recorridos reales para validar | Observación directa de 10 a 15 compras | Pendiente |

El croquis usado para armar el plano está en `docs/evidencias/plano_asis.png`.
El archivo `data/plano_asis.json` empieza con una nota que aclara que las medidas
son aproximadas y que deben corregirse con una medición real.

## Formato del plano

El plano tiene cuatro partes:

| Parte | Contenido |
|---|---|
| `dimensiones_m` | Ancho y largo del local (6 × 12 m) |
| `nodos` | Puntos del pasillo con su coordenada `[x, y]` en metros |
| `caminos` | Polilíneas: cada lista une nodos consecutivos del pasillo |
| `estantes`, `cajas`, `muro_central`, `entrada` | Geometría de los muebles y puntos de parada/pago |

Cada estante tiene un `nodo_parada`, que es el nodo del pasillo donde se detiene
el cliente. La simulación usa ese nodo, no el centro del mueble.

## Formato de la asignación de categorías

La geometría no cambia entre escenarios. Lo que cambia es qué categoría ocupa
cada estante, y eso se guarda en archivos separados:

```json
{
  "escenario": "TO-BE A: rotacion (frecuentes cerca)",
  "asignacion": {
    "bebidas": "L3",
    "abarrotes": "B1",
    "lacteos": "I4"
  }
}
```

- La clave es una categoría del CSV y el valor es el `id` de un estante del
  plano.
- Un estante no puede tener dos categorías; el programa rechaza la asignación
  si se repite.
- Los estantes sin categoría se dibujan como `(libre)`.

Los tres archivos actuales son:

| Archivo | Escenario |
|---|---|
| `data/asignacion_asis.json` | Distribución actual propuesta |
| `data/asignacion_tobe_a.json` | Alternativa A: categorías más frecuentes cerca de la entrada |
| `data/asignacion_tobe_b.json` | Alternativa B: categorías que se compran juntas, próximas |

Los tres están marcados como **DATOS DE PRUEBA** porque la distribución real
todavía no se levantó en el local.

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

- En el plano, la nota inicial aclara que la geometría es aproximada.
- En los datos, las asignaciones y el archivo de canastas llevan la advertencia
  `DATOS DE PRUEBA`.
- En el código, los supuestos de tiempo están marcados con `SUPUESTO` en
  `src/sim/config.js`.
- En `docs/decisiones.md` hay una tabla con cada supuesto y el archivo donde se
  cambia.

Cuando se obtenga el dato real, se reemplaza el valor y se vuelve a correr el
simulador. **El código de la simulación no cambia**, porque todos los datos
entran por archivos o por parámetros.

[PENDIENTE: completar la tabla con los datos reales una vez medidos, e indicar
la fecha y la persona que hizo cada medición.]
