# Pendientes del informe

Lista de trabajo para el autor del proyecto. **No es una sección del informe**:
es un recordatorio de lo que falta medir o confirmar.

## Datos que debo medir o confirmar en el local

| # | Dato | Para qué sección | Estado |
|---|---|---|---|
| 1 | Largo y ancho del local (metros) | 2.1, 1.3, 3.3 | Falta: hoy hay un croquis aproximado de 6 × 12 m |
| 2 | Ubicación exacta de la puerta y de las cajas | 2.1, 3.3 | Falta: el plano es aproximado |
| 3 | Lista definitiva de categorías (máximo 10) | 1.3, 3.1 | Falta: el modelo usa 8 propuestas |
| 4 | Posición actual de cada categoría (croquis) | 3.1, 3.3 | Falta: hoy hay tres asignaciones de prueba |
| 5 | Ventas reales (categorías por venta) | 3.1, 4 | Falta: hoy hay 45 ventas de prueba |
| 6 | Ventas por día y clientes por hora | 1.1, 2.1 | Falta |
| 7 | Velocidad de caminata medida con cronómetro | 3.3 | Falta: hoy es supuesto (1.0 m/s) |
| 8 | Tiempo de tomar un producto (cronómetro) | 3.3 | Falta: hoy es supuesto (12 s) |
| 9 | 10 a 15 recorridos reales medidos | 3.4 | Falta |
| 10 | Observación de filas y de la caja usada | 2.3, 4 | Falta: hoy se paga en el nodo más cercano |
| 11 | Fotografías del local | Anexos | Falta |
| 12 | Diagrama de flujo definitivo | 2.2 | Hay un esquema de texto actualizado al grafo |

## Secciones que todavía no se escriben

| Sección | Por qué falta |
|---|---|
| 3.4 Verificación y validación | Se escribe con los recorridos reales y la comparación contra el simulador |
| 5. Conclusiones y recomendaciones | Al final, con base en la sección 4 y en los datos reales |

## Secciones ya escritas

| Sección | Archivo | Observación |
|---|---|---|
| 1.1 | `1_1_problema.md` | |
| 1.2 | `1_2_objetivos.md` | |
| 1.3 | `1_3_alcance.md` | Actualizada al plano, el grafo y Dijkstra |
| 2.1 | `2_1_contexto.md` | |
| 2.2 | `2_2_proceso.md` | Diagrama de texto actualizado; falta la imagen definitiva |
| 2.3 | `2_3_problemas.md` | |
| 3.1 | `3_1_datos.md` | Actualizada a plano + asignaciones; datos reales pendientes |
| 3.2 | `3_2_herramientas.md` | **Reemplaza la versión SimPy del Word** |
| 3.3 | `3_3_modelo.md` | Reescrita con nodos, Dijkstra, asignación y tres distancias |
| 4 | `4_resultados.md` | **Borrador con resultados del simulador usando DATOS DE PRUEBA**; falta reemplazar por datos reales |

## Regla que se está siguiendo

No se escribe ninguna sección con datos inventados. Donde falta un dato queda un
marcador `[PENDIENTE: ...]` y se anota en esta tabla.

## Actualización al modelo de grafo (hecha en la etapa 12)

Las secciones 1.3, 2.2, 3.1 y 3.3 y `docs/defensa.md` ya describen el modelo
actual: plano 6 × 12, estantes con nodo de parada, grafo de pasillos, Dijkstra,
asignación de categorías y distancias de compra, salida y total. Ya no hablan de
8 zonas, distancia Manhattan ni ausencia de pathfinding.

La sección 4 quedó como borrador con los resultados de la corrida de prueba. No
se debe entregar como resultado del local hasta reemplazar el plano, la
asignación y las canastas por los datos reales.
