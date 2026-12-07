# Simulación 3D de la ubicación de productos en una pulpería

Proyecto de **Modelado y Simulación de Sistemas**. Simula en 3D (Three.js) el
recorrido de compra de los clientes de una pulpería para comparar la
distribución actual de las categorías (AS-IS) con alternativas de reubicación
(TO-BE), usando como métricas la distancia y el tiempo promedio por compra.

## Estado actual: Etapas 1 a 7 completadas (proyecto base terminado)

- **Etapa 1:** proyecto base con Vite y escena 3D del local.
- **Etapa 2:** las 8 zonas se leen desde `data/layout_asis.json` y se dibujan con
  etiqueta.
- **Etapa 3:** lógica de simulación en `src/sim` con tests en Node.
- **Etapa 4:** réplicas y métricas desde la terminal.
- **Etapa 5:** cliente animado en 3D siguiendo la ruta calculada.
- **Etapa 6:** panel con métricas y botones AS-IS / TO-BE 1.
- **Etapa 7:** TO-BE 2, comparación de los tres escenarios y exportación de
  `docs/resultados.csv`.

Los resultados siguen siendo **con datos de prueba y supuestos**. Al medir el
local y cargar las ventas reales, los números cambian; el código no.

## Etapa 8: migración al plano real (en curso)

El proyecto pasa de un layout de 8 zonas dibujado a mano a un **plano 6 × 12 m**
con pasillos y un grafo de nodos (`data/plano_asis.json`). Ya no se camina en
diagonal ni en línea recta: el cliente se mueve por los nodos y la distancia es
el **camino más corto (Dijkstra)** sobre los pasillos del plano.

- **Hecho:** grafo y Dijkstra en `src/sim/grafo.js`, con los dos casos
  obligatorios del plano en `tests/grafo.test.js`: ENT→L3 = **3.50 m** y
  ENT→B1 = **4.50 m**, más simetría ida/vuelta y alcance de todas las paradas.
- **Hecho:** asignación categoría → estante en `data/asignacion_*.json` y ruta
  sobre el grafo en `src/sim/escenario.js` + `src/sim/ruta.js`. La ruta se
  parte en **compra** (entrada → nodo de pago), **salida** (pago → entrada) y
  **total**; el cliente paga en el nodo de pago más cercano de cualquier caja.
- **Pendiente:** dibujar el plano nuevo en 3D, migrar el panel, las réplicas y
  la comparación.

La app y los resultados de abajo siguen siendo los del modelo anterior hasta
terminar la migración. El layout viejo queda en `data/layout_asis.json`.

## Resultados actuales (con datos de prueba)

```
npm run comparar

Escenario | Dist. prom (m) | Desv. est. | Tiempo prom (s) | Mejora dist.
AS-IS     |         19.27 |      0.49 |          47.72 |       0.0%
TO-BE 1   |         18.76 |      0.55 |          47.21 |       2.6%
TO-BE 2   |         17.53 |      0.54 |          45.99 |       9.0%
```

Estos números son del modelo funcionando con **datos de prueba y supuestos**;
no son todavía los resultados del local real.

**Hallazgo:** caminar ocupa unos 19 s de los 47.7 s de una compra promedio. El
resto son los 12 s fijos por categoría. Por eso la mejora en tiempo (3.6%) es
menor que la mejora en distancia (9.0%).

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

Para correr las 30 réplicas y ver la tabla de resultados:

```bash
npm run replicas
```

Esto también guarda `docs/resultados_asis.csv`.

Para comparar los tres escenarios y generar `docs/resultados.csv`:

```bash
npm run comparar
```

Para comprobar que compila para producción (opcional):

```bash
npm run build
```

## Estructura de carpetas

```
data/         datos de entrada: plano con nodos, canastas y layouts
docs/         notas, evidencias y resultados para el informe
  decisiones.md   por qué se tomó cada decisión y qué es supuesto
  defensa.md      qué decir de cada archivo en la defensa
  evidencias/     capturas de pantalla por etapa
  informe/        secciones del informe en Markdown, listas para pasar a Word
scripts/      programas que se ejecutan desde la terminal
src/sim/      lógica pura de simulación (sin Three.js, sin navegador)
src/view/     todo lo visual de Three.js
tests/        pruebas automáticas de la lógica (node --test)
src/main.js   punto de entrada: lee el layout, arma la escena y dibuja
index.html    página que carga el programa
```

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/sim/config.js` | Medidas del local, alto de estante, puntos fijos y parámetros de tiempo (velocidad y tiempo por categoría). |
| `src/sim/grafo.js` | Grafo de pasillos del plano y camino más corto (Dijkstra). |
| `src/sim/escenario.js` | Cruza el plano con la asignación: qué estante y qué parada usa cada categoría. |
| `src/sim/ruta.js` | Ruta sobre el grafo: parada más cercana, pago más cercano y distancias de compra, salida y total. |
| `src/sim/distancia.js` | Distancia Manhattan entre dos puntos y suma de los tramos de un recorrido. |
| `data/plano_asis.json` | Plano 6 × 12 m: nodos, pasillos, estantes con su `nodo_parada` y cajas con sus nodos de pago. |
| `data/asignacion_asis.json` | **DATOS DE PRUEBA**: categoría → estante de la distribución actual propuesta. |
| `data/asignacion_tobe_a.json` | **DATOS DE PRUEBA**: TO-BE A, categorías más frecuentes cerca de la entrada. |
| `data/asignacion_tobe_b.json` | **DATOS DE PRUEBA**: TO-BE B, categorías que se compran juntas, próximas. |
| `src/sim/recorrido.js` | Recorrido de una canasta: entrada, categorías por cercanía, caja y salida. Devuelve orden, puntos, distancia y tiempo. |
| `src/sim/rng.js` | Generador de números aleatorios con semilla (mulberry32). |
| `src/sim/canastas.js` | Convierte el texto de `canastas.csv` en una lista de canastas. |
| `src/sim/replicas.js` | Corre N réplicas; cada una es un "día" de compras con semilla propia. |
| `src/sim/metricas.js` | Promedio, desviación estándar y visitas por zona. |
| `data/layout_asis.json` | Las 8 zonas de la distribución actual: nombre, color, `centro` del estante, tamaño y `parada`. |
| `data/layout_toba.json` | Alternativa TO-BE 1: bebidas y snacks cerca de la entrada. |
| `data/layout_tob2.json` | Alternativa TO-BE 2: categorías que se compran juntas, próximas. |
| `data/canastas.csv` | Ventas de ejemplo (**DATOS DE PRUEBA**): una fila por categoría de cada venta. |
| `src/view/escena.js` | Escena, cámara, luces, renderer y bucle de dibujo. |
| `src/view/local.js` | Dibuja piso, cuadrícula, entrada y caja. |
| `src/view/zonas.js` | Dibuja las zonas del layout como cajas con etiqueta. |
| `src/view/clientes.js` | Cliente 3D, camino en L, ruta dibujada y animación. |
| `src/view/panel.js` | Panel HTML con botones de escenario, métricas y compra en curso. |
| `src/main.js` | Une las piezas y arranca el dibujo. |
| `tests/grafo.test.js` | Pruebas del grafo y Dijkstra, incluidos los 3.50 m y 4.50 m calculados a mano. |
| `tests/ruta.test.js` | Pruebas de la ruta sobre el grafo con un plano chico y números redondos, y con el plano real. |
| `tests/distancia.test.js` | Pruebas de distancia con casos calculados a mano. |
| `tests/recorrido.test.js` | Pruebas de recorrido con un layout pequeño y números redondos. |
| `tests/metricas.test.js` | Pruebas de promedio, desviación estándar y repetibilidad con la misma semilla. |
| `scripts/recorrido_ejemplo.js` | Muestra por terminal una canasta, su ruta, distancia y tiempo. |
| `scripts/replicas.js` | Corre las réplicas, imprime la tabla y guarda `docs/resultados_asis.csv`. |
| `scripts/comparar.js` | Compara los tres escenarios y guarda `docs/resultados.csv`. |

## Cómo cambiar la distribución

Todo el layout está en `data/layout_asis.json`. Cada zona tiene:

```json
{
  "id": "bebidas",
  "nombre": "Bebidas",
  "color": "#3d7bd9",
  "centro": { "x": 2.2, "y": 5.6 },
  "ancho": 2.4,
  "profundidad": 0.8,
  "parada": { "x": 2.2, "y": 4.9 }
}
```

- `centro`: dónde se dibuja el estante (esquina de la caja).
- `ancho` y `profundidad`: tamaño del estante en metros (x y z).
- `parada`: punto del pasillo donde se detiene el cliente. **La simulación usa
  este punto**, no el centro.

## Supuestos (deben verificarse en el local)

Están marcados con la palabra `SUPUESTO` en `src/sim/config.js` y en
`data/layout_asis.json`, y listados en `docs/decisiones.md`:

- Ancho del local: 8 m; profundidad: 6 m.
- Ubicación de la entrada y de la caja.
- Ubicación de las 8 zonas: es una distribución típica, **no** la levantada en
  el local.
- Velocidad de caminata: 1.0 m/s.
- Tiempo fijo por categoría: 12 s.

`data/canastas.csv` está marcado como **DATOS DE PRUEBA** y debe reemplazarse
por las ventas reales.

## Cómo se calcula el recorrido y el tiempo

1. El cliente parte de la entrada.
2. Mientras queden categorías en su canasta, va a la **más cercana** (distancia
   Manhattan) y se detiene en su `parada`.
3. Al terminar, va a la caja y luego a la salida.

```
distancia = suma de los tramos recorridos (metros)
tiempo    = distancia / velocidad + (n° de categorías × tiempo por categoría)
```

Ejemplo real del proyecto (con los datos de prueba):

```bash
node scripts/recorrido_ejemplo.js
# Canasta: Bebidas, Snacks
# Ruta: Entrada -> Snacks -> Bebidas -> Caja -> Salida
# Distancia: 23.60 m
# Tiempo: 47.60 s
```

## La animación 3D

Al abrir la página se animan **las compras una por vez**: cada una usa una
canasta distinta del archivo, y al terminar entra la siguiente. El cliente
recorre la ruta que calculó `src/sim`, dibujada como línea amarilla sobre el
piso.

- Camina a la velocidad del modelo (1 m/s), en tramos en L (primero x, después
  y), igual que la distancia Manhattan.
- Hace una pausa corta en cada parada. Esa pausa es solo visual: el tiempo que
  se reporta lo calcula la simulación, que además suma 12 s por categoría.
- La ruta puede cruzar un estante: el modelo no usa pathfinding (limitación
  declarada en `docs/informe/1_3_alcance.md`).

### Panel de información

Arriba a la izquierda:

- **Botones AS-IS / TO-BE 1:** cambian el escenario. Solo cambia el archivo de
  layout; la lógica de simulación es la misma.
- **Métricas del escenario:** distancia y tiempo promedio por compra con su
  desviación estándar, calculadas con 30 réplicas (las mismas funciones que usa
  `npm run replicas`).
- **Compra en curso:** número, canasta, distancia y tiempo de esa compra.

### Por qué no se muestran varios clientes a la vez

El modelo simula **compras independientes**: no modela la interacción entre
clientes ni la congestión dentro del local. Mostrar varias personas caminando
juntas daría a entender un modelo de flujo que no existe. Por eso las compras se
animan en secuencia.

## Convención de coordenadas

- `x` = ancho del local (0 a 8).
- `y` = profundidad, desde la entrada hacia el fondo (0 a 6).

En Three.js la altura es el eje Y, así que la profundidad del modelo se dibuja
sobre el eje Z (`src/view/local.js`, función `aPosicion3D`). La cámara mira el
local desde el fondo hacia la entrada: la izquierda/derecha del 3D coincide con
la del plano, y la entrada queda al fondo de la imagen.

## Qué sigue

1. **Datos reales:** medir el local, levantar la ubicación de las categorías y
   cargar las ventas reales (ver `docs/informe/_pendientes.md`).
2. **Validación:** medir 10 a 15 recorridos reales y comparar contra el simulador
   (sección 3.4 del informe).
3. **Extra opcional:** `analisis/analisis.py` con pandas y matplotlib para la
   tabla comparativa, boxplots e intervalos de confianza desde
   `docs/resultados.csv`.
