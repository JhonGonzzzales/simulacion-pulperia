# 1.3. Alcance del proyecto

## Qué incluye el modelo

- El local se representa con un **plano en metros, visto desde arriba**, de
  **6 m de ancho × 13,1 m de largo** y forma de **L**. El plano está en
  `data/plano_asis.json` y describe la geometría: nodos, pasillos, 26 estantes,
  muro central, casilleros y cajas.
- Se modelan **11 categorías comerciales de productos** (abarrotes, bebidas,
  lácteos y helados, congelados, golosinas y galletas, snacks, cuidado personal,
  limpieza del hogar, hogar y varios, cigarrillos y mascotas), no productos
  individuales. El **pan casero** se separa como categoría de recorrido porque
  tiene su propio punto de venta en la entrada; en la contabilidad sigue siendo
  abarrotes.
- La distribución se guarda como **estante → lista de categorías**. Un estante
  puede tener varias categorías y una categoría puede ocupar varios estantes,
  como en el local real. Cada estante tiene un **nodo de parada** en el pasillo.
- El cliente se mueve **solo por los pasillos**, de nodo en nodo. La distancia
  entre dos nodos es el **camino más corto del grafo (algoritmo de Dijkstra)**,
  no una línea recta que pueda cruzar un mueble.
- El recorrido de una compra es: entrada → estante más cercano con alguna
  categoría pendiente (se cubren todas las categorías pendientes de ese
  estante) → nodo de pago más cercano → entrada.
- La distancia se separa en **compra** (entrada hasta el pago), **salida** (pago
  hasta la entrada) y **total** (compra + salida).
- El tiempo se calcula como la distancia total dividida por la velocidad de
  caminata, más un tiempo fijo por cada categoría cubierta.
- La aleatoriedad proviene de las canastas de compra y de un generador con
  semilla, para que los resultados se puedan repetir.
- Se comparan la distribución actual (**AS-IS**, levantada en el local) y dos
  alternativas (**TO-BE A** y **TO-BE B**). El local y las canastas son los
  mismos en los tres casos; solo cambia el archivo de distribución.

## Qué queda fuera

- La espera en caja y la formación de filas: en este local casi no hay filas y
  el problema identificado es el recorrido.
- El tiempo de pago, el cobro y el manejo de dinero.
- La gestión de inventario, las compras a proveedores y los precios.
- La congestión entre clientes: se simulan compras independientes, una por vez.
- El comportamiento individual de cada cliente: se usa una regla simple de
  "ir siempre al estante pendiente más cercano". La ruta óptima global (tipo
  problema del viajante) no se calcula, porque no representa lo que hace una
  persona.
- La diferencia entre productos dentro de una misma categoría. Si Abarrotes está
  en 10 estantes, el cliente va al más cercano y no recorre los demás.
- La decoración o el aspecto comercial de la tienda.

## Limitaciones declaradas

- **Geometría aproximada:** el plano se armó a partir del croquis actualizado,
  que tampoco está medido con cinta. El largo de 13,1 m es la escala que resulta
  de fijar el ancho en 6 m. Las medidas y la posición de los estantes deben
  confirmarse antes de usar los números como resultado del local.
- **Distribución AS-IS real, pero incompleta:** el levantamiento confirmó 23 de
  los 26 estantes. L4, L5 y R5 están en el plano pero no tienen categoría
  asignada; no se les inventa contenido. Queda confirmar si T2 incluye los
  congelados y si los 2 productos de mascotas están exactamente en T3.
- **TO-BE de prueba:** las alternativas A y B son propuestas (**DATOS DE
  PRUEBA**). A usa la rotación real de 30 días; B usa afinidades supuestas porque
  no hay ventas por ticket.
- **Canastas calibradas, no reales:** no hay detalle por ticket, así que las 45
  canastas se generaron con la rotación real y están marcadas como **SUPUESTO**.
  No se sabe qué categorías se compraron juntas.
- **Regla de pago:** el cliente paga en el nodo de pago más cercano de cualquier
  caja. En el plano actual `P2` se usa poco porque el pasillo derecho está
  bloqueado por la caja C2; `P1` y `P1W` concentran la mayoría de los pagos. Se
  deja como supuesto explícito.
- **Velocidad y tiempo por categoría:** 1.0 m/s y 12 s son supuestos hasta
  medirlos con cronómetro.
- **Un cliente a la vez:** el modelo no representa filas, congestión ni la
  interacción entre varias personas dentro del local.

[PENDIENTE: medir el local con cinta métrica, completar L4/L5/R5, cargar las
ventas por ticket y validar el modelo con 10 a 15 recorridos observados.]
