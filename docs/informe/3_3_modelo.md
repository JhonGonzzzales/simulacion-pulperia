# 3.3. Construcción y parametrización del modelo

## Representación del local

El local se representa con un plano en metros, visto desde arriba:

- El eje **x** va de 0 a 6 m (ancho).
- El eje **y** va de 0, en la pared de la entrada, hasta 13,1 m (largo).

El piso tiene forma de **L**: el vestíbulo llega hasta `x = 2,58` e `y = 3,2`, y
el resto del local ocupa el rectángulo completo. Sobre ese plano se ubican la
entrada, las dos cajas, el muro central, los casilleros y **26 estantes o
islas**. En la visualización 3D la profundidad se dibuja sobre el eje Z, porque
en Three.js el eje Y es la altura.

La geometría vive en `data/plano_asis.json`. No cambia entre escenarios: lo que
cambia es la distribución de categorías.

## Grafo de pasillos

El plano define **45 nodos** y **28 polilíneas** de pasillo. Cada polilínea une
nodos consecutivos; entre dos nodos unidos hay una arista cuyo peso es la
distancia en metros. Como todos los tramos del plano son horizontales o
verticales, esa distancia coincide con la distancia Manhattan, pero ahora se
calcula sobre un camino válido y no en línea recta a través de los muebles.

La distancia entre dos nodos cualesquiera se obtiene con **Dijkstra**, que suma
las aristas del camino más corto. El grafo y el algoritmo están en
`src/sim/grafo.js`.

## Estantes y paradas

Cada estante del plano tiene:

| Dato | Para qué sirve |
|---|---|
| `id` | Identificarlo en la distribución y en pantalla (`L3`, `I4`, `PAN`…) |
| `cx`, `cy`, `largo`, `prof`, `orient` | Dibujarlo en 3D |
| `nodo_parada` | Nodo del pasillo donde se detiene el cliente (lo usa la ruta) |

La separación entre el mueble y su nodo de parada evita que el cliente "entre"
al estante: el recorrido se mide entre nodos del pasillo.

## Distribución de categorías

El modelo usa las **11 categorías comerciales** del negocio: abarrotes, bebidas,
lácteos y helados, congelados, golosinas y galletas, snacks, cuidado personal,
limpieza del hogar, hogar y varios, cigarrillos y mascotas. Además separa
`pan` como categoría de recorrido, porque el pan casero tiene su propio punto de
venta en la entrada. En la contabilidad el pan sigue siendo abarrotes; la
separación evita que todas las compras de abarrotes se resuelvan en el estante
del pan por ser el más cercano.

La distribución se guarda como **estante → lista de categorías** en
`data/asignacion_*.json`:

```json
{
  "escenario": "AS-IS: distribución real",
  "estantes": {
    "L2": ["bebidas", "cigarrillos", "snacks"],
    "T2": ["lacteos", "congelados"],
    "R3": ["limpieza", "cuidado_personal"]
  }
}
```

Esto refleja dos cosas del local real:

- Un estante puede tener **varias categorías** (L2, T2, R3, R4…).
- Una categoría puede ocupar **varios estantes** (abarrotes está en 10).

La función `crearEscenario` cruza el plano con la distribución y devuelve:

- `paradas`: por cada estante, su nodo de parada y la lista de categorías.
- `categorias`: el conjunto de categorías asignadas.
- `estantesPorCategoria`: por cada categoría, la lista de estantes donde está.
- `nodosPago`: los nodos de pago de todas las cajas (`P1`, `P1W` y `P2`).

Si un estante no existe, si su `nodo_parada` no existe, si la lista de
categorías está vacía o si una categoría se repite dentro del mismo estante, el
programa lanza un error en vez de calcular una ruta inválida.

## Canastas de compra

Cada compra se representa como una lista de categorías, obtenida de las ventas.
En cada réplica se eligen al azar tantas canastas como ventas tenga el archivo,
con reposición (una venta puede salir más de una vez). Así se generan "días"
distintos a partir de la misma información.

Como el sistema de ventas no entrega el detalle por ticket, no se pueden
reconstruir las canastas reales. `data/canastas.csv` contiene **45 canastas**
marcadas como **SUPUESTO**: se conservó el tamaño de las canastas anteriores
(13 de una categoría, 23 de dos y 9 de tres) y cada categoría se sorteó con
probabilidad proporcional a sus unidades vendidas en 30 días. La semilla es
20261212 y el script que las genera es `analisis/canastas_rotacion.py`. Esto
hace que el modelo pese las categorías como se venden, pero **no afirma** que
esas hayan sido las compras reales.

## Regla de recorrido

El recorrido de un cliente es:

1. Entra al local por el nodo `ENT`.
2. Mientras queden categorías pendientes, busca el **estante más cercano que
   tenga al menos una categoría pendiente** (camino más corto con Dijkstra) y se
   detiene en su nodo de parada.
3. Al llegar a ese estante, cubre **todas** las categorías pendientes que hay en
   él. Si una categoría está en varios estantes, le sirve el primero al que
   llegue.
4. Cuando termina, va al **nodo de pago más cercano** entre los de todas las
   cajas (`P1`, `P1W`, `P2`).
5. Vuelve a `ENT`, que es la misma puerta de entrada.

No se busca dos veces la misma categoría aunque la canasta la repita. Un estante
con tres categorías pendientes se visita una sola vez, pero cuenta como tres
búsquedas en el tiempo.

Esta regla no distingue productos dentro de una categoría: si Abarrotes está en
10 estantes, el cliente va al más cercano y no recorre los otros nueve. Es una
simplificación declarada; para distinguir productos haría falta cargar el
detalle de cada venta y la ubicación de cada producto.

## Cálculo de las distancias y del tiempo

La distancia se separa en tres partes, porque no significan lo mismo:

```
distancia de compra = ENT -> estantes -> nodo de pago
distancia de salida = nodo de pago -> ENT
distancia total     = compra + salida
```

La distancia de compra es la que se puede reducir reubicando categorías. La de
salida depende sobre todo de la posición de las cajas, que no cambia entre
escenarios.

El tiempo se calcula como:

```
tiempo = distancia total / velocidad + (número de categorías cubiertas × tiempo por categoría)
```

El segundo término representa buscar y tomar cada producto. Se cuenta por
categoría, no por parada: un estante con «golosinas» y «snacks» suma 2 × 12 s
aunque el cliente se detenga una sola vez. No se incluye el tiempo de pago,
porque el estudio se concentra en el recorrido.

## Réplicas y reproducibilidad

Como las canastas se eligen al azar, una sola corrida no alcanza. El experimento
se repite **30 veces** con semillas distintas (1 a 30) y 45 compras por réplica.
Se reporta:

- el promedio por compra de cada réplica,
- el promedio general,
- la desviación estándar entre réplicas.

El generador de números aleatorios usa una semilla fija, de modo que dos
personas que corran el programa obtienen exactamente la misma tabla.

## Parámetros del modelo

| Parámetro | Valor actual | Estado |
|---|---|---|
| Ancho del local | 6 m | Aproximado (croquis actualizado) |
| Largo del local | 13,1 m | Aproximado (escala a partir del ancho) |
| Estantes o islas | 26 | Aproximado (croquis actualizado) |
| Nodos del grafo | 45 | Aproximado (croquis actualizado) |
| Categorías modeladas | 11 comerciales + `pan` para el recorrido | Real (catálogo del negocio) |
| Distribución AS-IS | 23 estantes con categoría; L4, L5 y R5 libres | Real en los estantes confirmados |
| Velocidad de caminata | 1,0 m/s | Supuesto |
| Tiempo por categoría | 12 s | Supuesto |
| Número de réplicas | 30 | Decisión de diseño |
| Compras por réplica | 45 (igual al número de canastas del archivo) | Decisión de diseño |
| Canastas | 45 canastas calibradas con la rotación real | Supuesto |

Los parámetros de tiempo se cambian en `src/sim/config.js`; la geometría en
`data/plano_asis.json`; la distribución en `data/asignacion_*.json`. La lógica
no se modifica.

## Estructura del programa

| Parte | Archivo | Responsabilidad |
|---|---|---|
| Parámetros | `src/sim/config.js` | Velocidad, tiempo por categoría, réplicas y semilla |
| Grafo | `src/sim/grafo.js` | Construir el grafo del plano y calcular el camino más corto (Dijkstra) |
| Escenario | `src/sim/escenario.js` | Cruzar el plano con la distribución: paradas, estantes por categoría y nodos de pago |
| Ruta | `src/sim/ruta.js` | Estante pendiente más cercano, pago, camino y distancias de compra, salida y total |
| Canastas | `src/sim/canastas.js` | Leer las ventas y armar las canastas |
| Aleatoriedad | `src/sim/rng.js` | Generador con semilla |
| Réplicas | `src/sim/simulacion.js` | Repetir el experimento y resumir visitas por estante, por categoría y por nodo de pago |
| Métricas | `src/sim/metricas.js` | Promedio y desviación estándar muestral |
| Visualización | `src/view/` | Escena, plano, estantes y cliente en 3D |

## Verificación del cálculo

Además de las pruebas de la ruta con un plano pequeño de números redondos, hay
dos casos tomados del plano real y calculados a mano:

- `ENT` → parada de `L3` = **9,70 m**.
- `ENT` → parada de `PAN` = **1,43 m**.

Los dos están en `tests/grafo.test.js` y se ejecutan con `npm test`. Si el grafo
o Dijkstra cambian, la prueba falla. `tests/geometria.test.js` comprueba además
que ningún tramo de pasillo cruce un estante, una caja, el muro o los casilleros,
que cada parada quede al menos a 15 cm de un mueble, que los nodos estén dentro
del piso y que los muebles no se superpongan.

También se prueba que un estante con dos categorías se visite una sola vez, que
una categoría en varios estantes use el más cercano y que los tres archivos de
distribución cubran las 11 categorías comerciales más `pan`.

Los resultados que produce este modelo se presentan en el capítulo 4.

![Plano AS-IS con la distribución real](../evidencias/etapa13_plano_asis.png)

*Figura 2. Plano AS-IS corregido (6 × 13,1 m en L) con la distribución real confirmada. L4, L5 y R5 quedan libres porque el autor no indicó su contenido.*

[PENDIENTE: actualizar la tabla de parámetros cuando se midan los valores reales
del local, se complete el contenido de L4, L5 y R5 y se carguen las ventas por
ticket.]
