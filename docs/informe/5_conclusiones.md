# 5. Conclusiones y recomendaciones

## 5.1. Conclusiones

1. El modelo representa la distribución real de las 11 categorías en los 17
   estantes y calcula el recorrido por los pasillos con Dijkstra, no con una
   distancia en línea recta.
2. Con la AS-IS real y datos de prueba para las canastas y los tiempos, la
   compra promedio recorre **17.31 m** y dura **40.17 s**.
3. La TO-BE A reduce la distancia a **13.23 m (23.6%)** y el tiempo a
   **36.09 s (10.2%)**. La TO-BE B también mejora, pero menos: **15.10 m** y
   **37.96 s (12.7% y 5.5%)**.
4. La mejora en tiempo es menor que la de distancia porque el tiempo fijo de
   búsqueda y toma de productos pesa más que el recorrido. Reubicar categorías
   no elimina ese tiempo.
5. El modelo es una herramienta de comparación, no una medición definitiva: la
   AS-IS es real, pero las canastas, la velocidad, el tiempo por categoría y las
   propuestas TO-BE todavía son datos de prueba o supuestos.
6. La regla de “estante más cercano” deja varios estantes sin visitar porque no
   distingue productos dentro de una categoría. Es una limitación declarada que
   debe considerarse al leer las visitas.

## 5.2. Recomendaciones

1. Cargar las ventas reales por ticket para reemplazar las canastas de prueba y
   recalcular la rotación y la afinidad.
2. Medir la velocidad de caminata y el tiempo de tomar un producto con
   cronómetro, en varias horas del día.
3. Validar el modelo con 10 a 15 recorridos observados y reportar el error
   porcentual entre la distancia simulada y la observada.
4. Confirmar el espacio físico y las condiciones de cada estante antes de mover
   categorías, en especial los congelados y los productos de cuidado personal.
5. Aplicar la reubicación por etapas y volver a medir después del cambio para
   verificar la mejora.
6. Complementar la reubicación con señalización y orden dentro del estante,
   porque el tiempo de búsqueda es la parte más pesada del tiempo total.
7. Agregar intervalos de confianza y un análisis de sensibilidad con distintos
   escenarios de demanda antes de tomar una decisión definitiva.

En resumen, el simulador ya permite comparar distribuciones con un método
reproducible y muestra que acercar las categorías frecuentes reduce el
recorrido. La decisión final debe esperar las ventas reales, los tiempos medidos
y la validación en el local.
