# 3.1. Recolección de datos

El modelo necesita cinco grupos de datos: la geometría del local (plano), la
distribución de categorías en los estantes, las canastas de compra, la velocidad
de caminata y el tiempo de tomar un producto.

## Variables y fuentes

| Variable | Fuente | Estado actual |
|---|---|---|
| Ancho y largo del local | Croquis actualizado del local | **Aproximado:** 6 m × 13,1 m en forma de L; el largo es la escala que resulta de fijar el ancho en 6 m |
| Nodos y pasillos del local | Croquis del local pasado a un plano | **Aproximado:** `data/plano_asis.json` (45 nodos y 28 polilíneas) |
| Estantes, islas, muro y cajas | Croquis actualizado del local | **Aproximado:** 26 estantes, 2 cajas, 1 muro y casilleros |
| Entrada y salida | Croquis del local | **Aproximado:** nodo `ENT` en el centro del vestíbulo |
| Lista de categorías | Catálogo de productos del negocio | **Real:** 11 rubros comerciales (los conteos son productos, no ventas) |
| Distribución actual de categorías | Levantamiento del autor en el local | **Real** en los 26 estantes (incluidos L1, L2, L4, L5 y R5) |
| Rotación de productos en 30 días | Reporte de ventas del negocio (2026-11-13 a 2026-12-12) | **Real:** 378 productos, 6.176 unidades y Bs 43.502,30 |
| Canastas de compra (categorías por venta) | Reporte de ventas por ticket del 1 al 14 de diciembre de 2026 | **Real:** 219 tickets; cada fecha-hora es una venta y las filas repetidas del cliente se agrupan en una canasta; 1,40 categorías por ticket en promedio |
| Velocidad de caminata | Valor indicado por el autor | **Real aproximado:** 1,0 m/s |
| Tiempo de tomar un producto | Valor indicado por el autor | **Real aproximado:** 12 s por categoría (acepta 12 a 15 s) |
| Recorridos reales para validar | Observación directa de 10 a 15 compras | Pendiente |

El croquis usado para armar el plano está en `plano_asis.png` (raíz del
repositorio) y la figura del informe en `docs/evidencias/etapa13_plano_asis.png`.
El archivo `data/plano_asis.json` empieza con una nota que aclara que las medidas
son aproximadas y se toman como reales aproximados por indicación del autor.

## Categorías del modelo

Se usan las **11 categorías comerciales** del negocio. Para el recorrido se
separa además el **pan casero** como categoría `pan`, porque tiene su propio
punto de venta en la entrada:

| Categoría (`id`) | Nombre para mostrar |
|---|---|
| `pan` | Pan casero |
| `abarrotes` | Abarrotes |
| `bebidas` | Bebidas |
| `lacteos` | Lácteos y helados |
| `congelados` | Congelados |
| `golosinas` | Golosinas y galletas |
| `snacks` | Snacks |
| `cuidado_personal` | Cuidado personal |
| `limpieza` | Limpieza del hogar |
| `hogar` | Hogar y varios |
| `cigarrillos` | Cigarrillos |
| `mascotas` | Mascotas |

El pan casero **sigue siendo abarrotes en la contabilidad**. Se separa solo en el
modelo porque, si se dejara dentro de abarrotes, el cliente iría siempre al
estante del pan por ser el más cercano y el resto de los abarrotes nunca se
visitaría. La separación se declara como una decisión de modelado, no como un
rubro nuevo del negocio.

Los números de productos que entregó el negocio (Abarrotes 214, Cuidado
personal 99, Bebidas 67, etc.) **no se usan como frecuencia de compra**: son
cantidades de productos del catálogo, no ventas.

## Rotación real de 30 días

El reporte de ventas se cruzó con el inventario para asignar cada producto a una
categoría. Los 378 productos quedaron mapeados (0 sin categoría). El detalle está
en `data/productos_categoria.csv` y el resumen en
`docs/rotacion_categoria.csv`.

| Categoría | Unidades | % unidades | Vendido (Bs) | % monto |
|---|---:|---:|---:|---:|
| Abarrotes (incluye pan casero) | 5.072 | 82,12% | 24.965,70 | 57,39% |
| Bebidas | 357 | 5,78% | 4.747,60 | 10,91% |
| Congelados (incluye helados) | 234 | 3,79% | 2.671,00 | 6,14% |
| Cuidado personal | 179 | 2,90% | 3.635,00 | 8,36% |
| Golosinas y galletas | 134 | 2,17% | 2.697,70 | 6,20% |
| Limpieza del hogar | 129 | 2,09% | 3.099,20 | 7,12% |
| Lácteos | 29 | 0,47% | 737,00 | 1,69% |
| Snacks | 24 | 0,39% | 249,00 | 0,57% |
| Hogar y varios | 14 | 0,23% | 539,80 | 1,24% |
| Mascotas | 2 | 0,03% | 113,30 | 0,26% |
| Cigarrillos | 2 | 0,03% | 47,00 | 0,11% |
| **Total** | **6.176** | **100%** | **43.502,30** | **100%** |

Los helados del rubro “Lácteos y helados” se cuentan como congelados porque en
el local están en el congelador. El **pan casero sigue siendo abarrotes** en la
contabilidad; para el recorrido se separa como `pan` (4.175 unidades y Bs 3.340)
y deja `abarrotes` con 897 unidades y Bs 21.625,70. Esa separación no altera el
total.

## Formato del plano

El plano tiene cinco partes:

| Parte | Contenido |
|---|---|
| `dimensiones_m` | Ancho y largo del local (6 × 13,1 m) |
| `contorno_m` | Polígono del piso transitable (forma de L) |
| `nodos` | Puntos del pasillo con su coordenada `[x, y]` en metros |
| `caminos` | Polilíneas: cada lista une nodos consecutivos del pasillo |
| `estantes`, `cajas`, `muro_central`, `obstaculos`, `entrada` | Geometría de los muebles y puntos de parada/pago |

Cada estante tiene un `nodo_parada`, que es el nodo del pasillo donde se detiene
el cliente. La simulación usa ese nodo, no el centro del mueble. Los casilleros
del personal se guardan como obstáculo: ocupan piso, pero no venden productos.

## Formato de la distribución de categorías

La geometría no cambia entre escenarios. Lo que cambia es qué categorías ocupa
cada estante, y eso se guarda en archivos separados. El formato es **estante →
lista de categorías**:

```json
{
  "escenario": "AS-IS: distribución real",
  "estantes": {
    "L2": ["bebidas", "cigarrillos", "snacks"],
    "T2": ["lacteos", "congelados"],
    "R3": ["limpieza", "cuidado_personal"]
  }
}
```

- La clave es el `id` de un estante del plano y el valor es la lista de
  categorías que tiene ese estante.
- Un estante puede tener **varias categorías** (L5, I4, T2, R3, R4…).
- Una categoría puede estar en **varios estantes** (Abarrotes ocupa 11).
- El programa rechaza estantes inexistentes, listas vacías y categorías
  repetidas dentro del mismo estante.
- Los estantes que no aparecen se dibujan como `(libre)`.

Los tres archivos actuales son:

| Archivo | Escenario | Estado |
|---|---|---|
| `data/asignacion_asis.json` | Distribución actual levantada en el local | **Real** en los estantes confirmados |
| `data/asignacion_tobe_a.json` | Alternativa A: categorías de mayor rotación cerca de la entrada | **Datos de prueba** |
| `data/asignacion_tobe_b.json` | Alternativa B: categorías que se compran juntas, próximas | **Datos de prueba** |

## Distribución AS-IS levantada

El plano nuevo conserva los IDs del levantamiento anterior en la mayoría de los
estantes. La distribución queda así:

| Estante | Contenido real | Categorías del modelo |
|---|---|---|
| T1 | refrescos, jugos | bebidas |
| T2 | refri pequeño: lácteos y congelados | lacteos, congelados |
| T3 | abarrotes | abarrotes |
| L1 | abarrotes: cereales en caja o bolsa | abarrotes |
| L2 | enlatados, sopas, cremas, bebidas en sachet o polvo | abarrotes |
| L3 | snacks, pipocas, galletas | snacks, golosinas |
| L4 | snacks | snacks |
| L5 | bebidas, cigarros | bebidas, cigarrillos |
| R1 | abarrotes y productos de mascotas | abarrotes, mascotas |
| R2 | fideos, azúcar, harina | abarrotes |
| R3 | detergente, papel higiénico | limpieza, cuidado_personal |
| R4 | limpieza, toallas, champú, desodorante, jabón | limpieza, cuidado_personal |
| I1A / I1B | abarrotes | abarrotes |
| I2 | refrescos, mayonesas | bebidas, abarrotes |
| I3 | cocoa, chocolate en polvo, bolsas | abarrotes |
| I4 | dulces, caramelos, cereales | golosinas, abarrotes |
| I5A | café, cajas de té, mate (mitad de la antigua I5) | abarrotes |
| I5B | esponja, limpieza (mitad de la antigua I5) | limpieza |
| CARNES | carnes congeladas | congelados |
| ELECTRO | electrodomésticos, artículos de cocina | hogar |
| SNACKS | snacks | snacks |
| GALLETAS | galletas | golosinas |
| HELADOS | helados | congelados |
| PAN | pan casero (bolsas de 5 o 10 panes o múltiplos) | pan |
| R5 | productos de cuidado personal | cuidado_personal |

Las bebidas en sachet o polvo de L2 se cuentan como `abarrotes`, porque la
categoría `bebidas` del modelo agrupa líquidas embotelladas. El pan casero se
vende en bolsas de 5 o 10 panes (o múltiplos); el reporte registra 4.175
unidades, pero el modelo solo cuenta la categoría `pan`, no la cantidad. T2 es
un refri pequeño con lácteos y congelados, y los productos de mascotas están en
R1. No quedan dudas de contenido de estantes.

## Formato de las canastas

El sistema de ventas idealmente entrega el detalle de cada venta. Para el modelo
se usa una fila por categoría:

```
venta_id,categoria
1,abarrotes
1,bebidas
2,lacteos
```

Al leerlo, el programa agrupa por `venta_id` y obtiene la canasta de cada
compra: la venta 1 compró abarrotes y bebidas. Este formato permite cargar ventas
reales sin transformar los datos a mano.

Las 219 canastas actuales salen del **reporte real de ventas por ticket** del 1
al 14 de diciembre de 2026 (`reportes_2026-12-01_a_2026-12-14.csv`). Cada
fecha-hora distinta es una venta y las filas repetidas de un mismo cliente en esa
venta se agrupan en una sola canasta; no se guardan nombres de clientes. Se usó
la categoría del modelo de cada producto (`data/productos_categoria.csv`). El
script `analisis/canastas_ventas.py` genera `data/canastas.csv`.

Resultado: 219 tickets, 306 filas de categorías, 1,40 categorías por ticket en
promedio y 85,8% de tickets de una sola categoría (140 son solo pan). Las
canastas calibradas anteriores (45 canastas, 1,91 categorías por compra) quedaron
reemplazadas.

## Tratamiento de los datos faltantes

Los valores aproximados se toman como reales o reales aproximados por
indicación del autor y se declaran:

- En el plano, la nota inicial aclara que la geometría es real aproximada
  (6 × 13,1 m en L); el techo de plástico se aproxima a 1,60 × 1,40 m.
- La distribución AS-IS es real en los 26 estantes. Las dos TO-BE son propuestas.
- Las canastas son las 219 ventas reales por ticket del 1 al 14 de diciembre de
  2026; `data/canastas.csv` declara el origen y el script que las genera.
- La velocidad (1,0 m/s) y el tiempo por categoría (12 s, dentro del rango de
  12 a 15 s aceptado) se toman como reales aproximados y están en
  `src/sim/config.js`.
- En `docs/decisiones.md` hay una tabla con cada valor y el archivo donde se
  cambia.

Cuando se obtenga un dato más preciso, se reemplaza el valor y se vuelve a correr
el simulador. **El código de la simulación no cambia**, porque todos los datos
entran por archivos o por parámetros.

[PENDIENTE: validar el modelo con 10 a 15 recorridos observados.]
