# 3.3. Construcción y parametrización del modelo

## Representación del local

El local se representa con un plano en metros, visto desde arriba:

- El eje **x** va de 0 a 6 m (ancho).
- El eje **y** va de 0, en la pared de la entrada, hasta 12 m (largo).

Sobre ese plano se ubican la entrada, las dos cajas, el muro central y 17
estantes o islas. En la visualización 3D la profundidad se dibuja sobre el eje
Z, porque en Three.js el eje Y es la altura.

La geometría vive en `data/plano_asis.json`. No cambia entre escenarios: lo que
cambia es la asignación de categorías.

## Grafo de pasillos

El plano define **31 nodos** y **12 polilíneas** de pasillo. Cada polilínea une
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
| `id` | Identificarlo en la asignación y en pantalla (`L3`, `B1`, `I4`…) |
| `cx`, `cy`, `largo`, `prof`, `orient` | Dibujarlo en 3D |
| `nodo_parada` | Nodo del pasillo donde se detiene el cliente (lo usa la ruta) |

La separación entre el mueble y su nodo de parada evita que el cliente "entre"
al estante: el recorrido se mide entre nodos del pasillo.

## Asignación de categorías

El modelo usa ocho categorías: bebidas, snacks, lácteos, abarrotes, conservas,
panadería, higiene y limpieza. Cada una se asigna a un estante distinto
mediante un archivo `data/asignacion_*.json`.

La función `crearEscenario` cruza el plano con la asignación y devuelve, para
cada categoría, su estante y su nodo de parada. También reúne los nodos de pago
de todas las cajas (`P1`, `P1W` y `P2`). Si una categoría apunta a un estante
inexistente, si dos categorías comparten estante o si un `nodo_parada` no existe,
el programa lanza un error en vez de calcular una ruta inválida.

## Canastas de compra

Cada compra se representa como una lista de categorías, obtenida de las ventas.
En cada réplica se eligen al azar tantas canastas como ventas tenga el archivo,
con reposición (una venta puede salir más de una vez). Así se generan "días"
distintos a partir de la misma información.

## Regla de recorrido

El recorrido de un cliente es:

1. Entra al local por el nodo `ENT`.
2. Mientras queden categorías pendientes, calcula con Dijkstra la distancia a
   cada parada pendiente y va a la **más cercana**. Se detiene en su nodo de
   parada.
3. Cuando termina, va al **nodo de pago más cercano** entre los de todas las
   cajas (`P1`, `P1W`, `P2`).
4. Vuelve a `ENT`, que es la misma puerta de entrada.

No se visita dos veces la misma categoría aunque la canasta la repita.

## Cálculo de las distancias y del tiempo

La distancia se separa en tres partes, porque no significan lo mismo:

```
distancia de compra = ENT -> paradas -> nodo de pago
distancia de salida = nodo de pago -> ENT
distancia total     = compra + salida
```

La distancia de compra es la que se puede reducir reubicando categorías. La de
salida depende sobre todo de la posición de las cajas, que no cambia entre
escenarios.

El tiempo se calcula como:

```
tiempo = distancia total / velocidad + (número de categorías × tiempo por categoría)
```

El segundo término representa buscar y tomar cada producto. No se incluye el
tiempo de pago, porque el estudio se concentra en el recorrido.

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
| Ancho del local | 6 m | Aproximado (croquis a mano) |
| Largo del local | 12 m | Aproximado (croquis a mano) |
| Estantes o islas | 17 | Aproximado (croquis a mano) |
| Nodos del grafo | 31 | Aproximado (croquis a mano) |
| Categorías modeladas | 8 | Propuesta |
| Velocidad de caminata | 1.0 m/s | Supuesto |
| Tiempo por categoría | 12 s | Supuesto |
| Número de réplicas | 30 | Decisión de diseño |
| Compras por réplica | 45 (igual al número de ventas del archivo) | Decisión de diseño |
| Canastas | 45 ventas de ejemplo | Datos de prueba |

Los parámetros de tiempo se cambian en `src/sim/config.js`; la geometría en
`data/plano_asis.json`; la distribución en `data/asignacion_*.json`. La lógica
no se modifica.

## Estructura del programa

| Parte | Archivo | Responsabilidad |
|---|---|---|
| Parámetros | `src/sim/config.js` | Velocidad, tiempo por categoría, réplicas y semilla |
| Grafo | `src/sim/grafo.js` | Construir el grafo del plano y calcular el camino más corto (Dijkstra) |
| Escenario | `src/sim/escenario.js` | Cruzar el plano con la asignación: paradas y nodos de pago |
| Ruta | `src/sim/ruta.js` | Orden de visita, pago, camino y distancias de compra, salida y total |
| Canastas | `src/sim/canastas.js` | Leer las ventas y armar las canastas |
| Aleatoriedad | `src/sim/rng.js` | Generador con semilla |
| Réplicas | `src/sim/simulacion.js` | Repetir el experimento y resumir visitas por estante y por nodo de pago |
| Métricas | `src/sim/metricas.js` | Promedio y desviación estándar muestral |
| Visualización | `src/view/` | Escena, plano, estantes y cliente en 3D |

## Verificación del cálculo

Además de las pruebas de la ruta con un plano pequeño de números redondos, hay
dos casos tomados del plano real y calculados a mano:

- `ENT` → parada de `L3` = **3.50 m**.
- `ENT` → parada de `B1` = **4.50 m**.

Los dos están en `tests/grafo.test.js` y se ejecutan con `npm test`. Si el grafo
o Dijkstra cambian, la prueba falla.

Los resultados que produce este modelo se presentan en el capítulo 4.

[PENDIENTE: actualizar la tabla de parámetros cuando se midan los valores reales
del local.]
