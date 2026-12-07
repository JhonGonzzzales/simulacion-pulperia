# Simulación 3D de la ubicación de productos en una pulpería

Proyecto de **Modelado y Simulación de Sistemas**. Simula en 3D (Three.js) el
recorrido de compra de los clientes de una pulpería para comparar la
distribución actual de las categorías (AS-IS) con alternativas de reubicación
(TO-BE), usando como métricas la distancia y el tiempo promedio por compra.

## Estado actual: etapas 1 a 12 completadas

- **Etapa 1:** proyecto base con Vite y escena 3D del local.
- **Etapa 2:** las zonas se leen de un JSON y se dibujan con etiqueta.
- **Etapa 3:** lógica de simulación en `src/sim` con tests en Node.
- **Etapa 4:** réplicas y métricas desde la terminal.
- **Etapa 5:** cliente animado en 3D siguiendo la ruta calculada.
- **Etapa 6:** panel con métricas y botones de escenario.
- **Etapa 7:** comparación de escenarios y exportación de `docs/resultados.csv`.
- **Etapa 8:** plano real 6 × 12 m con grafo de pasillos y Dijkstra.
- **Etapa 9:** asignación categoría → estante y ruta con distancias de compra,
  salida y total.
- **Etapa 10:** vista 3D del plano nuevo, animación por nodos y panel con
  AS-IS / TO-BE A / TO-BE B.
- **Etapa 11:** scripts de terminal migrados al grafo, CSV nuevos y retiro del
  modelo anterior.
- **Etapa 12:** informe (1.3, 2.2, 3.1, 3.3), guía de defensa y borrador de la
  sección 4 actualizados al modelo de grafo.

Los resultados siguen siendo **con datos de prueba y supuestos**. Al medir el
local y cargar las ventas reales, los números cambian; el código no.

## Etapas 8 a 12: modelo sobre el plano real

El plano vive en `data/plano_asis.json` y trae el local de **6 × 12 m** con sus
pasillos, estantes, muro central y dos cajas. El escenario ya no cambia el
plano: cambia solo la **asignación** categoría → estante
(`data/asignacion_*.json`).

- Grafo y camino más corto en `src/sim/grafo.js`, con los dos casos obligatorios
  como tests: ENT→L3 = **3.50 m** y ENT→B1 = **4.50 m**.
- Ruta en `src/sim/ruta.js`: parada más cercana, pago en el nodo más cercano y
  tres distancias (compra, salida, total).
- Vista en `src/view/plano3d.js`, animación por nodos en
  `src/view/clientes.js` y panel con los tres escenarios.
- Los scripts de terminal (`replicas.js`, `comparar.js`, `recorrido_ejemplo.js`)
  usan el mismo modelo. La comparación guarda compra, salida, total, tiempo,
  visitas por estante y pagos por nodo.
- El informe (`docs/informe/`) y la guía de defensa (`docs/defensa.md`) describen
  este modelo. La sección 4 es un **borrador con datos de prueba**; falta
  reemplazarla cuando se midan el local y las ventas reales.

## Resultados actuales (con datos de prueba)

Con las 30 réplicas del panel (semillas 1 a 30, 45 compras por réplica):

| Escenario | Distancia | Desv. est. | Tiempo | Mejora dist. |
|---|---|---|---|---|
| AS-IS | 23.01 m | 1.19 m | 51.46 s | — |
| TO-BE A (rotación) | 19.02 m | 1.43 m | 47.48 s | **17.3%** |
| TO-BE B (afinidad) | 20.99 m | 0.99 m | 49.44 s | **8.8%** |

Son números del modelo con **datos de prueba y supuestos**; no son todavía los
resultados del local real.

Visitas por estante en el AS-IS (sobre 1350 compras): B1 655, R2 531, L2 378,
L3 367, L1 326, R1 321, T2 314 y R4 309. Pagos: P1W 643 y P2 707; **P1 nunca se
elige** porque siempre queda más lejos que los otros dos. Se deja como supuesto
("paga en el nodo más cercano") y está anotado en `docs/decisiones.md`.

Los CSV completos están en `docs/resultados.csv`, `docs/visitas.csv` y
`docs/pagos.csv`.

**Hallazgo:** en el AS-IS, caminar ocupa 23.01 s de los 51.46 s de una compra
promedio (≈45%). El resto son los 12 s fijos por categoría. Por eso la mejora en
tiempo (7.7%) es menor que la mejora en distancia (17.3%): reubicar categorías
no reduce el tiempo de búsqueda del producto.

## Cómo ejecutarlo

Requisitos: Node.js instalado (versión 18 o superior).

```bash
npm install     # solo la primera vez
npm run dev
```

Abrir en el navegador la dirección que muestra la terminal
(normalmente http://localhost:5173). Con el mouse se puede girar la vista y
acercar con la rueda.

Para ejecutar las pruebas de la lógica (no necesitan navegador):

```bash
npm test
```

Para ver el recorrido de una canasta de ejemplo en la terminal:

```bash
node scripts/recorrido_ejemplo.js
```

Para correr las 30 réplicas del AS-IS y ver la tabla de resultados:

```bash
npm run replicas
```

Esto también guarda `docs/resultados_asis.csv`.

Para comparar los tres escenarios:

```bash
npm run comparar
```

Esto guarda `docs/resultados.csv` (una fila por réplica y escenario),
`docs/visitas.csv` (visitas por estante) y `docs/pagos.csv` (compras por nodo
de pago).

Para comprobar que compila para producción (opcional):

```bash
npm run build
```

## Estructura de carpetas

```
data/         datos de entrada: plano con nodos y canastas
docs/         notas, evidencias y resultados para el informe
  decisiones.md   por qué se tomó cada decisión y qué es supuesto
  defensa.md      qué decir de cada archivo en la defensa
  evidencias/     capturas de pantalla por etapa
  informe/        secciones del informe en Markdown, listas para pasar a Word
scripts/      programas que se ejecutan desde la terminal
src/sim/      lógica pura de simulación (sin Three.js, sin navegador)
src/view/     todo lo visual de Three.js
tests/        pruebas automáticas de la lógica (node --test)
src/main.js   punto de entrada: lee el plano, arma la escena y dibuja
index.html    página que carga el programa
```

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/sim/config.js` | Alto de estante, velocidad de caminata, tiempo por categoría y constantes de las réplicas. |
| `src/sim/grafo.js` | Grafo de pasillos del plano y camino más corto (Dijkstra). |
| `src/sim/escenario.js` | Cruza el plano con la asignación: qué estante y qué parada usa cada categoría. |
| `src/sim/ruta.js` | Ruta sobre el grafo: parada más cercana, pago más cercano y distancias de compra, salida y total. |
| `src/sim/simulacion.js` | Réplicas y resumen del modelo del grafo: promedios, visitas por estante y por nodo de pago. |
| `src/sim/rng.js` | Generador de números aleatorios con semilla (mulberry32). |
| `src/sim/canastas.js` | Convierte el texto de `canastas.csv` en una lista de canastas. |
| `src/sim/metricas.js` | Promedio y desviación estándar muestral. |
| `data/plano_asis.json` | Plano 6 × 12 m: nodos, pasillos, estantes con su `nodo_parada` y cajas con sus nodos de pago. |
| `data/asignacion_asis.json` | **DATOS DE PRUEBA**: categoría → estante de la distribución actual propuesta. |
| `data/asignacion_tobe_a.json` | **DATOS DE PRUEBA**: TO-BE A, categorías más frecuentes cerca de la entrada. |
| `data/asignacion_tobe_b.json` | **DATOS DE PRUEBA**: TO-BE B, categorías que se compran juntas, próximas. |
| `data/canastas.csv` | Ventas de ejemplo (**DATOS DE PRUEBA**): una fila por categoría de cada venta. |
| `src/view/escena.js` | Escena, cámara, luces, renderer y bucle de dibujo. |
| `src/view/local.js` | Dibuja el piso y la cuadrícula de 1 m del plano. |
| `src/view/plano3d.js` | Dibuja pasillos, muro, estantes, cajas, nodos de pago y entrada. |
| `src/view/clientes.js` | Cliente 3D, camino por nodos, ruta dibujada y animación. |
| `src/view/nombres.js` | Nombres con acentos para mostrar las categorías. |
| `src/view/panel.js` | Panel HTML con botones de escenario, métricas y compra en curso. |
| `src/main.js` | Une las piezas y arranca el dibujo. |
| `tests/grafo.test.js` | Pruebas del grafo y Dijkstra, incluidos los 3.50 m y 4.50 m calculados a mano. |
| `tests/ruta.test.js` | Pruebas de la ruta sobre el grafo con un plano chico y números redondos, y con el plano real. |
| `tests/simulacion.test.js` | Pruebas de réplicas y resumen: repetibilidad, pagos y visitas por estante. |
| `tests/metricas.test.js` | Pruebas de promedio y desviación estándar. |
| `scripts/recorrido_ejemplo.js` | Recorrido de una canasta por terminal, con nodos y distancias. |
| `scripts/replicas.js` | Réplicas del AS-IS y `docs/resultados_asis.csv`. |
| `scripts/comparar.js` | Comparación de los tres escenarios y CSV de resultados, visitas y pagos. |
| `scripts/lib/escenarios.js` | Carga compartida: plano, canastas, grafo y asignaciones. |

## Cómo cambiar la distribución

La geometría está en `data/plano_asis.json` y no cambia entre escenarios. Lo que
cambia es la asignación de categorías, en `data/asignacion_*.json`:

```json
{
  "escenario": "TO-BE A: rotación (frecuentes cerca)",
  "asignacion": { "bebidas": "L3", "abarrotes": "B1" }
}
```

- Cada clave es una categoría del CSV y cada valor es el `id` de un estante del
  plano (`L1`…`T3`, `I1A`…`B1`).
- Un estante no puede tener dos categorías; la app lo rechaza al cargar.
- Los estantes sin categoría se dibujan grises y con la etiqueta `(libre)`.
- Para agregar un escenario, crear otro archivo con la misma estructura y
  sumarlo a `ESCENARIOS` en `src/main.js`.

## Supuestos (deben verificarse en el local)

Están listados en `docs/decisiones.md`:

- Medidas y ubicación de estantes, islas y cajas: salen de un croquis a mano
  (**no a escala**), no de una medición con cinta.
- Qué categoría hay en cada estante: las tres asignaciones son **DATOS DE
  PRUEBA**; hay que levantar la distribución real.
- Velocidad de caminata: 1.0 m/s.
- Tiempo fijo por categoría: 12 s.
- El cliente paga en el nodo de pago más cercano y no se modelan filas ni cajas
  cerradas.

`data/canastas.csv` está marcado como **DATOS DE PRUEBA** y debe reemplazarse
por las ventas reales.

## Cómo se calcula el recorrido y el tiempo

1. El cliente entra por `ENT`.
2. Mientras queden categorías, va a la parada **más cercana en el grafo**
   (camino más corto por los pasillos) y se detiene ahí.
3. Al terminar, paga en el nodo de pago más cercano (`P1`, `P1W` o `P2`) y
   vuelve a la entrada.

```
distancia de compra = ENT → paradas → nodo de pago
distancia de salida = nodo de pago → ENT
distancia total     = compra + salida
tiempo              = distancia total / velocidad + (n° categorías × 12 s)
```

Ejemplo con la asignación AS-IS y la canasta «Bebidas, Snacks»: el cliente va
primero a Snacks (L3, 3.50 m), después a Bebidas (B1), paga en P2 y sale.
Compra 8.90 m + salida 3.90 m = **12.80 m**, **36.80 s**.

## La animación 3D

Al abrir la página se animan **las compras una por vez**: cada una usa una
canasta distinta del archivo, y al terminar entra la siguiente. El cliente
recorre la ruta que calculó `src/sim`, dibujada como línea amarilla sobre el
piso.

- Camina a la velocidad del modelo (1 m/s) **de nodo en nodo**, por los
  pasillos del plano; ya no hay tramos en diagonal ni cruces de estantes.
- Hace una pausa corta en cada parada. Esa pausa es solo visual: el tiempo que
  se reporta lo calcula la simulación, que además suma 12 s por categoría.
- La línea amarilla es la ruta exacta del grafo (`ruta.camino`).

### Panel de información

Arriba a la izquierda:

- **Botones AS-IS / TO-BE A / TO-BE B:** cambian la asignación; el plano y la
  lógica son los mismos.
- **Métricas del escenario:** distancia y tiempo promedio con su desviación
  estándar, compra/salida promedio y % de mejora contra el AS-IS, calculadas
  con 30 réplicas.
- **Compra en curso:** número, canasta, compra, salida, total, tiempo y nodo de
  pago.

### Por qué no se muestran varios clientes a la vez

El modelo simula **compras independientes**: no modela la interacción entre
clientes ni la congestión dentro del local. Mostrar varias personas caminando
juntas daría a entender un modelo de flujo que no existe. Por eso las compras se
animan en secuencia.

## Convención de coordenadas

- `x` = ancho del local (0 a 6).
- `y` = profundidad, desde la entrada hacia el fondo (0 a 12).

En Three.js la altura es el eje Y, así que la profundidad del modelo se dibuja
sobre el eje Z (`src/view/local.js`, función `aPosicion3D`). La cámara mira el
local desde el fondo hacia la entrada: la izquierda/derecha del 3D coincide con
la del plano, y la entrada queda al fondo de la imagen.

## Qué sigue

1. **Datos reales:** medir el local, levantar la ubicación de las categorías y
   cargar las ventas reales (ver `docs/informe/_pendientes.md`).
2. **Validación:** medir 10 a 15 recorridos reales y comparar contra el simulador
   (sección 3.4 del informe).
3. **Cerrar el informe:** reemplazar el borrador de la sección 4 por los
   resultados con datos reales y escribir la sección 5.
4. **Extra opcional:** `analisis/analisis.py` con pandas y matplotlib para la
   tabla comparativa, boxplots e intervalos de confianza desde
   `docs/resultados.csv`.
