# Simulación 3D de la ubicación de productos en una pulpería

<p align="center">
  <img src="img/logo.png" alt="Pulpería FDTEULP" width="280">
</p>

Proyecto de **Modelado y Simulación de Sistemas**. Simula en 3D (Three.js) el
recorrido de compra de los clientes de la Pulpería FDTEULP para comparar la
distribución actual de las categorías (AS-IS) con alternativas de reubicación
(TO-BE), usando como métricas la distancia y el tiempo promedio por compra.

## Estado actual: etapas 1 a 20 completadas

- **Etapa 1:** proyecto base con Vite y escena 3D del local.
- **Etapa 2:** las zonas se leen de un JSON y se dibujan con etiqueta.
- **Etapa 3:** lógica de simulación en `src/sim` con tests en Node.
- **Etapa 4:** réplicas y métricas desde la terminal.
- **Etapa 5:** cliente animado en 3D siguiendo la ruta calculada.
- **Etapa 6:** panel con métricas y botones de escenario.
- **Etapa 7:** comparación de escenarios y exportación de `docs/resultados.csv`.
- **Etapa 8:** plano real con grafo de pasillos y Dijkstra (corregido en la
  etapa 18 a 6 × 13,1 m en L).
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
- **Etapa 18:** plano corregido con el croquis actualizado (**6 × 13,1 m** en
  forma de L, **26 estantes**), grafo de pasillos nuevo, pruebas geométricas y
  canastas calibradas con la **rotación real de 30 días**. El pan casero se
  separa como categoría de recorrido porque tiene su propio punto de venta en
  la entrada.
- **Etapa 19:** reproductor interactivo tipo videojuego. La simulación arranca
  **en pausa**; se elige la réplica (día), la compra en una línea de tiempo, se
  reproduce, se avanza o se retrocede, con velocidad 1×/2×/4×/8× y atajos de
  teclado.
- **Etapa 20:** interfaz explicativa y más legible. Pantalla de bienvenida con
  **problema, criterio y solución**, guía reabrible, explicación e impacto del
  ahorro en el panel, leyenda de colores, controles de cámara, logo de la
  pulpería en el panel y en la pared del local, nodos más grandes y etiquetas
  más cortas para que el plano se entienda sin leer el informe.

La **distribución AS-IS ya es la del local**, salvo L4, L5 y R5, que el autor
todavía no asignó y se dejan libres. Las **canastas** se calibraron con las
unidades vendidas en 30 días, pero **no hay ventas por ticket**: no se sabe qué
productos se compraron juntos, así que la afinidad sigue siendo un supuesto. La
**velocidad** y el **tiempo por categoría** también son supuestos. Los TO-BE
siguen marcados como `DATOS DE PRUEBA`.

## Etapas 8 a 20: modelo sobre el plano real

El plano vive en `data/plano_asis.json` y trae el local de **6 × 13,1 m** con
forma de L: el vestíbulo llega hasta `y = 3,2` y el resto del local ocupa el
rectángulo completo. Tiene **26 estantes**, muro central, casilleros y dos
cajas. El escenario no cambia el plano: cambia solo la **distribución**
(`data/asignacion_*.json`).

- Grafo y camino más corto en `src/sim/grafo.js`, con casos calculados a mano:
  ENT→L3 = **9,70 m** y ENT→PAN = **1,43 m**.
- `tests/geometria.test.js` comprueba que ningún pasillo cruce estantes, cajas,
  el muro o los casilleros, que las paradas queden fuera de los muebles y que
  las cajas y estantes no se superpongan.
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

## Resultados actuales (AS-IS real + canastas calibradas)

Con las 30 réplicas del panel (semillas 1 a 30, 45 compras por réplica):

| Escenario | Compra | Salida | Distancia | Desv. est. | Tiempo | Desv. est. | Mejora dist. | Mejora tiempo |
|---|---|---|---|---|---|---|---|---|
| AS-IS | 14.85 m | 6.57 m | 21.42 m | 0.76 m | 45.79 s | 1.92 s | — | — |
| TO-BE A (rotación) | 12.24 m | 6.57 m | 18.81 m | 0.68 m | 43.18 s | 1.83 s | **12.2%** | **5.7%** |
| TO-BE B (afinidad) | 13.62 m | 6.57 m | 20.19 m | 0.66 m | 44.56 s | 1.78 s | **5.7%** | **2.7%** |

La AS-IS usa la distribución real confirmada; los TO-BE son propuestas de
prueba. Las canastas siguen la rotación real de 30 días, pero no son ventas por
ticket; la velocidad y el tiempo por categoría siguen siendo supuestos.

Visitas por estante en el AS-IS (sobre 1.350 compras): PAN 1.189 (88,1%),
I4 610 (45,2%), L2 273 (20,2%), I5B 252 (18,7%), R3 105 (7,8%),
GALLETAS 91 (6,7%), HELADOS 81 (6,0%), T3 36 (2,7%), SNACKS 36 (2,7%),
T2 28 (2,1%), R4 25 (1,9%) y ELECTRO 16 (1,2%). Los demás estantes quedan en 0
porque el cliente va al **estante más cercano** de cada categoría y el modelo no
distingue productos dentro de una categoría. Pagos en el AS-IS: P1 360 (26,7%),
P1W 974 (72,1%) y P2 16 (1,2%). Los tres escenarios dan casi los mismos pagos
porque el último estante visitado queda en la misma zona.

Los CSV completos están en `docs/resultados.csv`, `docs/visitas.csv`,
`docs/visitas_categoria.csv` y `docs/pagos.csv`. La rotación real está en
`docs/rotacion_categoria.csv` y el detalle producto → categoría en
`data/productos_categoria.csv`.

**Hallazgo:** en el AS-IS, caminar ocupa 21,42 s de los 45,79 s de una compra
promedio (≈47%). El resto son los 12 s fijos por categoría (2,03 categorías en
promedio). Por eso la mejora en tiempo (5,7%) es menor que la mejora en
distancia (12,2%): reubicar categorías no reduce el tiempo de búsqueda del
producto. TO-BE A gana porque acerca **abarrotes** (la categoría más frecuente
después del pan) de I4 a L5; TO-BE B gana menos porque, al agrupar por afinidad,
deja abarrotes más lejos. Una prueba de sensibilidad sin pan mantiene el orden:
A mejora 13,6% y B 6,6% en distancia.

## Cómo ejecutarlo

Requisitos: Node.js instalado (versión 18 o superior).

```bash
npm install     # solo la primera vez
npm run dev
```

Abrir en el navegador la dirección que muestra la terminal
(normalmente http://localhost:5173). Al entrar aparece una **guía** con el
problema, el criterio de medición y la solución propuesta; se puede cerrar y
volver a abrir con el botón **Guía** del panel. Con el mouse se puede girar la
vista y acercar con la rueda; los botones de la esquina inferior derecha
permiten acercar, alejar, volver a la vista general y mostrar u ocultar nodos y
etiquetas.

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

Para generar la tabla de validación **simulada** de la sección 3.4:

```bash
npm run validacion-simulada
```

Esto guarda `docs/validacion_simulada.csv`. La tabla está marcada como **DATOS
SIMULADOS**: las distancias observadas se generan desde el propio modelo con
ruido fijo, solo para probar el procedimiento. No sustituye la validación real
con cinta y cronómetro.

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
| `data/plano_asis.json` | Plano 6 × 13,1 m en L: 45 nodos, 28 polilíneas, 26 estantes con su `nodo_parada`, muro, casilleros y cajas con sus nodos de pago. |
| `data/asignacion_asis.json` | **AS-IS real confirmado:** estante → categorías del levantamiento. L4, L5 y R5 quedan libres porque el autor no indicó su contenido. |
| `data/asignacion_tobe_a.json` | **DATOS DE PRUEBA:** TO-BE A, categorías de mayor rotación cerca de la entrada. |
| `data/asignacion_tobe_b.json` | **DATOS DE PRUEBA:** TO-BE B, categorías que se compran juntas, próximas. |
| `data/canastas.csv` | 45 canastas (**SUPUESTO**) calibradas con la rotación real de 30 días; no son ventas por ticket. |
| `data/productos_categoria.csv` | Los 378 productos vendidos, su categoría de negocio y su categoría de modelo (auditoría del cruce). |
| `docs/rotacion_categoria.csv` | Unidades y monto vendidos por categoría en los últimos 30 días. |
| `docs/validacion_simulada.csv` | **DATOS SIMULADOS** de 12 recorridos para probar la tabla de validación 3.4; no son mediciones reales. |
| `layout_asis.json` | Croquis fuente del local corregido: contorno, muro, estantes, cajas y puerta, antes de agregar nodos y pasillos. |
| `asignacion_asis.json` | Asignación explícita del autor, con `null` donde todavía no confirmó el contenido. Se usa para completar la AS-IS sin inventar. |
| `plano_asis.png` | Imagen del plano corregido (6 × 13,1 m) usada como referencia visual. |
| `src/view/escena.js` | Escena, cámara, luces, renderer y bucle de dibujo. |
| `src/view/local.js` | Dibuja el piso, la cuadrícula de 1 m y la pared del fondo con el logo de la pulpería. |
| `src/view/plano3d.js` | Dibuja pasillos, muro, estantes (con una o varias categorías), cajas, nodos de pago, entrada y etiquetas cortas. |
| `src/view/clientes.js` | Cliente 3D, camino por nodos, ruta dibujada y animación con velocidad visual. |
| `src/view/nombres.js` | Nombres completos y nombres cortos para mostrar las categorías (11 rubros + pan). |
| `src/view/colores.js` | Colores de las categorías para el 3D y el editor. |
| `src/view/bienvenida.js` | Pantalla de bienvenida y guía: problema, criterio, solución y cómo leer la simulación. |
| `src/view/vista.js` | Controles flotantes para acercar, alejar, volver a la vista general y ocultar nodos o etiquetas. |
| `src/view/editor.js` | Editor de distribución: arrastrar categorías, deshacer, volver al AS-IS y guardar JSON. |
| `src/view/panel.js` | Reproductor HTML: escenarios, explicación, impacto del ahorro, métricas, réplica, línea de tiempo, velocidad, leyenda y datos de la compra elegida. |
| `src/main.js` | Une las piezas, maneja la guía, el reproductor (pausa, réplica, compra, velocidad y atajos), la visibilidad de nodos y el dibujo. |
| `tests/grafo.test.js` | Pruebas del grafo y Dijkstra, incluidos los 9,70 m y 1,43 m calculados a mano. |
| `tests/geometria.test.js` | Comprueba que los pasillos no crucen muebles, que las paradas tengan holgura y que cajas y estantes no se superpongan. |
| `tests/ruta.test.js` | Pruebas de la ruta: estantes con varias categorías, categorías en varios estantes y los tres archivos reales. |
| `tests/simulacion.test.js` | Pruebas de réplicas y resumen: repetibilidad, pagos, visitas por estante y por categoría. |
| `tests/metricas.test.js` | Pruebas de promedio y desviación estándar. |
| `scripts/recorrido_ejemplo.js` | Recorrido de una canasta por terminal, con nodos y distancias. |
| `scripts/replicas.js` | Réplicas del AS-IS y `docs/resultados_asis.csv`. |
| `scripts/comparar.js` | Comparación de los tres escenarios y CSV de resultados, visitas y pagos. |
| `scripts/validacion_simulada.js` | Genera `docs/validacion_simulada.csv`: tabla de 3.4 con **DATOS SIMULADOS**, solo para probar el procedimiento. |
| `scripts/lib/escenarios.js` | Carga compartida: plano, canastas, grafo y distribuciones. |
| `analisis/rotacion.py` | Cruza ventas e inventario, deja `data/productos_categoria.csv` y `docs/rotacion_categoria.csv`. |
| `analisis/canastas_rotacion.py` | Genera las 45 canastas de prueba con la frecuencia de la rotación real. |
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
    "L5": ["abarrotes"],
    "I4": ["abarrotes", "bebidas", "snacks"],
    "T2": ["lacteos", "congelados"],
    "PAN": ["pan"]
  }
}
```

- Cada clave es el `id` de un estante del plano (`T1`…`T3`, `L1`…`L5`,
  `R1`…`R5`, `I1A`…`I5B`, `CARNES`, `ELECTRO`, `SNACKS`, `GALLETAS`,
  `HELADOS`, `PAN`) y cada valor es la **lista de categorías** que tiene ese
  estante.
- Un estante puede tener **varias categorías** y una categoría puede estar en
  **varios estantes**. Es lo que pasa en el local real.
- La app rechaza estantes inexistentes, listas vacías y categorías repetidas
  dentro del mismo estante.
- Los estantes que no aparecen se dibujan grises y con la etiqueta `(libre)`.
- Para agregar un escenario, crear otro archivo con la misma estructura y
  sumarlo a `ESCENARIOS` en `src/main.js`.

## Supuestos (deben verificarse en el local)

Están listados en `docs/decisiones.md`:

- Medidas y ubicación de estantes, islas y cajas: salen del croquis actualizado,
  que tampoco es una medición con cinta. El largo de 13,1 m es la escala que
  resulta de fijar el ancho en 6 m.
- La distribución **AS-IS es real** en los estantes que el autor confirmó. L4,
  L5 y R5 están en el plano pero **sin categoría asignada**: se dejan libres y
  no se les inventa contenido. Quedan dudas menores sobre T2 y mascotas.
- El **pan casero** es abarrotes en la contabilidad, pero el modelo lo separa
  como categoría `pan` porque tiene su propio punto de venta en la entrada. Si
  se dejara dentro de abarrotes, todas las compras de abarrotes irían al
  estante del pan.
- Las distribuciones **TO-BE A y B son DATOS DE PRUEBA**. A usa la rotación real
  de 30 días; B usa afinidades supuestas porque no hay ventas por ticket.
- Las **canastas** se calibraron con las unidades vendidas en 30 días. Es un
  **SUPUESTO**: no se sabe qué categorías se compraron juntas. La prueba de
  sensibilidad sin pan mantiene el orden de los escenarios.
- Velocidad de caminata: 1,0 m/s.
- Tiempo fijo por categoría: 12 s.
- El cliente paga en el nodo de pago más cercano y no se modelan filas ni cajas
  cerradas.
- El cliente va al **estante más cercano** de cada categoría; no distingue
  productos dentro de una categoría ni recorre los demás estantes de abarrotes.

`data/canastas.csv` está marcado como **SUPUESTO** y debe reemplazarse por las
ventas por ticket cuando el sistema las entregue.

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

Ejemplo con la distribución AS-IS y la canasta «Limpieza, Pan, Snacks»:
el cliente va a PAN (1,43 m), luego a SNACKS y después a I5B; paga en P1 y sale.
Compra 14,51 m + salida 6,74 m = **21,25 m**, **57,25 s** (21,25 s de caminata
+ 3 × 12 s de búsqueda). Se puede reproducir con `node scripts/recorrido_ejemplo.js`.

## La animación 3D: reproductor tipo videojuego

Al abrir la página la simulación queda **en pausa**. El cliente está en la
entrada y el panel muestra la primera compra de la primera réplica. La
animación no avanza sola: el usuario decide qué compra mirar y cuándo
reproducirla, para poder leer los datos con calma.

- **Réplica (día):** selector entre las 30 réplicas del modelo. Cada una tiene
  su semilla, sus 45 compras y su propio promedio del día.
- **Línea de tiempo:** recorre las 45 compras de la réplica elegida.
- **Controles:** `⏮` compra anterior, `▶`/`⏸` reproducir o pausar, `⏭` compra
  siguiente. Al terminar una compra, si está reproduciendo, sigue con la
  siguiente; al terminar el día pasa al primero del día siguiente.
- **Velocidad visual:** 1×, 2×, 4× u 8×. No cambia el modelo ni los tiempos del
  informe; solo acelera el dibujo.
- **Atajos:** `Espacio` reproduce o pausa; `←` y `→` cambian de compra. Se
  ignoran cuando el foco está en un control del panel.
- **Datos de la compra:** canasta, ruta parada por parada, estantes visitados,
  categorías cubiertas, distancia de compra, salida, total, tiempo y pago.

El cliente recorre la ruta que calculó `src/sim`, dibujada como línea amarilla
sobre el piso. Camina **de nodo en nodo** por los pasillos, a la velocidad del
modelo (1 m/s) multiplicada por la velocidad visual elegida. Hace una pausa
corta en cada parada: si un estante cubre dos categorías hay una sola pausa
visual, pero el tiempo del modelo suma 12 s por cada categoría. La línea
amarilla es la ruta exacta del grafo (`ruta.camino`).

### Panel de información

Arriba a la izquierda:

- **Botones AS-IS / TO-BE A / TO-BE B:** cambian la distribución; el plano y la
  lógica son los mismos.
- **Métricas del escenario:** distancia y tiempo promedio con su desviación
  estándar, compra/salida promedio y % de mejora contra el AS-IS, calculadas
  con 30 réplicas.
- **Promedio del día elegido:** distancia y tiempo promedio de esa réplica, para
  compararlo con el promedio general.
- **Compra elegida:** número, réplica y semilla, canasta, ruta parada por
  parada, estantes visitados, categorías cubiertas, compra, salida, total,
  tiempo y nodo de pago.

El panel se puede **arrastrar** desde su cabecera con mouse o touch. Los botones
`−` y `×` lo minimizan o cierran; si se cierra, queda un botón **Panel** en la
esquina para volver a abrirlo. La posición se guarda en el navegador y se
reajusta si cambia el tamaño de la ventana.

### Editor de distribución

El botón **Editar distribución** abre una ventana a la derecha con los 26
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
- `y` = profundidad, desde la entrada hacia el fondo (0 a 13,1).

En Three.js la altura es el eje Y, así que la profundidad del modelo se dibuja
sobre el eje Z (`src/view/local.js`, función `aPosicion3D`). La cámara mira el
local desde la entrada hacia el fondo. Para que la izquierda/derecha coincida
con la de una persona que entra, el eje X del modelo se invierte al pasarlo a
3D (`aPosicion3D` usa `ancho - x`). Así `x = 0` queda a la izquierda de la
pantalla, `x = 6` a la derecha y la entrada queda adelante, abajo.

## Qué sigue

1. **Datos reales de demanda:** cargar las ventas **por ticket** (ya se tiene la
   rotación por producto), medir la velocidad y el tiempo por categoría, y
   validar con 10 a 15 recorridos observados.
2. **Completar el levantamiento:** categorías de L4, L5 y R5, medidas con cinta,
   posición exacta de puerta y cajas, y observación de filas y nodos de pago.
3. **Extra opcional:** `analisis/analisis.py` con pandas y matplotlib para la
   tabla comparativa, boxplots e intervalos de confianza desde
   `docs/resultados.csv`.
