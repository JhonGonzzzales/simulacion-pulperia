# 3.3. Construcción y parametrización del modelo

## Representación del local

El local se representa como una cuadrícula en metros, vista desde arriba:

- El eje **x** va de 0 al ancho del local (8 m en el modelo actual).
- El eje **y** va de 0, en la pared de la entrada, hasta la profundidad del
  local (6 m).

Sobre esa cuadrícula se ubican tres elementos fijos: entrada, caja y salida, y
las zonas de categorías. En la visualización 3D la profundidad se dibuja sobre
el eje Z, porque en Three.js el eje Y es la altura.

## Zonas de categorías

El modelo actual tiene 8 zonas: panadería, lácteos, limpieza, bebidas,
conservas, snacks, higiene personal y abarrotes. Cada zona se define en el
archivo de layout con:

| Dato | Para qué sirve |
|---|---|
| `id` y `nombre` | Identificar la categoría en las canastas y en pantalla |
| `centro`, `ancho`, `profundidad` | Dibujar el estante |
| `parada` | Punto del pasillo donde se detiene el cliente (lo usa el cálculo) |

La separación entre `centro` y `parada` evita que el cliente "entre" al estante:
el recorrido se mide entre puntos de parada, no entre muebles.

## Canastas de compra

Cada compra se representa como una lista de categorías, obtenida de las ventas
reales. En cada réplica se eligen al azar tantas canastas como ventas tenga el
archivo, con reposición (una venta puede salir más de una vez). Así se generan
"días" distintos a partir de la misma información.

## Regla de recorrido

El recorrido de un cliente es:

1. Entra al local (punto de entrada).
2. Mientras queden categorías pendientes, va a la **más cercana** (vecino más
   cercano) y se detiene en su punto de parada.
3. Cuando termina, va a la caja.
4. Se retira por la salida.

## Cálculo de la distancia y del tiempo

La distancia entre dos puntos se calcula con la distancia Manhattan:

```
d(A, B) = |x_A - x_B| + |y_A - y_B|
```

Se usa Manhattan y no la distancia en línea recta porque el cliente camina por
pasillos en ángulo recto. La distancia de la compra es la suma de los tramos del
recorrido.

El tiempo se calcula como:

```
tiempo = distancia / velocidad + (número de categorías × tiempo por categoría)
```

El segundo término representa buscar y tomar cada producto. No se incluye el
tiempo de pago, porque el estudio se concentra en el recorrido.

## Réplicas y reproducibilidad

Como las canastas se eligen al azar, una sola corrida no alcanza. El experimento
se repite **30 veces** con semillas distintas y se reporta:

- el promedio por compra de cada réplica,
- el promedio general,
- la desviación estándar entre réplicas.

El generador de números aleatorios usa una semilla fija, de modo que dos
personas que corran el programa obtienen exactamente la misma tabla.

## Parámetros del modelo

| Parámetro | Valor actual | Estado |
|---|---|---|
| Ancho del local | 8 m | Supuesto |
| Profundidad del local | 6 m | Supuesto |
| Cantidad de zonas | 8 | Supuesto |
| Velocidad de caminata | 1.0 m/s | Supuesto |
| Tiempo por categoría | 12 s | Supuesto |
| Número de réplicas | 30 | Decisión de diseño |
| Compras por réplica | igual al número de ventas del archivo | Decisión de diseño |
| Canastas | 45 ventas de ejemplo | Datos de prueba |

Todos los parámetros se cambian en `src/sim/config.js` y en los archivos de
`data/`, sin modificar la lógica.

## Estructura del programa

| Parte | Archivo | Responsabilidad |
|---|---|---|
| Parámetros | `src/sim/config.js` | Medidas, puntos fijos y tiempos |
| Distancias | `src/sim/distancia.js` | Distancia Manhattan y suma de tramos |
| Recorrido | `src/sim/recorrido.js` | Orden de visita, distancia y tiempo de una compra |
| Canastas | `src/sim/canastas.js` | Leer las ventas y armar las canastas |
| Aleatoriedad | `src/sim/rng.js` | Generador con semilla |
| Réplicas | `src/sim/replicas.js` | Repetir el experimento con semillas distintas |
| Métricas | `src/sim/metricas.js` | Promedios, desviación estándar y visitas por zona |
| Visualización | `src/view/` | Escena, local y zonas en 3D |

Los resultados que produce este modelo se presentan en el capítulo 4.

[PENDIENTE: actualizar la tabla de parámetros cuando se midan los valores reales
del local.]
