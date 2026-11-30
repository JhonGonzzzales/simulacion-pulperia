# Simulación 3D de la ubicación de productos en una pulpería

Proyecto de **Modelado y Simulación de Sistemas**. Simula en 3D (Three.js) el
recorrido de compra de los clientes de una pulpería para comparar la
distribución actual de las categorías (AS-IS) con alternativas de reubicación
(TO-BE), usando como métricas la distancia y el tiempo promedio por compra.

## Estado actual: Etapas 1 y 2 completadas

- **Etapa 1:** proyecto base con Vite y escena 3D del local (piso de 8 × 6 m con
  cuadrícula de 1 m, entrada y caja).
- **Etapa 2:** las 8 zonas de categorías se leen desde `data/layout_asis.json` y
  se dibujan como cajas de color con su etiqueta flotante.

Todavía **no hay** lógica de simulación: eso corresponde a la etapa 3.

## Cómo ejecutarlo

Requisitos: Node.js instalado (versión 18 o superior).

```bash
npm install     # solo la primera vez
npm run dev
```

Abrir en el navegador la dirección que muestra la terminal
(normalmente http://localhost:5173). Con el mouse se puede girar la vista y
acercar con la rueda.

Para comprobar que compila para producción (opcional):

```bash
npm run build
```

## Estructura de carpetas

```
data/         datos de entrada: layout AS-IS (y luego TO-BE y canastas)
docs/         notas, evidencias y resultados para el informe
  decisiones.md   por qué se tomó cada decisión y qué es supuesto
  defensa.md      qué decir de cada archivo en la defensa
  evidencias/     capturas de pantalla por etapa
src/sim/      lógica pura de simulación (sin Three.js, sin navegador)
src/view/     todo lo visual de Three.js
src/main.js   punto de entrada: lee el layout, arma la escena y dibuja
index.html    página que carga el programa
```

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/sim/config.js` | Medidas del local, alto de estante y puntos fijos (entrada, caja, salida) en metros. |
| `data/layout_asis.json` | Las 8 zonas de la distribución actual: nombre, color, `centro` del estante, tamaño y `parada`. |
| `src/view/escena.js` | Escena, cámara, luces, renderer y bucle de dibujo. |
| `src/view/local.js` | Dibuja piso, cuadrícula, entrada y caja. |
| `src/view/zonas.js` | Dibuja las zonas del layout como cajas con etiqueta. |
| `src/main.js` | Une las piezas y arranca el dibujo. |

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

## Convención de coordenadas

- `x` = ancho del local (0 a 8).
- `y` = profundidad, desde la entrada hacia el fondo (0 a 6).

En Three.js la altura es el eje Y, así que la profundidad del modelo se dibuja
sobre el eje Z (`src/view/local.js`, función `aPosicion3D`). La cámara mira el
local desde el fondo hacia la entrada: la izquierda/derecha del 3D coincide con
la del plano, y la entrada queda al fondo de la imagen.

## Qué sigue

**Etapa 3:** lógica en `src/sim` (distancia, recorrido de una canasta) con tests
en Node, y `data/canastas.csv` marcado como DATOS DE PRUEBA.
