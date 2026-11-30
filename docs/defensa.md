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
