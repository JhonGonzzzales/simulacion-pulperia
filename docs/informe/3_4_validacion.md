# 3.4. Verificación y validación del modelo

## Verificación interna

La verificación comprueba que el programa haga lo que se diseñó. Se ejecutan
**37 pruebas automáticas** con `node --test`. Incluyen:

- los dos casos obligatorios del plano: `ENT → L3 = 3.50 m` y
  `ENT → B1 = 4.50 m`;
- la ida y vuelta con la misma distancia;
- el pago en el nodo más cercano;
- una canasta vacía y una categoría repetida;
- un estante con varias categorías y una categoría en varios estantes;
- los tres archivos de distribución con las 11 categorías reales.

También se comprueba que `npm run build` compile el proyecto para producción.

## Validación externa

La validación compara el modelo con el local. **Todavía no está hecha**: faltan
10 a 15 recorridos observados. El procedimiento previsto es:

1. Medir la distancia y el tiempo de una compra real con cinta y cronómetro.
2. Registrar la canasta de esa compra (categorías que llevó).
3. Simular la misma canasta con el modelo.
4. Calcular el error porcentual entre la distancia simulada y la observada.

| Recorrido | Distancia observada (m) | Distancia simulada (m) | Error (%) |
|---|---:|---:|---:|
| 1 | [PENDIENTE] | [PENDIENTE] | [PENDIENTE] |
| 2 | [PENDIENTE] | [PENDIENTE] | [PENDIENTE] |
| 3 | [PENDIENTE] | [PENDIENTE] | [PENDIENTE] |
| … | [PENDIENTE] | [PENDIENTE] | [PENDIENTE] |
| 10 a 15 | [PENDIENTE] | [PENDIENTE] | [PENDIENTE] |

Mientras no exista esta comparación, los resultados deben presentarse como
resultados del simulador, no como una medición del local. La verificación
interna sí está completa y es la que sostiene la confiabilidad del cálculo.

[PENDIENTE: completar la tabla con los recorridos observados y calcular el error
porcentual promedio.]
