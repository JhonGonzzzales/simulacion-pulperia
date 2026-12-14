# 5. Conclusiones y recomendaciones

## 5.1. Conclusiones

1. El modelo representa la distribución real confirmada de las 11 categorías
   comerciales (más el pan como punto de venta) en los 26 estantes del plano y
   calcula el recorrido por los pasillos con Dijkstra, no con una distancia en
   línea recta.
2. Con la AS-IS real, las canastas asumidas como reales y los valores reales
   aproximados (1,0 m/s y 12 s por categoría), la compra promedio recorre
   **20,13 m** y dura **44,50 s**.
3. La TO-BE A reduce la distancia a **18,81 m (6,5%)** y el tiempo a
   **43,18 s (3,0%)**. La TO-BE B casi no mejora: **19,93 m** y **44,31 s
   (1,0% y 0,4%)**.
4. La mejora en tiempo es menor que la de distancia porque el tiempo fijo de
   búsqueda y toma de productos pesa más que el recorrido. Reubicar categorías
   no elimina ese tiempo.
5. El modelo es una herramienta de comparación, no una medición definitiva: la
   AS-IS es real en los 26 estantes, las canastas se asumen reales y la velocidad
   y el tiempo por categoría son reales aproximados; las propuestas TO-BE son
   escenarios a validar con recorridos observados.
6. La regla de “estante más cercano” deja varios estantes sin visitar porque no
   distingue productos dentro de una categoría. Es una limitación declarada que
   debe considerarse al leer las visitas.
7. La conclusión se mantiene al quitar el pan de las canastas: A mejora 7,2% y
   B 1,1% en distancia. El resultado no depende de una sola categoría.

## 5.2. Recomendaciones

1. Reemplazar las canastas por el detalle de ventas por ticket cuando el sistema
   lo entregue y recalcular la afinidad.
2. Validar el modelo con 10 a 15 recorridos observados y reportar el error
   porcentual entre la distancia simulada y la observada.
3. Refinar con cronómetro la velocidad y el tiempo por categoría si se quiere
   precisión adicional; hoy se usan 1,0 m/s y 12 s como reales aproximados.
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
