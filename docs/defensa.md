# Guía de defensa

Qué decir de cada archivo, en lenguaje simple.

**Idea general que hay que saber decir:**
> "Separé la lógica de simulación del dibujo. La carpeta `src/sim` calcula
> rutas, distancias y tiempos, y no sabe que existe Three.js; la carpeta
> `src/view` solo dibuja. Por eso puedo probar la lógica con Node en la terminal
> y, si cambio el dibujo, los resultados no cambian."

**El modelo en una frase:**
> "El local es un plano de 6 × 13,1 m en forma de L, con pasillos, 26 estantes y dos cajas. El
> cliente entra, busca el estante más cercano que tenga alguna categoría de su
> canasta, cubre todas las categorías de ese estante, paga en el nodo más
> cercano y sale. Comparo la distribución real con dos reubicaciones usando las
> mismas canastas y las mismas semillas."

---

## Archivos del modelo actual

| Archivo | Qué decir |
|---|---|
| `data/plano_asis.json` | "Es la geometría del local: 45 nodos, 28 polilíneas de pasillo, 26 estantes o islas, el muro central, los casilleros, la entrada y las dos cajas. Está armado desde el croquis actualizado, así que es aproximado." |
| `data/asignacion_asis.json` | "Es la distribución real confirmada: cada estante con la lista de categorías que tiene. Un estante puede tener varias y Abarrotes ocupa 11 estantes. Los 26 estantes están confirmados, incluidos L1, L2, L4, L5 (bebidas y cigarrillos) y R5 (cuidado personal)." |
| `data/asignacion_tobe_a.json` | "Alternativa A de prueba: las categorías más frecuentes cerca de la entrada, conservando el número de estantes por categoría." |
| `data/asignacion_tobe_b.json` | "Alternativa B de prueba: las categorías que se compran juntas, próximas entre sí." |
| `src/sim/grafo.js` | "Arma el grafo con los nodos y las polilíneas del plano, y calcula el camino más corto con Dijkstra. La distancia de cada arista es la longitud en metros; como todos los tramos son horizontales o verticales, coincide con la distancia Manhattan, pero ahora el camino no cruza muebles." |
| `src/sim/escenario.js` | "Cruza el plano con la distribución estante → categorías: devuelve la parada de cada estante, los estantes de cada categoría y los nodos de pago. Valida estantes inexistentes, listas vacías y categorías repetidas dentro de un estante." |
| `src/sim/ruta.js` | "Calcula la ruta de una canasta: estante pendiente más cercano, cubre sus categorías, paga en el nodo más cercano y vuelve a la entrada. Devuelve el camino por nodos y tres distancias: compra, salida y total." |
| `src/sim/simulacion.js` | "Corre 30 réplicas de 219 compras reales por ticket con semillas 1 a 30 y resume promedios, desviaciones, visitas por estante, visitas por categoría y pagos por nodo." |
| `src/sim/config.js` | "Solo quedan los parámetros de tiempo y de las réplicas: 1 m/s, 12 s por categoría, 30 réplicas y la semilla base. La geometría ya no está acá, está en el plano." |
| `src/sim/rng.js` | "Generador con semilla (mulberry32). Con la misma semilla da los mismos números, así los resultados se pueden repetir." |
| `src/sim/canastas.js` | "Lee el CSV de ventas y lo convierte en una lista de canastas, agrupando por `venta_id`. Ignora las líneas que empiezan con #." |
| `src/sim/metricas.js` | "Promedio y desviación estándar muestral." |
| `src/sim/estantes.js` | "Aplica las reglas físicas del editor: tipo de mueble, frío, muebles exclusivos de frío y techo de plástico. No interviene en el cálculo de rutas." |
| `src/view/plano3d.js` | "Dibuja el piso, la red de pasillos, los nodos, los estantes con etiqueta corta, el muro, el techo de plástico, las cajas, la entrada y el logo de la pared. Un estante con varias categorías resume la lista en el cartel." |
| `src/view/editor3d.js` | "Es la tarjeta del editor dentro del 3D: muestra el estante tocado, sus categorías, el destino elegido, los avisos y las acciones." |
| `src/view/clientes.js` | "Dibuja el cliente, la ruta como línea amarilla y lo anima nodo a nodo por el camino que calculó `src/sim`. Hace una pausa en cada parada." |
| `src/view/bienvenida.js` | "Es la guía inicial: explica el problema, el criterio y la solución en una sola pantalla. Se reabre con el botón Guía." |
| `src/view/vista.js` | "Son los controles de la cámara: acercar, alejar, volver a la vista general y ocultar nodos o etiquetas." |
| `src/view/panel.js` | "Es el reproductor y la explicación: botones AS-IS / TO-BE A / TO-BE B, texto del escenario, tarjeta de ahorro, métricas de las 30 réplicas, selector de réplica, línea de tiempo, velocidad, leyenda y datos de la compra elegida." |
| `src/main.js` | "Es el director de orquesta: carga plano, canastas y asignación, arma el escenario, dibuja, abre la guía y maneja el reproductor. La simulación arranca en pausa hasta que el usuario la reproduce." |
| `scripts/comparar.js` | "Corre los tres escenarios con las mismas canastas y semillas, imprime la tabla y guarda los CSV de resultados, visitas y pagos." |
| `tests/grafo.test.js`, `tests/geometria.test.js`, `tests/ruta.test.js`, `tests/simulacion.test.js`, `tests/estantes.test.js`, `tests/ejemplos.test.js` | "54 pruebas automáticas con `node --test`. Incluyen los casos calculados a mano (ENT→L3 = 9,70 m y ENT→PAN = 1,43 m), la validación de que ningún pasillo cruce muebles, estantes con varias categorías, categorías en varios estantes, las reglas físicas del editor y los números de las canastas de ejemplo." |

## Informe en Word

| Archivo | Qué decir |
|---|---|
| `Proyecto_Final_Borrador_actualizado.docx` | "Es el informe completo: conserva la portada y los títulos del índice, y agrega resultados, conclusiones, referencias y anexos. La sección 4 usa valores reales aproximados; las propuestas TO-BE y la validación externa están pendientes de confirmar." |
| `docs/respaldo/Proyecto_Final_Borrador_original.docx` | "Es la copia de seguridad del borrador original, antes de editar; no se entrega." |
| `analisis/figuras.py` | "Genera el diagrama de flujo, el plano AS-IS y el gráfico de comparación desde los datos del proyecto." |
| `analisis/actualizar_word.py` | "Regenera el Word sin tocar la portada ni los títulos, para que el informe se pueda actualizar cuando lleguen los datos reales." |

## Preguntas probables sobre el modelo actual

*¿Por qué usaste un grafo y Dijkstra?*
> "Porque el cliente no puede cruzar estantes ni el muro central. El plano tiene
> pasillos definidos; el grafo representa esos pasillos y Dijkstra encuentra el
> camino más corto que sí se puede caminar. La distancia Manhattan sola podía
> dar un número menor al recorrido real."

*¿No es lo mismo que Manhattan?*
> "En este plano los tramos son horizontales o verticales, así que la longitud
> de un camino coincide con la suma de |dx| + |dy|. La diferencia es que ahora el
> camino está restringido a los pasillos: no se puede atravesar un estante ni
> pasar de un lado al otro del muro central."

*¿Cómo sabes que el grafo está bien?*
> "Porque hay dos distancias calculadas a mano que el programa debe reproducir:
> de la entrada a la parada de L3 son 9,70 m y a la de PAN son 1,43 m. Están en
> `tests/grafo.test.js` y se ejecutan en cada `npm test`. Además,
> `tests/geometria.test.js` recorre cada tramo y falla si cruza un estante, una
> caja, el muro o los casilleros. También se prueba que el camino de ida y el de
> vuelta midan lo mismo y que todas las paradas sean alcanzables."

*¿Por qué la vista 3D se ve desde la entrada?*
> "Porque así la izquierda y la derecha coinciden con las de una persona que
> entra al local. La cámara anterior miraba desde el fondo y el local se veía
> como un espejo. Ahora la entrada queda adelante y abajo, y el eje X del modelo
> se invierte al pasarlo a 3D para que x = 0 quede a la izquierda."

*¿Se puede probar otra distribución sin editar archivos?*
> "Sí. El botón Editar distribución abre un panel con los 26 estantes. Se arrastra
> una categoría a otro estante (o se toca origen y destino en móvil) y el sistema
> recalcula la ruta, la distancia, el tiempo y el porcentaje de mejora en el
> momento. También tiene Deshacer, Volver al AS-IS y Guardar propuesta en JSON."

*¿El panel se puede mover?*
> "Sí. El panel de métricas y el editor se arrastran desde su cabecera con mouse
> o touch. La posición se guarda, se limita al tamaño de la pantalla y el panel
> se puede minimizar o cerrar. En móvil, el panel queda arriba y el editor abajo,
> cada uno con su propio scroll."

*¿La simulación corre sola?*
> "No. Arranca en pausa: el cliente espera en la entrada. El usuario elige la
> réplica (día) y la compra en la línea de tiempo, y decide cuándo reproducirla.
> Puede avanzar, retroceder, cambiar la velocidad visual (1× a 8×) o usar
> `Espacio`, `←` y `→`. Así se pueden leer la canasta, la ruta y los tiempos sin
> que la animación salte a la compra siguiente."

*¿Qué significa cada réplica?*
> "Es un día simulado de 219 compras reales por ticket con una semilla distinta,
> de la 1 a la 30. La interfaz reproduce exactamente las mismas compras que el
> modelo promedia: no inventa una compra aparte. El selector permite comparar un
> día bueno con uno malo y ver el promedio de ese día junto al promedio general."

*¿Cómo se entiende la aplicación sin leer el informe?*
> "Al abrir aparece una guía con tres pasos: el problema, el criterio y la
> solución. Después queda el **modo simple**: una misma canasta de ejemplo,
> comparada en el local actual y en la propuesta TO-BE B (la mejor con las
> ventas reales), con los metros, los segundos y el ahorro. Si se quiere el
> detalle, el botón **Modo técnico** muestra la réplica, la línea de tiempo, la
> velocidad y las medias con desviación. La leyenda aclara la línea amarilla,
> los nodos, los pagos y cada color de categoría. La guía se puede volver a
> abrir con el botón Guía."

*¿Por qué el cliente va a la parada más cercana y no a la más lejana primero?*
> "Porque representa el comportamiento real: uno va tomando lo que le queda más
> a mano. La ruta óptima global sería el mínimo teórico, no lo que hace una
> persona. La regla es simple y reproducible."

*¿Por qué el pago es el nodo más cercano y no una caja fija?*
> "Porque el local tiene dos cajas y el cliente elige la que le queda a mano. Es
> una regla aceptada para el modelo. En el plano corregido la mayoría paga en P1W
> (70,3%) o P1 (28,5%), y P2 se usa poco (1,2%) porque el pasillo derecho está
> bloqueado por la caja C2. Está declarado en el informe y en
> `docs/decisiones.md`."

*¿Qué pasa si dos categorías quedan en el mismo estante?*
> "Se permite, porque en el local real pasa: L5 tiene bebidas y cigarrillos; I4
> tiene golosinas y abarrotes. El cliente visita ese estante una sola vez y
> cubre todas las categorías pendientes que tenga. El tiempo sí suma 12 s por
> cada categoría, porque buscar dos productos demora más que buscar uno. Lo que
> el programa rechaza es una lista vacía o una categoría repetida dentro del
> mismo estante."

*¿Por qué las tres distancias (compra, salida y total)?*
> "Porque significan cosas distintas. La compra es lo que se puede reducir
> reubicando categorías; la salida depende de dónde están las cajas y no cambia
> entre escenarios; el total es lo que camina el cliente. Si solo reportara el
> total, no se vería de dónde viene la mejora."

*¿Por qué la mejora en tiempo es menor que la de distancia?*
> "Porque el tiempo no es solo caminar. En el AS-IS, de 33,13 s por compra,
> 16,34 s son recorrido y 16,80 s son el tiempo fijo de buscar y tomar los
> productos (1,40 categorías × 12 s). Si TO-BE B baja la distancia 1,5%, el
> tiempo baja 0,7%. Para bajar el tiempo de verdad hay que reducir también el
> tiempo de búsqueda."

*¿Cuál es la mejor alternativa?*
> "Con las 219 ventas reales por ticket, la TO-BE B: 16,10 m y 32,89 s contra
> 16,34 m y 33,13 s del AS-IS, un 1,5% menos de distancia y un 0,7% menos de
> tiempo. La TO-BE A empeora: 16,61 m y 33,40 s (−1,6% y −0,8%)."

*¿Cómo sabes que la mejora es por la distribución y no por el azar?*
> "Porque los tres escenarios usan el mismo plano, las mismas canastas y las
> mismas semillas. La única variable que cambia es el archivo de distribución.
> La diferencia entre AS-IS y TO-BE B (0,24 m) es menor que la desviación
> estándar entre réplicas del AS-IS (0,42 m): por eso la mejora es pequeña y no
> conviene hacer una reubicación completa todavía."

*¿Por qué no hay varios clientes caminando a la vez?*
> "Porque el modelo simula compras independientes: no representa congestión ni
> la interacción entre personas. Mostrar cinco clientes a la vez daría a
> entender que sí lo hace. En secuencia se ve la variedad de canastas sin
> prometer algo que el modelo no calcula."

*¿El tiempo de la animación es el tiempo del modelo?*
> "El movimiento sí: avanza a 1 m/s, la velocidad del modelo. Pero el modelo
> suma 12 s por categoría para buscar el producto, y eso no se anima: solo se
> hace una pausa corta para marcar la parada. El tiempo que va al informe lo
> calcula la simulación, no el reloj de la animación."

*¿Por qué no usaste Math.random()?*
> "Porque da resultados distintos en cada corrida y no se podría defender una
> tabla. Con semilla, cualquiera repite los mismos números."

*¿Estos números ya son los resultados del proyecto?*
> "Son resultados con datos reales: la distribución AS-IS es real en los 26
> estantes, la rotación de 30 días es real y las canastas son las 219 ventas
> reales por ticket del 1 al 14 de diciembre. La velocidad (1,0 m/s) y el tiempo
> por categoría (12 s) se toman como reales aproximados por indicación del autor.
> Las dos propuestas TO-BE son escenarios a validar; falta la validación externa
> con 10 a 15 recorridos observados."

*¿Por qué hay estantes que nunca se visitan?*
> "Porque el modelo no distingue productos dentro de una categoría. Si Abarrotes
> está en 11 estantes, el cliente va al más cercano y no recorre los otros diez.
> Es una limitación declarada: para usar todos los estantes haría falta saber
> qué producto específico busca y en qué estante está. La distribución real se
> conserva igual porque es la del local."

---

## Modo simple y edición en el 3D (etapa 21)

*¿Por qué comparas una sola canasta y no el promedio?*
> "Porque el promedio mezcla compras distintas y es difícil de interpretar. En
> el modo simple se elige una canasta de ejemplo y se calcula **la misma
> canasta** en AS-IS y en TO-BE B. Así la diferencia de metros y segundos se
> debe solo a la ubicación. Las canastas de ejemplo son ilustrativas; los
> promedios reales de las 219 ventas por ticket están en el modo técnico."

*¿Por qué se puede editar dentro del 3D y no solo en una lista?*
> "Porque el usuario pidió una interacción tipo juego y porque la decisión es
> espacial: conviene ver el mueble y el pasillo mientras se decide. Se toca un
> estante del dibujo, se elige una categoría y se toca el destino. El editor en
> lista queda como opción secundaria en el modo técnico."

*¿Por qué algunos destinos se ponen rojos?*
> "Porque el movimiento sería físicamente imposible. Los congelados y los lácteos
> no pueden ir a una góndola normal ni a un estante bajo el techo de plástico
> amarillo. Los muebles exclusivos de frío (CARNES, HELADOS y T2) tampoco aceptan
> productos normales. El color rojo y el aviso salen de las mismas reglas que usa
> el editor en lista; no son una decisión visual aparte."

*¿Qué pasa si muevo el congelador de helados a un pasillo normal?*
> "No se permite. HELADOS es un congelador, CARNES es un mueble refrigerado y T2
> es un refri pequeño: por su tipo no se pueden intercambiar con una góndola
> normal. Lo que sí se puede mover es la **categoría** `congelados` o `lacteos`
> entre muebles de frío compatibles. El modelo evalúa qué categoría está en cada
> estante, no cambia el mueble de lugar."

*¿Qué es el techo de plástico amarillo y cómo lo modelaste?*
> "Es el techo que está entre I4 e I5A. El autor indicó que mide casi la
> distancia entre esos dos estantes, así que se dibuja como una lámina
> semitransparente de 1,60 × 1,40 m a 2,0 m de alto, tomada como medida real
> aproximada. No es apto para productos que necesitan frío. El plano marca esos
> dos estantes con `techo_plastico` y el editor rechaza llevar fríos allí. No
> afecta la simulación, solo la validación del editor."

*¿Por qué T2 no acepta productos normales?*
> "Porque el autor confirmó que T2 es un refri pequeño. Solo admite productos
> que necesitan frío: lácteos y congelados. Por eso es un mueble solo de frío,
> igual que CARNES y HELADOS."

*¿El editor cambia los resultados del informe?*
> "No. Mover una categoría en la app muestra el efecto en pantalla, pero no
> reescribe los archivos `data/asignacion_*.json` ni los resultados. Para dejar
> una propuesta hay que pulsar **Guardar propuesta** y usar ese JSON como
> entrada; los números del informe siguen saliendo de los archivos versionados."

---

## Etapas 1 a 7: historial

Las primeras etapas construyeron la base del proyecto. El modelo de 8 zonas y
distancia Manhattan fue reemplazado en las etapas 8 a 11; los números viejos no
se usan en el informe.

| Etapa | Qué aportó | Estado actual |
|---|---|---|
| 1 | Proyecto Vite, escena 3D, piso, entrada y caja | La escena sigue; las medidas ahora salen del plano |
| 2 | Layout de 8 zonas leído desde JSON y dibujado | Reemplazado por `plano_asis.json` y `plano3d.js` |
| 3 | Lógica de simulación, canastas y tests | La separación `src/sim` / `src/view` y el RNG siguen; la distancia Manhattan fue reemplazada por el grafo |
| 4 | Réplicas, promedios y desviación estándar | La idea sigue; ahora en `simulacion.js` |
| 5 | Cliente animado | Sigue, pero camina por los nodos del grafo, no en tramos en L |
| 6 | Panel y botones de escenario | Sigue, con AS-IS / TO-BE A / TO-BE B |
| 7 | Comparación y exportación a CSV | Sigue, con compra/salida/total, visitas y pagos |

**Pregunta probable:** *¿Por qué cambiaste el modelo a mitad del proyecto?*
> "Porque conseguí el croquis real del local. El modelo de 8 zonas era una
> simplificación; con el plano pude representar los pasillos, el muro central y
> las dos cajas. El cambio está documentado en `docs/decisiones.md` y quedó en el
> historial de git."

---

## Datos y honestidad del informe

| Dato | Estado |
|---|---|
| Plano 6 × 13,1 m en L | Real aproximado, desde el croquis actualizado |
| Categorías | 11 comerciales + `pan` como punto de venta (catálogo real) |
| Distribución AS-IS | Real en los 26 estantes (incluidos L1, L2, L4, L5, R5 y mascotas en R1) |
| Pan casero | Bolsas de 5 o 10 panes (o múltiplos); el modelo no usa la cantidad |
| Tipos de mueble del editor | Reales: CARNES refrigerado, HELADOS congelador, T2 refri pequeño solo de frío; I4/I5A bajo techo de plástico |
| Techo de plástico amarillo | Real aproximado: 1,60 × 1,40 m |
| Rotación de 30 días | Real (378 productos, 6.176 unidades) |
| Distribuciones TO-BE | Propuestas (A y B); con las ventas reales B es mejor y A empeora |
| Canastas | 219 ventas reales por ticket del 1 al 14 de diciembre de 2026 |
| Velocidad 1,0 m/s | Real aproximado (autor) |
| Tiempo 12 s por categoría | Real aproximado (autor acepta 12 a 15 s) |
| Recorridos reales de validación | Pendientes (10 a 15); plantilla en `docs/recorridos_observados.csv` |
| Publicación | Push a GitHub listo; configuración de Cloudflare en `wrangler.jsonc` |

**Pregunta probable:** *¿Qué falta para que el trabajo esté completo?*
> "Medir 10 a 15 recorridos observados para la validación externa y, si es
> posible, repetir el cálculo con más semanas de ventas reales. La rotación, las
> canastas reales, los valores aproximados y la distribución AS-IS completa ya
> están cargados. El código ya está preparado: se cambian los archivos de `data/`
> y se vuelve a correr `npm run comparar`. La lista completa está en
> `docs/informe/_pendientes.md`."

---

## Datos confirmados de la etapa 22 y 23

*¿Qué cambió con L1, L2, L4, L5 y R5?*
> "El autor confirmó que L1 guarda abarrotes (cereales en caja o bolsa), L2
> enlatados, sopas, cremas y bebidas en sachet o polvo, L4 snacks, L5 bebidas y
> cigarrillos y R5 productos de cuidado personal. Los 26 estantes quedan
> asignados. Al cargarlos, el AS-IS baja de 21,42 a 20,13 m y la mejora de TO-BE
> A baja de 12,2% a 6,5%: el local actual ya tenía parte de lo que la propuesta
> buscaba."

*¿En qué unidad se vende el pan?*
> "En bolsas de 5 o 10 panes, o múltiplos. El modelo solo cuenta la categoría
> `pan` una vez por compra, no la cantidad de panes ni de bolsas."

*¿Por qué L2 no lleva la categoría bebidas?*
> "Porque las bebidas en sachet o polvo son abarrotes en el catálogo del
> negocio. La categoría `bebidas` del modelo agrupa las líquidas embotelladas.
> Si se agregara `bebidas` a L2, el cliente iría allí por gaseosas que en
> realidad están en T1, I2 o L5."

*¿De dónde salen las canastas actuales?*
> "Del reporte real de ventas del 1 al 14 de diciembre de 2026. Cada fecha-hora
> es una venta y las filas repetidas de un mismo cliente en esa venta se agrupan
> en una sola canasta. Son 219 tickets y no se guardan nombres de clientes. El
> 85,8% de los tickets tiene una sola categoría y 140 son solo pan."

*¿Por qué TO-BE A empeora y TO-BE B solo mejora un poco?*
> "Porque las ventas reales son mucho más pequeñas que las canastas calibradas
> anteriores. TO-BE A mueve bebidas de L5 a L2/L3/I4 y las compras de solo
> bebidas pasan de 15,78 a 20,12 m; eso pesa más que el ahorro en abarrotes.
> TO-BE B mantiene bebidas en L5 y acerca cuidado personal a I5B, pero su
> ganancia es 0,24 m por compra, menor que la desviación estándar de 0,42 m.
> Por eso conviene probar solo ese movimiento y no una reubicación completa."

*¿Cómo se midió el techo de plástico?*
> "El autor indicó que mide casi la distancia entre I4 e I5A. Se tomó 1,60 ×
> 1,40 m centrado entre ambos, a 2,0 m de alto, como medida real aproximada; se
> dibuja para que la restricción se vea en el 3D."

## Ajustes de la etapa 25

*¿Qué es T2 y dónde están las mascotas?*
> "El autor confirmó que T2 es un refri pequeño (solo de frío, con lácteos y
> congelados) y que los productos de mascotas están en R1, no en T3. Por eso T3
> queda solo con abarrotes y R1 tiene abarrotes y mascotas. En el editor, T2
> rechaza productos normales y los lácteos se mueven solo entre muebles de frío."

*¿Los valores aproximados cuentan como reales?*
> "Sí, por indicación del autor: la geometría 6 × 13,1 m, el techo de 1,60 ×
> 1,40 m, la velocidad de 1,0 m/s, el tiempo de 12 s por categoría (acepta 12 a
> 15 s), la regla de pago y las canastas se toman como reales o reales
> aproximados. Las propuestas TO-BE siguen siendo escenarios a validar."

*¿Las fotos se perdieron?*
> "No. Las dos fotos que se habían dejado en la raíz se pasaron a
> docs/evidencias/local_interior_pan.jpg y docs/evidencias/local_frente_caja.jpg,
> y están incluidas en el Anexo C del informe y del Word como Figuras C1 y C2,
> fechadas el 14 de diciembre de 2026."
