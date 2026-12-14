# 3.4. Verificación y validación del modelo

## Verificación interna

La verificación comprueba que el programa haga lo que se diseñó. Se ejecutan
**54 pruebas automáticas** con `node --test`. Incluyen:

- los dos casos calculados a mano para el plano nuevo: `ENT → L3 = 9,70 m` y
  `ENT → PAN = 1,43 m`;
- la validación geométrica de `tests/geometria.test.js`: ningún pasillo cruza
  estantes, cajas, el muro ni los casilleros; cada parada tiene holgura; los
  nodos están dentro del piso; los muebles no se superponen;
- la ida y vuelta con la misma distancia;
- el pago en el nodo más cercano;
- una canasta vacía y una categoría repetida;
- un estante con varias categorías y una categoría en varios estantes;
- los tres archivos de distribución con las 11 categorías comerciales más `pan`;
- las reglas físicas del editor (frío, mueble exclusivo de frío y techo de
  plástico) y los números de las canastas de ejemplo del modo simple.

También se comprueba que `npm run build` compile el proyecto para producción.

## Validación externa

La validación externa compara el modelo con el local. El procedimiento es:

1. Medir la distancia y el tiempo de una compra real con cinta y cronómetro.
2. Registrar la canasta de esa compra (categorías que llevó).
3. Simular la misma canasta con el modelo.
4. Calcular el error porcentual entre la distancia simulada y la observada.

### Prueba del procedimiento con datos simulados

> **DATOS SIMULADOS.** La tabla siguiente **no es una medición del local**. Las
> distancias y los tiempos "observados" se generaron desde la propia simulación
> con un ruido fijo, solo para probar el procedimiento y el formato de la tabla.
> No deben presentarse como validación real ni usarse para afirmar que el modelo
> coincide con el local.
>
> Los datos se generan con `npm run validacion-simulada` y quedan en
> `docs/validacion_simulada.csv`.

| Recorrido | Distancia simulada (m) | Distancia observada simulada (m) | Error (%) |
|---:|---:|---:|---:|
| 1 | 21,25 | 21,89 | −2,91 |
| 2 | 21,94 | 21,28 | 3,09 |
| 3 | 34,18 | 35,89 | −4,76 |
| 4 | 16,46 | 16,30 | 1,01 |
| 5 | 20,80 | 21,22 | −1,96 |
| 6 | 20,12 | 19,32 | 4,17 |
| 7 | 20,80 | 21,63 | −3,85 |
| 8 | 20,80 | 21,01 | −0,99 |
| 9 | 20,81 | 20,39 | 2,04 |
| 10 | 20,80 | 22,05 | −5,66 |
| 11 | 22,12 | 22,12 | 0,00 |
| 12 | 20,80 | 21,22 | −1,96 |

El error absoluto promedio de esta prueba artificial es **2,70%**, pero ese
número no dice nada sobre la exactitud del modelo: se construyó a partir de él.
Sirve únicamente para comprobar que el cálculo del error y la tabla funcionan.

### Validación real pendiente

La validación real **todavía no está hecha**: faltan 10 a 15 recorridos
observados. La plantilla para registrarlos está en
`docs/recorridos_observados.csv`. La tabla definitiva se completará con las
mediciones de cinta y cronómetro. Mientras no exista esa comparación, los
resultados deben presentarse como resultados del simulador, no como una medición
del local. La verificación interna sí está completa y es la que sostiene la
confiabilidad del cálculo.

[PENDIENTE: reemplazar la tabla simulada por los recorridos observados y
calcular el error porcentual promedio real.]
