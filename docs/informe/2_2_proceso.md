# 2.2. Descripción del proceso actual y diagrama de flujo

## Proceso de compra actual

El proceso que sigue un cliente desde que entra hasta que sale se puede
describir en cinco pasos:

1. **Ingreso.** El cliente entra por la puerta, que está sobre la pared frontal
   del local.
2. **Búsqueda y selección.** Se desplaza entre los estantes y pide o toma los
   productos que necesita. No sigue un orden establecido: va según lo que
   recuerda o ve.
3. **Caja.** Se acerca al mostrador con los productos.
4. **Pago.** El encargado cobra y entrega los productos.
5. **Salida.** El cliente se retira por la misma puerta.

## Cómo se representa en el modelo

El modelo conserva la estructura del proceso, pero simplifica los pasos 2 y 4:

- El paso 2 se representa como una secuencia de visitas a los **estantes que
  tienen las categorías** de la canasta. El cliente se mueve por el grafo de
  pasillos y elige, en cada paso, el estante más cercano que tenga al menos una
  categoría pendiente (camino más corto con Dijkstra). Al llegar, cubre todas
  las categorías pendientes de ese estante.
- El paso 4 (el pago) no se modela como demora, porque el estudio se concentra
  en el recorrido. El cliente se dirige al **nodo de pago más cercano** de
  cualquiera de las dos cajas y desde ahí vuelve a la entrada. Solo se cuenta el
  tiempo de caminata y el tiempo de tomar cada producto.

```
        +-----------+
        |  Entrada  |
        +-----+-----+
              |
              v
     +----------------------+
     | Ir al estante        |<------+
     | pendiente mas cercano|       |
     | (camino mas corto)   |       |
     +----------+-----------+       |
                |                   | quedan categorias
                v                   | pendientes
     +----------------------+       |
     | Cubrir sus categorias|       |
     | y ver si quedan      |-------+
     +----------+-----------+
                | no
                v
     +----------------------+
     | Pago: nodo mas       |
     | cercano (P1/P1W/P2)  |
     +----------+-----------+
                |
                v
        +-----------+
        |  Salida   |
        +-----------+
```

La diferencia con el proceso real es que la persona no siempre elige el estante
más cercano: a veces sigue un recorrido aprendido o pasa primero por lo que ve.
La regla del vecino más cercano es una simplificación reproducible, no una
afirmación sobre el comportamiento de todos los clientes.

![Diagrama de flujo del recorrido modelado](../evidencias/etapa13_flujo.png)

*Figura 1. Diagrama de flujo del recorrido modelado.*

[PENDIENTE: reemplazar este esquema de texto por el diagrama de flujo definitivo
(imagen) y confirmar si el cliente entrega una lista o pide de memoria.]
