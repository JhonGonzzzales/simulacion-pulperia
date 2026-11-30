# 1.3. Alcance del proyecto

## Qué incluye el modelo

- El local se representa como una cuadrícula en metros, vista desde arriba.
- Se modelan **zonas de categorías** (por ejemplo bebidas, snacks, lácteos,
  abarrotes, limpieza), no productos individuales. Cada zona tiene un punto de
  parada donde se detiene el cliente.
- El recorrido de un cliente es: entrada, las categorías de su canasta
  visitadas de la más cercana a la más lejana, caja y salida.
- La distancia se mide en línea recta por pasillos (distancia Manhattan), sin
  algoritmos de búsqueda de camino.
- El tiempo se calcula como distancia recorrida dividida por la velocidad de
  caminata, más un tiempo fijo por cada categoría visitada.
- La aleatoriedad proviene de las canastas de compra reales y de un generador
  con semilla, para que los resultados se puedan repetir.
- Se comparan una distribución actual (AS-IS) y dos o tres alternativas (TO-BE).

## Qué queda fuera

- La espera en caja y la formación de filas: en este local casi no hay filas, y
  el problema identificado es el recorrido.
- El tiempo de pago, el cobro y el manejo de dinero.
- La gestión de inventario, compras a proveedores y precios.
- El comportamiento individual de cada cliente (se usa una regla simple de
  "ir siempre a lo más cercano").
- La decoración o el aspecto comercial de la tienda.

## Limitaciones declaradas

- **Sin pathfinding:** el modelo no esquiva estantes; supone que el cliente
  puede caminar en línea recta por los pasillos. Con pocas zonas y pasillos
  amplios, el orden de visita pesa más que esquivar un estante.
- **Datos de entrada sujetos a verificación:** las medidas del local y la
  ubicación de las categorías son supuestos hasta que se midan en el local.
- **Canastas de prueba:** mientras no se obtengan las ventas reales, el archivo
  de canastas es un ejemplo y está marcado como tal.

[PENDIENTE: confirmar la lista definitiva de categorías que se van a modelar
(máximo 10) y el tamaño real del local.]
