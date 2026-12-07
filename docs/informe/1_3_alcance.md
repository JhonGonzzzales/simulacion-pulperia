# 1.3. Alcance del proyecto

## Qué incluye el modelo

- El local se representa con un **plano en metros, visto desde arriba**, de
  **6 m de ancho × 12 m de largo**. El plano está en `data/plano_asis.json` y
  describe la geometría: nodos, pasillos, estantes, muro central y cajas.
- Se modelan **categorías de productos** (bebidas, snacks, lácteos, abarrotes,
  conservas, panadería, higiene y limpieza), no productos individuales. Cada
  categoría se asigna a un estante del plano y cada estante tiene un **nodo de
  parada** en el pasillo.
- El cliente se mueve **solo por los pasillos**, de nodo en nodo. La distancia
  entre dos nodos es el **camino más corto del grafo (algoritmo de Dijkstra)**,
  no una línea recta que pueda cruzar un mueble.
- El recorrido de una compra es: entrada → paradas de las categorías de la
  canasta → nodo de pago más cercano → entrada.
- La distancia se separa en **compra** (entrada hasta el pago), **salida** (pago
  hasta la entrada) y **total** (compra + salida).
- El tiempo se calcula como la distancia total dividida por la velocidad de
  caminata, más un tiempo fijo por cada categoría visitada.
- La aleatoriedad proviene de las canastas de compra y de un generador con
  semilla, para que los resultados se puedan repetir.
- Se comparan una distribución actual (**AS-IS**) y dos alternativas (**TO-BE
  A** y **TO-BE B**). El local y las canastas son los mismos en los tres casos;
  solo cambia el archivo que dice qué categoría va en qué estante.

## Qué queda fuera

- La espera en caja y la formación de filas: en este local casi no hay filas y
  el problema identificado es el recorrido.
- El tiempo de pago, el cobro y el manejo de dinero.
- La gestión de inventario, las compras a proveedores y los precios.
- La congestión entre clientes: se simulan compras independientes, una por vez.
- El comportamiento individual de cada cliente: se usa una regla simple de
  "ir siempre a la parada pendiente más cercana". La ruta óptima global (tipo
  problema del viajante) no se calcula, porque no representa lo que hace una
  persona.
- La decoración o el aspecto comercial de la tienda.

## Limitaciones declaradas

- **Geometría aproximada:** el plano se armó a partir de un croquis a mano que
  no está a escala. Las medidas y la posición de los estantes deben confirmarse
  con cinta métrica antes de usar los números como resultado del local.
- **Asignación de categorías de prueba:** los archivos `data/asignacion_*.json`
  son propuestas (**DATOS DE PRUEBA**), no la distribución real levantada en el
  local.
- **Canastas de prueba:** mientras no se obtengan las ventas reales, el archivo
  de canastas es un ejemplo y está marcado como tal.
- **Regla de pago:** el cliente paga en el nodo de pago más cercano de cualquier
  caja. En el plano actual eso hace que `P1` nunca se elija, porque `P1W` y `P2`
  siempre quedan más cerca de la última parada. Se deja como supuesto explícito.
- **Velocidad y tiempo por categoría:** 1.0 m/s y 12 s son supuestos hasta
  medirlos con cronómetro.
- **Un cliente a la vez:** el modelo no representa filas, congestión ni la
  interacción entre varias personas dentro del local.

[PENDIENTE: confirmar la lista definitiva de categorías que se van a modelar
(máximo 10), medir el local y levantar la ubicación real de cada categoría.]
