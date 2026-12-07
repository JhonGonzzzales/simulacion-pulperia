# 3.1. Recolección de datos

El modelo necesita cinco grupos de datos: la geometría del local (plano), la
distribución de categorías en los estantes, las canastas de compra, la velocidad
de caminata y el tiempo de tomar un producto.

## Variables y fuentes

| Variable | Fuente | Estado actual |
|---|---|---|
| Ancho y largo del local | Medición con cinta métrica | **Aproximado:** 6 m × 12 m desde un croquis a mano |
| Nodos y pasillos del local | Croquis del local pasado a un plano | **Aproximado:** `data/plano_asis.json` |
| Estantes, islas, muro y cajas | Croquis del local | **Aproximado:** 17 estantes y 2 cajas |
| Entrada y salida | Croquis del local | **Aproximado:** nodo `ENT` |
| Lista de categorías | Catálogo de productos del negocio | **Real:** 11 categorías (los conteos son productos, no ventas) |
| Distribución actual de categorías | Levantamiento del autor en el local | **Real:** `data/asignacion_asis.json` (diciembre de 2026) |
| Canastas de compra (categorías por venta) | Sistema de ventas de la pulpería | **Datos de prueba:** 45 ventas generadas con las 11 categorías reales |
| Velocidad de caminata | Cronómetro sobre una distancia conocida | **Supuesto:** 1.0 m/s |
| Tiempo de tomar un producto | Cronómetro durante la atención | **Supuesto:** 12 s por categoría |
| Recorridos reales para validar | Observación directa de 10 a 15 compras | Pendiente |

El croquis usado para armar el plano está en `docs/evidencias/plano_asis.png`.
El archivo `data/plano_asis.json` empieza con una nota que aclara que las medidas
son aproximadas y que deben corregirse con una medición real.

## Categorías del modelo

Se usan las **11 categorías reales** del negocio:

| Categoría (`id`) | Nombre para mostrar |
|---|---|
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

Los números de productos que entregó el negocio (Abarrotes 214, Cuidado
personal 99, Bebidas 67, etc.) **no se usan como frecuencia de compra**: son
cantidades de productos del catálogo, no ventas. Sirven para confirmar que las
categorías existen y que Abarrotes es la que más espacio ocupa.

## Formato del plano

El plano tiene cuatro partes:

| Parte | Contenido |
|---|---|
| `dimensiones_m` | Ancho y largo del local (6 × 12 m) |
| `nodos` | Puntos del pasillo con su coordenada `[x, y]` en metros |
| `caminos` | Polilíneas: cada lista une nodos consecutivos del pasillo |
| `estantes`, `cajas`, `muro_central`, `entrada` | Geometría de los muebles y puntos de parada/pago |

Cada estante tiene un `nodo_parada`, que es el nodo del pasillo donde se detiene
el cliente. La simulación usa ese nodo, no el centro del mueble.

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
- Un estante puede tener **varias categorías** (L2, T2, R3, R4…).
- Una categoría puede estar en **varios estantes** (Abarrotes ocupa 10).
- El programa rechaza estantes inexistentes, listas vacías y categorías
  repetidas dentro del mismo estante.
- Los estantes que no aparecen se dibujan como `(libre)`.

Los tres archivos actuales son:

| Archivo | Escenario | Estado |
|---|---|---|
| `data/asignacion_asis.json` | Distribución actual levantada en el local | **Real** |
| `data/asignacion_tobe_a.json` | Alternativa A: categorías más frecuentes cerca de la entrada | **Datos de prueba** |
| `data/asignacion_tobe_b.json` | Alternativa B: categorías que se compran juntas, próximas | **Datos de prueba** |

## Distribución AS-IS levantada

El levantamiento del autor en el local dio esta distribución:

| Estante | Contenido real | Categorías del modelo |
|---|---|---|
| T1 | refrescos, jugos | bebidas |
| T2 | carnes frías y/o lácteos, congelados | lacteos, congelados |
| T3 | abarrotes, mascotas | abarrotes, mascotas |
| L1 | avena, gelatina, enlatados | abarrotes |
| I1A / I1B | abarrotes | abarrotes |
| R1 / R2 | fideos, azúcar, harina | abarrotes |
| I2 | refrescos, mayonesas | bebidas, abarrotes |
| I3 | cocoa, chocolate en polvo, bolsas | abarrotes |
| L2 | bebidas alcohólicas, cigarros, snacks, chizitos | bebidas, cigarrillos, snacks |
| I4 | dulces, caramelos, cereales | golosinas, abarrotes |
| I5 | café, esponja, cajas de té, mate | abarrotes, limpieza |
| R3 | detergente, papel higiénico | limpieza, cuidado_personal |
| R4 | limpieza, toallas, champú, desodorante, jabón | limpieza, cuidado_personal |
| L3 | snacks, pipocas, galletas | snacks, golosinas |
| B1 | electrodomésticos, artículos de cocina | hogar |

Quedan dos dudas menores: si “carnes frías y/o lácteos” incluye los congelados
en T2 y si los 2 productos de mascotas están exactamente en T3. Se registran en
`docs/informe/_pendientes.md`.

## Formato de las canastas

El sistema de ventas entrega el detalle de cada venta. Para el modelo se usa una
fila por categoría:

```
venta_id,categoria
1,abarrotes
1,bebidas
2,lacteos
```

Al leerlo, el programa agrupa por `venta_id` y obtiene la canasta de cada
compra: la venta 1 compró abarrotes y bebidas. Este formato permite cargar ventas
reales sin transformar los datos a mano.

## Tratamiento de los datos faltantes

Mientras un dato no esté medido, se usa un valor supuesto y se declara:

- En el plano, la nota inicial aclara que la geometría es aproximada.
- La distribución AS-IS es real; las dos TO-BE llevan la advertencia
  `DATOS DE PRUEBA`.
- El archivo de canastas lleva la advertencia `DATOS DE PRUEBA`.
- En el código, los supuestos de tiempo están marcados con `SUPUESTO` en
  `src/sim/config.js`.
- En `docs/decisiones.md` hay una tabla con cada supuesto y el archivo donde se
  cambia.

Cuando se obtenga el dato real, se reemplaza el valor y se vuelve a correr el
simulador. **El código de la simulación no cambia**, porque todos los datos
entran por archivos o por parámetros.

[PENDIENTE: completar la tabla con las ventas reales, la velocidad y el tiempo
medidos, e indicar la fecha y la persona que hizo cada medición.]
