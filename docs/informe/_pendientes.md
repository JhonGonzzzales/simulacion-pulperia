# Pendientes del informe

Lista de trabajo para el autor del proyecto. **No es una sección del informe**:
es un recordatorio de lo que falta medir o confirmar.

## Datos que debo medir o confirmar en el local

| # | Dato | Para qué sección | Estado |
|---|---|---|---|
| 1 | Largo y ancho del local (metros) | 2.1, 1.3, 3.3 | **Real aproximado:** 6 × 13,1 m en L (croquis actualizado), tomado como real por el autor |
| 2 | Ubicación exacta de la puerta y de las cajas | 2.1, 3.3 | **Real aproximado:** tomado del croquis actualizado |
| 3 | Lista definitiva de categorías | 1.3, 3.1 | **Hecho:** 11 categorías comerciales + pan como punto de venta |
| 4 | Posición actual de cada categoría (croquis) | 3.1, 3.3 | **Hecho:** 26 estantes confirmados; T2 es refri pequeño y mascotas está en R1 |
| 5 | Ventas reales (categorías por venta) | 3.1, 4 | **Hecho:** reporte por ticket del 1 al 14 de diciembre (219 tickets, 306 filas de categorías); script `analisis/canastas_ventas.py`; conviene repetir con más semanas |
| 6 | Ventas por día y clientes por hora | 1.1, 2.1 | Falta |
| 7 | Velocidad de caminata | 3.3 | **Real aproximado:** 1,0 m/s indicado por el autor; se puede refinar con cronómetro |
| 8 | Tiempo de tomar un producto | 3.3 | **Real aproximado:** 12 s por categoría (el autor acepta 12 a 15 s) |
| 9 | 10 a 15 recorridos reales medidos | 3.4 | Falta: usar la plantilla `docs/recorridos_observados.csv` |
| 10 | Observación de filas y de la caja usada | 2.3, 4 | **Aceptado:** se paga en el nodo más cercano (P1/P1W/P2) |
| 11 | Fotografías del local | Anexos | **Hecho:** dos fotos del autor en `docs/evidencias/local_*.jpg` y Anexo C, con fecha 14/12/2026 |
| 12 | Diagrama de flujo definitivo | 2.2 | **Hecho:** Figura 1 del Word; reemplazar si la carrera exige otro formato |
| 13 | Captura actualizada de la vista 3D en el navegador | Anexo B | **Hecho:** Figura A1 del Word y capturas de las etapas 17 y 21 |
| 14 | Tipo real de cada mueble (refrigerado, congelador, góndola) | 3.1, 3.2 | **Hecho:** CARNES refrigerado, HELADOS congelador, T2 refri pequeño solo de frío, resto góndolas normales |
| 15 | Extensión del techo de plástico amarillo entre I4 e I5A | 3.1, 3.2 | **Real aproximado:** 1,60 × 1,40 m, según la indicación del autor |
| 16 | Unidad de venta del pan casero | 3.1 | **Aclarado:** se vende en bolsas de 5 o 10 panes (o múltiplos); el modelo no usa la cantidad |

## Secciones escritas con datos pendientes

| Sección | Qué falta |
|---|---|
| 3.4 Verificación y validación | La sección está escrita con la verificación interna; falta la tabla de 10 a 15 recorridos observados |
| 4. Resultados y propuesta | Está escrita con AS-IS real y valores reales aproximados; faltan recorridos observados e intervalo de confianza |
| 5. Conclusiones y recomendaciones | Está escrita como conclusión preliminar; debe revisarse cuando se valide con recorridos observados |
| Anexos | Fotos del local incluidas en el Anexo C con fecha 14/12/2026 |

## Secciones ya escritas

| Sección | Archivo | Observación |
|---|---|---|
| 1.1 | `1_1_problema.md` | |
| 1.2 | `1_2_objetivos.md` | |
| 1.3 | `1_3_alcance.md` | Actualizada al plano en L, el grafo y Dijkstra |
| 2.1 | `2_1_contexto.md` | Actualizada a 6 × 13,1 m |
| 2.2 | `2_2_proceso.md` | Diagrama de texto actualizado; falta la imagen definitiva |
| 2.3 | `2_3_problemas.md` | |
| 3.1 | `3_1_datos.md` | Actualizada a 11 categorías + pan, plano en L y rotación real de 30 días |
| 3.2 | `3_2_herramientas.md` | **Reemplaza la versión SimPy del Word** |
| 3.3 | `3_3_modelo.md` | Reescrita con 45 nodos, 28 pasillos, distribución multestante y pan separado |
| 3.4 | `3_4_validacion.md` y Word | 54 pruebas y validación geométrica; validación externa pendiente |
| 4.1–4.4 | `4_resultados.md` y Word | **Borrador con AS-IS real, 219 ventas reales por ticket y valores reales aproximados** |
| 5.1–5.2 | `5_conclusiones.md` y Word | Conclusiones y recomendaciones preliminares |
| Referencias | `referencias.md` y Word | Fuentes verificables; falta ajustar al formato de la carrera |
| Anexos | `anexos.md` y Word | Datos, figuras y fotografías del local fechadas el 14/12/2026 |

## Regla que se está siguiendo

No se escribe ninguna sección con datos inventados. Donde falta un dato queda un
marcador `[PENDIENTE: ...]` y se anota en esta tabla. Por indicación del autor,
los valores aproximados (geometría, techo, velocidad 1,0 m/s y tiempo 12 s) se
toman como reales o reales aproximados y se declaran como tales.

## Actualización al modelo de grafo (hecha en la etapa 12)

Las secciones 1.3, 2.2, 3.1 y 3.3 y `docs/defensa.md` ya describen el modelo
actual: plano 6 × 12, estantes con nodo de parada, grafo de pasillos, Dijkstra,
asignación de categorías y distancias de compra, salida y total. Ya no hablan de
8 zonas, distancia Manhattan ni ausencia de pathfinding.

La sección 4 quedó como borrador con los resultados de la corrida de prueba. No
se debe entregar como resultado del local hasta reemplazar el plano, la
asignación y las canastas por los datos reales.

## Actualización de la etapa 13

La distribución AS-IS ya es la del local y el modelo usa las 11 categorías
reales. La AS-IS se guarda como **estante → lista de categorías**, porque el
local mezcla categorías en un estante y usa varios estantes para Abarrotes.

Sigue pendiente lo que depende de datos que no existen todavía:

- Ventas reales por ticket (hoy hay 45 ventas de prueba con las 11 categorías).
- Velocidad y tiempo por categoría medidos con cronómetro.
- Confirmación de si T2 incluye los congelados y si los 2 productos de mascotas
  están exactamente en T3.
- 10 a 15 recorridos observados para la validación 3.4.

Los conteos de productos entregados por el negocio (Abarrotes 214, Cuidado
personal 99, etc.) no se usan como demanda: son cantidad de productos del
catálogo, no ventas.

## Actualización de la etapa 14

El Word ya está completo en `Proyecto_Final_Borrador_actualizado.docx`. Se
mantuvieron la portada y los títulos exactos del índice, y se agregaron 4.1–4.4,
5.1–5.2, referencias y anexos. El original quedó como
`Proyecto_Final_Borrador_original.docx`.

Las figuras 1, 2 y 3 se generan con `python analisis/figuras.py`. El Word se
regenera con `python analisis/actualizar_word.py` cuando cambien los datos.

Siguen pendientes:

- La tabla de validación de 3.4 con 10 a 15 recorridos observados.
- Las ventas reales y los tiempos medidos para reemplazar los datos de prueba
  de la sección 4.
- Las fotografías del local (Anexo C).

## Actualización de la etapa 16

La aplicación ya tiene un editor de distribución: se abre con el botón **Editar
distribución**, permite arrastrar categorías entre estantes (o tocar origen y
destino en móvil) y recalcula las métricas en vivo. Incluye Deshacer, Volver al
AS-IS y Guardar propuesta en JSON.

La captura de la vista 3D desde la entrada, con el editor abierto, quedó en
`docs/evidencias/etapa16_editor_3d.png`. La versión con el panel flotante y el
botón de minimizar está en `docs/evidencias/etapa17_panel_ventana.png` y es la
que se usa en la Figura A1 del Anexo B.

## Actualización de la etapa 17

El panel y el editor ahora se pueden arrastrar con mouse o touch, recordar su
posición, minimizar/cerrar y adaptarse a móvil. En pantallas de hasta 720 px, el
panel queda arriba y el editor abajo, sin superponerse.

La captura de escritorio está en `docs/evidencias/etapa17_panel_ventana.png` y
la de móvil en `docs/evidencias/etapa17_responsive.png`.

## Actualización de la etapa 18 (plano corregido y rotación real)

El plano se rehízo con el croquis actualizado: **6 × 13,1 m en forma de L, 26
estantes, 45 nodos y 28 polilíneas**. La simulación usa un grafo nuevo y
`tests/geometria.test.js` comprueba que ningún pasillo cruce muebles.

La distribución AS-IS se completó solo con datos confirmados: los IDs que
coinciden con el levantamiento anterior conservan su contenido, los estantes
nuevos con nombre propio usan la asignación del autor y la antigua I5 se parte
en I5A (abarrotes) e I5B (limpieza). **L4, L5 y R5 quedan libres** porque el
autor no indicó qué tienen; no se les inventó una categoría.

Se cargó la **rotación real de 30 días** (378 productos, 6.176 unidades, Bs
43.502,30) y se generaron 45 canastas calibradas con esa rotación. Siguen siendo
un **SUPUESTO**, porque no hay ventas por ticket: no se sabe qué se compró junto.

Pendientes que no dependen del código:

- Detalle de ventas por ticket (para canastas y afinidad reales).
- Categorías de L4, L5 y R5.
- Medición con cinta de la geometría y de la posición de puerta y cajas.
- Velocidad y tiempo por categoría medidos con cronómetro.
- 10 a 15 recorridos observados para la validación 3.4.
- Fotografías del local.

## Actualización de la etapa 19 (reproductor interactivo)

La aplicación ya no anima las compras sola. Arranca **en pausa** y el panel
funciona como un reproductor: selector de réplica (día), línea de tiempo de 45
compras, botones anterior/reproducir/siguiente, velocidad visual 1×/2×/4×/8× y
atajos `Espacio`, `←` y `→`.

- La compra que se anima es la misma que el modelo promedió: `correrReplicas`
  guarda la canasta elegida junto con la ruta.
- El panel muestra el promedio del día elegido y los datos completos de la
  compra: canasta, ruta parada por parada, distancia de compra, salida, total,
  tiempo y pago.
- La velocidad visual no cambia los tiempos del informe.

También se agregó una **tabla de validación simulada** de 12 recorridos en la
sección 3.4, generada con `npm run validacion-simulada`. Está marcada como
**DATOS SIMULADOS** y no reemplaza la validación real: solo prueba el
procedimiento y el formato de la tabla.

Siguen pendientes los mismos datos del local (tickets, L4/L5/R5, cinta métrica,
cronómetro, recorridos observados y fotografías).

## Actualización de la etapa 20 (interfaz explicativa)

La aplicación ahora abre con una **guía** que explica el problema, el criterio y
la solución, y se puede reabrir con el botón **Guía**. El panel muestra una
explicación del escenario, el ahorro estimado antes de la tabla, una leyenda de
símbolos y colores, y controles para acercar, alejar, volver a la vista general
y ocultar nodos o etiquetas. El 3D incorpora el logo de la pulpería y nodos más
grandes.

Estos cambios son solo de presentación: **no modifican el modelo ni los
resultados**. Las capturas de la interfaz se guardan en `docs/evidencias/`.

## Actualización de la etapa 21 (modo simple y edición en el 3D)

La aplicación abre en **modo simple**: compara una **misma canasta de ejemplo**
en AS-IS y TO-BE A, muestra el ahorro y deja las métricas técnicas en un segundo
plano. El botón **Modo simple / Modo técnico** cambia entre las dos vistas. Las
canastas de ejemplo son compras típicas asumidas por el autor (no el detalle de
un ticket observado).

La edición ahora ocurre **dentro del plano 3D**: se toca un estante, se elige
una categoría y se toca el destino. Los destinos válidos se pintan en verde y
los incompatibles en rojo. El editor respeta los muebles de frío y el techo de
plástico amarillo:

- `CARNES` refrigerado y `HELADOS` congelador: no se intercambian con góndolas
  normales.
- `T2` refrigerado/mixto: **SUPUESTO**.
- `I4` e `I5A` bajo techo de plástico: no admiten productos fríos.
- Solo `congelados` exige frío; `lacteos` se trata como normal.

Estas reglas no cambian la simulación ni los resultados. Las capturas están en
`docs/evidencias/etapa21_modo_simple.png` y
`docs/evidencias/etapa21_edicion_3d.png`.

Pendiente de confirmar con el autor:

- Tipo real de cada mueble (sobre todo T2: ¿refrigerado, mixto o góndola?).
- Extensión exacta del techo de plástico amarillo entre I4 e I5A (hoy se usa
  una medida aproximada de 1,60 × 1,40 m).
- Si `lacteos` necesita frío en todos los casos o solo en algunos productos.

## Actualización de la etapa 22 (datos confirmados del local)

El autor confirmó el contenido de L1, L2, L4 y L5:

- **L1:** abarrotes (cereales en caja o bolsa).
- **L2:** enlatados, sopas, cremas y bebidas en sachet o polvo, contados como
  `abarrotes`.
- **L4:** snacks.
- **L5:** bebidas y cigarrillos.

Solo **R5** queda libre. También indicó que el techo de plástico amarillo mide
casi la distancia entre I4 e I5A; se dibuja como una lámina aproximada de
1,60 × 1,40 m (`SUPUESTO`) y se mantiene la regla que rechaza fríos allí.

Las canastas se **asumen como reales** por indicación del autor. Se recalcularon
los resultados y se actualizaron README, informe y Word. Las capturas de esa
etapa están en `docs/evidencias/etapa22_modo_simple.png`,
`docs/evidencias/etapa22_tobe_a.png` y
`docs/evidencias/etapa22_edicion_3d.png`.

## Actualización de la etapa 23 (R5 y unidad del pan)

El autor confirmó que **R5 guarda productos de cuidado personal** y que el pan
casero se vende en **bolsas de 5 o 10 panes (o múltiplos)**. La AS-IS quedó
completa con los 26 estantes asignados; TO-BE A y TO-BE B suman un estante de
cuidado personal (R3 e I5B) para conservar el número de estantes por categoría.
El modelo sigue contando solo la categoría `pan`, no la cantidad de panes.

Resultados recalculados (AS-IS 20,13 m / 44,50 s; TO-BE A 18,81 m / 43,18 s,
−6,5% / −3,0%; TO-BE B 19,93 m / 44,31 s, −1,0% / −0,4%) y documentación
actualizada.

## Actualización de la etapa 25 (T2, mascotas y valores reales aproximados)

El autor confirmó que **T2 es un refri pequeño** (solo de frío, con lácteos y
congelados), que **los productos de mascotas están en R1** (no en T3) y que los
valores aproximados se toman como **reales o reales aproximados**:

- Geometría 6 × 13,1 m en L y techo de plástico ~1,60 × 1,40 m.
- Velocidad 1,0 m/s y tiempo de 12 s por categoría (el autor acepta 12 a 15 s).
- Regla de pago en el nodo más cercano.
- Canastas asumidas como reales.

En el editor, `lacteos` ahora exige frío junto con `congelados`; T2 rechaza
productos normales por ser mueble solo de frío. La AS-IS sigue siendo válida
porque los lácteos están solo en T2. Los resultados numéricos no cambiaron; las
visitas de mascotas pasan de T3 a R1. Queda como único pendiente de fondo la
validación externa con 10 a 15 recorridos observados.

## Actualización de la etapa 28 (ventas reales por ticket)

El autor entregó el reporte de ventas del **1 al 14 de diciembre de 2026**
(`reportes_2026-12-01_a_2026-12-14.csv`). Cada fecha-hora distinta es una venta y
las filas repetidas de un mismo cliente en esa venta se agrupan en una sola
canasta. El script `analisis/canastas_ventas.py` generó `data/canastas.csv` con
**219 tickets** y 306 filas de categorías; no se guardan nombres de clientes. Se
mapearon 5 productos nuevos del reporte a categorías del modelo.

Resultado: el 85,8% de los tickets tiene una sola categoría (140 son solo pan) y
el promedio es 1,40 categorías por ticket. Los resultados cambiaron:

- AS-IS: 16,34 m / 33,13 s.
- TO-BE A: 16,61 m / 33,40 s (−1,6% / −0,8%, empeora).
- TO-BE B: 16,10 m / 32,89 s (+1,5% / +0,7%, mejor).

El modo simple ahora compara AS-IS contra TO-BE B, la mejor propuesta con estos
datos, y las canastas de ejemplo se recalcularon con B. Se actualizaron CSV,
validación simulada, figuras, README, informe y Word. Sigue pendiente la
validación con 10 a 15 recorridos observados y, si es posible, repetir el cálculo
con un periodo de ventas más largo.
