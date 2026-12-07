# Guía de defensa

Qué decir de cada archivo, en lenguaje simple.

**Idea general que hay que saber decir:**
> "Separé la lógica de simulación del dibujo. La carpeta `src/sim` calcula
> rutas, distancias y tiempos, y no sabe que existe Three.js; la carpeta
> `src/view` solo dibuja. Por eso puedo probar la lógica con Node en la terminal
> y, si cambio el dibujo, los resultados no cambian."

**El modelo en una frase:**
> "El local es un plano de 6 × 12 m con pasillos, estantes y dos cajas. El
> cliente entra, va a la parada de cada categoría de su canasta por el camino
> más corto del pasillo (Dijkstra), paga en el nodo más cercano y sale. Comparo
> la distribución actual con dos reubicaciones usando las mismas canastas y las
> mismas semillas."

---

## Archivos del modelo actual

| Archivo | Qué decir |
|---|---|
| `data/plano_asis.json` | "Es la geometría del local: 31 nodos, 12 polilíneas de pasillo, 17 estantes o islas, el muro central, la entrada y las dos cajas. Está armado desde un croquis a mano, así que es aproximado." |
| `data/asignacion_asis.json` | "Dice qué categoría va en qué estante en la distribución actual. Es una propuesta de prueba, no la distribución real levantada." |
| `data/asignacion_tobe_a.json` | "Alternativa A: las categorías más frecuentes cerca de la entrada." |
| `data/asignacion_tobe_b.json` | "Alternativa B: las categorías que se compran juntas, próximas entre sí." |
| `src/sim/grafo.js` | "Arma el grafo con los nodos y las polilíneas del plano, y calcula el camino más corto con Dijkstra. La distancia de cada arista es la longitud en metros; como todos los tramos son horizontales o verticales, coincide con la distancia Manhattan, pero ahora el camino no cruza muebles." |
| `src/sim/escenario.js` | "Cruza el plano con la asignación: devuelve la parada de cada categoría y los nodos de pago de las cajas. Valida que no haya dos categorías en el mismo estante ni paradas inexistentes." |
| `src/sim/ruta.js` | "Calcula la ruta de una canasta: parada pendiente más cercana, nodo de pago más cercano y vuelta a la entrada. Devuelve el camino por nodos y tres distancias: compra, salida y total." |
| `src/sim/simulacion.js` | "Corre 30 réplicas de 45 compras con semillas 1 a 30 y resume promedios, desviaciones, visitas por estante y pagos por nodo." |
| `src/sim/config.js` | "Solo quedan los parámetros de tiempo y de las réplicas: 1 m/s, 12 s por categoría, 30 réplicas y la semilla base. La geometría ya no está acá, está en el plano." |
| `src/sim/rng.js` | "Generador con semilla (mulberry32). Con la misma semilla da los mismos números, así los resultados se pueden repetir." |
| `src/sim/canastas.js` | "Lee el CSV de ventas y lo convierte en una lista de canastas, agrupando por `venta_id`. Ignora las líneas que empiezan con #." |
| `src/sim/metricas.js` | "Promedio y desviación estándar muestral." |
| `src/view/plano3d.js` | "Dibuja el piso, la red de pasillos, los estantes con su etiqueta `id · categoría`, el muro, las cajas y la entrada." |
| `src/view/clientes.js` | "Dibuja el cliente, la ruta como línea amarilla y lo anima nodo a nodo por el camino que calculó `src/sim`. Hace una pausa en cada parada." |
| `src/view/panel.js` | "Muestra los botones AS-IS / TO-BE A / TO-BE B, las métricas de las 30 réplicas y los datos de la compra que se está animando." |
| `src/main.js` | "Es el director de orquesta: carga plano, canastas y asignación, arma el escenario, dibuja y encadena las compras." |
| `scripts/comparar.js` | "Corre los tres escenarios con las mismas canastas y semillas, imprime la tabla y guarda los CSV de resultados, visitas y pagos." |
| `tests/grafo.test.js`, `tests/ruta.test.js`, `tests/simulacion.test.js` | "Pruebas automáticas con `node --test`. Incluyen los dos casos obligatorios del plano: ENT→L3 = 3.50 m y ENT→B1 = 4.50 m, calculados a mano." |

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
> de la entrada a la parada de L3 son 3.50 m y a la de B1 son 4.50 m. Están en
> `tests/grafo.test.js` y se ejecutan en cada `npm test`. También se prueba que
> el camino de ida y el de vuelta midan lo mismo y que todas las paradas sean
> alcanzables."

*¿Por qué el cliente va a la parada más cercana y no a la más lejana primero?*
> "Porque representa el comportamiento real: uno va tomando lo que le queda más
> a mano. La ruta óptima global sería el mínimo teórico, no lo que hace una
> persona. La regla es simple y reproducible."

*¿Por qué el pago es el nodo más cercano y no una caja fija?*
> "Porque el local tiene dos cajas y el cliente elige la que le queda a mano. Es
> un supuesto, no una observación. La consecuencia es que P1 nunca se elige:
> P1W y P2 siempre quedan más cerca de la última parada. Está declarado en el
> informe y en `docs/decisiones.md`."

*¿Qué pasa si dos categorías quedan en el mismo estante?*
> "El programa rechaza la asignación al cargarla. La regla es un estante por
> categoría; si se repite, lanza un error en vez de calcular una ruta ambigua."

*¿Por qué las tres distancias (compra, salida y total)?*
> "Porque significan cosas distintas. La compra es lo que se puede reducir
> reubicando categorías; la salida depende de dónde están las cajas y no cambia
> entre escenarios; el total es lo que camina el cliente. Si solo reportara el
> total, no se vería de dónde viene la mejora."

*¿Por qué la mejora en tiempo es menor que la de distancia?*
> "Porque el tiempo no es solo caminar. En el AS-IS, de 51.46 s por compra,
> 23.01 s son recorrido y 28.45 s son el tiempo fijo de buscar y tomar los
> productos (≈2.4 categorías × 12 s). Si la distancia baja 17.3%, el tiempo baja
> 7.7%. Para bajar el tiempo de verdad hay que reducir también el tiempo de
> búsqueda."

*¿Cuál es la mejor alternativa?*
> "Con los datos de prueba, la TO-BE A: 19.02 m y 47.48 s contra 23.01 m y
> 51.46 s del AS-IS, un 17.3% menos de distancia y un 7.7% menos de tiempo. La
> TO-BE B también mejora, pero menos: 20.99 m y 49.44 s (8.8% y 3.9%)."

*¿Cómo sabes que la mejora es por la distribución y no por el azar?*
> "Porque los tres escenarios usan el mismo plano, las mismas canastas y las
> mismas semillas. La única variable que cambia es el archivo de asignación.
> Además, la diferencia entre AS-IS y TO-BE A (3.99 m) es más de tres veces la
> desviación estándar entre réplicas (1.19 m en el AS-IS)."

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
> "No. Son resultados del simulador con datos de prueba: plano aproximado,
> asignaciones propuestas y 45 canastas generadas. Sirven para verificar que el
> programa calcula bien y para comparar el método. Los resultados del local
> salen cuando se reemplacen las medidas, la distribución y las ventas reales."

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
| Plano 6 × 12 m | Aproximado, desde croquis a mano |
| Distribución de categorías | Propuesta de prueba (tres archivos) |
| Canastas | 45 ventas generadas (DATOS DE PRUEBA) |
| Velocidad 1.0 m/s | Supuesto |
| Tiempo 12 s por categoría | Supuesto |
| Recorridos reales de validación | Pendientes (10 a 15) |

**Pregunta probable:** *¿Qué falta para que el trabajo esté completo?*
> "Medir el local con cinta, levantar qué categoría hay en cada estante, cargar
> las ventas reales y medir 10 a 15 recorridos para validar. El código ya está
> preparado: se cambian los archivos de `data/` y se vuelve a correr
> `npm run comparar`. La lista completa está en
> `docs/informe/_pendientes.md`."
