# Decisiones y supuestos del proyecto

Registro corto de **por qué** se hizo cada cosa. Sirve para la defensa: si el
docente pregunta "¿por qué así?", la respuesta está aquí.

Se agrega una entrada por etapa, con fecha.

---

## Decisiones generales

| # | Decisión | Por qué | Alternativa descartada |
|---|---|---|---|
| 1 | Simular en **JavaScript + Three.js**, no en Python/SimPy | El objetivo del proyecto es *ver* el recorrido en 3D y comparar distribuciones; con Three.js la simulación y el dibujo comparten los mismos datos. Además todo corre en el navegador, sin instalar nada. | SimPy + visor aparte (lo que decía el borrador del Word): obliga a dos programas y a pasar resultados de uno a otro. La sección 3.2 del informe ya justifica el cambio. |
| 2 | **Vite** como servidor de desarrollo | Recarga automática al guardar y arma el proyecto para publicarlo con un comando. | Abrir el HTML con doble clic: los `import` de módulos fallan por seguridad del navegador. |
| 3 | Proyecto armado **a mano**, sin plantilla | Solo existen los archivos que usamos; cada uno se puede explicar. | `npm create vite`: trae archivos de ejemplo que hay que borrar. |
| 4 | Distancia = **camino más corto del grafo (Dijkstra)** | El cliente camina por los pasillos del plano y no puede cruzar estantes ni el muro central. Reemplaza a la distancia Manhattan de las etapas 1 a 7. | Manhattan: podía dar un recorrido menor al real porque ignoraba los muebles. |
| 5 | **Con pathfinding** sobre el grafo de pasillos | El plano tiene muro central e islas; el camino debe respetar la red de nodos. Reemplaza a la regla "sin pathfinding" de las etapas 1 a 7. | A*: el plano es chico y Dijkstra ya es suficiente; A* no cambiaría el resultado. |
| 6 | Recorrido por **estante pendiente más cercano** | El cliente real va a lo que le queda más cerca; es una regla simple y reproducible. Al llegar a un estante cubre todas las categorías pendientes que tenga. | Ruta óptima (fuerza bruta): no representa a una persona, solo daría el mínimo teórico. |
| 7 | Cada estante tiene un **nodo de parada** | El mueble se dibuja en el plano, pero el cliente se detiene en el nodo del pasillo frente a él. Separarlos evita que el cliente "entre" al estante. | Calcular la parada sola: requiere saber de qué lado está el pasillo. |
| 8 | Los escenarios se definen **solo cambiando la distribución** de categorías (estante → lista) | El plano es el mismo; cambia qué categorías ocupa cada estante. Así la comparación es justa. | Mover también los muebles: mezclaría el efecto de la distribución con el de la geometría. |
| 9 | Semilla en el generador aleatorio (`rng.js`) | Los resultados se pueden repetir y defender; cualquiera obtiene la misma tabla. | `Math.random()`: cada corrida da otro número. |

## Convención de coordenadas

- `x` = ancho del local, de 0 a 6 m.
- `y` = profundidad, de 0 (pared de la entrada) a 13,1 m (fondo). El piso tiene
  forma de L: el vestíbulo llega hasta `x = 2,58` e `y = 3,2`.
- En Three.js la altura es el eje Y, así que la profundidad del modelo se dibuja
  sobre el eje **Z**. La conversión está en `src/view/local.js` (`aPosicion3D`).
- La cámara mira el local **desde la entrada hacia el fondo**: la entrada queda
  adelante y abajo de la imagen. Para que la izquierda/derecha coincida con la de
  una persona que entra, el eje X del modelo se invierte al pasarlo a 3D
  (`aPosicion3D` usa `ancho - x`): `x = 0` queda a la izquierda de la pantalla y
  `x = 6` a la derecha. Con el mouse se puede girar la vista.

## Datos, valores aproximados y supuestos

Por indicación del autor, los valores aproximados se toman como reales o reales
aproximados:

| Dato | Valor usado | Dónde se cambia | Estado |
|---|---|---|---|
| Medidas del local | 6 × 13,1 m en L | `data/plano_asis.json` | REAL APROXIMADO (croquis actualizado) |
| Posición de estantes, islas y cajas | ver plano | `data/plano_asis.json` | REAL APROXIMADO (croquis actualizado) |
| Categorías del modelo | 11 comerciales + `pan` | `data/asignacion_*.json` | REAL (catálogo del negocio) |
| Distribución AS-IS | 26 estantes; los 26 con categoría; T2 refri, mascotas en R1 | `data/asignacion_asis.json` | REAL en todos los estantes |
| Distribuciones TO-BE | A y B | `data/asignacion_tobe_*.json` | PROPUESTAS |
| Techo de plástico amarillo | ~1,60 × 1,40 m entre I4 e I5A | `data/plano_asis.json` | REAL APROXIMADO (autor) |
| Unidad de venta del pan | bolsas de 5 o 10 panes (o múltiplos); el modelo no usa la cantidad | `data/asignacion_asis.json` (solo categoría `pan`) | REAL (indicado por el autor) |
| Número de estantes por categoría | igual al AS-IS en los TO-BE | `data/asignacion_*.json` | Criterio de comparación |
| Alto de estantería | 1.5 m | `src/sim/config.js` | REAL APROXIMADO (solo visual) |
| Velocidad de caminata | 1.0 m/s | `src/sim/config.js` | REAL APROXIMADO (autor) |
| Tiempo fijo por categoría | 12 s | `src/sim/config.js` | REAL APROXIMADO (autor acepta 12 a 15 s) |
| Regla de pago | nodo de pago más cercano | `src/sim/ruta.js` | ACEPTADA para el modelo |
| Estante usado por categoría | el más cercano; no distingue productos | `src/sim/ruta.js` | Limitación declarada |
| Canastas de compra | 219 ventas reales por ticket del 1 al 14 de diciembre de 2026 | `data/canastas.csv` | REAL; cada fecha-hora es una venta; filas repetidas del cliente agrupadas |

---

## Etapa 1 — Proyecto base y escena vacía

- Se creó la escena con piso de 8 × 6 m, cuadrícula de 1 m, entrada (verde) y
  caja (mostrador marrón).
- La caja se ubica a un costado de la puerta para no bloquear el paso.
- Se agregó `OrbitControls` (viene dentro de Three.js) para poder girar y
  acercar la vista: sin eso es difícil revisar el modelo en la defensa.

## Etapa 2 — Layout AS-IS desde JSON

- `data/layout_asis.json` contiene 8 zonas: panadería, lácteos, limpieza,
  bebidas, conservas, snacks, higiene personal y abarrotes.
- Las etiquetas se dibujan con un canvas 2D usado como textura (sprite), sin
  librerías extra.
- El dibujo de zonas vive en `src/view/zonas.js`, separado de `local.js`
  (piso, entrada y caja), para que en la etapa 6 se pueda cambiar de layout sin
  tocar el local.

## Etapa 3 — Lógica de simulación y tests

| Decisión | Por qué |
|---|---|
| Velocidad de caminata = **1.0 m/s** | Valor de una persona caminando sin apuro en un local chico. Es **SUPUESTO**, se verifica con cronómetro. |
| Tiempo por categoría = **12 s** | Cubre buscar, tomar el producto y volver al pasillo. Es **SUPUESTO**, se verifica con cronómetro. |
| El tiempo **no** incluye el pago | El problema es el recorrido, no la caja (casi no hay filas). |
| Tests con `node --test` | Viene incluido en Node: no se agrega ninguna librería de testing. |
| `rng.js` con algoritmo mulberry32 | Es corto, no tiene dependencias y con la misma semilla repite la secuencia. |
| `canastas.csv` con una fila por categoría | Es el formato que suele exportar un sistema de ventas (detalle de venta) y se agrupa fácil por `venta_id`. |
| Las líneas con `#` se ignoran | Permite marcar el archivo como DATOS DE PRUEBA sin romper la lectura. |
| `src/sim/canastas.js` | El parseo del CSV es lógica pura; se separa de la lectura del archivo para poder probarlo sin Node ni navegador. |

**Verificación de esta etapa:** `npm test` ejecuta 12 pruebas con resultados
calculados a mano (por ejemplo: entrada (0,0) → zona a (0,5) → zona b (10,0) →
caja (5,0) → salida (0,0) = 30 m y 54 s).

## Etapa 4 — Réplicas y métricas

| Decisión | Por qué |
|---|---|
| Una **réplica = un "día" de compras** | Se muestrean al azar tantas canastas como ventas tenga el archivo (con reposición). Así cada réplica representa un día distinto con la misma información de ventas. |
| **30 réplicas** con semillas 1 a 30 | Suficiente para que el promedio se estabilice, y se puede repetir exactamente. |
| Se reporta el promedio **por réplica** y luego el promedio de esos promedios | Es la forma correcta de resumir réplicas: primero se resume cada día, después se comparan los días. |
| **Desviación estándar muestral** (divide entre n-1) | Es la que corresponde cuando las réplicas son una muestra de todos los días posibles. |
| Visitas por zona en **% de compras** | "El 48.5% de las compras pasan por bebidas" se entiende mejor que un total suelto. |
| Se guarda `docs/resultados_asis.csv` | Evidencia para el informe: una fila por réplica, para poder graficar después. |

**Resultado actual (con datos de prueba):** distancia promedio 19.27 m y tiempo
promedio 47.72 s por compra; la zona más visitada es bebidas (48.5% de las
compras). Son valores del concepto, **no** del local real.

## Etapa 5 — Cliente animado

| Decisión | Por qué |
|---|---|
| El cliente camina en **L** (primero x, después y) | Es la misma regla que la distancia Manhattan. Si se animara en línea recta, el dibujo contradiría al modelo. |
| Se anima a la **velocidad real** (1 m/s) | Lo que se ve coincide con lo que se mide. |
| Pausa de **0.4 s** en cada parada | Es solo visual, para que se note dónde se detiene el cliente. El tiempo del informe lo calcula la simulación (incluye los 12 s por categoría). |
| La animación **se repite** | Para poder mostrarla varias veces en la defensa sin recargar la página. |
| La ruta se dibuja como una línea amarilla | Hace visible el recorrido calculado, que es el objeto de estudio. |
| El animador vive en `src/view/clientes.js` | Es dibujo, no simulación: `src/sim` sigue sin saber que existe Three.js. |

## Etapa 6 — Panel, cambio de escenario y compras en secuencia

| Decisión | Por qué |
|---|---|
| Las compras se animan **una por vez, en secuencia** (no varios clientes a la vez) | El modelo simula **compras independientes**: no hay congestión ni interacción entre clientes. Mostrar 5 personas caminando juntas sugeriría un modelo de flujo que no existe, y el docente podría preguntar por una interacción que no se simuló. En secuencia se ve la variedad de canastas sin insinuar eso. |
| Cada compra usa una canasta distinta del CSV | Muestra que el resultado depende de lo que lleva cada cliente, no de una sola canasta elegida a mano. |
| **Botones en pantalla** para AS-IS / TO-BE | Es lo más claro en la defensa: se cambia de escenario en un clic, sin escribir direcciones. |
| Las métricas se recalculan **en el navegador** al cambiar de escenario | Se usa la misma función (`correrReplicas` + `resumirReplicas`) que en la terminal, así los números coinciden. |
| `crearZonas` devuelve un **grupo** | Permite borrar todas las zonas de un escenario anterior con una sola instrucción. |
| El animador avisa cuando termina (`alTerminar`) | Permite encadenar la siguiente compra sin duplicar la lógica de tiempo. |
| TO-BE 1 acerca **bebidas y snacks** a la entrada | Son las categorías que aparecen en más compras (48.5% y 27.2% con los datos de prueba). La alternativa se apoya en la frecuencia de compra. |

**Resultado del cambio de escenario (datos de prueba):** AS-IS 19.27 m / 47.72 s;
TO-BE 1 18.76 m / 47.21 s. La mejora es chica, y es un resultado válido: la
alternativa todavía no está optimizada (etapa 7).

## Etapa 7 — TO-BE 2, comparación y exportación

| Decisión | Por qué |
|---|---|
| TO-BE 2 agrupa por **afinidad** (panadería con lácteos, bebidas con snacks, limpieza con higiene) | Si dos categorías aparecen casi siempre en la misma compra, tenerlas juntas elimina un cruce del local por venta. |
| Se comparan los tres escenarios con **las mismas canastas y las mismas semillas** | La única diferencia entre resultados es la distribución. Si cambiaran las canastas o las semillas, la comparación no sería válida. |
| `docs/resultados.csv` guarda **una fila por réplica y escenario** | Es el formato que permite calcular promedios, desviaciones, boxplots e intervalos de confianza después. |
| El panel muestra el **% de mejora** contra el AS-IS | Es la forma más directa de responder "¿cuánto mejora?". |

**Resultado (datos de prueba):**

| Escenario | Distancia | Tiempo | Mejora distancia |
|---|---|---|---|
| AS-IS | 19.27 m | 47.72 s | — |
| TO-BE 1 | 18.76 m | 47.21 s | 2.6% |
| TO-BE 2 | 17.53 m | 45.99 s | **9.0%** |

## Hallazgo importante: el tiempo no depende solo del recorrido

En el AS-IS, caminar ocupa **19.27 s de los 47.72 s** de una compra promedio
(≈40%). El resto son los 12 s fijos por categoría (2.37 categorías en promedio).

Consecuencia para el informe: una mejora del 9% en distancia se convierte en
solo 3.6% de mejora en tiempo. **Si se quiere reducir el tiempo total, hay que
atacar también el tiempo de búsqueda del producto** (señalización, orden dentro
del estante), no solo la ubicación de las categorías. Es una conclusión honesta
y defendible.

## Etapa 8 — plano real (6 × 12 m) y grafo de pasillos

| Decisión | Por qué |
|---|---|
| Pasar de 8 zonas dibujadas a un **plano con nodos y pasillos** | El croquis real trae muro central, islas y dos cajas; una caja de 8 zonas no puede representarlo. El cliente ahora camina por los pasillos y no cruza estantes. |
| Distancia = **Dijkstra** sobre el grafo, no Manhattan | Manhattan ignoraba el muro central: unir dos puntos "en diagonal" daba recorridos que el cliente no puede hacer. El grafo solo une nodos conectados por un pasillo. |
| Peso de cada tramo = **largo euclidiano** | Es el largo real del pasillo. En este plano todos los tramos son horizontales o verticales, así que coincide con Manhattan; si un tramo futuro es diagonal, el peso sigue siendo correcto. |
| Los dos casos obligatorios quedan como **tests** (3.50 m y 4.50 m) | Si alguien mueve un nodo y rompe el plano, la prueba falla antes de que los resultados cambien sin aviso. |
| El plano nuevo se llama `plano_asis.json` | El layout viejo quedó en uso por la app hasta la etapa 11, así cada etapa dejó el repositorio funcionando; después se retiró. |

## Etapa 9 — asignación de categorías y ruta sobre el grafo

| Decisión | Por qué |
|---|---|
| El escenario es un archivo **`asignacion_*.json`** (categoría → estante) | El plano no cambia entre escenarios. Cambiar solo la asignación garantiza el mismo local, las mismas canastas y las mismas semillas para los tres. |
| La ruta se mide en **compra / salida / total** | "Comprar" termina cuando el cliente paga; caminar hasta la puerta es real y también cuenta. Reportar las tres permite explicar de dónde sale cada diferencia. |
| El cliente paga en el **nodo de pago más cercano** | Es una regla simple y reproducible: no modela filas ni cajas cerradas. C1 tiene dos lados (P1, P1W) y C2 uno (P2); se elige el más cercano a la última compra. **SUPUESTO** hasta observar el local. |
| Las tres asignaciones son **DATOS DE PRUEBA** | No se observó el local todavía. La AS-IS es plausible (bebidas y snacks junto a la caja); TO-BE A ordena por frecuencia de venta y TO-BE B por afinidad entre categorías. Reemplazarlas no requiere tocar código. |
| La app sigue con el modelo viejo hasta la etapa 10 | Cada etapa deja el repositorio funcionando: `grafo`, `escenario` y `ruta` tienen tests y todavía no se usan en pantalla. |

**Prueba de coherencia (45 canastas de prueba, promedio simple):**

| Escenario | Compra | Salida | Total | Tiempo |
|---|---|---|---|---|
| AS-IS | 19.30 m | 3.43 m | 22.74 m | 51.27 s |
| TO-BE A (rotación) | 15.31 m | 3.37 m | 18.68 m | 47.21 s |
| TO-BE B (afinidad) | 17.41 m | 3.39 m | 20.80 m | 49.34 s |

Son números de verificación, no el resultado oficial: faltan las réplicas y la
vista nueva. La mejora de la salida es casi nula (3.43 → 3.37 m) porque todas
las cajas están cerca de la puerta; la diferencia está en el recorrido de compra.

## Etapa 10 — vista 3D del plano y panel

| Decisión | Por qué |
|---|---|
| Se dibuja el plano completo (pasillos, muro, islas, cajas) | Es el croquis real; permite ver por qué el cliente no puede cruzar el muro central y ubicar las paradas de los tests. |
| La etiqueta de cada estante muestra `id · categoría` (o `id (libre)`) | En la defensa hay que nombrar los estantes (L3, B1…) y ver de un vistazo qué quedó sin asignar. |
| Las etiquetas alternan altura | I1A/I1B e I4/I5 están muy juntos; sin alternar, los carteles se tapaban. |
| La animación sigue el camino del grafo (`ruta.camino`) | El dibujo tiene que mostrar exactamente lo que midió la simulación; se eliminaron los tramos en L. |
| Las pausas usan `ruta.indicesParadas` | Un estante se puede cruzar de paso por un pasillo; pausar por posición podía detener al cliente en un nodo que no era su parada. |
| El panel calcula las métricas con las 30 réplicas del modelo nuevo | Mismos seeds y mismas canastas para los tres escenarios; el % de mejora se mide sobre la distancia total. |
| Los scripts de terminal siguen en el modelo viejo hasta la etapa 11 | Cambiarlos junto con la vista hubiera hecho un commit demasiado grande; la app ya no los usa. |

**Resultado del panel (datos de prueba, 30 réplicas):**

| Escenario | Distancia | Tiempo | Mejora |
|---|---|---|---|
| AS-IS | 23.01 m | 51.46 s | — |
| TO-BE A | 19.02 m | 47.48 s | 17.3% |
| TO-BE B | 20.99 m | 49.44 s | 8.8% |

Evidencia: `docs/evidencias/etapa10_plano_grafo.png`.

El AS-IS tiene 1.350 compras (30 × 45) y las visitas por estante son B1 655,
R2 531, L2 378, L3 367, L1 326, R1 321, T2 314 y R4 309. Los pagos se reparten
P1W 643 y P2 707; **P1 nunca se elige** porque P1W y P2 quedan más cerca de las
últimas paradas. Es un dato para revisar si el modelo de pago debe fijar una
caja en vez de elegir la más cercana.

## Etapa 11 — scripts, CSV y limpieza del modelo anterior

| Decisión | Por qué |
|---|---|
| Los scripts usan `scripts/lib/escenarios.js` | Evita repetir la carga de plano, canastas, grafo y asignaciones en tres archivos; si cambia una ruta, se cambia en un solo lugar. |
| `docs/resultados.csv` tiene columnas de **compra, salida y total** | Son las tres distancias del modelo; separarlas permite ver que la mejora viene del recorrido de compra y no de la salida. |
| Se agregan `docs/visitas.csv` y `docs/pagos.csv` | El modelo pide visitas por estante y por nodo de pago; en CSV se pueden graficar después sin volver a simular. |
| Se elimina el modelo anterior (`distancia.js`, `recorrido.js`, `replicas.js`, `zonas.js`, layouts viejos) | Ya no lo usa nadie y mantener dos modelos duplica el mantenimiento. Queda en el historial de git (etapas 1 a 7). |
| `config.js` conserva solo los parámetros de tiempo | La geometría ahora es dato (`plano_asis.json`); el local de 8 × 6 era un supuesto que ya no aplica. |
| Se mantiene la regla del **pago más cercano** aunque P1 nunca se elija | Cambiarla ahora invalidaría todos los resultados y no hay observación real de filas. Queda como SUPUESTO explícito y como punto a revisar con datos de campo. |

**Resultado de la comparación (30 réplicas, 45 compras por réplica):**

| Escenario | Compra | Salida | Total | Tiempo | Mejora dist. | Mejora tiempo |
|---|---|---|---|---|---|---|
| AS-IS | 19.58 m | 3.42 m | 23.01 m | 51.46 s | — | — |
| TO-BE A | 15.69 m | 3.33 m | 19.02 m | 47.48 s | 17.3% | 7.7% |
| TO-BE B | 17.57 m | 3.41 m | 20.99 m | 49.44 s | 8.8% | 3.9% |

## Etapa 12 — informe y defensa al modelo de grafo

| Decisión | Por qué |
|---|---|
| Se reescriben 1.3, 2.2, 3.1 y 3.3 en vez de parchearlas | Las secciones describían 8 zonas, Manhattan y ausencia de pathfinding; un parche hubiera dejado contradicciones con el modelo actual. |
| La sección 4 se escribe como **borrador** con los resultados de prueba | Los números salen del simulador y sirven para verificar el método, pero las entradas aún no son del local real. Queda marcada al inicio y al final. |
| La sección 5 no se escribe todavía | Depende de la sección 4 con datos reales y de la validación 3.4; escribirla ahora sería inventar conclusiones. |
| `docs/defensa.md` se reorganiza alrededor del modelo actual | Las respuestas viejas sobre Manhattan, zonas y pathfinding habrían hecho quedar mal en la defensa. Las etapas 1 a 7 quedan como historial corto. |
| Se conserva el ejemplo ENT→L3 = 3.50 m y ENT→B1 = 4.50 m | Son la prueba de que el grafo y Dijkstra reproducen distancias calculadas a mano; son fáciles de explicar en la defensa. |
| Se documenta que P1 nunca se elige | Es una consecuencia visible de la regla de pago más cercano; conviene declararla antes de que la pregunten. |

## Etapa 13 — distribución real y 11 categorías

| Decisión | Por qué |
|---|---|
| Cambiar el formato a **estante → lista de categorías** | El local real mezcla categorías en un mismo estante (L2: bebidas, cigarrillos y snacks) y usa varios estantes para una misma categoría (Abarrotes en 10). El formato anterior "una categoría = un estante" no podía representarlo. |
| Usar las **11 categorías reales** | Son las del catálogo del negocio. Los conteos entregados (Abarrotes 214, Cuidado personal 99…) son productos, no ventas, así que no se usan como frecuencia de compra. |
| La **AS-IS es real**; los TO-BE siguen siendo datos de prueba | Ya hay un levantamiento del autor en el local. Las ventas reales todavía no están, así que las propuestas A y B se armaron con una frecuencia supuesta y afinidades de las canastas de prueba. |
| Mantener el **número de estantes por categoría** en los TO-BE | Si una propuesta duplicara Abarrotes en más estantes, la comparación mezclaría ubicación con aumento de espacio. Se conserva el espacio y solo se cambia la ubicación. |
| Regla: **estante más cercano con alguna categoría pendiente**, y al llegar cubrir todas | Es la forma natural de usar el nuevo formato. Un estante con tres categorías se visita una vez, pero el tiempo suma 12 s por cada categoría. |
| Contar el tiempo por **categoría cubierta**, no por parada | Buscar tres productos en un mismo estante demora más que buscar uno, aunque el cliente se detenga una sola vez. |
| Aceptar que varios estantes queden sin visitar | Como el modelo no distingue productos dentro de una categoría, el cliente va al estante más cercano de Abarrotes y no recorre los otros nueve. Es una limitación declarada, no un error de datos. |
| Las etiquetas 3D resumen la lista (`L2 · Bebidas + Cigarrillos +1`) | Un cartel con las tres categorías completas tapaba los estantes vecinos; la lista completa queda en los datos y en el panel. |

**Resultado de la corrida (30 réplicas, 45 compras por réplica):**

| Escenario | Compra | Salida | Total | Tiempo | Mejora dist. | Mejora tiempo |
|---|---|---|---|---|---|---|
| AS-IS | 14.15 m | 3.16 m | 17.31 m | 40.17 s | — | — |
| TO-BE A | 9.89 m | 3.34 m | 13.23 m | 36.09 s | 23.6% | 10.2% |
| TO-BE B | 11.94 m | 3.16 m | 15.10 m | 37.96 s | 12.7% | 5.5% |

La AS-IS bajó respecto de la etapa 12 (23.01 → 17.31 m) porque la distribución
real tiene Abarrotes y Bebidas en varios estantes cercanos. Sigue siendo un
resultado del modelo, no una medición del local: las canastas y los tiempos son
de prueba.

## Etapa 14 — informe completo en Word

| Decisión | Por qué |
|---|---|
| Guardar `Proyecto_Final_Borrador_original.docx` antes de editar | El usuario pidió conservar una copia del borrador. El archivo original queda intacto y el trabajo se hace sobre `Proyecto_Final_Borrador_actualizado.docx`. |
| Reemplazar solo el cuerpo y dejar la portada intacta | La portada tiene los logos, el título, el autor, el docente y la fecha. El script empieza a escribir después del salto de página de la portada. |
| Copiar los títulos exactos del índice | El índice se sigue al pie de la letra: 1 a 5, referencias y anexos, con los mismos nombres y numerales. |
| Agregar 4.1–4.4, 5.1–5.2, referencias y anexos | El borrador terminaba en 3.4. El índice ya incluía esas secciones, así que se escribieron con los resultados disponibles y se marcaron los datos faltantes. |
| Escribir la sección 4 como resultado **preliminar** | La AS-IS es real, pero las canastas, la velocidad, el tiempo por categoría y los TO-BE son de prueba. Las tablas lo declaran al inicio y en cada punto dudoso. |
| Generar las figuras con Pillow | El diagrama de flujo, el plano AS-IS y el gráfico de comparación se generan desde los datos del proyecto, sin depender de capturas manuales. |
| Usar solo referencias verificables | Se citan Banks et al., Law y Kelton, Dijkstra, la documentación de Three.js y Vite, y el levantamiento propio. No se inventaron fuentes. |
| No agregar un índice automático | El borrador no traía TOC y el usuario tiene su propio índice. Se conservan los títulos para que Word lo genere o lo actualice sin cambios. |
| Dejar `[PENDIENTE: ...]` en validación, ventas, tiempos y fotos | No se rellenan datos que no existen. La sección 3.4 y los anexos indican exactamente qué falta medir. |
| Versionar el script `analisis/actualizar_word.py` | Si cambian los resultados, el Word se regenera con un comando y no se edita a mano sección por sección. |

**Resultado:** `Proyecto_Final_Borrador_actualizado.docx`, 21 páginas y 6.347
palabras, con portada y títulos del índice conservados. El original quedó en
`Proyecto_Final_Borrador_original.docx`.

## Etapa 15 — orientación 3D y títulos del Word en negro

| Decisión | Por qué |
|---|---|
| Poner la cámara en la entrada y mirar hacia el fondo | La vista anterior miraba desde el fondo hacia la entrada. Eso hacía que el local se viera como un espejo: la izquierda del plano quedaba del lado contrario al de una persona que entra. Ahora la entrada queda adelante y abajo, y el fondo arriba. |
| Invertir el eje X al pasarlo a 3D (`ancho - x`) | Con la cámara mirando hacia el fondo, su “derecha” es el X negativo del mundo. Para que `x = 0` quede a la izquierda de la pantalla y `x = 6` a la derecha, la posición 3D usa `ancho - x`. La ruta, el cliente y las etiquetas usan la misma conversión, así que todo queda coherente. |
| Corregir también el giro del cliente | El cuerpo se orientaba con el X del modelo; al invertir el eje, había que negar esa componente para que mire hacia donde camina. |
| Cambiar solo el color de los títulos del Word | El usuario ya había editado el documento. Se abrió el archivo actual y se cambiaron únicamente los estilos Heading 1, 2 y 3 y sus runs a negro, sin tocar párrafos, tablas ni imágenes. Se comprobó que el texto quedara idéntico. |
| Actualizar el generador para que también deje los títulos en negro | Si en el futuro se regenera el Word desde el borrador, los títulos deben salir negros sin depender de un ajuste manual. |

**Resultado:** la vista 3D coincide con la orientación del plano (izquierda =
`x = 0`, derecha = `x = 6`, entrada adelante). Los títulos del Word quedaron en
negro y el texto del documento no cambió.

## Etapa 16 — editor de distribución con arrastrar y soltar

| Decisión | Por qué |
|---|---|
| Editar la distribución en un panel aparte, no mover muebles en 3D | La decisión que se evalúa es qué categoría va en cada estante. Mover un mueble cambiaría el plano y el grafo de pasillos, no solo la distribución. |
| Mover una categoría de un estante a otro (no copiarla) | Así se conserva el número total de apariciones de cada categoría y ninguna queda sin estante. Si el estante de origen queda vacío, se marca como libre. |
| Recalcular todo al soltar | El plano 3D, la ruta, la distancia, el tiempo y el % de mejora se actualizan en el momento. El usuario ve el efecto de cada cambio sin recargar la página. |
| Usar arrastrar y soltar en escritorio y tocar origen/destino en móvil | HTML5 drag and drop no funciona bien en pantallas táctiles. El modo de dos toques es la alternativa simple y accesible. |
| Bloquear una categoría repetida en el mismo estante | Dos veces la misma categoría en un estante no aporta información y haría ambigua la visita. El editor avisa y no aplica el cambio. |
| Guardar la propuesta como JSON | El archivo tiene el mismo formato que `data/asignacion_*.json`, así que se puede volver a cargar como escenario o usar en los scripts. |
| Mantener la base AS-IS original para el % de mejora | Aunque el usuario edite la distribución, la comparación debe seguir siendo contra la distribución real, no contra la versión editada. |
| Insertar una captura actualizada en el Anexo B del Word | La captura muestra la vista desde la entrada y el editor abierto; reemplaza el `[PENDIENTE]` que quedaba en ese anexo. |

**Resultado:** el editor permite mover categorías, actualiza las métricas en vivo
y tiene Deshacer, Volver al AS-IS y Guardar propuesta. La captura quedó en
`docs/evidencias/etapa16_editor_3d.png` y en la Figura A1 del Word.

## Etapa 17 — panel flotante y diseño responsive

| Decisión | Por qué |
|---|---|
| Arrastrar el panel y el editor desde su cabecera | El usuario pidió una ventana tipo Windows. La cabecera es el asa; los botones internos no arrastran. |
| Limitar la posición al viewport | La ventana nunca debe quedar fuera de la pantalla. En cada movimiento se calcula el máximo permitido con el ancho y alto actuales. |
| Guardar la posición en `localStorage` | Al recargar, el panel vuelve a donde el usuario lo dejó. Si cambia el tamaño de la ventana, se vuelve a limitar. |
| Minimizar y cerrar el panel | `−` oculta el cuerpo y deja la cabecera; `×` oculta el panel y muestra un botón **Panel** para reabrirlo. |
| En móvil, panel arriba y editor abajo | Las dos ventanas no caben una al lado de la otra. Se usan hojas separadas con scroll interno y un espacio para el 3D. |
| Bajar las alturas a 38vh y 52vh en móvil | Con 46vh + 55vh se superponían. Con 38vh + 52vh queda un espacio entre ambas y se evita el solapamiento. |
| Actualizar la captura del Anexo B | La Figura A1 ahora muestra la versión con cabecera arrastrable y botones de minimizar/cerrar. |

**Resultado:** el panel y el editor se arrastran con mouse o touch, recuerdan su
posición, se minimizan/cierran y se adaptan a móvil sin superponerse. La captura
de escritorio está en `docs/evidencias/etapa17_panel_ventana.png` y la de móvil
en `docs/evidencias/etapa17_responsive.png`.

## Etapa 18 — plano corregido, rotación real y canastas calibradas

| Decisión | Por qué |
|---|---|
| Rehacer el plano con el croquis actualizado | El plano anterior era de 6 × 12 m y no tenía el vestíbulo en L, los 26 estantes ni los casilleros. El nuevo conserva el formato nodos/caminos para no cambiar la lógica. |
| Autorizar los pasillos por el espacio libre | El autor pidió asignar los pasillos de forma coherente: cualquier piso libre es caminable salvo que esté ocupado por un estante, pared u obstáculo. Los pasillos van por el centro de cada corredor. |
| Agregar `tests/geometria.test.js` | Un grafo puede ser alcanzable y a la vez cruzar una góndola. La prueba recorre cada tramo y falla si toca un mueble, si una parada no tiene holgura o si dos muebles se superponen. |
| Completar la AS-IS solo con datos confirmados | Los IDs que coinciden con el levantamiento anterior conservan su contenido. Los estantes nuevos usan la asignación explícita del autor. L4, L5 y R5 quedan libres: no se inventan categorías. |
| Partir la antigua I5 en I5A e I5B | El plano nuevo divide la misma góndola en dos mitades. La lista original era abarrotes + limpieza; la partición natural deja I5A abarrotes e I5B limpieza. |
| Separar `pan` del resto de abarrotes en el modelo | El pan tiene su propio punto de venta en la entrada. Si quedara dentro de abarrotes, el estante del pan sería siempre el más cercano y el 95% de las compras de abarrotes iría allí. En la contabilidad sigue siendo abarrotes. |
| Calibrar las canastas con la rotación real | No hay ventas por ticket, pero sí unidades vendidas por producto en 30 días. Se conservó el tamaño de las 45 canastas y se sorteó cada categoría con probabilidad proporcional a sus unidades. Es un SUPUESTO declarado. |
| Usar la categoría de inventario para mapear productos | El inventario trae la columna `Categoria` para los 378 productos vendidos; 259 coinciden exacto y 119 se resolvieron con alias revisados a mano. El detalle queda en `data/productos_categoria.csv`. |
| Rehacer TO-BE A con la rotación real | A acerca abarrotes (la categoría más frecuente después del pan) a L5/L4 y bebidas a I4/L3. Conserva el número de estantes por categoría del AS-IS para comparar solo la ubicación. |
| Mantener TO-BE B aunque mejore menos | B agrupa por afinidad, pero deja abarrotes más lejos. Es un resultado válido: muestra que la afinidad no compensa la distancia cuando la categoría dominante se aleja. |
| Prueba de sensibilidad sin pan | Como el pan pesa 67,6% de las unidades, se repitió la comparación sin él. A sigue mejorando 13,6% y B 6,6%: la conclusión no depende de una sola categoría. |

**Resultado:** plano de 6 × 13,1 m en L, 26 estantes, 45 nodos y 28 polilíneas;
AS-IS confirmada en 23 estantes en ese momento (ampliada a 25 en la etapa 22);
rotación real de 30 días; 45 canastas calibradas. Los resultados de esta etapa
quedaron actualizados en la etapa 23: AS-IS 20,13 m / 44,50 s; TO-BE A 18,81 m /
43,18 s (-6,5% / -3,0%); TO-BE B 19,93 m / 44,31 s (-1,0% / -0,4%).

## Etapa 19 — reproductor interactivo (pausa, réplicas y línea de tiempo)

| Decisión | Por qué |
|---|---|
| Arrancar **en pausa** | Antes la animación empezaba sola y pasaba de una compra a otra; el usuario no podía leer los datos. Ahora el cliente espera en la entrada hasta que se pulsa Reproducir. |
| Reproducir las mismas compras que resume el modelo | `correrReplicas` guarda la canasta elegida junto con la ruta. La interfaz no inventa una compra distinta: muestra exactamente la que usa el promedio. |
| Selector de réplica (día) | El usuario pidió "elegir yo la simulación". Cada réplica tiene su semilla y sus 45 compras; el selector permite comparar días. |
| Línea de tiempo de 45 compras | Permite saltar a una compra concreta sin esperar a que terminen las anteriores. |
| Velocidad visual 1×/2×/4×/8× | Acelera solo el dibujo. Los tiempos del informe siguen saliendo de `distancia / 1 m/s + 12 s por categoría`. |
| Atajos `Espacio`, `←`, `→` | Hacen la navegación más parecida a un reproductor de video o a un videojuego. Se desactivan cuando el foco está en un control para no romper el editor. |
| Continuar con el día siguiente al terminar una réplica | La reproducción no se detiene en la compra 45; sigue con la réplica siguiente, como una partida continua. |
| Mostrar el promedio del día elegido | El promedio general puede ocultar días buenos y malos. Ver el promedio de la réplica ayuda a explicar la variabilidad. |

**Resultado:** la aplicación arranca pausada, permite elegir réplica y compra,
reproducir, avanzar, retroceder y cambiar la velocidad. El panel muestra la
canasta, la ruta completa, los promedios del día y los datos de la compra.

## Etapa 20 — interfaz explicativa, logo y plano más legible

| Decisión | Por qué |
|---|---|
| Abrir con una guía de **problema → criterio → solución** | El usuario pidió que se entienda a la primera, sin leer el informe. La guía resume por qué se mide, cómo se mide y qué propone el modelo. |
| Dejar la guía reabrible con un botón **Guía** | Si se cierra, la explicación no se pierde. El botón está siempre en la cabecera del panel. |
| Explicar cada escenario en el panel | El AS-IS, TO-BE A y TO-BE B tienen un texto corto con su criterio. Así los números no aparecen sin contexto. |
| Mostrar primero el **ahorro** y después la tabla | Una tarjeta con metros, segundos y equivalencia por réplica explica el impacto antes de las medias y desviaciones. |
| Agregar leyenda de símbolos y colores | El plano tiene recorrido, nodos, pagos y categorías. La leyenda evita adivinar qué significa cada color. |
| Usar nombres cortos en los carteles del 3D | Los nombres completos (por ejemplo "Golosinas y galletas") medían hasta 2,9 m y tapaban los estantes vecinos. Los cortos y el reparto en tres alturas reducen el solapamiento. |
| Aumentar el tamaño de los nodos | En la vista general los pines eran casi invisibles. Ahora tienen anillo, poste y esfera más grandes. |
| Agregar controles de cámara y visibilidad | Acercar, alejar, volver a la vista general y ocultar nodos o etiquetas permiten mirar el plano con calma durante la defensa. |
| Poner el logo en el panel y en la pared del fondo | El local se lee como una pulpería y no como cajas sobre una cuadrícula. El logo del panel también identifica el proyecto. |
| Guardar el encuadre general | La cámara queda más alta y atrás para que el local entre completo; el usuario puede acercarse sin perder la referencia del plano. |

**Resultado:** la aplicación se entiende sin leer el informe: guía inicial,
explicación por escenario, impacto del ahorro, leyenda, logo, nodos visibles y
controles de vista. El modelo y los resultados no cambian.

## Etapa 21 — modo simple, misma canasta y edición dentro del 3D

| Decisión | Por qué |
|---|---|
| Abrir en **modo simple** y dejar el técnico como opción | El panel técnico tenía muchos números y pestañas. El modo simple muestra una sola idea: la misma compra tarda menos si las categorías están mejor ubicadas. |
| Comparar la **misma canasta** en AS-IS y TO-BE A | Comparar promedios de compras distintas confunde. Con la misma canasta, la diferencia de metros y segundos se debe solo a la ubicación. |
| Ofrecer dos canastas de ejemplo | La primera (pan + abarrotes + cuidado personal) es intuitiva; la segunda (abarrotes + limpieza + cuidado personal) muestra el mayor ahorro encontrado. Ambas son compras típicas asumidas por el autor; en la etapa 22 se cambiaron porque la canasta anterior con bebidas ya no mostraba ahorro. |
| Iluminar los estantes de la ruta sin apagar el resto | La primera versión atenuaba casi todo el local y el 3D parecía vacío. Ahora los estantes de la ruta brillan en amarillo y el resto se ve normal. |
| Editar **dentro del plano 3D** y no solo en una lista | El usuario pidió una interacción tipo juego: tocar el estante, elegir la categoría y tocar el destino. Así se ve el mueble real mientras se decide. |
| Marcar destinos en **verde** y los incompatibles en **rojo** | Sin marcas, el usuario no sabe dónde puede mover una categoría. Los estantes que ya tienen esa categoría se atenúan, pero no se pintan de rojo: no son un error físico. |
| Usar **raycasting** con umbral de 6 px | Distingue un clic de un arrastre de cámara. Sin el umbral, girar la vista terminaría moviendo categorías sin querer. |
| Pasar los movimientos por `validarMovimiento` | La tarjeta no decide sola: `src/sim/estantes.js` aplica las reglas físicas y devuelve el motivo del rechazo. El editor en lista usa la misma función. |
| Bloquear fríos en góndolas normales y normales en muebles solo de frío | `CARNES` y `HELADOS` no se pueden intercambiar con una góndola: son muebles de frío. Si se permitiera, la propuesta sería imposible de ejecutar. |
| Rechazar fríos bajo el **techo de plástico amarillo** | El techo entre I4 e I5A no es apto para productos que necesitan frío. Es una restricción declarada como **SUPUESTO** hasta confirmar su extensión. |
| Marcar `T2` como **mixto** | Hoy guarda lácteos y congelados, pero no está confirmado si es un mueble de frío. Se permite mover productos normales para no bloquear el AS-IS. |
| Tratar `lacteos` como producto normal | Si se marcara como frío, la distribución AS-IS quedaría inválida en varios estantes. Queda como **SUPUESTO** hasta confirmar qué se guarda en cada mueble. |
| Guardar el historial con **escenario y nombre** | Al deshacer, el panel vuelve a decir TO-BE A o AS-IS en lugar de "Personalizado". |
| Mantener el editor en lista como opción secundaria | Sirve para ver los 26 estantes de un vistazo y para arrastrar en escritorio. No se elimina, pero deja de ser la vía principal. |
| Copiar `data/` a `dist/` al compilar | La app carga el plano con `fetch('/data/...')`. Sin la copia, `npm run preview` mostraba un error 404 aunque `npm run dev` funcionara. |

**Resultado:** la aplicación abre en modo simple con una comparación concreta;
el modo técnico conserva todas las métricas y el reproductor; y el editor dentro
del 3D permite mover categorías con reglas físicas, deshacer y guardar. Las
capturas están en `docs/evidencias/etapa21_modo_simple.png` y
`docs/evidencias/etapa21_edicion_3d.png`. El modelo y los resultados no cambian.

## Etapa 22 — datos confirmados de L1, L2, L4 y L5, techo y canastas asumidas

| Decisión | Por qué |
|---|---|
| Cargar L1, L2, L4 y L5 en la AS-IS | El autor confirmó su contenido: L1 abarrotes (cereales en caja o bolsa), L2 enlatados, sopas, cremas y bebidas en sachet o polvo, L4 snacks y L5 bebidas y cigarrillos. Solo R5 queda libre. |
| Contar lo de L2 como `abarrotes` | La categoría `bebidas` del modelo agrupa bebidas líquidas embotelladas (49 productos). Las bebidas en sachet o polvo de L2 son abarrotes, igual que enlatados, sopas y cremas. |
| Ajustar los TO-BE a 11 estantes de abarrotes | La AS-IS ahora tiene abarrotes en 11 estantes; para que la comparación siga midiendo solo la ubicación, TO-BE A suma abarrotes en L2 y TO-BE B en R1. Bebidas sigue en 3. |
| Elegir nuevas canastas de ejemplo | Con L5 (bebidas) y L2/I4 (abarrotes) la canasta pan + abarrotes + bebidas daba el mismo recorrido en AS-IS y TO-BE A (ahorro 0). Se usan despensa + aseo + pan (29,92 → 23,40 m) y despensa + limpieza + aseo (31,68 → 23,07 m). |
| Aproximar el techo de plástico y dibujarlo | El autor indicó que mide casi la distancia entre I4 e I5A. Se toma 1,60 × 1,40 m centrado entre ambos, a 2,0 m de alto, se dibuja semitransparente y no intercepta clics. Es un SUPUESTO de medida. |
| Tratar las canastas como reales | El autor indicó que las ventas por ticket son variables y que se asuman como reales. Se actualiza la etiqueta en archivos, README e informe; se sigue declarando que se calibraron con la rotación porque el sistema no entrega el detalle por ticket. |
| Recalcular todo con los datos nuevos | Los resultados cambian: AS-IS 20,30 m / 44,67 s; TO-BE A 18,81 m / 43,18 s (-7,3% / -3,3%); TO-BE B 20,19 m / 44,56 s (-0,5% / -0,2%). Se regeneran CSV, validación simulada, capturas, README, informe y Word. |

**Resultado:** la AS-IS refleja lo confirmado por el autor; el margen de mejora
se reduce porque L4 y L5 ya están cerca de la entrada. TO-BE A sigue siendo la
mejor alternativa; TO-BE B casi no mejora. El modelo, las reglas y el código de
simulación no cambiaron: solo los datos de entrada y su documentación. Las
capturas de esta etapa están en `docs/evidencias/etapa22_modo_simple.png`,
`docs/evidencias/etapa22_tobe_a.png` y
`docs/evidencias/etapa22_edicion_3d.png`.

## Etapa 23 — R5 cuidado personal, pan en bolsas y AS-IS completa

| Decisión | Por qué |
|---|---|
| Cargar R5 como `cuidado_personal` | El autor confirmó que R5 guarda productos de cuidado personal. Con esto los 26 estantes del plano tienen categoría y ya no queda ninguno libre. |
| Sumar un estante de cuidado personal a TO-BE A y B | La AS-IS ahora tiene cuidado personal en 3 estantes (R3, R4 y R5). Para comparar solo la ubicación, TO-BE A suma cuidado personal en R3 y TO-BE B en I5B; los conteos de todas las categorías siguen iguales. |
| Documentar el pan en bolsas de 5 o 10 panes | El autor indicó que suelen ser bolsas de 5 o 10 panes o múltiplos. El modelo no cambia: cuenta la categoría `pan` una vez por compra y no la cantidad de panes ni de bolsas. |
| Recalcular resultados y capturas | AS-IS 20,13 m / 44,50 s; TO-BE A 18,81 m / 43,18 s (−6,5% / −3,0%); TO-BE B 19,93 m / 44,31 s (−1,0% / −0,4%). La canasta de ejemplo despensa + limpieza + aseo pasa a 27,41 → 23,07 m. |

**Resultado:** la AS-IS real está completa; la mejora de TO-BE A baja a 6,5% de
distancia porque el local ya tiene R5 cerca de la entrada. Las capturas actuales
están en `docs/evidencias/etapa23_modo_simple.png`,
`docs/evidencias/etapa23_tobe_a.png`,
`docs/evidencias/etapa23_edicion_3d.png` y
`docs/evidencias/etapa23_responsive.png`.

## Etapa 24 — fotografías del local en el Anexo C

| Decisión | Por qué |
|---|---|
| Incorporar las dos fotos del local | El autor dejó `pulperiafoto1.jpg` y `pulperiafoto2.webp` en la raíz. Se pasaron a `docs/evidencias/local_interior_pan.jpg` y `docs/evidencias/local_frente_caja.jpg` y se citan en el Anexo C del informe y del Word. |
| Fechar las fotos | El autor indicó poner como fecha el 14 de diciembre de 2026 en el Anexo C del informe y del Word. |

**Resultado:** el Anexo C muestra evidencia fotográfica del local (estantes y
bolsas de pan; frente con caja y exhibidores), fechada el 14 de diciembre de
2026.

## Etapa 25 — T2 refri pequeño, mascotas en R1 y valores reales aproximados

| Decisión | Por qué |
|---|---|
| T2 es un **refri pequeño** solo de frío | El autor lo confirmó. Se marca `tipo: refrigerado`, `solo_frio: true` y ya no se permite mover productos normales allí. |
| `lacteos` exige frío en el editor | T2 es el único estante con lácteos en la AS-IS y es un refri; por eso los lácteos se tratan como producto frío junto con los congelados. La AS-IS sigue siendo válida. |
| Mascotas pasa de T3 a **R1** | El autor indicó que los productos de mascotas están en R1. T3 queda solo con abarrotes; los conteos por categoría no cambian. |
| Tomar los supuestos como **reales aproximados** | El autor indicó que la geometría, el techo (~1,60 × 1,40 m), la velocidad (1,0 m/s), el tiempo por categoría (12 s, dentro de 12–15 s), la regla de pago y las canastas se tomen como reales o reales aproximados. Se actualizan las etiquetas en código, datos, README, informe y Word. |
| Mantener 12 s por categoría | El autor acepta un promedio de 12 a 15 s; se conserva 12 s porque es el valor ya usado en todos los resultados y está dentro del rango aceptado. |
| No cambiar los resultados numéricos | Mascotas en R1 no altera los promedios a dos decimales; las visitas de mascotas pasan de T3 a R1. El cambio de T2 y lácteos solo afecta las reglas del editor. |

**Resultado:** AS-IS completa y coherente con la realidad del local (T2 refri,
mascotas en R1), editor con reglas de frío actualizadas y documentación que trata
los valores aproximados como reales aproximados. Queda pendiente la validación
externa con recorridos observados.

## Etapa 26 — fecha de fotos y preparación de Cloudflare

| Decisión | Por qué |
|---|---|
| Fechar las fotos del Anexo C | El autor indicó poner el 14 de diciembre de 2026. |
| Agregar `.nvmrc` y `wrangler.jsonc` | El proyecto se publica como Worker de Cloudflare con assets estáticos en `./dist`; Node 22 fija la compilación. |

## Etapa 27 — plantilla de validación observada

| Decisión | Por qué |
|---|---|
| Crear `docs/recorridos_observados.csv` | Deja listas las columnas para los 10 a 15 recorridos reales de la sección 3.4 sin inventar mediciones. |

## Etapa 28 — ventas reales por ticket y nuevo mejor escenario

| Decisión | Por qué |
|---|---|
| Usar el reporte real del 1 al 14 de diciembre | El autor entregó 589 filas de productos. Cada fecha-hora distinta es una venta (219 tickets) y las filas repetidas de un mismo cliente en esa venta se agrupan en una canasta. No se guardan nombres de clientes. |
| Mapear 5 productos nuevos | `SUPREMA 5 K.` → abarrotes; `ALCOHOL BERMEJO 1 L` → bebidas; `ELITE ALOE 8U`, `PERLITA INSTITUCIONAL 500 SERV` y `OLA MAXIMUS LIMPIA BAÑOS 800ML RECARGA` → limpieza. Se documentan en `analisis/canastas_ventas.py`. |
| Reemplazar las 45 canastas calibradas por 219 tickets reales | Las canastas calibradas tenían 1,91 categorías por compra; las ventas reales tienen 1,40 y 85,8% de tickets de una sola categoría (140 son solo pan). Usar los tickets reales evita inflar el efecto de las canastas grandes. |
| Comparar el modo simple contra TO-BE B | Con los tickets reales TO-BE B es la única propuesta que mejora el promedio; TO-BE A empeora porque aleja bebidas de L5. El modo simple debe mostrar la mejor alternativa. |
| Documentar que TO-BE A no se recomienda | Mueve bebidas de L5 a L2/L3/I4; las compras de solo bebidas (18,4% de los tickets) pasan de 15,78 m a 20,12 m y el ahorro de abarrotes no lo compensa. |
| Recomendar cautela con TO-BE B | Su mejora es 0,24 m / 0,24 s por compra, menor que la desviación estándar entre réplicas (0,42 m). Conviene probar solo el acercamiento de cuidado personal a I5B y repetir con más semanas de ventas. |
| Mantener los scripts anteriores | `analisis/canastas_rotacion.py` queda como historial; el generador actual es `analisis/canastas_ventas.py`. |

**Resultado:** AS-IS 16,34 m / 33,13 s; TO-BE A 16,61 m / 33,40 s (−1,6% /
−0,8%); TO-BE B 16,10 m / 32,89 s (+1,5% / +0,7%). El modo simple compara
AS-IS contra TO-BE B con ejemplos de 29,92 → 25,08 m y 27,41 → 24,40 m. Las
capturas actuales están en `docs/evidencias/etapa28_modo_simple.png`,
`docs/evidencias/etapa28_tobe_b.png` y `docs/evidencias/etapa28_edicion_3d.png`.

