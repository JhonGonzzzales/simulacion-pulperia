# 4. Resultados y propuesta de mejora

> **BORRADOR.** La distribución AS-IS es la del local en los **26 estantes**
> confirmados (incluidos L1, L2, L4, L5 y R5). Las canastas se asumen reales por
> indicación del autor; los TO-BE, la velocidad y el tiempo por categoría siguen
> siendo propuestas o supuestos. **Todavía no son los resultados definitivos.**
> Cuando se midan los tiempos en el local, se vuelve a correr el modelo y se
> reemplazan las tablas.

## Condiciones de la corrida

- Modelo: grafo de pasillos del plano 6 × 13,1 m en L, camino más corto con
  Dijkstra.
- Distribución AS-IS: levantamiento real del local (26 estantes; los 26 con
  categoría).
- TO-BE A y B: propuestas de prueba; conservan el número de estantes por
  categoría del AS-IS.
- 30 réplicas con semillas 1 a 30.
- 45 compras por réplica (1.350 compras en total por escenario).
- Las mismas canastas y las mismas semillas en los tres escenarios; solo cambia
  el archivo de distribución.
- Velocidad de caminata: 1.0 m/s. Tiempo fijo por categoría: 12 s.
- Comando que genera los datos: `npm run comparar`.

## Comparación de los tres escenarios

| Escenario | Compra | Salida | Total | Desv. est. | Tiempo | Desv. est. | Mejora distancia | Mejora tiempo |
|---|---|---|---|---|---|---|---|---|
| AS-IS | 13,55 m | 6,57 m | 20,13 m | 0,67 m | 44,50 s | 1,80 s | — | — |
| TO-BE A (rotación) | 12,24 m | 6,57 m | 18,81 m | 0,68 m | 43,18 s | 1,83 s | **6,5%** | **3,0%** |
| TO-BE B (afinidad) | 13,36 m | 6,57 m | 19,93 m | 0,62 m | 44,31 s | 1,74 s | **1,0%** | **0,4%** |

La **TO-BE A** es la que más reduce el recorrido: 1,32 m menos por compra en
promedio. La **TO-BE B** apenas reduce 0,20 m. En los dos casos la mejora viene
toda del tramo de **compra**; la **salida** no cambia (6,57 m en los tres
escenarios) porque las dos cajas y la puerta no se mueven. Con los 26 estantes
confirmados (L4, L5 y R5 ya cerca de la entrada), el AS-IS mejora y el margen de
las propuestas se reduce.

![Comparación de distancia y tiempo por escenario](../evidencias/etapa13_comparacion.png)

*Figura 3. Comparación de distancia y tiempo promedio por escenario.*

## Por qué la mejora en tiempo es menor que la de distancia

En el AS-IS, una compra promedio dura 44,50 s. De ese total, 20,13 s son
caminata (distancia total a 1 m/s) y los 24,37 s restantes son el tiempo fijo de
búsqueda y toma de productos (≈2,03 categorías × 12 s).

Por eso, aunque la TO-BE A reduce la distancia 6,5%, el tiempo baja solo 3,0%:
reubicar categorías acorta el camino, pero no reduce el tiempo que el cliente
pasa frente al estante buscando el producto. Para bajar el tiempo de forma
significativa habría que actuar también sobre el surtido, la señalización o el
tiempo de atención.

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

Sobre 1.350 compras. Una compra puede visitar varios estantes, por eso los
porcentajes no suman 100%.

| Estante | Categorías | Visitas | % de compras |
|---|---|---|---:|---:|
| PAN | Pan casero | 1.189 | 88,1% |
| I4 | Golosinas, abarrotes | 610 | 45,2% |
| L5 | Bebidas, cigarrillos | 273 | 20,2% |
| I5B | Limpieza | 252 | 18,7% |
| GALLETAS | Golosinas | 91 | 6,7% |
| HELADOS | Congelados | 81 | 6,0% |
| R3 | Limpieza, cuidado personal | 72 | 5,3% |
| R5 | Cuidado personal | 58 | 4,3% |
| T3 | Abarrotes, mascotas | 36 | 2,7% |
| SNACKS | Snacks | 36 | 2,7% |
| T2 | Lácteos, congelados | 28 | 2,1% |
| ELECTRO | Hogar y varios | 16 | 1,2% |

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
| AS-IS | 385 (28,5%) | 949 (70,3%) | 16 (1,2%) |
| TO-BE A | 385 (28,5%) | 949 (70,3%) | 16 (1,2%) |
| TO-BE B | 385 (28,5%) | 949 (70,3%) | 16 (1,2%) |

Los tres escenarios dan casi los mismos pagos porque el último estante visitado
cae en la misma zona. `P2` se usa poco porque el pasillo derecho está bloqueado
por la caja C2 y casi siempre conviene pagar en `P1` o `P1W`. La regla «paga en
el nodo más cercano» es un supuesto: si en el local hay una caja obligatoria o
una fila preferida, el modelo debe cambiarse a una caja fija y volver a correr.

## Propuesta

Con los datos actuales, la propuesta es la **TO-BE A**: acercar a la entrada las
categorías de mayor frecuencia y dejar hacia el fondo las de menor rotación.

- Reduce la distancia promedio 6,5% y el tiempo 3,0% sin obras ni compra de
  equipo: solo se mueven productos entre estantes existentes.
- Es más simple de aplicar que la TO-BE B y, en esta corrida, da mejor resultado.
- La TO-BE B (agrupar lo que se compra junto) casi no mejora (1,0% de distancia,
  0,4% de tiempo), porque el ahorro por afinidad no compensa que abarrotes
  quede en L3, más lejos que I4 en el AS-IS.
- La propuesta conserva el número de estantes por categoría del AS-IS (abarrotes
  11, bebidas 3, cuidado personal 3, etc.), para no comparar una distribución
  real contra una que supone más espacio.
- Una prueba de sensibilidad quitando el pan de las canastas mantiene el orden:
  A mejora 7,2% y B 1,1% en distancia. La conclusión no depende de que el pan
  esté o no en la canasta.

Antes de ejecutar el cambio hay que confirmar en el local que el espacio físico
de cada estante alcance para la categoría que se le quiere asignar (góndolas,
refrigeradoras y bodega) y que el movimiento no afecte la vigilancia o la
reposición. Esa verificación no la puede hacer el simulador. Además, la
frecuencia usada para ordenar viene de las unidades vendidas en 30 días, no de
las compras por ticket: debe confirmarse con el detalle por venta antes de tomar
una decisión definitiva.

## Evidencia

- `docs/resultados.csv`: una fila por réplica y escenario (compra, salida,
  total y tiempo).
- `docs/visitas.csv`: visitas por estante en cada escenario.
- `docs/visitas_categoria.csv`: visitas por categoría en cada escenario.
- `docs/pagos.csv`: compras por nodo de pago en cada escenario.
- `docs/rotacion_categoria.csv`: unidades y monto vendidos por categoría en los
  últimos 30 días.
- `data/productos_categoria.csv`: los 378 productos vendidos y su categoría.
- `docs/evidencias/etapa10_plano_grafo.png`: vista 3D del plano y la asignación.
- `npm test`: 53 pruebas, incluidas las distancias calculadas a mano
  ENT→L3 = 9,70 m y ENT→PAN = 1,43 m, y la validación geométrica de pasillos.

[PENDIENTE: medir velocidad y tiempo por categoría, confirmar el tipo de T2,
confirmar la medida del techo de plástico con cinta, validar con 10 a 15
recorridos observados y agregar el intervalo de confianza de la diferencia entre
escenarios.]
