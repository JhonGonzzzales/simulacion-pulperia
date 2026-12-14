# 1.1. Problema y justificación

La pulpería atiende a pocos clientes a la vez. En la mayor parte del día no se
forman filas y una persona puede atender sin demora. Por eso, el problema del
sistema no está en la espera frente a la caja, sino en lo que ocurre antes: el
recorrido que hace cada cliente dentro del local y la falta de un criterio
explícito para decidir la ubicación de las categorías.

No se trata de que todo esté mal ubicado. Que Abarrotes esté hacia el fondo
puede tener una ventaja: un recorrido más largo expone al cliente a más
productos surtidos y puede aumentar la venta por impulso. Esa venta no está
medida en este proyecto. Lo que falta es un criterio objetivo para evaluar la
distribución actual con datos reales y decidir qué conviene cambiar y qué no,
sin empeorar el recorrido de las compras más frecuentes.

Este problema es adecuado para un proyecto de Modelado y Simulación por tres
razones. Primero, el sistema es real y accesible: la tienda donde trabaja el
autor del proyecto. Segundo, el recorrido se puede medir y comparar
objetivamente con dos números: distancia y tiempo por compra, usando las ventas
reales por ticket. Tercero, la decisión es concreta y acotada: evaluar
alternativas de ubicación dentro del mismo local, sin obras ni inversión, y
conservar lo que ya funciona.

La utilidad práctica es directa. Si se demuestra que otra distribución reduce el
recorrido promedio, el cambio se puede aplicar moviendo productos entre estantes
existentes; si la mejora es pequeña o nula, el modelo también sirve para
justificar no hacer una reubicación completa y probar solo cambios puntuales.
