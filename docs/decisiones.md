# Decisiones y supuestos del proyecto

Registro corto de **por qué** se hizo cada cosa. Sirve para la defensa: si el
docente pregunta "¿por qué así?", la respuesta está aquí.

Se agrega una entrada por etapa, con fecha.

---

## Decisiones generales

| # | Decisión | Por qué | Alternativa descartada |
|---|---|---|---|
| 1 | Simular en **JavaScript + Three.js**, no en Python/SimPy | El objetivo del proyecto es *ver* el recorrido en 3D y comparar layouts; con Three.js la simulación y el dibujo comparten los mismos datos. Además todo corre en el navegador, sin instalar nada. | SimPy + visor aparte (lo que decía el borrador del informe): obliga a dos programas y a pasar resultados de uno a otro. **La sección 3.2 del informe debe reescribirse.** |
| 2 | **Vite** como servidor de desarrollo | Recarga automática al guardar y arma el proyecto para publicarlo con un comando. | Abrir el HTML con doble clic: los `import` de módulos fallan por seguridad del navegador. |
| 3 | Proyecto armado **a mano**, sin plantilla | Solo existen los archivos que usamos; cada uno se puede explicar. | `npm create vite`: trae archivos de ejemplo que hay que borrar. |
| 4 | Distancia **Manhattan** (|dx| + |dy|) | El cliente camina por pasillos en ángulo recto, no en diagonal. Es la forma más simple y defendible. | Distancia euclidiana: subestima el recorrido real. |
| 5 | **Sin pathfinding** | Con 6–10 zonas y pasillos anchos, el orden de visita pesa más que esquivar estantes. Se declara como limitación. | Algoritmo A*: agrega complejidad que no cambia la comparación entre layouts. |
| 6 | Recorrido por **vecino más cercano** | El cliente real va a lo que le queda más cerca; es una regla simple y reproducible. | Ruta óptima (fuerza bruta): no representa a una persona, solo daría el mínimo teórico. |
| 7 | Cada zona tiene **centro** y **parada** | `centro` es dónde se dibuja el estante; `parada` es dónde se para el cliente (frente al estante). Separarlos evita que el cliente "entre" al estante. | Calcular la parada sola: requiere saber de qué lado está el pasillo. |
| 8 | Los escenarios se definen **solo cambiando el JSON** de layout | El código de simulación no cambia entre AS-IS y TO-BE; así la comparación es justa. | Duplicar código por escenario: imposible de comparar. |
| 9 | Semilla en el generador aleatorio (`rng.js`) | Los resultados se pueden repetir y defender; cualquiera obtiene la misma tabla. | `Math.random()`: cada corrida da otro número. |

## Convención de coordenadas

- `x` = ancho del local, de 0 a 8 m.
- `y` = profundidad, de 0 (pared de la entrada) a 6 m (fondo).
- En Three.js la altura es el eje Y, así que la profundidad del modelo se dibuja
  sobre el eje **Z**. La conversión está en `src/view/local.js` (`aPosicion3D`).
- La cámara mira el local desde el fondo hacia la entrada: el eje X del 3D
  coincide con la izquierda/derecha del plano, y la entrada queda al fondo de la
  imagen. Con el mouse se puede girar la vista.

## Supuestos (hay que verificarlos en el local)

| Dato | Valor usado | Dónde se cambia | Estado |
|---|---|---|---|
| Ancho del local | 8 m | `src/sim/config.js` | SUPUESTO |
| Profundidad del local | 6 m | `src/sim/config.js` | SUPUESTO |
| Alto de estantería | 1.5 m | `src/sim/config.js` | SUPUESTO (solo visual) |
| Posición de entrada y caja | ver `config.js` | `src/sim/config.js` | SUPUESTO |
| Ubicación de las 8 zonas | ver JSON | `data/layout_asis.json` | SUPUESTO: distribución típica, no levantada |
| Velocidad de caminata | (etapa 3) | `src/sim/config.js` | SUPUESTO |
| Tiempo fijo por categoría | (etapa 3) | `src/sim/config.js` | SUPUESTO |
| Canastas de compra | (etapa 3) | `data/canastas.csv` | DATOS DE PRUEBA |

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





