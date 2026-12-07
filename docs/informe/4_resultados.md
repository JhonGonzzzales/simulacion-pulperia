# 4. Resultados y propuesta de mejora

> **DATOS DE PRUEBA.** Los números de esta sección los produce el simulador,
> pero con entradas de prueba: un plano aproximado, tres asignaciones de
> categorías propuestas y 45 canastas generadas. **No son todavía los resultados
> del local real.** Cuando se carguen las medidas, la distribución y las ventas
> reales, se vuelve a correr el modelo y se reemplazan las tablas.

## Condiciones de la corrida

- Modelo: grafo de pasillos del plano 6 × 12 m, camino más corto con Dijkstra.
- 30 réplicas con semillas 1 a 30.
- 45 compras por réplica (1.350 compras en total por escenario).
- Las mismas canastas y las mismas semillas en los tres escenarios; solo cambia
  el archivo de asignación de categorías.
- Velocidad de caminata: 1.0 m/s. Tiempo fijo por categoría: 12 s.
- Comando que genera los datos: `npm run comparar`.

## Comparación de los tres escenarios

| Escenario | Compra | Salida | Total | Desv. est. | Tiempo | Desv. est. | Mejora distancia | Mejora tiempo |
|---|---|---|---|---|---|---|---|---|
| AS-IS | 19.58 m | 3.42 m | 23.01 m | 1.19 m | 51.46 s | 2.18 s | — | — |
| TO-BE A (rotación) | 15.69 m | 3.33 m | 19.02 m | 1.43 m | 47.48 s | 2.27 s | **17.3%** | **7.7%** |
| TO-BE B (afinidad) | 17.57 m | 3.41 m | 20.99 m | 0.99 m | 49.44 s | 2.02 s | **8.8%** | **3.9%** |

La **TO-BE A** es la que más reduce el recorrido: 3.99 m menos por compra en
promedio. La **TO-BE B** reduce 2.02 m. En los dos casos la mejora viene casi
toda del tramo de **compra**; la **salida** cambia apenas (3.42 → 3.33 / 3.41 m)
porque las dos cajas están cerca de la puerta y no se mueven.

## Por qué la mejora en tiempo es menor que la de distancia

En el AS-IS, una compra promedio dura 51.46 s. De ese total, 23.01 s son
caminata (distancia total a 1 m/s) y los 28.45 s restantes son el tiempo fijo de
búsqueda y toma de productos (≈2.4 categorías × 12 s).

Por eso, aunque la TO-BE A reduce la distancia 17.3%, el tiempo baja solo 7.7%:
reubicar categorías acorta el camino, pero no reduce el tiempo que el cliente
pasa frente al estante buscando el producto. Para bajar el tiempo de forma
significativa habría que actuar también sobre el surtido, la señalización o el
tiempo de atención.

## Ejemplo de una compra

Con la asignación AS-IS y la canasta «bebidas, snacks»:

| Tramo | Recorrido | Distancia |
|---|---|---|
| Compra | ENT → Snacks (L3) → Bebidas (B1) → P2 | 8.90 m |
| Salida | P2 → ENT | 3.90 m |
| Total | — | **12.80 m** |

Tiempo: 12.80 s de caminata + 2 × 12 s = **36.80 s**. El cliente paga en `P2`.

## Visitas por estante (AS-IS)

Sobre 1.350 compras. Una compra puede visitar varios estantes, por eso los
porcentajes no suman 100%.

| Estante | Categoría | Visitas | % de compras |
|---|---|---|---|
| B1 | Bebidas | 655 | 48.5% |
| R2 | Abarrotes | 531 | 39.3% |
| L2 | Lácteos | 378 | 28.0% |
| L3 | Snacks | 367 | 27.2% |
| L1 | Conservas | 326 | 24.1% |
| R1 | Higiene | 321 | 23.8% |
| T2 | Limpieza | 314 | 23.3% |
| R4 | Panadería | 309 | 22.9% |

Bebidas y abarrotes concentran las visitas, pero en el AS-IS están lejos uno del
otro: B1 junto a la entrada y R2 a media profundidad sobre la góndola derecha.
Esa separación explica buena parte del recorrido.

## Pagos por nodo

| Escenario | P1 | P1W | P2 |
|---|---|---|---|
| AS-IS | 0 (0.0%) | 643 (47.6%) | 707 (52.4%) |
| TO-BE A | 0 (0.0%) | 767 (56.8%) | 583 (43.2%) |
| TO-BE B | 0 (0.0%) | 655 (48.5%) | 695 (51.5%) |

`P1` nunca se elige porque `P1W` y `P2` siempre quedan más cerca de la última
parada. Es una consecuencia de la regla «paga en el nodo más cercano» y está
declarada como supuesto. Si en el local hay una caja obligatoria o una fila
preferida, el modelo debe cambiarse a una caja fija y volver a correr.

## Propuesta

Con los datos de prueba, la propuesta es la **TO-BE A**: acercar a la entrada
las categorías de mayor frecuencia (bebidas, abarrotes, lácteos, snacks) y dejar
hacia el fondo las de menor rotación (conservas, panadería, higiene, limpieza).

- Reduce la distancia promedio 17.3% y el tiempo 7.7% sin obras ni compra de
  equipo: solo se mueven productos entre estantes existentes.
- Es más simple de aplicar que la TO-BE B y, en esta corrida, da mejor resultado.
- La TO-BE B (agrupar lo que se compra junto) también mejora, pero menos
  (8.8% de distancia), porque el ahorro por afinidad no compensa la distancia
  desde la entrada.

Antes de ejecutar el cambio hay que confirmar en el local que el espacio físico
de cada estante alcance para la categoría que se le quiere asignar (góndolas,
refrigeradoras y bodega) y que el movimiento no afecte la vigilancia o la
reposición. Esa verificación no la puede hacer el simulador.

## Evidencia

- `docs/resultados.csv`: una fila por réplica y escenario (compra, salida,
  total y tiempo).
- `docs/visitas.csv`: visitas por estante en cada escenario.
- `docs/pagos.csv`: compras por nodo de pago en cada escenario.
- `docs/evidencias/etapa10_plano_grafo.png`: vista 3D del plano y la asignación.
- `npm test`: 29 pruebas, incluidas las distancias obligatorias ENT→L3 = 3.50 m
  y ENT→B1 = 4.50 m.

[PENDIENTE: reemplazar todas las tablas por los resultados con el plano medido,
la distribución real y las ventas reales. Agregar la validación de la sección
3.4 con 10 a 15 recorridos observados y el intervalo de confianza de la
diferencia entre escenarios.]
