# 5. Conclusiones y recomendaciones

## 5.1. Conclusiones

1. El modelo representa la distribución real confirmada de las 11 categorías
   comerciales (más el pan como punto de venta) en 25 de los 26 estantes y
   calcula el recorrido por los pasillos con Dijkstra, no con una distancia en
   línea recta.
2. Con la AS-IS real, las canastas asumidas como reales por el autor y los
   tiempos supuestos, la compra promedio recorre **20,30 m** y dura **44,67 s**.
3. La TO-BE A reduce la distancia a **18,81 m (7,3%)** y el tiempo a
   **43,18 s (3,3%)**. La TO-BE B casi no mejora: **20,19 m** y **44,56 s
   (0,5% y 0,2%)**.
4. La mejora en tiempo es menor que la de distancia porque el tiempo fijo de
   búsqueda y toma de productos pesa más que el recorrido. Reubicar categorías
   no elimina ese tiempo.
5. El modelo es una herramienta de comparación, no una medición definitiva: la
   AS-IS es real en los estantes confirmados y las canastas se asumen reales por
   indicación del autor, pero la velocidad, el tiempo por categoría y las
   propuestas TO-BE todavía son supuestos.
6. La regla de “estante más cercano” deja varios estantes sin visitar porque no
   distingue productos dentro de una categoría. Es una limitación declarada que
   debe considerarse al leer las visitas.
7. La conclusión se mantiene al quitar el pan de las canastas: A mejora 8,5% y
   B 1,0% en distancia. El resultado no depende de una sola categoría.

## 5.2. Recomendaciones

1. Reemplazar las canastas por el detalle de ventas por ticket cuando el sistema
   lo entregue y recalcular la afinidad real.
2. Completar el levantamiento de R5 y del tipo real de T2, confirmar la medida
   del techo de plástico amarillo y medir el local con cinta métrica.
3. Medir la velocidad de caminata y el tiempo de tomar un producto con
   cronómetro, en varias horas del día.
4. Validar el modelo con 10 a 15 recorridos observados y reportar el error
   porcentual entre la distancia simulada y la observada.
5. Confirmar el espacio físico y las condiciones de cada estante antes de mover
   categorías, en especial los congelados y los productos de cuidado personal.
6. Aplicar la reubicación por etapas y volver a medir después del cambio para
   verificar la mejora.
7. Complementar la reubicación con señalización y orden dentro del estante,
   porque el tiempo de búsqueda es la parte más pesada del tiempo total.
8. Agregar intervalos de confianza y un análisis de sensibilidad con distintos
   escenarios de demanda antes de tomar una decisión definitiva.

En resumen, el simulador ya permite comparar distribuciones con un método
reproducible y muestra que acercar las categorías frecuentes reduce el
recorrido. La decisión final debe esperar los tiempos medidos y la validación en
el local.
