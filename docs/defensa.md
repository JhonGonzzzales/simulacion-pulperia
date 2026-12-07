# Guía de defensa

Qué decir de cada archivo, en lenguaje simple. Se completa una sección por etapa.

**Idea general que hay que saber decir:**
> "Separé la lógica de simulación del dibujo. La carpeta `src/sim` calcula
> distancias y recorridos y no sabe que existe Three.js; la carpeta `src/view`
> solo dibuja. Por eso puedo probar la lógica con Node en la terminal y, si
> cambio el dibujo, los resultados no cambian."

---

## Etapa 1 — Proyecto base

| Archivo | Qué decir |
|---|---|
| `package.json` | "Declara las dependencias (three y vite) y los comandos. `npm run dev` levanta el servidor local." |
| `index.html` | "Es la única página. Solo tiene un div vacío donde Three.js dibuja el canvas." |
| `src/sim/config.js` | "Todos los parámetros del local en un solo lugar: medidas y puntos fijos. Los valores no medidos están marcados SUPUESTO." |
| `src/view/escena.js` | "Crea escena, cámara, luces y renderer, y el bucle que redibuja ~60 veces por segundo." |
| `src/view/local.js` | "Dibuja el cascarón: piso, cuadrícula de 1 m, entrada y caja. La función `aPosicion3D` convierte el plano (x, y) en metros al espacio 3D, donde la altura es Y." |
| `src/main.js` | "Une las piezas: crea la escena, dibuja y arranca." |

**Pregunta probable:** *¿Por qué la profundidad se dibuja en Z?*
> "Porque en Three.js el eje Y es la altura. El modelo usa (x, y) como un plano,
> así que al pasar al 3D la y se convierte en z. La conversión está en una sola
> función para no repetir el error en cada archivo."

---

## Etapa 2 — Layout AS-IS

| Archivo | Qué decir |
|---|---|
| `data/layout_asis.json` | "Describe las 8 zonas: nombre, color, dónde se dibuja el estante (`centro`), su tamaño y dónde se para el cliente (`parada`)." |
| `src/view/zonas.js` | "Recorre el JSON y por cada zona dibuja una caja con su color, un contorno y una etiqueta flotante. La etiqueta es un texto dibujado en un canvas 2D que se usa como textura." |
| `src/main.js` | "Ahora lee el layout con `fetch` antes de dibujar. Por eso en la etapa 6 solo hay que cambiar la ruta del archivo para ver otro escenario." |

**Preguntas probables:**

*¿Por qué hay dos coordenadas por zona (centro y parada)?*
> "El `centro` es el estante dibujado; la `parada` es el punto del pasillo donde
> se detiene el cliente. La simulación solo usa `parada`; el dibujo usa `centro`.
> Si no los separo, el cliente terminaría dentro del estante."

*¿De dónde salió esta distribución?*
> "Es un supuesto de distribución típica. Todavía no está levantada en el local;
> está marcado como SUPUESTO en el JSON y en `docs/decisiones.md`."

*¿Por qué las distancias son Manhattan?*
> "Porque el cliente camina por pasillos en ángulo recto. La distancia Manhattan
> suma los desplazamientos en x y en y, que es lo que realmente camina."

*¿Y si un estante está en el medio y el cliente lo atraviesa?*
> "Es una limitación declarada del modelo: no hay pathfinding. Con pasillos
> anchos y solo 8 zonas, el orden de visita pesa mucho más que esquivar un
> estante, y la comparación entre layouts sigue siendo válida."

---

## Etapa 3 — Lógica de simulación y tests

| Archivo | Qué decir |
|---|---|
| `src/sim/config.js` | "Agregué los dos parámetros del tiempo: velocidad de caminata (1 m/s) y tiempo fijo por categoría (12 s). Los dos son SUPUESTOS hasta medirlos con cronómetro." |
| `src/sim/distancia.js` | "Dos funciones: distancia Manhattan entre dos puntos y la suma de los tramos de un recorrido." |
| `src/sim/rng.js` | "Generador con semilla (mulberry32). Con la misma semilla da los mismos números, así los resultados se pueden repetir." |
| `src/sim/recorrido.js` | "Calcula el recorrido de una canasta: desde la entrada elige siempre la categoría pendiente más cercana, y al final va a la caja y a la salida. Devuelve el orden, los puntos, la distancia y el tiempo." |
| `src/sim/canastas.js` | "Lee el CSV de ventas y lo convierte en una lista de canastas, agrupando por venta_id. Ignora las líneas que empiezan con #." |
| `data/canastas.csv` | "Datos DE PRUEBA. Tiene una fila por categoría de cada venta, que es como se exporta el detalle de ventas." |
| `tests/*.test.js` | "Pruebas automáticas con casos calculados a mano. Se ejecutan con `npm test` y no necesitan ninguna librería." |
| `scripts/recorrido_ejemplo.js` | "Corre una canasta real del CSV contra el layout y muestra la ruta, la distancia y el tiempo en la terminal." |

**Preguntas probables:**

*¿Cómo sabes que el cálculo está bien?*
> "Porque las pruebas usan casos que puedo calcular a mano. Por ejemplo, una
> canasta con las zonas a (0,5) y b (10,0), caja en (5,0) y salida en (0,0) da
> 30 metros: 5 + 15 + 5 + 5. El programa devuelve exactamente 30, y con 1 m/s y
> 12 s por categoría, 54 segundos."

*¿Por qué el tiempo no incluye la espera en la caja?*
> "Porque el problema identificado no es la espera: casi no hay filas. Lo que se
> mide es el recorrido. Si se incluyera el pago, sería el mismo tiempo en todos
> los escenarios y no ayudaría a comparar."

*¿Por qué el cliente va a la más cercana y no a la más lejana primero?*
> "Porque representa el comportamiento real: uno va tomando lo que le queda más
> a mano. Además es una regla simple y reproducible. La ruta óptima sería el
> mínimo teórico, no lo que hace una persona."

*¿Por qué no usaste Math.random()?*
> "Porque da resultados distintos en cada corrida y no se podría defender una
> tabla. Con semilla, cualquiera repite los mismos números."

---

## Etapa 4 — Réplicas y métricas

| Archivo | Qué decir |
|---|---|
| `src/sim/replicas.js` | "Repite el experimento 30 veces. Cada réplica es un día de compras: elige canastas al azar del archivo, con una semilla distinta, y calcula el recorrido de cada una." |
| `src/sim/metricas.js` | "Calcula promedio y desviación estándar, y cuenta cuántas veces se visita cada zona." |
| `scripts/replicas.js` | "Corre todo desde la terminal, imprime la tabla por réplica, el resumen y las visitas por zona, y guarda el CSV en docs/." |

**Preguntas probables:**

*¿Qué es una réplica y para qué sirven 30?*
> "Una réplica es un día de compras simulado. Como las canastas se eligen al
> azar, un día puede salir con más compras largas que otro. Con 30 réplicas veo
> cuánto varía el promedio y puedo dar un valor con su desviación, no un número
> suelto."

*¿Por qué la desviación estándar de la distancia es chica (0.49 m) y la del tiempo es mayor (1.72 s)?*
> "Porque el tiempo suma 12 segundos por cada categoría, y la cantidad de
> categorías cambia de una compra a otra. La distancia varía menos que ese
> componente fijo."

*¿Estos números ya son los resultados del proyecto?*
> "No. Son resultados del modelo funcionando con datos de prueba. Sirven para
> verificar que el programa calcula bien; los resultados del local salen cuando
> se reemplacen las medidas, las categorías y las ventas reales."

*¿Cómo se que el promedio no es casualidad?*
> "Porque la misma semilla da siempre la misma tabla, y porque la desviación
> entre réplicas es pequeña comparada con el promedio."

---

## Etapa 5 — Cliente animado

| Archivo | Qué decir |
|---|---|
| `src/view/clientes.js` | "Dibuja el cliente (cuerpo y cabeza), construye el camino en L, dibuja la ruta como línea amarilla y anima al cliente con el tiempo de cada cuadro." |
| `src/view/escena.js` | "Ahora el bucle de dibujo recibe una función que se ejecuta en cada cuadro con el tiempo transcurrido. Ahí se mueve el cliente." |
| `src/main.js` | "Lee el layout y las canastas, calcula el recorrido de la primera venta con `src/sim`, dibuja la ruta y anima al cliente." |

**Preguntas probables:**

*¿Por qué el cliente no camina en diagonal si el camino más corto es la diagonal?*
> "Porque en el local se camina por pasillos en ángulo recto. El modelo usa
> distancia Manhattan y la animación hace lo mismo: primero avanza en x y
> después en y. Así el dibujo no contradice el cálculo."

*¿El tiempo de la animación es el tiempo del modelo?*
> "El movimiento sí: avanza a 1 m/s, la velocidad del modelo. Pero el modelo
> suma 12 segundos por categoría para buscar el producto, y eso no se anima:
> solo se hace una pausa corta para marcar la parada. El tiempo que va al
> informe lo calcula la simulación, no el reloj de la animación."

*¿Por qué la línea cruza un estante?*
> "Es la limitación declarada: el modelo no tiene pathfinding. El cliente se
> mueve entre puntos de parada en línea recta por pasillo. Con pasillos anchos y
> pocas zonas, el orden de visita pesa mucho más que esquivar un mueble."

---

## Etapa 6 — Panel, escenarios y compras en secuencia

| Archivo | Qué decir |
|---|---|
| `src/view/panel.js` | "Dibuja el panel HTML encima del 3D: botones de escenario, métricas de las réplicas y los datos de la compra que se está animando." |
| `src/main.js` | "Es el director de orquesta: carga el layout elegido, redibuja las zonas, recalcula las métricas con las mismas funciones de la terminal y encadena las compras." |
| `data/layout_toba.json` | "La alternativa TO-BE 1: bebidas y snacks cerca de la entrada, y las categorías de menor rotación al fondo." |
| `src/view/zonas.js` | "Ahora devuelve un grupo con todas las zonas, para poder borrarlas de una vez al cambiar de escenario." |
| `src/view/clientes.js` | "El animador avisa cuando termina la compra, y así empieza la siguiente." |

**Preguntas probables:**

*¿Por qué no hay varios clientes caminando al mismo tiempo?*
> "Porque el modelo simula compras independientes: no modela la interacción
> entre clientes ni la congestión. Si mostrara cinco personas a la vez, daría a
> entender que sí lo hace. En secuencia se ve la variedad de canastas sin
> prometer algo que el modelo no calcula."

*¿Las métricas del panel son las mismas que las de la terminal?*
> "Sí, porque el panel llama a las mismas funciones (`correrReplicas` y
> `resumirReplicas`). No hay dos cálculos distintos que puedan discrepar."

*¿Cómo se que el TO-BE es mejor?*
> "Porque se corre el mismo modelo con las mismas canastas y solo cambia el
> archivo de layout. La diferencia que aparece es efecto de la distribución,
> no de los datos."

*¿Por qué la mejora es tan chica?*
> "Porque esa alternativa todavía no está optimizada: solo acerca dos
> categorías. En la etapa 7 se prueban otras distribuciones y se elige la
> mejor."

---

## Etapa 7 — TO-BE 2 y comparación

| Archivo | Qué decir |
|---|---|
| `data/layout_tob2.json` | "Alternativa por afinidad: junta las categorías que aparecen en las mismas compras (panadería con lácteos, bebidas con snacks, limpieza con higiene)." |
| `scripts/comparar.js` | "Corre los tres escenarios con las mismas canastas y semillas, imprime la tabla comparativa y guarda `docs/resultados.csv`." |
| `docs/resultados.csv` | "Una fila por réplica y escenario. Sirve para el informe y para el análisis estadístico." |
| `src/view/panel.js` | "Ahora muestra también el porcentaje de mejora contra el AS-IS." |

**Resultado:**

| Escenario | Distancia | Tiempo | Mejora |
|---|---|---|---|
| AS-IS | 19.27 m | 47.72 s | — |
| TO-BE 1 | 18.76 m | 47.21 s | 2.6% |
| TO-BE 2 | 17.53 m | 45.99 s | 9.0% |

**Preguntas probables:**

*¿Por qué la mejora en tiempo (3.6%) es mucho menor que la mejora en distancia (9.0%)?*
> "Porque el tiempo no es solo caminar. De los 47.72 s de una compra promedio,
> 19.27 s son recorrido y el resto son los 12 s fijos por categoría. Si bajo la
> distancia un 9%, bajo 1.7 segundos de caminata, que es apenas el 3.6% del
> total. Para bajar el tiempo de verdad hay que reducir también el tiempo de
> búsqueda del producto."

*¿Cómo sabes que la mejora es por la distribución y no por el azar?*
> "Porque los tres escenarios usan las mismas canastas y las mismas semillas: la
> única variable que cambia es el archivo de layout. Además, la diferencia
> (1.74 m) es más de tres veces la desviación estándar entre réplicas (0.54 m)."

*¿Cuál es la mejor alternativa y por qué?*
> "TO-BE 2, con 17.53 m. Porque agrupa las categorías que se compran juntas: el
> cliente que lleva bebidas y snacks recorre 14.80 m en lugar de 23.60 m, sin
> caminar de un extremo al otro del local."





