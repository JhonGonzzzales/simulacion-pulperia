# 5. Conclusiones y recomendaciones

## 5.1. Conclusiones

1. El modelo representa la distribución real confirmada de las 11 categorías
   comerciales (más el pan como punto de venta) en los 26 estantes del plano y
   calcula el recorrido por los pasillos con Dijkstra, no con una distancia en
   línea recta.
2. Con la AS-IS real, las **219 ventas reales por ticket** del 1 al 14 de
   diciembre y los valores reales aproximados (1,0 m/s y 12 s por categoría), la
   compra promedio recorre **16,34 m** y dura **33,13 s**. El 85,8% de los
   tickets tiene una sola categoría y el promedio es 1,40 categorías por compra.
3. La **TO-BE B** reduce la distancia a **16,10 m (1,5%)** y el tiempo a
   **32,89 s (0,7%)**. La **TO-BE A** empeora: **16,61 m** y **33,40 s
   (−1,6% y −0,8%)**, porque aleja bebidas de L5.
4. La mejora en tiempo es menor que la de distancia porque el tiempo fijo de
   búsqueda y toma de productos pesa más que el recorrido. Reubicar categorías
   no elimina ese tiempo.
5. El modelo es una herramienta de comparación, no una medición definitiva: la
   AS-IS es real en los 26 estantes, las canastas son ventas reales y la
   velocidad y el tiempo por categoría son reales aproximados; las propuestas
   TO-BE son escenarios a validar con recorridos observados.
6. La regla de “estante más cercano” deja varios estantes sin visitar porque no
   distingue productos dentro de una categoría. Es una limitación declarada que
   debe considerarse al leer las visitas.
7. La conclusión se mantiene al quitar el pan de las canastas: A empeora 3,1% y
   B mejora 3,2% en distancia. El resultado no depende de una sola categoría.
8. La mejora de TO-BE B (0,24 m) es menor que la desviación estándar entre
   réplicas del AS-IS (0,42 m), así que no justifica una reubicación completa
   con los datos de dos semanas.

## 5.2. Recomendaciones

1. Repetir el cálculo con un periodo de ventas más largo cuando haya más
   tickets, para confirmar la estabilidad de los resultados.
2. Validar el modelo con 10 a 15 recorridos observados y reportar el error
   porcentual entre la distancia simulada y la observada.
3. Si se quiere probar una mejora, pilotear primero el acercamiento de cuidado
   personal a I5B (idea de TO-BE B) y volver a medir; no aplicar TO-BE A tal
   como está.
4. Refinar con cronómetro la velocidad y el tiempo por categoría si se quiere
   precisión adicional; hoy se usan 1,0 m/s y 12 s como reales aproximados.
5. Confirmar el espacio físico y las condiciones de cada estante antes de mover
   categorías, en especial los congelados y los productos de cuidado personal.
6. Complementar cualquier cambio con señalización y orden dentro del estante,
   porque el tiempo de búsqueda es la parte más pesada del tiempo total.
7. Agregar intervalos de confianza antes de tomar una decisión definitiva.

En resumen, el simulador ya permite comparar distribuciones con un método
reproducible usando ventas reales por ticket. Con estos datos el local actual ya
está bien alineado con la demanda (mayormente compras de pan o de un solo
producto) y las propuestas solo logran mejoras pequeñas; TO-BE B es la mejor,
pero conviene validarla antes de mover categorías.
