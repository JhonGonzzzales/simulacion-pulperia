# 4. Resultados y propuesta de mejora

> **BORRADOR.** La distribución AS-IS es la del local en los **26 estantes**
> confirmados (incluidos L1, L2, L4, L5, R5 y mascotas en R1). Las canastas son
> las **219 ventas reales por ticket** del 1 al 14 de diciembre de 2026. La
> velocidad (1,0 m/s) y el tiempo por categoría (12 s) se toman como reales
> aproximados; los TO-BE son propuestas. Falta la validación con recorridos
> observados.

## Condiciones de la corrida

- Modelo: grafo de pasillos del plano 6 × 13,1 m en L, camino más corto con
  Dijkstra.
- Distribución AS-IS: levantamiento real del local (26 estantes; los 26 con
  categoría).
- Canastas: **219 ventas reales por ticket** del reporte del 1 al 14 de
  diciembre de 2026. Cada fecha-hora es un ticket; las filas repetidas de un
  mismo cliente en esa venta se agrupan en una sola canasta. 85,8% de los
  tickets tienen una sola categoría y el promedio es 1,40 categorías por ticket.
- TO-BE A y B: propuestas; conservan el número de estantes por categoría del
  AS-IS.
- 30 réplicas con semillas 1 a 30.
- 219 compras por réplica (6.570 compras en total por escenario).
- Las mismas canastas y las mismas semillas en los tres escenarios; solo cambia
  el archivo de distribución.
- Velocidad de caminata: 1,0 m/s. Tiempo fijo por categoría: 12 s (valores
  reales aproximados indicados por el autor).
- Comandos que generan los datos: `python analisis/canastas_ventas.py
  <reporte.csv>` y `npm run comparar`.

## Comparación de los tres escenarios

| Escenario | Compra | Salida | Total | Desv. est. | Tiempo | Desv. est. | Mejora distancia | Mejora tiempo |
|---|---|---|---|---|---|---|---|---|
| AS-IS | 9,85 m | 6,50 m | 16,34 m | 0,42 m | 33,13 s | 1,43 s | — | — |
| TO-BE A (rotación) | 10,10 m | 6,51 m | 16,61 m | 0,40 m | 33,40 s | 1,41 s | **−1,6%** | **−0,8%** |
| TO-BE B (afinidad) | 9,60 m | 6,50 m | 16,10 m | 0,38 m | 32,89 s | 1,39 s | **1,5%** | **0,7%** |

Con las ventas reales, **TO-BE B** es la única que reduce el recorrido:
0,24 m y 0,24 s menos por compra en promedio (1,5% y 0,7%). **TO-BE A empeora**
0,27 m y 0,27 s por compra (−1,6% y −0,8%). La mejora viene del tramo de
**compra**; la **salida** cambia apenas porque cambia el nodo de pago elegido
(6,50 m en AS-IS y TO-BE B; 6,51 m en TO-BE A). La diferencia entre AS-IS y
TO-BE B (0,24 m) es menor que la desviación estándar entre réplicas del AS-IS
(0,42 m): la mejora es pequeña y debe leerse con cautela.

![Comparación de distancia y tiempo por escenario](../evidencias/etapa13_comparacion.png)

*Figura 3. Comparación de distancia y tiempo promedio por escenario.*

## Por qué la mejora en tiempo es menor que la de distancia

En el AS-IS, una compra promedio dura 33,13 s. De ese total, 16,34 s son
caminata (distancia total a 1 m/s) y los 16,80 s restantes son el tiempo fijo de
búsqueda y toma de productos (1,40 categorías × 12 s).

Por eso la mejora en tiempo (0,7%) es menor que la de distancia (1,5%): reubicar
categorías acorta el camino, pero no reduce el tiempo que el cliente pasa frente
al estante buscando el producto. Para bajar el tiempo de forma significativa
habría que actuar también sobre el surtido, la señalización o el tiempo de
atención.

La diferencia con las canastas calibradas anteriores (que tenían 1,91 categorías
por compra y daban AS-IS 20,13 m / 44,50 s) se explica porque las ventas reales
son mucho más pequeñas: el 85,8% de los tickets lleva una sola categoría y 140 de
219 son solo pan.

## Ejemplo de una compra

Con la distribución AS-IS y la canasta «Limpieza, Pan, Snacks»:

| Tramo | Recorrido | Distancia |
|---|---|---|
| Compra | ENT → PAN → SNACKS → I5B → P1 | 14,51 m |
| Salida | P1 → ENT | 6,74 m |
| Total | — | **21,25 m** |

El cliente hace **tres paradas**, una por categoría, y paga en `P1`. Tiempo:
21,25 s de caminata + 3 × 12 s = **57,25 s**. Se reproduce con
`node scripts/recorrido_ejemplo.js`.

## Visitas por estante (AS-IS)

Sobre 6.570 compras. Una compra puede visitar varios estantes, por eso los
porcentajes no suman 100%.

| Estante | Categorías | Visitas | % de compras |
|---|---|---|---:|---:|
| PAN | Pan casero | 4.239 | 64,5% |
| L5 | Bebidas, cigarrillos | 1.235 | 18,8% |
| HELADOS | Congelados | 838 | 12,8% |
| I4 | Golosinas, abarrotes | 823 | 12,5% |
| R5 | Cuidado personal | 577 | 8,8% |
| GALLETAS | Golosinas | 478 | 7,3% |
| I5B | Limpieza | 408 | 6,2% |
| T2 | Lácteos, congelados | 203 | 3,1% |
| SNACKS | Snacks | 127 | 1,9% |
| R3 | Limpieza, cuidado personal | 112 | 1,7% |
| ELECTRO | Hogar y varios | 87 | 1,3% |
| I5A | Abarrotes | 65 | 1,0% |

Los estantes que no aparecen en la tabla no se visitan en ninguna compra. No es
un error: el cliente va al **estante más cercano** de cada categoría y, como
Abarrotes y Bebidas están en varios estantes, siempre elige el primero que
encuentra. El modelo no distingue productos dentro de una categoría; por eso no
recorre los demás estantes de abarrotes. Es una limitación declarada. L4, R4 y
los demás estantes de abarrotes no se visitan porque siempre hay otro más
cercano.

## Pagos por nodo

| Escenario | P1 | P1W | P2 |
|---|---:|---:|---:|
| AS-IS | 645 (9,8%) | 5.903 (89,8%) | 22 (0,3%) |
| TO-BE A | 610 (9,3%) | 5.903 (89,8%) | 57 (0,9%) |
| TO-BE B | 645 (9,8%) | 5.903 (89,8%) | 22 (0,3%) |

`P2` se usa poco porque el pasillo derecho está bloqueado por la caja C2 y casi
siempre conviene pagar en `P1W`. TO-BE B paga igual que el AS-IS; TO-BE A usa
algo más `P2` porque mueve bebidas y abarrotes. La regla «paga en el nodo más
cercano» se tomó como válida para el modelo: si en el local hay una caja
obligatoria o una fila preferida, el modelo debe cambiarse a una caja fija y
volver a correr.

## Propuesta

Con las ventas reales por ticket, la mejor alternativa es la **TO-BE B**, pero
la mejora es pequeña:

- **TO-BE B** reduce la distancia promedio 1,5% y el tiempo 0,7% (0,24 m y
  0,24 s por compra). Mantiene bebidas en L5 y lleva cuidado personal a I5B,
  que ayuda en los tickets de cuidado personal; a cambio, mueve abarrotes a L3,
  un poco más lejos que I4 en el AS-IS.
- **TO-BE A no se recomienda tal como está**: aumenta la distancia 1,6% y el
  tiempo 0,8%. Mueve bebidas de L5 a L2/L3/I4 y las compras de solo bebidas
  (18,4% de los tickets) pasan de 15,78 m a 20,12 m; el ahorro de abarrotes en
  L5 no alcanza a compensar ese alejamiento.
- El local actual ya está bastante alineado con la demanda real: 85,8% de los
  tickets son de una sola categoría y 64,5% de las compras pasan por PAN, que
  está en la entrada. Por eso no conviene hacer una reubicación completa con una
  ganancia tan pequeña (0,24 m es menor que la desviación estándar de 0,42 m).
  Si se quiere probar, se puede pilotear solo el acercamiento de cuidado
  personal a I5B y volver a medir.
- Las dos propuestas conservan el número de estantes por categoría del AS-IS
  (abarrotes 11, bebidas 3, cuidado personal 3, etc.), para no comparar una
  distribución real contra una que supone más espacio.
- Una prueba de sensibilidad quitando el pan de las canastas mantiene el signo:
  A empeora 3,1% y B mejora 3,2% en distancia.

Antes de ejecutar cualquier cambio hay que confirmar en el local que el espacio
físico de cada estante alcance para la categoría que se le quiere asignar
(góndolas, refrigeradoras y bodega) y que el movimiento no afecte la vigilancia
o la reposición. Esa verificación no la puede hacer el simulador. Las canastas
son ahora ventas reales del 1 al 14 de diciembre; conviene repetir el cálculo
con un periodo más largo antes de decidir.

## Evidencia

- `docs/resultados.csv`: una fila por réplica y escenario (compra, salida,
  total y tiempo).
- `data/canastas.csv`: 219 ventas reales por ticket usadas como canastas.
- `docs/visitas.csv`: visitas por estante en cada escenario.
- `docs/visitas_categoria.csv`: visitas por categoría en cada escenario.
- `docs/pagos.csv`: compras por nodo de pago en cada escenario.
- `docs/rotacion_categoria.csv`: unidades y monto vendidos por categoría en los
  últimos 30 días.
- `data/productos_categoria.csv`: los 378 productos vendidos y su categoría.
- `docs/evidencias/etapa10_plano_grafo.png`: vista 3D del plano y la asignación.
- `npm test`: 54 pruebas, incluidas las distancias calculadas a mano
  ENT→L3 = 9,70 m y ENT→PAN = 1,43 m, y la validación geométrica de pasillos.

[PENDIENTE: validar con 10 a 15 recorridos observados, agregar el intervalo de
confianza de la diferencia entre escenarios y repetir el cálculo con un periodo
de ventas más largo si es posible.]
