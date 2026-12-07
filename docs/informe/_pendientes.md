# Pendientes del informe

Lista de trabajo para el autor del proyecto. **No es una sección del informe**:
es un recordatorio de lo que falta medir o confirmar.

## Datos que debo medir o confirmar en el local

| # | Dato | Para qué sección | Estado |
|---|---|---|---|
| 1 | Largo y ancho del local (metros) | 2.1, 1.3 | Falta |
| 2 | Ubicación exacta de la puerta y de la caja | 2.1, 3.3 | Falta |
| 3 | Lista definitiva de categorías (máximo 10) | 1.3, 3.1 | Falta |
| 4 | Posición actual de cada categoría (croquis) | 3.1, 3.3 | Falta |
| 5 | Ventas reales (categorías por venta) | 3.1 | Falta: hoy hay datos de prueba |
| 6 | Ventas por día y clientes por hora | 1.1, 2.1 | Falta |
| 7 | Velocidad de caminata medida con cronómetro | 3.3 | Falta: hoy es supuesto (1.0 m/s) |
| 8 | Tiempo de tomar un producto (cronómetro) | 3.3 | Falta: hoy es supuesto (12 s) |
| 9 | 10 a 15 recorridos reales medidos | 3.4 | Falta |
| 10 | Observación de filas en caja | 2.3 | Falta |
| 11 | Fotografías del local | Anexos | Falta |
| 12 | Diagrama de flujo definitivo | 2.2 | Hay un esquema de texto |

## Secciones que todavía no se escriben

| Sección | Por qué falta |
|---|---|
| 3.4 Verificación y validación | Se escribe con los resultados de las pruebas y de la validación en campo |
| 4. Resultados y propuesta | Solo con resultados reales del simulador (etapas 6 y 7) |
| 5. Conclusiones y recomendaciones | Al final, con base en la sección 4 |

## Secciones ya escritas

| Sección | Archivo | Observación |
|---|---|---|
| 1.1 | `1_1_problema.md` | |
| 1.2 | `1_2_objetivos.md` | |
| 1.3 | `1_3_alcance.md` | |
| 2.1 | `2_1_contexto.md` | |
| 2.2 | `2_2_proceso.md` | El diagrama de flujo es un esquema de texto |
| 2.3 | `2_3_problemas.md` | |
| 3.1 | `3_1_datos.md` | Datos reales pendientes |
| 3.2 | `3_2_herramientas.md` | **Reemplaza la versión SimPy del Word** |
| 3.3 | `3_3_modelo.md` | |

## Regla que se está siguiendo

No se escribe ninguna sección con datos inventados. Donde falta un dato queda un
marcador `[PENDIENTE: ...]` y se anota en esta tabla.

## Actualización al modelo de grafo (pendiente, etapa 11)

El modelo cambió en las etapas 8 a 10: ya no usa 8 zonas ni distancia Manhattan.
Antes de entregar hay que reescribir estas partes, que hoy describen el modelo
viejo:

| Archivo | Qué corregir |
|---|---|
| `1_3_alcance.md` | Zonas → estantes del plano 6 × 12; Manhattan/sin pathfinding → grafo y Dijkstra; límites nuevos (cajas sin filas, geometría de croquis). |
| `3_1_datos.md` | Fuente de la geometría (croquis `plano_asis.png`) y de las asignaciones (propuestas de prueba). |
| `3_3_modelo.md` | Reescribir con nodos, caminos, Dijkstra, asignación y las tres distancias; actualizar variables y archivos. |
| `2_2_proceso.md` | Revisar el diagrama: "recorrer zonas" → "recorrer paradas del grafo". |
| `docs/defensa.md` | Reemplazar las respuestas sobre Manhattan, zonas y falta de pathfinding por el grafo y Dijkstra. |
