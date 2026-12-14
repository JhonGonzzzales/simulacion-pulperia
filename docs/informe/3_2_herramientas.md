# 3.2. Herramienta de simulación elegida y justificación

## Herramienta elegida

El modelo se construyó con **JavaScript** y la librería **Three.js** para la
visualización 3D, con **Vite** como servidor de desarrollo. Todo se ejecuta en
el navegador, sin servidor ni base de datos.

## Por qué se eligió

1. **El objetivo incluye ver el recorrido.** El proyecto no solo necesita
   números: necesita mostrar el local y el camino del cliente para que la
   propuesta se entienda. Con Three.js la simulación y el dibujo usan los mismos
   datos, sin pasos intermedios.
2. **Es gratuito y no requiere instalación para el docente.** Basta con abrir
   una dirección en el navegador; no hay licencias ni instaladores.
3. **Es reproducible.** Las dependencias se instalan con un comando
   (`npm install`) y la simulación usa un generador con semilla, así que
   cualquiera obtiene los mismos resultados.
4. **Permite comparar escenarios sin cambiar el código.** Las distribuciones se
   guardan en archivos JSON; cambiar de escenario es cambiar el archivo de
   entrada.

## Comparación con otras opciones

| Opción | Ventaja | Limitación para este proyecto |
|---|---|---|
| ProModel | Herramienta de simulación reconocida en la asignatura | Es de licencia comercial y su visualización no muestra el local en 3D desde el navegador |
| SimPy (Python) | Muy bueno para colas y eventos discretos | El problema no es una cola: es un recorrido. Además obliga a un visor aparte para mostrar el 3D |
| JavaScript + Three.js | Simulación y 3D en el mismo programa, gratis, corre en el navegador | Hay que programar la lógica de simulación, porque no es una librería de simulación |

La consigna de la asignatura permite usar cualquier software de simulación
siempre que se justifique la elección. En este caso se eligió la opción que
permite mostrar el modelo funcionando y comparar distribuciones con los mismos
datos.

## Separación entre lógica y visualización

El programa está dividido en dos carpetas:

- `src/sim/`: la lógica de simulación. No importa Three.js ni toca el navegador,
  por lo que se puede ejecutar con Node desde la terminal y probar con tests.
- `src/view/`: todo lo visual (escena, cámara, estantes, colores).

Esta separación permite dos cosas: verificar los cálculos sin abrir el navegador
y cambiar el dibujo sin alterar los resultados.

## Reproductor interactivo

La visualización funciona como un reproductor de video: la simulación arranca
**en pausa** y el usuario elige qué compra mirar antes de reproducirla. El panel
permite cambiar de réplica (día), recorrer las **219 compras reales** con una
línea de tiempo, avanzar o retroceder, y ajustar la velocidad visual entre 1× y
8×. Los atajos `Espacio`, `←` y `→` cumplen las mismas funciones que los botones.

La velocidad visual **no cambia el modelo**: solo acelera o frena el dibujo. Los
tiempos del informe siguen calculándose con la distancia recorrida, la velocidad
de caminata de 1 m/s y 12 s por categoría. Tampoco se inventa una compra para la
animación: se reproducen las mismas canastas y rutas que el modelo usa para
calcular los promedios.

## Interfaz explicativa

Para que la herramienta se entienda sin leer el informe, al abrir aparece una
guía con tres ideas: **el problema** (la distribución actual no tiene un
criterio explícito ni ha sido evaluada con datos; mover por intuición puede
empeorar el recorrido), **el criterio** (el cliente camina solo por los
pasillos hacia el estante más cercano, se mide distancia y tiempo con el grafo
y se comparan escenarios usando las mismas 219 ventas reales) y **la solución**
(con los datos reales el local ya funciona bien para compras pequeñas; TO-BE B
mejora poco, 1,5%, y TO-BE A empeora; hay que evaluar, pilotear y decidir). La
guía se puede cerrar y volver a abrir con el botón **Guía** del panel.

El panel explica el escenario elegido y muestra primero el ahorro estimado; los
promedios y desviaciones quedan debajo. Incluye una leyenda con el significado
de la línea de recorrido, los nodos, los pagos y los colores de cada categoría.
El 3D incorpora el logo de la pulpería en la pared del fondo y en el panel, y
controles para acercar, alejar, volver a la vista general y ocultar nodos o
etiquetas.

## Modo simple y modo técnico

Para que la herramienta se entienda a la primera, la aplicación abre en **modo
simple**. En lugar de mostrar todas las métricas, compara una **misma canasta
de ejemplo** en dos distribuciones: el local actual (AS-IS) y la propuesta
**TO-BE B**. El panel indica los metros, los segundos y el ahorro de esa compra,
y permite dibujar el recorrido en el 3D con **Ver en AS-IS** o **Ver en TO-BE B**.
Las canastas de ejemplo (pan + abarrotes + cuidado personal: 29,92 → 25,08 m; y
abarrotes + limpieza + cuidado personal: 27,41 → 24,40 m) son ilustrativas y no
representan el promedio real de las ventas.

El botón **Modo simple / Modo técnico** cambia a la vista completa: réplica
(día), línea de tiempo de 219 compras, velocidad visual, promedios con
desviación estándar, visitas y datos de la compra. La preferencia se guarda en
el navegador. En ambos modos la simulación arranca **en pausa** y los resultados
del modelo no cambian.

## Edición dentro del plano 3D

La edición no se limita a una lista aparte. Con **Editar en el plano 3D** el
usuario toca un estante del dibujo, ve su tipo de mueble y sus categorías, elige
una categoría y toca el estante de destino. Los destinos válidos se iluminan en
verde y los incompatibles en rojo. El movimiento se aplica solo si pasa las
reglas físicas; si no, la tarjeta explica el motivo.

Las reglas se apoyan en la metadata del plano (`data/plano_asis.json`):

- `CARNES` es un mueble **refrigerado**, `HELADOS` un **congelador** y `T2` un
  **refri pequeño**; los tres son solo de frío y no se intercambian con una
  góndola normal.
- `I4` e `I5A` están bajo el **techo de plástico amarillo**: admiten productos
  normales, pero no productos que necesiten frío. El autor indicó que el techo
  mide casi la distancia entre esos dos estantes; se dibuja con una medida real
  aproximada de 1,60 × 1,40 m.
- `congelados` y `lacteos` exigen frío en el editor. En la AS-IS los lácteos
  están solo en T2, así que la distribución actual sigue siendo válida.

Estas reglas son solo para el editor: evitan proponer movimientos imposibles,
pero no alteran el cálculo de rutas ni los resultados del informe. El editor
mantiene **Deshacer**, **Volver al AS-IS** y **Guardar propuesta**.

## Uso de asistencia con inteligencia artificial

Para escribir y depurar el código se usó un agente de código como apoyo. El
autor revisó y comprendió cada bloque, y la validación del modelo se hace contra
datos del local, no contra la herramienta.

[PENDIENTE: confirmar cómo debe declararse el uso de asistencia con IA según la
norma de la carrera.]
