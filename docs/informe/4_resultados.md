# 4. Resultados y propuesta de mejora

> **BORRADOR.** La distribución AS-IS es la del local en los estantes
> confirmados, pero los TO-BE, las canastas, la velocidad y el tiempo por
> categoría siguen siendo propuestas o supuestos. **Todavía no son los resultados
> definitivos.** Cuando se carguen las ventas por ticket y se midan los tiempos,
> se vuelve a correr el modelo y se reemplazan las tablas.

## Condiciones de la corrida

- Modelo: grafo de pasillos del plano 6 × 13,1 m en L, camino más corto con
  Dijkstra.
- Distribución AS-IS: levantamiento real del local (26 estantes; 23 con categoría
  y L4, L5 y R5 libres).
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
| AS-IS | 14,85 m | 6,57 m | 21,42 m | 0,76 m | 45,79 s | 1,92 s | — | — |
| TO-BE A (rotación) | 12,24 m | 6,57 m | 18,81 m | 0,68 m | 43,18 s | 1,83 s | **12,2%** | **5,7%** |
| TO-BE B (afinidad) | 13,62 m | 6,57 m | 20,19 m | 0,66 m | 44,56 s | 1,78 s | **5,7%** | **2,7%** |

La **TO-BE A** es la que más reduce el recorrido: 2,61 m menos por compra en
promedio. La **TO-BE B** reduce 1,23 m. En los dos casos la mejora viene toda del
tramo de **compra**; la **salida** no cambia (6,57 m en los tres escenarios)
porque las dos cajas y la puerta no se mueven.

![Comparación de distancia y tiempo por escenario](../evidencias/etapa13_comparacion.png)

*Figura 3. Comparación de distancia y tiempo promedio por escenario.*

## Por qué la mejora en tiempo es menor que la de distancia

En el AS-IS, una compra promedio dura 45,79 s. De ese total, 21,42 s son
caminata (distancia total a 1 m/s) y los 24,37 s restantes son el tiempo fijo de
búsqueda y toma de productos (≈2,03 categorías × 12 s).

Por eso, aunque la TO-BE A reduce la distancia 12,2%, el tiempo baja solo 5,7%:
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
| L2 | Bebidas, cigarrillos, snacks | 273 | 20,2% |
| I5B | Limpieza | 252 | 18,7% |
| R3 | Limpieza, cuidado personal | 105 | 7,8% |
| GALLETAS | Golosinas | 91 | 6,7% |
| HELADOS | Congelados | 81 | 6,0% |
| T3 | Abarrotes, mascotas | 36 | 2,7% |
| SNACKS | Snacks | 36 | 2,7% |
| T2 | Lácteos, congelados | 28 | 2,1% |
| R4 | Limpieza, cuidado personal | 25 | 1,9% |
| ELECTRO | Hogar y varios | 16 | 1,2% |

Los estantes que no aparecen en la tabla no se visitan en ninguna compra. No es
un error: el cliente va al **estante más cercano** de cada categoría y, como
Abarrotes y Bebidas están en varios estantes, siempre elige el primero que
encuentra. El modelo no distingue productos dentro de una categoría; por eso no
recorre los demás estantes de abarrotes. Es una limitación declarada. L4, L5 y
R5 no tienen categoría, así que tampoco se visitan.

## Pagos por nodo

| Escenario | P1 | P1W | P2 |
|---|---:|---:|---:|
| AS-IS | 360 (26,7%) | 974 (72,1%) | 16 (1,2%) |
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

- Reduce la distancia promedio 12,2% y el tiempo 5,7% sin obras ni compra de
  equipo: solo se mueven productos entre estantes existentes.
- Es más simple de aplicar que la TO-BE B y, en esta corrida, da mejor resultado.
- La TO-BE B (agrupar lo que se compra junto) también mejora, pero menos
  (5,7% de distancia), porque el ahorro por afinidad no compensa que abarrotes
  quede más lejos de la entrada.
- La propuesta conserva el número de estantes por categoría del AS-IS, para no
  comparar una distribución real contra una que supone más espacio.
- Una prueba de sensibilidad con las canastas sin pan mantiene el orden: A
  mejora 13,6% y B 6,6% en distancia. La conclusión no depende de que el pan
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
- `npm test`: 41 pruebas, incluidas las distancias calculadas a mano
  ENT→L3 = 9,70 m y ENT→PAN = 1,43 m, y la validación geométrica de pasillos.

[PENDIENTE: reemplazar las canastas por ventas por ticket, medir velocidad y
tiempo por categoría, completar L4/L5/R5, validar con 10 a 15 recorridos
observados y agregar el intervalo de confianza de la diferencia entre
escenarios.]
