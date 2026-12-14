# Simulación 3D de la ubicación de productos en una pulpería

<p align="center">
  <img src="img/logo.png" alt="Pulpería FDTEULP" width="280">
</p>

Proyecto de **Modelado y Simulación de Sistemas**. Simula en 3D (Three.js) el
recorrido de compra de los clientes de la Pulpería FDTEULP para comparar la
distribución actual de las categorías (AS-IS) con alternativas de reubicación
(TO-BE), usando como métricas la distancia y el tiempo promedio por compra.

## Estado actual: etapas 1 a 28 completadas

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
  quedó guardado como `docs/respaldo/Proyecto_Final_Borrador_original.docx`.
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
- **Etapa 21:** **modo simple** por defecto, comparación de una **misma canasta**
  entre AS-IS y TO-BE A, y **edición dentro del plano 3D**: se toca un estante,
  se elige una categoría y se toca el destino. El editor pinta en verde los
  destinos válidos y en rojo los incompatibles, y respeta los muebles de frío y
  el techo de plástico amarillo.
- **Etapa 22:** datos confirmados de **L1, L2, L4 y L5**, techo de plástico
  aproximado y dibujado en el 3D, canastas **asumidas como reales** por el
  autor y nuevas canastas de ejemplo.
- **Etapa 23:** **R5 = cuidado personal** y unidad de venta del pan (bolsas de 5
  o 10 panes) documentados. Los 26 estantes quedan con categoría; se recalcularon
  resultados (AS-IS 20,13 m / 44,50 s; TO-BE A 18,81 m / 43,18 s, −6,5% / −3,0%;
  TO-BE B 19,93 m / 44,31 s, −1,0% / −0,4%).
- **Etapa 24:** fotografías del local incorporadas al **Anexo C** (`docs/evidencias/local_interior_pan.jpg` y `docs/evidencias/local_frente_caja.jpg`, con fecha 14/12/2026).
- **Etapa 25:** **T2** confirmado como refri pequeño solo de frío (lácteos y
  congelados); **mascotas en R1** (no en T3); velocidad de 1,0 m/s, tiempo de
  12 s por categoría (el autor acepta 12–15 s) y demás supuestos tomados como
  **reales aproximados**. El editor ahora trata `lacteos` como producto frío.
- **Etapa 26:** fecha de las fotos del Anexo C (14/12/2026) y `.nvmrc` con Node 22.
- **Etapa 27:** `wrangler.jsonc` para publicar como Worker de Cloudflare con
  assets estáticos en `./dist` y plantilla `docs/recorridos_observados.csv`.
- **Etapa 28:** **219 ventas reales por ticket** (reporte del 1 al 14 de
  diciembre de 2026) cargadas como canastas. Cada fecha-hora es un ticket y las
  filas repetidas del mismo cliente en esa venta forman una sola canasta. El
  modo simple ahora compara la misma canasta entre **AS-IS y TO-BE B**, la mejor
  propuesta con estos datos. Resultados nuevos: AS-IS 16,34 m / 33,13 s; TO-BE B
  16,10 m / 32,89 s (−1,5% / −0,7%); TO-BE A empeora 1,6%.

La **distribución AS-IS ya es la del local** en los **26 estantes** del plano.
El autor confirmó L1 (abarrotes: cereales en caja o bolsa), L2 (enlatados,
sopas, cremas y bebidas en sachet o polvo, contados como abarrotes), L4 (snacks),
L5 (bebidas y cigarrillos), R5 (cuidado personal) y que **mascotas está en R1**.
T2 es un **refri pequeño** con lácteos y congelados. El pan casero se vende en
bolsas de 5 o 10 panes (o múltiplos); el modelo solo cuenta la categoría `pan`,
no la cantidad. Las **canastas** salen del reporte real de ventas por ticket del
1 al 14 de diciembre de 2026: **219 tickets**, 306 filas de categorías, 1,40
categorías por ticket en promedio y 85,8% de tickets de una sola categoría. La
velocidad (1,0 m/s) y el tiempo por categoría (12 s) se toman como reales
aproximados por indicación del autor. Los TO-BE son propuestas.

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
  tener varias categorías (L5: bebidas y cigarrillos; I4: golosinas y abarrotes)
  y una categoría puede ocupar varios estantes (abarrotes está en 11).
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
  este modelo. La sección 4 usa la AS-IS real y valores reales aproximados; falta
  la validación con recorridos observados.

## Resultados actuales (AS-IS real + 219 ventas reales por ticket)

Con las 30 réplicas del panel (semillas 1 a 30, **219 compras por réplica**):

| Escenario | Compra | Salida | Distancia | Desv. est. | Tiempo | Desv. est. | Mejora dist. | Mejora tiempo |
|---|---|---|---|---|---|---|---|---|
| AS-IS | 9.85 m | 6.50 m | 16.34 m | 0.42 m | 33.13 s | 1.43 s | — | — |
| TO-BE A (rotación) | 10.10 m | 6.51 m | 16.61 m | 0.40 m | 33.40 s | 1.41 s | **−1.6%** | **−0.8%** |
| TO-BE B (afinidad) | 9.60 m | 6.50 m | 16.10 m | 0.38 m | 32.89 s | 1.39 s | **1.5%** | **0.7%** |

La AS-IS usa la distribución real confirmada completa (26 de 26 estantes con
categoría) y las canastas son las 219 ventas reales del reporte del 1 al 14 de
diciembre de 2026 (cada fecha-hora es un ticket; las filas repetidas de un
cliente en esa venta forman una sola canasta). Los TO-BE son propuestas. La
velocidad (1,0 m/s) y el tiempo por categoría (12 s) se toman como reales
aproximados por indicación del autor.

Visitas por estante en el AS-IS (sobre 6.570 compras): PAN 4.239 (64,5%),
L5 1.235 (18,8%), HELADOS 838 (12,8%), I4 823 (12,5%), R5 577 (8,8%),
GALLETAS 478 (7,3%), I5B 408 (6,2%), T2 203 (3,1%), SNACKS 127 (1,9%),
R3 112 (1,7%), ELECTRO 87 (1,3%) e I5A 65 (1,0%). Los demás estantes quedan en 0
porque el cliente va al **estante más cercano** de cada categoría y el modelo no
distingue productos dentro de una categoría. Pagos en el AS-IS: P1 645 (9,8%),
P1W 5.903 (89,8%) y P2 22 (0,3%). TO-BE B paga igual que el AS-IS; TO-BE A usa
algo más P2 (57 compras, 0,9%) porque mueve bebidas y abarrotes.

Los CSV completos están en `docs/resultados.csv`, `docs/visitas.csv`,
`docs/visitas_categoria.csv` y `docs/pagos.csv`. La rotación está en
`docs/rotacion_categoria.csv`, el detalle producto → categoría en
`data/productos_categoria.csv` y el generador de canastas reales en
`analisis/canastas_ventas.py`.

**Hallazgo:** las ventas reales son mucho más pequeñas que las canastas
calibradas anteriores: **85,8% de los tickets tienen una sola categoría**
(140 de 219 son solo pan) y el promedio es **1,40 categorías** por compra. En el
AS-IS, caminar ocupa 16,34 s de los 33,13 s de una compra promedio (≈49%); el
resto son 16,80 s de búsqueda y toma (1,40 × 12 s). Con estos datos **TO-BE B**
es la que más reduce: 0,24 m y 0,24 s por compra (1,5% / 0,7%). **TO-BE A
empeora** un poco (−1,6% / −0,8%) porque mueve **bebidas** de L5 a L2/L3/I4:
las compras de solo bebidas (18,3% de los tickets) pasan de 15,78 m a 20,12 m.
El ahorro de abarrotes en L5 no alcanza a compensar ese alejamiento. Una prueba
sin pan mantiene el signo: A −3,1% y B +3,2%.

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

La aplicación abre en **modo simple**: compara la **misma canasta de ejemplo**
en el local actual (AS-IS) y en la propuesta TO-BE B, y deja en segundo plano
las métricas técnicas. El botón **Modo simple / Modo técnico** cambia entre las
dos vistas: la técnica conserva réplica, línea de tiempo, velocidad y tabla de
promedios. La preferencia se guarda en el navegador.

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
npm run preview
```

La compilación copia `data/` dentro de `dist/`, así que la versión estática
también encuentra el plano y las canastas. `npm run dev` sigue siendo la forma
recomendada para trabajar.

Para publicar gratis en **Cloudflare**:

- **Opción Workers (la pantalla actual de Cloudflare):** el repositorio trae
  `wrangler.jsonc` con el nombre `simulacion-pulperia` y `assets.directory =
  ./dist`.
  1. Comando de compilación: `npm run build`.
  2. Comando de despliegue: `npx wrangler deploy`.
  3. No hacen falta variables de entorno; si la pantalla pide una variable,
     usar nombre `NODE_VERSION` y valor `22` (también está `.nvmrc` con `22`).
- **Opción Pages:** conectar el repositorio, compilación `npm run build`,
  directorio de salida `dist` y Node 22 con `.nvmrc`.

En las dos opciones `data/` se copia a `dist/` durante la compilación, así que la
versión publicada encuentra el plano, las canastas y los escenarios.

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
| `src/sim/estantes.js` | Tipo de mueble y reglas físicas del editor: frío, mueble exclusivo de frío y techo de plástico. No interviene en el cálculo de rutas. |
| `data/plano_asis.json` | Plano 6 × 13,1 m en L: 45 nodos, 28 polilíneas, 26 estantes con su `nodo_parada`, muro, techo de plástico aproximado, casilleros y cajas con sus nodos de pago. |
| `data/asignacion_asis.json` | **AS-IS real confirmado:** estante → categorías del levantamiento, con los 26 estantes asignados (L1, L2, L4, L5 y R5 confirmados). |
| `data/asignacion_tobe_a.json` | **DATOS DE PRUEBA:** TO-BE A, categorías de mayor rotación cerca de la entrada. |
| `data/asignacion_tobe_b.json` | **DATOS DE PRUEBA:** TO-BE B, categorías que se compran juntas, próximas. |
| `data/canastas.csv` | **219 ventas reales por ticket** del reporte del 1 al 14 de diciembre de 2026; cada fecha-hora es un ticket y las filas repetidas del cliente se agrupan como una canasta. |
| `data/productos_categoria.csv` | Los 378 productos vendidos, su categoría de negocio y su categoría de modelo (auditoría del cruce). |
| `docs/rotacion_categoria.csv` | Unidades y monto vendidos por categoría en los últimos 30 días. |
| `docs/validacion_simulada.csv` | **DATOS SIMULADOS** de 12 recorridos para probar la tabla de validación 3.4; no son mediciones reales. |
| `layout_asis.json` | Croquis fuente del local corregido: contorno, muro, estantes, cajas y puerta, antes de agregar nodos y pasillos. |
| `asignacion_asis.json` | Asignación explícita del autor, con `null` donde todavía no confirmó el contenido. Se usa para completar la AS-IS sin inventar. |
| `plano_asis.png` | Imagen del plano corregido (6 × 13,1 m) usada como referencia visual. |
| `src/view/escena.js` | Escena, cámara, luces, renderer y bucle de dibujo. |
| `src/view/local.js` | Dibuja el piso, la cuadrícula de 1 m y la pared del fondo con el logo de la pulpería. |
| `src/view/plano3d.js` | Dibuja pasillos, muro, estantes (con una o varias categorías), cajas, nodos de pago, entrada y etiquetas cortas. También ilumina la ruta y marca los destinos del editor. |
| `src/view/clientes.js` | Cliente 3D, camino por nodos, ruta dibujada y animación con velocidad visual. |
| `src/view/nombres.js` | Nombres completos y nombres cortos para mostrar las categorías (11 rubros + pan). |
| `src/view/colores.js` | Colores de las categorías para el 3D y el editor. |
| `src/view/bienvenida.js` | Pantalla de bienvenida y guía: problema, criterio, solución y cómo leer la simulación. |
| `src/view/vista.js` | Controles flotantes para acercar, alejar, volver a la vista general y ocultar nodos o etiquetas. |
| `src/view/editor.js` | Editor de distribución en lista: arrastrar categorías, deshacer, volver al AS-IS y guardar JSON. |
| `src/view/editor3d.js` | Tarjeta del editor dentro del 3D: estante tocado, categorías, destino, avisos y acciones. |
| `src/view/panel.js` | Panel HTML: modo simple/técnico, comparación de la misma canasta, escenarios, explicación, impacto del ahorro, métricas, réplica, línea de tiempo, velocidad, leyenda y datos de la compra elegida. |
| `src/main.js` | Une las piezas, maneja la guía, el reproductor, la comparación de ejemplos, la edición por raycasting en el 3D, la visibilidad de nodos y el dibujo. |
| `vite.config.js` | Copia `data/` a `dist/` al compilar, para que la versión estática también cargue el plano y las canastas. |
| `wrangler.jsonc` | Configuración del Worker de Cloudflare con assets estáticos en `./dist` (nombre `simulacion-pulperia`). |
| `.nvmrc` | Fija Node 22 para la compilación en Cloudflare. |
| `docs/recorridos_observados.csv` | Plantilla para anotar los 10 a 15 recorridos reales de la validación 3.4. |
| `tests/grafo.test.js` | Pruebas del grafo y Dijkstra, incluidos los 9,70 m y 1,43 m calculados a mano. |
| `tests/geometria.test.js` | Comprueba que los pasillos no crucen muebles, que las paradas tengan holgura y que cajas y estantes no se superpongan. |
| `tests/ruta.test.js` | Pruebas de la ruta: estantes con varias categorías, categorías en varios estantes y los tres archivos reales. |
| `tests/simulacion.test.js` | Pruebas de réplicas y resumen: repetibilidad, pagos, visitas por estante y por categoría. |
| `tests/metricas.test.js` | Pruebas de promedio y desviación estándar. |
| `tests/estantes.test.js` | Pruebas de las reglas físicas del editor: frío, techo, T2 como refri solo de frío, lácteos fríos y destinos válidos. |
| `tests/ejemplos.test.js` | Comprueba los números de las canastas de ejemplo del modo simple (misma canasta en AS-IS y TO-BE B). |
| `scripts/recorrido_ejemplo.js` | Recorrido de una canasta por terminal, con nodos y distancias. |
| `scripts/replicas.js` | Réplicas del AS-IS y `docs/resultados_asis.csv`. |
| `scripts/comparar.js` | Comparación de los tres escenarios y CSV de resultados, visitas y pagos. |
| `scripts/validacion_simulada.js` | Genera `docs/validacion_simulada.csv`: tabla de 3.4 con **DATOS SIMULADOS**, solo para probar el procedimiento. |
| `scripts/lib/escenarios.js` | Carga compartida: plano, canastas, grafo y distribuciones. |
| `analisis/rotacion.py` | Cruza ventas e inventario, deja `data/productos_categoria.csv` y `docs/rotacion_categoria.csv`. |
| `analisis/canastas_rotacion.py` | Genera las 45 canastas calibradas con la rotación de 30 días (etapa histórica, ya no se usa para los resultados actuales). |
| `analisis/canastas_ventas.py` | Genera `data/canastas.csv` desde el reporte real de ventas por ticket (219 tickets; agrupa filas repetidas del mismo cliente en la misma venta). |
| `analisis/figuras.py` | Genera el diagrama de flujo, el plano AS-IS y el gráfico de comparación con Pillow. |
| `analisis/actualizar_word.py` | Regenera el Word desde el borrador, conservando portada e índice. |
| `Proyecto_Final_Borrador_actualizado.docx` | **Único informe final para entregar:** secciones 1 a 5, referencias y anexos actualizados. |
| `docs/respaldo/Proyecto_Final_Borrador.docx` | Borrador inicial del autor (respaldo, no entregar). |
| `docs/respaldo/Proyecto_Final_Borrador_original.docx` | Copia de seguridad del borrador inicial, sin modificar (respaldo, no entregar). |
| `docs/ENTREGA.md` | Lista corta de qué entregar y qué archivo usar para la presentación. |
| `docs/simulacro_defensa.md` | Preguntas y respuestas de ensayo para la defensa, con chuleta de números y cierre. |
| `docs/evidencias/etapa16_editor_3d.png` | Captura de la vista 3D desde la entrada con el editor de distribución abierto. |
| `docs/evidencias/etapa17_panel_ventana.png` | Captura del panel arrastrable y el editor con la vista desde la entrada. |
| `docs/evidencias/etapa17_responsive.png` | Captura de la interfaz en una pantalla móvil. |
| `docs/evidencias/etapa21_modo_simple.png` | Captura del modo simple de la etapa 21. |
| `docs/evidencias/etapa21_edicion_3d.png` | Captura del editor dentro del 3D de la etapa 21. |
| `docs/evidencias/etapa22_modo_simple.png` | Captura del modo simple de la etapa 22. |
| `docs/evidencias/etapa22_tobe_a.png` | Captura del recorrido de la misma canasta en TO-BE A. |
| `docs/evidencias/etapa22_edicion_3d.png` | Captura del editor dentro del 3D de la etapa 22. |
| `docs/evidencias/etapa23_modo_simple.png` | Captura actual del modo simple con la AS-IS completa de 26 estantes. |
| `docs/evidencias/etapa23_tobe_a.png` | Captura actual del recorrido de la misma canasta en TO-BE A. |
| `docs/evidencias/etapa23_edicion_3d.png` | Captura actual del editor dentro del 3D con el techo de plástico. |
| `docs/evidencias/etapa23_responsive.png` | Captura del modo simple en una pantalla móvil de 390 × 844 px. |
| `docs/evidencias/etapa28_modo_simple.png` | Captura actual del modo simple comparando AS-IS con TO-BE B usando ventas reales. |
| `docs/evidencias/etapa28_tobe_b.png` | Captura del recorrido de ejemplo en TO-BE B. |
| `docs/evidencias/etapa28_edicion_3d.png` | Captura actual del editor 3D. |
| `docs/evidencias/local_interior_pan.jpg` | Fotografía del interior del local: estantes y bolsas de pan (Anexo C). |
| `docs/evidencias/local_frente_caja.jpg` | Fotografía del frente del local: caja, exhibidores y congeladores (Anexo C). |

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

### Reglas físicas del editor (etapa 21)

El plano trae el **tipo de mueble** de cada estante, confirmado por el autor:

- `CARNES` es un mueble **refrigerado**, `HELADOS` un **congelador** y `T2` un
  **refri pequeño**. Los tres son solo de frío: no se pueden intercambiar con
  una góndola normal y solo admiten productos que necesitan frío.
- `I4` e `I5A` están bajo el **techo de plástico amarillo**. Admiten productos
  normales, pero no productos que necesiten frío.
- El resto son góndolas normales.
- `congelados` y `lacteos` exigen frío en el editor. En la AS-IS los lácteos
  solo están en T2, así que la distribución actual sigue siendo válida.

El techo se dibuja como una lámina amarilla semitransparente de **1,60 × 1,40 m**
centrada entre I4 e I5A, a 2,0 m de alto. El autor indicó que mide casi la
distancia entre esos dos estantes; se toma como medida real aproximada.

Estas reglas se aplican **solo en el editor**. No cambian la simulación ni los
resultados del informe: evitan que el usuario proponga un movimiento imposible.

## Datos aproximados y supuestos declarados

Están listados en `docs/decisiones.md`. Por indicación del autor, los valores
aproximados se toman como reales o reales aproximados:

- **Geometría:** 6 × 13,1 m en L, salida del croquis actualizado; el largo de
  13,1 m es la escala que resulta de fijar el ancho en 6 m.
- La distribución **AS-IS es real** en los 26 estantes, incluidos L1, L2, L4,
  L5, R5 y **mascotas en R1**. Ya no quedan estantes libres.
- **T2 es un refri pequeño** solo de frío con lácteos y congelados. `CARNES`
  refrigerado y `HELADOS` congelador; el resto góndolas normales.
- El **techo de plástico amarillo** está entre I4 e I5A, con una medida real
  aproximada de **1,60 × 1,40 m**; no admite productos fríos.
- El **pan casero** se vende en **bolsas de 5 o 10 panes** (o múltiplos). El
  reporte de 30 días registra 4.175 unidades; el modelo solo cuenta la categoría
  `pan`, no la cantidad de panes ni de bolsas.
- El **pan casero** es abarrotes en la contabilidad, pero el modelo lo separa
  como categoría `pan` porque tiene su propio punto de venta en la entrada.
- Las distribuciones **TO-BE A y B son propuestas**. A ordena por rotación en
  unidades; B agrupa categorías afines. Con las ventas reales por ticket, B es
  la única que mejora el promedio y la mejora es pequeña.
- Las **canastas** son las **219 ventas reales por ticket** del reporte del 1 al
  14 de diciembre de 2026. No se guardan nombres de clientes; cada fecha-hora es
  un ticket y las filas repetidas de un cliente en esa venta forman una canasta.
- Velocidad de caminata: **1,0 m/s** (real aproximado).
- Tiempo fijo por categoría: **12 s** (real aproximado; el autor acepta un
  promedio de 12 a 15 s).
- El cliente paga en el nodo de pago más cercano (regla aceptada) y no se
  modelan filas ni cajas cerradas.
- El cliente va al **estante más cercano** de cada categoría; no distingue
  productos dentro de una categoría ni recorre los demás estantes de abarrotes.

`data/canastas.csv` se regenera con
`python analisis/canastas_ventas.py "ruta/al/reporte.csv"` cuando se actualice
el reporte de ventas.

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
  su semilla, sus 219 compras y su propio promedio del día.
- **Línea de tiempo:** recorre las 219 compras de la réplica elegida.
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

Arriba a la izquierda. En **modo simple** muestra solo lo necesario para
entender el problema:

- **La misma compra en dos distribuciones:** una canasta de ejemplo (por
  defecto pan + abarrotes + cuidado personal) con sus metros y segundos en
  AS-IS y en TO-BE B, más el ahorro. El selector cambia a otra canasta de
  ejemplo (abarrotes + limpieza + cuidado personal, con 27,41 → 24,40 m).
- **Ver en AS-IS / Ver en TO-BE B:** dibuja en el 3D el recorrido de esa misma
  canasta en la distribución elegida. Los estantes de la ruta se iluminan.
- **Reproductor reducido:** solo reproducir/pausar y el recorrido de ejemplo.

En **modo técnico** aparecen todos los controles:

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

Hay dos formas de editar; las dos cambian **qué categorías tiene cada estante**,
no mueven muebles y recalculan todo al instante.

**Editar en el plano 3D (recomendado).** El botón **Editar en el plano 3D** abre
una tarjeta de "modo juego":

1. Se toca un **estante** en el dibujo. La tarjeta muestra su tipo (góndola
   normal, refrigerado, congelador o techo de plástico) y sus categorías.
2. Se toca una **categoría**. En el 3D, los destinos válidos se iluminan en
   verde y los incompatibles en rojo.
3. Se toca el **estante de destino**. Si el movimiento es válido, se aplica; si
   no, aparece el motivo (frío, techo de plástico, categoría duplicada o mueble
   exclusivo de frío).
4. **Deshacer**, **Volver al AS-IS** y **Guardar propuesta** funcionan igual
   que en el editor en lista.

El botón **Lista** (solo visible en modo técnico) abre el editor anterior:

- En escritorio se **arrastra** una categoría de un estante a otro; en móvil se
  **toca** la categoría y después el estante de destino.
- **Deshacer** vuelve al movimiento anterior; **Volver al AS-IS** carga la
  distribución real; **Guardar propuesta** descarga un JSON con el formato de
  `data/asignacion_*.json`.
- Tampoco permite duplicar una categoría en el mismo estante.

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

1. **Validación externa:** medir 10 a 15 recorridos observados con cinta y
   cronómetro para reemplazar la tabla simulada de la sección 3.4.
2. **Publicación:** subir los commits a GitHub y desplegar en Cloudflare Pages
   (build `npm run build`, salida `dist`, Node 22).
3. **Extra opcional:** `analisis/analisis.py` con pandas y matplotlib para
   intervalos de confianza desde `docs/resultados.csv`, y detalle de ventas por
   ticket si el sistema lo entrega.
