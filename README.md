# Simulación 3D de la ubicación de productos en una pulpería

Proyecto de **Modelado y Simulación de Sistemas**. Simula en 3D (Three.js) el
recorrido de compra de los clientes de una pulpería para comparar la
distribución actual de las categorías (AS-IS) con alternativas de reubicación
(TO-BE), usando como métricas la distancia y el tiempo promedio por compra.

## Estado actual: Etapa 1 completada

Se creó el proyecto base con Vite y una escena 3D vacía del local:

- Piso de 8 m × 6 m con cuadrícula de 1 metro.
- Entrada marcada en verde y caja (mostrador) en marrón.
- Cámara en perspectiva que se puede girar y acercar con el mouse.

Todavía **no hay** zonas de categorías ni lógica de simulación: eso corresponde a
las etapas 2 y 3.

## Cómo ejecutarlo

Requisitos: Node.js instalado (versión 18 o superior).

```bash
npm install     # solo la primera vez
npm run dev
```

Abrir en el navegador la dirección que muestra la terminal
(normalmente http://localhost:5173).

Para comprobar que compila para producción (opcional):

```bash
npm run build
```

## Estructura de carpetas

```
data/         datos de entrada (layouts y canastas) -> vacía por ahora
docs/         notas, evidencias y resultados para el informe
src/sim/      lógica pura de simulación (sin Three.js, sin navegador)
src/view/     todo lo visual de Three.js
src/main.js   punto de entrada: arma la escena y dibuja el local
index.html    página que carga el programa
```

## Archivos de la etapa 1

| Archivo | Qué hace |
|---|---|
| `src/sim/config.js` | Medidas del local y puntos fijos (entrada, caja, salida) en metros. |
| `src/view/escena.js` | Escena, cámara, luces, renderer y bucle de dibujo. |
| `src/view/local.js` | Dibuja piso, cuadrícula, entrada y caja. |
| `src/main.js` | Une las piezas y arranca el dibujo. |

## Supuestos (deben verificarse en el local)

Están marcados con la palabra `SUPUESTO` en `src/sim/config.js`:

- Ancho del local: 8 m.
- Profundidad del local: 6 m.
- Ubicación de la entrada y de la caja.

## Convención de coordenadas

El modelo trabaja en metros sobre un plano:

- `x` = ancho del local (0 a 8).
- `y` = profundidad, desde la entrada hacia el fondo (0 a 6).

En Three.js la altura es el eje Y, así que la profundidad del modelo se dibuja
sobre el eje Z (`src/view/local.js`, función `aPosicion3D`).

## Qué sigue

**Etapa 2:** leer `data/layout_asis.json` y dibujar las zonas de categorías como
cajas con su etiqueta.
