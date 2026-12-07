# 4. Resultados y propuesta de mejora

> **BORRADOR.** La distribución AS-IS es la del local, pero los TO-BE, las
> canastas, la velocidad y el tiempo por categoría siguen siendo datos de prueba
> o supuestos. **Todavía no son los resultados definitivos.** Cuando se carguen
> las ventas reales y se midan los tiempos, se vuelve a correr el modelo y se
> reemplazan las tablas.

## Condiciones de la corrida

- Modelo: grafo de pasillos del plano 6 × 12 m, camino más corto con Dijkstra.
- Distribución AS-IS: levantamiento real del local (17 estantes, 11 categorías).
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
| AS-IS | 14.15 m | 3.16 m | 17.31 m | 1.07 m | 40.17 s | 2.09 s | — | — |
| TO-BE A (rotación) | 9.89 m | 3.34 m | 13.23 m | 0.47 m | 36.09 s | 1.56 s | **23.6%** | **10.2%** |
| TO-BE B (afinidad) | 11.94 m | 3.16 m | 15.10 m | 0.78 m | 37.96 s | 1.74 s | **12.7%** | **5.5%** |

La **TO-BE A** es la que más reduce el recorrido: 4.08 m menos por compra en
promedio. La **TO-BE B** reduce 2.21 m. En los dos casos la mejora viene casi
toda del tramo de **compra**; la **salida** cambia apenas (3.16 → 3.34 / 3.16 m)
porque las dos cajas están cerca de la puerta y no se mueven.

![Comparación de distancia y tiempo por escenario](../evidencias/etapa13_comparacion.png)

*Figura 3. Comparación de distancia y tiempo promedio por escenario.*

## Por qué la mejora en tiempo es menor que la de distancia

En el AS-IS, una compra promedio dura 40.17 s. De ese total, 17.31 s son
caminata (distancia total a 1 m/s) y los 22.86 s restantes son el tiempo fijo de
búsqueda y toma de productos (≈1.91 categorías × 12 s).

Por eso, aunque la TO-BE A reduce la distancia 23.6%, el tiempo baja solo 10.2%:
reubicar categorías acorta el camino, pero no reduce el tiempo que el cliente
pasa frente al estante buscando el producto. Para bajar el tiempo de forma
significativa habría que actuar también sobre el surtido, la señalización o el
tiempo de atención.

## Ejemplo de una compra

Con la distribución AS-IS y la canasta «Golosinas y galletas, Snacks»:

| Tramo | Recorrido | Distancia |
|---|---|---|
| Compra | ENT → L3 (snacks + golosinas) → P1W | 4.10 m |
| Salida | P1W → ENT | 2.90 m |
| Total | — | **7.00 m** |

El estante L3 tiene las dos categorías, así que el cliente hace **una sola
parada**. Tiempo: 7.00 s de caminata + 2 × 12 s = **31.00 s**. El cliente paga
en `P1W`.

## Visitas por estante (AS-IS)

Sobre 1.350 compras. Una compra puede visitar varios estantes, por eso los
porcentajes no suman 100%.

| Estante | Categorías | Visitas | % de compras |
|---|---|---|---:|---:|
| L2 | Bebidas, cigarrillos, snacks | 464 | 34.4% |
| I4 | Golosinas, abarrotes | 426 | 31.6% |
| L3 | Snacks, golosinas | 349 | 25.9% |
| T2 | Lácteos, congelados | 317 | 23.5% |
| R4 | Limpieza, cuidado personal | 306 | 22.7% |
| I3 | Abarrotes | 185 | 13.7% |
| B1 | Hogar y varios | 126 | 9.3% |
| T3 | Abarrotes, mascotas | 63 | 4.7% |
| R3 | Limpieza, cuidado personal | 50 | 3.7% |

Ocho estantes (T1, L1, I1A, I1B, R1, R2, I2, I5) no se visitan en ninguna
compra. No es un error: el cliente va al **estante más cercano** de cada
categoría y, como Abarrotes y Bebidas están en varios estantes, siempre elige el
primero que encuentra. El modelo no distingue productos dentro de una categoría;
por eso no recorre los demás estantes de abarrotes. Es una limitación declarada.

## Pagos por nodo

| Escenario | P1 | P1W | P2 |
|---|---:|---:|---:|
| AS-IS | 0 (0.0%) | 998 (73.9%) | 352 (26.1%) |
| TO-BE A | 0 (0.0%) | 761 (56.4%) | 589 (43.6%) |
| TO-BE B | 0 (0.0%) | 994 (73.6%) | 356 (26.4%) |

`P1` nunca se elige porque `P1W` y `P2` siempre quedan más cerca de la última
parada. Es una consecuencia de la regla «paga en el nodo más cercano» y está
declarada como supuesto. Si en el local hay una caja obligatoria o una fila
preferida, el modelo debe cambiarse a una caja fija y volver a correr.

## Propuesta

Con los datos actuales, la propuesta es la **TO-BE A**: acercar a la entrada las
categorías de mayor frecuencia y dejar hacia el fondo las de menor rotación.

- Reduce la distancia promedio 23.6% y el tiempo 10.2% sin obras ni compra de
  equipo: solo se mueven productos entre estantes existentes.
- Es más simple de aplicar que la TO-BE B y, en esta corrida, da mejor resultado.
- La TO-BE B (agrupar lo que se compra junto) también mejora, pero menos
  (12.7% de distancia), porque el ahorro por afinidad no compensa la distancia
  desde la entrada.
- La propuesta conserva el número de estantes por categoría del AS-IS, para no
  comparar una distribución real contra una que supone más espacio.

Antes de ejecutar el cambio hay que confirmar en el local que el espacio físico
de cada estante alcance para la categoría que se le quiere asignar (góndolas,
refrigeradoras y bodega) y que el movimiento no afecte la vigilancia o la
reposición. Esa verificación no la puede hacer el simulador. Además, la
frecuencia usada para ordenar es supuesta: debe reemplazarse por las ventas
reales antes de tomar una decisión definitiva.

## Evidencia

- `docs/resultados.csv`: una fila por réplica y escenario (compra, salida,
  total y tiempo).
- `docs/visitas.csv`: visitas por estante en cada escenario.
- `docs/visitas_categoria.csv`: visitas por categoría en cada escenario.
- `docs/pagos.csv`: compras por nodo de pago en cada escenario.
- `docs/evidencias/etapa10_plano_grafo.png`: vista 3D del plano y la asignación.
- `npm test`: 37 pruebas, incluidas las distancias obligatorias ENT→L3 = 3.50 m
  y ENT→B1 = 4.50 m.

[PENDIENTE: reemplazar las canastas y los tiempos por datos reales, validar con
10 a 15 recorridos observados y agregar el intervalo de confianza de la
diferencia entre escenarios.]
