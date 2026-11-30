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

- El paso 2 se representa como una secuencia de visitas a zonas de categorías,
  eligiendo siempre la más cercana pendiente.
- El paso 4 (el pago) no se modela como demora, porque el estudio se concentra
  en el recorrido. Solo se cuenta el tiempo de caminata y el tiempo de tomar
  cada producto.

```
        +-----------+
        |  Entrada  |
        +-----+-----+
              |
              v
     +------------------+
     | Recorrer zonas   |<------+
     | de la canasta    |       |
     +--------+---------+       |
              |                 | quedan categorias
              v                 | pendientes
     +------------------+       |
     | ¿Quedan categorias?|-----+
     +--------+---------+
              | no
              v
        +-----------+
        |   Caja    |
        +-----+-----+
              |
              v
        +-----------+
        |  Salida   |
        +-----------+
```

[PENDIENTE: reemplazar este esquema de texto por el diagrama de flujo definitivo
(imagen) y confirmar si el cliente entrega una lista o pide de memoria.]
