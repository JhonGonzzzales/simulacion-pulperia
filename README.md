# Simulación 3D de la ubicación de productos en una pulpería

<p align="center">
  <img src="img/logo.png" alt="Pulpería FDTEULP" width="280">
</p>

Proyecto de **Modelado y Simulación de Sistemas**. Simula en 3D (Three.js) el
recorrido de compra de los clientes de la Pulpería FDTEULP para comparar la
distribución actual de las categorías (AS-IS) con alternativas de reubicación
(TO-BE), usando como métricas la distancia y el tiempo promedio por compra.

## Estado actual: etapas 1 a 17 completadas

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
- **Etapa 13:** distribución **real** del local (estante → lista de categorías),
  **11 categorías reales**, canastas de prueba con esas categorías y resultados
  regenerados. La AS-IS ya no es una propuesta.
- **Etapa 14:** informe completo en Word
  (`Proyecto_Final_Borrador_actualizado.docx`) con la portada y los títulos del
  índice intactos, secciones 4 y 5, referencias, anexos y figuras. El original
  quedó guardado como `Proyecto_Final_Borrador_original.docx`.
- **Etapa 15:** vista 3D corregida para mirar desde la entrada (la
  izquierda/derecha coincide con la del cliente) y títulos del Word en negro.
- **Etapa 16:** editor de distribución con arrastrar y soltar, métricas en vivo,
  deshacer, volver al AS-IS y guardar la propuesta en JSON.
- **Etapa 17:** panel y editor arrastrables, con minimizar/cerrar, posición
  recordada y diseño responsive para móvil.

La **distribución AS-IS ya es la del local**. Las **canastas**, la **velocidad**
y el **tiempo por categoría** siguen siendo datos de prueba o supuestos, y la
geometría viene de un croquis aproximado. Los TO-BE siguen marcados como
`DATOS DE PRUEBA` hasta cargar las ventas reales.

## Etapas 8 a 14: modelo sobre el plano real

El plano vive en `data/plano_asis.json` y trae el local de **6 × 12 m** con sus
pasillos, estantes, muro central y dos cajas. El escenario ya no cambia el
plano: cambia solo la **distribución** (`data/asignacion_*.json`).

- Grafo y camino más corto en `src/sim/grafo.js`, con los dos casos obligatorios
  como tests: ENT→L3 = **3.50 m** y ENT→B1 = **4.50 m**.
- Distribución en formato **estante → lista de categorías**. Un estante puede
  tener varias categorías (L2: bebidas, cigarrillos y snacks) y una categoría
  puede ocupar varios estantes (abarrotes está en 10).
- Ruta en `src/sim/ruta.js`: el cliente va al **estante más cercano que tenga
  alguna categoría pendiente** y, al llegar, cubre todas las categorías
  pendientes de ese estante. Después paga en el nodo más cercano y sale.
- Tres distancias: compra, salida y total. El tiempo suma 12 s por **categoría
  cubierta**, no por parada.
- Vista en `src/view/plano3d.js`, animación por nodos en
  `src/view/clientes.js` y panel con los tres escenarios.
- Los scripts de terminal (`replicas.js`, `comparar.js`, `recorrido_ejemplo.js`)
  usan el mismo modelo. La comparación guarda compra, salida, total, tiempo,
  visitas por estante, visitas por categoría y pagos por nodo.
- El informe (`docs/informe/`) y la guía de defensa (`docs/defensa.md`) describen
  este modelo. La sección 4 es un **borrador**; falta reemplazarla cuando se
  midan el local y las ventas reales.

## Resultados actuales (AS-IS real + datos de prueba)

Con las 30 réplicas del panel (semillas 1 a 30, 45 compras por réplica):

| Escenario | Compra | Salida | Distancia | Desv. est. | Tiempo | Desv. est. | Mejora dist. | Mejora tiempo |
|---|---|---|---|---|---|---|---|---|
| AS-IS | 14.15 m | 3.16 m | 17.31 m | 1.07 m | 40.17 s | 2.09 s | — | — |
| TO-BE A (rotación) | 9.89 m | 3.34 m | 13.23 m | 0.47 m | 36.09 s | 1.56 s | **23.6%** | **10.2%** |
| TO-BE B (afinidad) | 11.94 m | 3.16 m | 15.10 m | 0.78 m | 37.96 s | 1.74 s | **12.7%** | **5.5%** |

La AS-IS usa la distribución real; los TO-BE son propuestas de prueba. Las
canastas, la velocidad y el tiempo por categoría siguen siendo datos de prueba o
supuestos.

Visitas por estante en el AS-IS (sobre 1.350 compras): L2 464, I4 426, L3 349,
T2 317, R4 306, I3 185, B1 126, T3 63 y R3 50. Varios estantes de abarrotes y
bebidas quedan en 0 porque el cliente va al **estante más cercano** de cada
categoría y el modelo no distingue productos dentro de una categoría. Pagos:
P1 0, P1W 998 y P2 352; **P1 nunca se elige** porque siempre queda más lejos que
los otros dos. Se deja como supuesto ("paga en el nodo más cercano") y está
anotado en `docs/decisiones.md`.

Los CSV completos están en `docs/resultados.csv`, `docs/visitas.csv`,
`docs/visitas_categoria.csv` y `docs/pagos.csv`.

**Hallazgo:** en el AS-IS, caminar ocupa 17.31 s de los 40.17 s de una compra
promedio (≈43%). El resto son los 12 s fijos por categoría (1.91 categorías en
promedio). Por eso la mejora en tiempo (10.2%) es menor que la mejora en
distancia (23.6%): reubicar categorías no reduce el tiempo de búsqueda del
producto.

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
`docs/visitas.csv` (visitas por estante), `docs/visitas_categoria.csv` (visitas
por categoría) y `docs/pagos.csv` (compras por nodo de pago).

Para comprobar que compila para producción (opcional):

```bash
npm run build
```

Para regenerar las figuras del informe (requiere Python con Pillow):

```bash
pip install -r analisis/requirements.txt
python analisis/figuras.py
```

Para regenerar el Word desde el borrador (requiere Python con `python-docx`):

```bash
python analisis/actualizar_word.py
```

El script guarda una copia del original y escribe
`Proyecto_Final_Borrador_actualizado.docx` sin tocar la portada ni los títulos
del índice.

## Estructura de carpetas

```
data/         datos de entrada: plano, distribución real y canastas
docs/         notas, evidencias y resultados para el informe
  decisiones.md   por qué se tomó cada decisión y qué es supuesto
  defensa.md      qué decir de cada archivo en la defensa
  evidencias/     capturas de pantalla por etapa
  informe/        secciones del informe en Markdown, listas para pasar a Word
img/          logos de la pulpería
analisis/     scripts de Python para las figuras y el Word (opcional)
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
| `src/sim/escenario.js` | Cruza el plano con la distribución estante → categorías: paradas, estantes por categoría y nodos de pago. |
| `src/sim/ruta.js` | Ruta sobre el grafo: estante pendiente más cercano, pago más cercano y distancias de compra, salida y total. |
| `src/sim/simulacion.js` | Réplicas y resumen: promedios, visitas por estante, visitas por categoría y pagos. |
| `src/sim/rng.js` | Generador de números aleatorios con semilla (mulberry32). |
| `src/sim/canastas.js` | Convierte el texto de `canastas.csv` en una lista de canastas. |
| `src/sim/metricas.js` | Promedio y desviación estándar muestral. |
| `data/plano_asis.json` | Plano 6 × 12 m: nodos, pasillos, estantes con su `nodo_parada` y cajas con sus nodos de pago. |
| `data/asignacion_asis.json` | **AS-IS real:** estante → categorías del levantamiento en el local. |
| `data/asignacion_tobe_a.json` | **DATOS DE PRUEBA:** TO-BE A, categorías más frecuentes cerca de la entrada. |
| `data/asignacion_tobe_b.json` | **DATOS DE PRUEBA:** TO-BE B, categorías que se compran juntas, próximas. |
| `data/canastas.csv` | Ventas de ejemplo con las 11 categorías (**DATOS DE PRUEBA**): una fila por categoría de cada venta. |
| `src/view/escena.js` | Escena, cámara, luces, renderer y bucle de dibujo. |
| `src/view/local.js` | Dibuja el piso y la cuadrícula de 1 m del plano. |
| `src/view/plano3d.js` | Dibuja pasillos, muro, estantes (con una o varias categorías), cajas, nodos de pago y entrada. |
| `src/view/clientes.js` | Cliente 3D, camino por nodos, ruta dibujada y animación. |
| `src/view/nombres.js` | Nombres con acentos para mostrar las 11 categorías. |
| `src/view/colores.js` | Colores de las categorías para el 3D y el editor. |
| `src/view/editor.js` | Editor de distribución: arrastrar categorías, deshacer, volver al AS-IS y guardar JSON. |
| `src/view/panel.js` | Panel HTML con botones de escenario, métricas y compra en curso. |
| `src/main.js` | Une las piezas y arranca el dibujo. |
| `tests/grafo.test.js` | Pruebas del grafo y Dijkstra, incluidos los 3.50 m y 4.50 m calculados a mano. |
| `tests/ruta.test.js` | Pruebas de la ruta: estantes con varias categorías, categorías en varios estantes y los tres archivos reales. |
| `tests/simulacion.test.js` | Pruebas de réplicas y resumen: repetibilidad, pagos, visitas por estante y por categoría. |
| `tests/metricas.test.js` | Pruebas de promedio y desviación estándar. |
| `scripts/recorrido_ejemplo.js` | Recorrido de una canasta por terminal, con nodos y distancias. |
| `scripts/replicas.js` | Réplicas del AS-IS y `docs/resultados_asis.csv`. |
| `scripts/comparar.js` | Comparación de los tres escenarios y CSV de resultados, visitas y pagos. |
| `scripts/lib/escenarios.js` | Carga compartida: plano, canastas, grafo y distribuciones. |
| `analisis/figuras.py` | Genera el diagrama de flujo, el plano AS-IS y el gráfico de comparación con Pillow. |
| `analisis/actualizar_word.py` | Regenera el Word desde el borrador, conservando portada e índice. |
| `Proyecto_Final_Borrador_actualizado.docx` | Informe final con secciones 1 a 5, referencias y anexos. |
| `Proyecto_Final_Borrador_original.docx` | Copia de seguridad del borrador original, sin modificar. |
| `docs/evidencias/etapa16_editor_3d.png` | Captura de la vista 3D desde la entrada con el editor de distribución abierto. |
| `docs/evidencias/etapa17_panel_ventana.png` | Captura del panel arrastrable y el editor con la vista desde la entrada. |
| `docs/evidencias/etapa17_responsive.png` | Captura de la interfaz en una pantalla móvil. |

## Cómo cambiar la distribución

La geometría está en `data/plano_asis.json` y no cambia entre escenarios. Lo que
cambia es la distribución de categorías, en `data/asignacion_*.json`:

```json
{
  "escenario": "TO-BE A: rotación",
  "estantes": {
    "L3": ["abarrotes", "bebidas"],
    "B1": ["abarrotes", "lacteos", "congelados"],
    "L2": ["abarrotes", "bebidas", "snacks"]
  }
}
```

- Cada clave es el `id` de un estante del plano (`L1`…`T3`, `I1A`…`B1`) y cada
  valor es la **lista de categorías** que tiene ese estante.
- Un estante puede tener **varias categorías** y una categoría puede estar en
  **varios estantes**. Es lo que pasa en el local real.
- La app rechaza estantes inexistentes, listas vacías y categorías repetidas
  dentro del mismo estante.
- Los estantes que no aparecen se dibujan grises y con la etiqueta `(libre)`.
- Para agregar un escenario, crear otro archivo con la misma estructura y
  sumarlo a `ESCENARIOS` en `src/main.js`.

## Supuestos (deben verificarse en el local)

Están listados en `docs/decisiones.md`:

- Medidas y ubicación de estantes, islas y cajas: salen de un croquis a mano
  (**no a escala**), no de una medición con cinta.
- La distribución **AS-IS es real** (levantamiento del autor), pero quedan dudas
  menores: si T2 incluye congelados y si los 2 productos de mascotas están
  exactamente en T3.
- Las distribuciones **TO-BE A y B son DATOS DE PRUEBA**: se armaron con una
  frecuencia supuesta y con afinidades de las canastas de prueba, no con ventas
  reales.
- Velocidad de caminata: 1.0 m/s.
- Tiempo fijo por categoría: 12 s.
- El cliente paga en el nodo de pago más cercano y no se modelan filas ni cajas
  cerradas.
- El cliente va al **estante más cercano** de cada categoría; no distingue
  productos dentro de una categoría ni recorre los demás estantes de abarrotes.

`data/canastas.csv` está marcado como **DATOS DE PRUEBA** y debe reemplazarse
por las ventas reales.

## Cómo se calcula el recorrido y el tiempo

1. El cliente entra por `ENT`.
2. Mientras queden categorías pendientes, busca el **estante más cercano que
   tenga al menos una categoría pendiente** (camino más corto por los pasillos)
   y se detiene ahí. Al llegar, cubre **todas** las categorías pendientes de ese
   estante.
3. Al terminar, paga en el nodo de pago más cercano (`P1`, `P1W` o `P2`) y
   vuelve a la entrada.

```
distancia de compra = ENT → estantes → nodo de pago
distancia de salida = nodo de pago → ENT
distancia total     = compra + salida
tiempo              = distancia total / velocidad + (n° categorías cubiertas × 12 s)
```

Ejemplo con la distribución AS-IS y la canasta «Golosinas y galletas, Snacks»:
el estante L3 tiene las dos categorías, así que el cliente hace **una sola
parada** (3.50 m), paga en P1W y sale. Compra 4.10 m + salida 2.90 m =
**7.00 m**, **31.00 s** (7 s de caminata + 2 × 12 s de búsqueda).

## La animación 3D

Al abrir la página se animan **las compras una por vez**: cada una usa una
canasta distinta del archivo, y al terminar entra la siguiente. El cliente
recorre la ruta que calculó `src/sim`, dibujada como línea amarilla sobre el
piso.

- Camina a la velocidad del modelo (1 m/s) **de nodo en nodo**, por los
  pasillos del plano; no hay tramos en diagonal ni cruces de estantes.
- Hace una pausa corta en cada parada. Si un estante cubre dos categorías, hay
  una sola pausa visual, pero el tiempo del modelo suma 12 s por cada categoría.
- La línea amarilla es la ruta exacta del grafo (`ruta.camino`).

### Panel de información

Arriba a la izquierda:

- **Botones AS-IS / TO-BE A / TO-BE B:** cambian la distribución; el plano y la
  lógica son los mismos.
- **Métricas del escenario:** distancia y tiempo promedio con su desviación
  estándar, compra/salida promedio y % de mejora contra el AS-IS, calculadas
  con 30 réplicas.
- **Compra en curso:** número, canasta, estantes visitados, categorías
  cubiertas, compra, salida, total, tiempo y nodo de pago.

El panel se puede **arrastrar** desde su cabecera con mouse o touch. Los botones
`−` y `×` lo minimizan o cierran; si se cierra, queda un botón **Panel** en la
esquina para volver a abrirlo. La posición se guarda en el navegador y se
reajusta si cambia el tamaño de la ventana.

### Editor de distribución

El botón **Editar distribución** abre una ventana a la derecha con los 17
estantes y sus categorías.

- En escritorio, se **arrastra** una categoría de un estante a otro.
- En móvil, se **toca** la categoría y después el estante de destino.
- Al soltar, se recalcula el escenario completo: plano 3D, ruta, distancia,
  tiempo y % de mejora contra el AS-IS.
- **Deshacer** vuelve al movimiento anterior; **Volver al AS-IS** carga la
  distribución real; **Guardar propuesta** descarga un JSON con el formato de
  `data/asignacion_*.json`.
- El editor no mueve muebles: cambia qué categorías tiene cada estante, que es
  la decisión que se quiere evaluar. Tampoco permite duplicar una categoría en
  el mismo estante.

### Interfaz responsive

- En escritorio, el panel y el editor son ventanas flotantes que se pueden
  arrastrar y recordar su posición.
- En pantallas de hasta 720 px, el panel queda como hoja superior y el editor
  como hoja inferior; cada uno tiene su propio scroll y no se superponen.
- El arrastre funciona con mouse y con touch. El panel se puede minimizar para
  ver el plano y el editor se cierra con su botón `×`.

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
local desde la entrada hacia el fondo. Para que la izquierda/derecha coincida
con la de una persona que entra, el eje X del modelo se invierte al pasarlo a
3D (`aPosicion3D` usa `ancho - x`). Así `x = 0` queda a la izquierda de la
pantalla, `x = 6` a la derecha y la entrada queda adelante, abajo.

## Qué sigue

1. **Datos reales de demanda:** cargar las ventas por ticket, medir la velocidad
   y el tiempo por categoría, y validar con 10 a 15 recorridos observados.
2. **Extra opcional:** `analisis/analisis.py` con pandas y matplotlib para la
   tabla comparativa, boxplots e intervalos de confianza desde
   `docs/resultados.csv`.
