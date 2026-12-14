# Simulacro de defensa

> Cómo usar esta guía: lee cada respuesta **en voz alta**. Si te sale en 20 a 40
> segundos, está lista. Los números están en la chuleta del punto 2; la guía
> extendida, archivo por archivo, está en `docs/defensa.md`.

## 1. Apertura (2 minutos)

> "Buenos días. El proyecto evalúa la distribución de una pulpería real de
> 6 × 13,1 metros con 26 estantes. El problema no es que los productos estén mal
> puestos: que Abarrotes esté al fondo puede incluso exponer más productos. El
> problema es que **no había un criterio explícito ni una evaluación con datos**
> para decidir qué mover y qué conservar.
>
> Para eso construí un modelo de simulación en JavaScript: el local se representa
> como un grafo de pasillos, el cliente va al estante más cercano que tenga lo
> que le falta, paga en la caja más cercana y vuelve a la entrada. La distancia
> se mide con el camino más corto, no en línea recta. Comparo la distribución
> actual con dos propuestas usando **las mismas 219 ventas reales por ticket**,
> las mismas semillas y el mismo plano; solo cambia qué hay en cada estante.
>
> El resultado es honesto: el local actual ya funciona bien para la mayoría de
> las compras, que son pequeñas. La propuesta TO-BE B mejora 1,5% en distancia y
> 0,7% en tiempo; TO-BE A empeora. Por eso la recomendación no es mover todo,
> sino pilotear un solo cambio y volver a medir."

## 2. Chuleta de números

| Dato | Valor |
|---|---|
| Local | 6 × 13,1 m en L, 45 nodos, 28 polilíneas de pasillo, 26 estantes, 2 cajas |
| Categorías | 11 comerciales + `pan` |
| Ventas analizadas | 219 tickets reales, 1 al 14 de diciembre de 2026 |
| Canastas | 1,40 categorías por ticket; 85,8% de una sola categoría; 140 solo pan |
| Réplicas | 30 semillas × 219 compras = 6.570 compras por escenario |
| AS-IS | 16,34 m y 33,13 s (desv. 0,42 m y 1,43 s) |
| TO-BE A | 16,61 m y 33,40 s → −1,6% y −0,8% (empeora) |
| TO-BE B | 16,10 m y 32,89 s → +1,5% y +0,7% (mejor) |
| Diferencia B vs AS-IS | 0,24 m y 0,24 s por compra |
| Tiempo AS-IS | 16,3 s caminando + 16,8 s de búsqueda (1,40 × 12 s) |
| Pagos AS-IS | P1W 89,8%, P1 9,8%, P2 0,3% |
| Validación | 54 pruebas automáticas; recorridos reales pendientes |

## 3. Preguntas por bloque

### A. Planteamiento

**1. ¿Cuál es el problema exactamente?**
> "La distribución actual no tiene un criterio explícito ni fue evaluada con
> datos. Se colocó por costumbre y espacio disponible. Eso hace que el recorrido
> dependa de dónde cayó cada categoría y que no sepamos si otra ubicación sería
> mejor. El proyecto pone un criterio medible: distancia y tiempo por compra."

**2. Si la tienda funciona, ¿por qué es un problema?**
> "No afirmo que esté mal. Que Abarrotes esté al fondo puede aumentar la
> exposición a otros productos, aunque esa venta por impulso no la medí. Lo que
> falta es poder **evaluar** la distribución y decidir qué cambiar y qué no. Un
> resultado posible, y de hecho el que obtuve, es que casi nada conviene mover."

**3. ¿Por qué Modelado y Simulación y no un estudio de mercado?**
> "Porque el sistema es real y accesible, la variable se puede medir
> objetivamente y la decisión es acotada: reubicar categorías sin obras. Un
> estudio de mercado mediría demanda o satisfacción; acá la pregunta es
> operativa: cuánto camina el cliente con cada distribución."

**4. ¿Cuál es el objetivo general?**
> "Evaluar, con un modelo reproducible, si reubicar categorías dentro del mismo
> local reduce la distancia y el tiempo promedio por compra, conservando los
> muebles y el número de estantes por categoría."

**5. ¿Qué decisión permite tomar el modelo?**
> "Permite descartar propuestas que empeoran, como TO-BE A, y elegir un cambio
> puntual para pilotear, como acercar cuidado personal a I5B. También permite
> justificar con datos la decisión de **no** hacer una reubicación completa."

**6. ¿Por qué no incluiste la venta por impulso?**
> "Porque no tengo ese dato. El reporte de ventas no dice si el cliente compró
> algo que no buscaba. Es una limitación declarada: el modelo mide recorrido, no
> ingresos. Si se quisiera medir impulso, habría que observar clientes o cruzar
> ventas con ubicación, y eso queda como trabajo futuro."

### B. Modelo y método

**7. ¿Cómo representaste el local?**
> "Como un grafo: 45 nodos en los pasillos y 28 polilíneas que los conectan. Las
> aristas miden metros reales. Los estantes y las cajas son paradas sobre ese
> grafo, no nodos sueltos. Así el cliente solo camina por donde se puede caminar."

**8. ¿Por qué Dijkstra y no distancia en línea recta?**
> "Porque en línea recta el cliente cruzaría estantes y el muro central. Dijkstra
> encuentra el camino más corto que respeta los pasillos. En este plano, como
> todos los tramos son horizontales o verticales, la longitud coincide con la
> distancia Manhattan, pero el camino es válido."

**9. ¿Cómo se genera una compra?**
> "No se inventa: se toma una de las 219 canastas reales. Cada réplica baraja y
> muestrea esas canastas con una semilla distinta, de la 1 a la 30. Por eso una
> réplica representa un día simulado de 219 compras reales."

**10. ¿Cómo se mueve el cliente?**
> "Entra, busca el estante más cercano que tenga alguna categoría pendiente,
> cubre todas las categorías pendientes de ese estante, repite hasta terminar,
> paga en el nodo de pago más cercano y vuelve a la entrada. Es una regla simple
> y reproducible."

**11. ¿Por qué esa regla y no la ruta óptima global?**
> "Porque el óptimo global es una cota teórica: supone que el cliente conoce
> todo el local y planifica. Una persona real toma lo que le queda a mano. La
> regla elegida representa ese comportamiento y, además, es fácil de explicar y
> de repetir."

**12. ¿Cómo calculas el tiempo?**
> "Distancia total a 1 m/s más 12 segundos por categoría. Los 12 segundos
> representan buscar y tomar el producto. Por eso el tiempo mejora menos que la
> distancia: reubicar acorta el camino, pero no el tiempo frente al estante."

**13. ¿Por qué 30 réplicas?**
> "Para medir variabilidad. Con una sola corrida no sé si una diferencia es
> real o producto del azar. Con 30 semillas obtengo promedio y desviación
> estándar, y puedo comparar la diferencia entre escenarios contra esa
> variabilidad."

**14. ¿Cómo garantizas que la comparación sea justa?**
> "Los tres escenarios usan el mismo plano, las mismas 219 canastas, las mismas
> semillas y el mismo número de estantes por categoría. La única variable que
> cambia es el archivo de asignación estante → categorías."

**15. ¿Qué es exactamente una réplica o un día?**
> "Es un conjunto de 219 compras reales barajadas con una semilla. No es un día
> calendario ni una predicción del próximo martes. Sirve para explorar la
> variabilidad de las mismas compras en distinto orden."

**16. ¿Por qué el cliente cubre todas las categorías de un estante?**
> "Porque en el local real un estante tiene varias categorías: L5 tiene bebidas
> y cigarrillos, I4 golosinas y abarrotes. Si el cliente ya está ahí, no tiene
> sentido que vuelva después por la otra categoría. El tiempo sí suma 12 s por
> cada categoría, porque buscar dos productos demora más."

### C. Datos y validez

**17. ¿De dónde salen las canastas?**
> "De un reporte real de ventas del 1 al 14 de diciembre de 2026. Cada
> fecha-hora es un ticket y las filas repetidas de un mismo cliente en esa venta
> se agrupan en una sola canasta. Son 219 tickets y no se guardan nombres de
> clientes."

**18. ¿Por qué el 85,8% tiene una sola categoría?**
> "Porque la pulpería vende compras pequeñas: 140 de los 219 tickets son solo
> pan. Eso cambió la conclusión frente a las canastas calibradas anteriores, que
> tenían 1,91 categorías por compra. Con datos reales, el margen de mejora es
> mucho menor."

**19. ¿Los datos son reales o inventados?**
> "Separados: la distribución de los 26 estantes y las 219 canastas son reales;
> la geometría, la velocidad de 1 m/s y los 12 s por categoría son reales
> aproximados, indicados por el autor; las propuestas TO-BE son escenarios a
> validar. La validación con recorridos observados está pendiente y así se
> declara en el informe."

**20. ¿Cómo validaste el modelo?**
> "Con 54 pruebas automáticas. Incluyen dos distancias calculadas a mano
> (entrada → L3 = 9,70 m y entrada → PAN = 1,43 m), la comprobación de que
> ningún pasillo cruce un mueble, la repetibilidad de las semillas y las reglas
> físicas del editor. La validación externa con clientes reales es el paso que
> falta."

**21. ¿Por qué no hay validación con recorridos reales?**
> "Por tiempo y acceso al local. Dejé la plantilla `docs/recorridos_observados.csv`
> y el procedimiento: medir 10 a 15 recorridos, compararlos con el modelo y
> calcular el error porcentual. Es una limitación declarada, no un resultado
> presentado como validado."

**22. ¿No es circular diseñar TO-BE B con las mismas canastas con las que la evalúas?**
> "Hay riesgo de sobreajuste y lo reconozco. TO-BE B se definió con un criterio
> de afinidad declarado: bebidas con snacks, golosinas y cigarrillos; limpieza
> con cuidado personal. Se evaluó con las mismas canastas, así que la mejora de
> 1,5% debe confirmarse con otra muestra de ventas. Por eso no la presento como
> una ganancia garantizada."

**23. ¿Qué pasa con los productos que no estaban en el catálogo?**
> "El reporte trajo cinco productos nuevos y los mapeé a categorías existentes,
> por ejemplo ALCOHOL BERMEJO a bebidas y los detergentes a limpieza. El modelo
> trabaja con categorías, no con SKU; esa es una limitación: no distingue un
> producto de otro dentro de la misma categoría."

### D. Resultados

**24. ¿Cuál es el resultado principal?**
> "AS-IS: 16,34 m y 33,13 s por compra. TO-BE B: 16,10 m y 32,89 s, es decir
> 1,5% menos distancia y 0,7% menos tiempo. TO-BE A empeora: 16,61 m y 33,40 s,
> −1,6% y −0,8%."

**25. ¿La mejora de TO-BE B es significativa?**
> "Estadísticamente no es concluyente: la diferencia de 0,24 m es menor que la
> desviación estándar entre réplicas del AS-IS, 0,42 m. Prácticamente también es
> pequeña. La conclusión honesta es que B mejora un poco y que no justifica por
> sí sola una reubicación completa."

**26. ¿Por qué TO-BE A empeora?**
> "Porque mueve bebidas fuera de L5, que está cerca de la entrada. Los tickets
> de solo bebidas pasan de 15,78 a 20,12 m. Esos tickets son cerca del 18% del
> total y pesan más que el ahorro que se logra en abarrotes."

**27. ¿Por qué TO-BE B sí mejora?**
> "Casi toda la ganancia viene de **cuidado personal**, no de las bebidas. Al
> compartir estante con limpieza, sobre todo en I5B, 23 de los 219 tickets que
> incluyen cuidado personal ahorran 2,49 m en promedio. Los 11 que también
> llevan limpieza pasan de dos paradas a una: por ejemplo, limpieza + cuidado
> personal baja de 23,07 a 20,13 m. Bebidas se queda en L5, así que los 22
> tickets de solo bebidas no cambian: 15,78 m. La ganancia neta es 0,24 m por
> ticket, y la salida casi no cambia porque las cajas no se mueven."

**27b. Si preguntan: ¿agrupar bebidas con snacks y golosinas no ayuda?**
> "Casi nada, y es importante decirlo. Bebidas sigue en L5, que está a 7,39 m de
> la entrada, y snacks y golosinas ya tienen estantes más cercanos: GALLETAS a
> 2,77 m y SNACKS a 3,72 m. Por eso una compra de bebidas + golosinas mide
> 16,16 m en AS-IS y también 16,16 m en TO-BE B. La agrupación no estorba, pero
> la mejora de B no viene de ahí."

**27c. ¿Y por qué TO-BE B no empeora como A?**
> "Porque no toca la ubicación de bebidas. TO-BE A mueve bebidas fuera de L5 y
> los tickets de solo bebidas pasan de 15,78 a 20,12 m. B conserva L5 para
> bebidas y su cambio principal es reubicar cuidado personal; el resto de los
> movimientos es neutro o casi neutro."

**28. ¿Qué recomiendas al dueño?**
> "No hacer una reubicación completa. Si quiere probar, mover solo cuidado
> personal cerca de I5B, que es el cambio con mejor relación beneficio/riesgo, y
> medir el recorrido antes y después. También repetir el análisis con más
> semanas de ventas."

**29. ¿Qué pasa si quitas el pan del análisis?**
> "Es una prueba de sensibilidad: sin pan, TO-BE A empeora 3,1% y TO-BE B mejora
> 3,2%. El pan domina las ventas y está muy cerca de la entrada, así que enmascara
> el efecto del resto de categorías. Lo reporto para mostrar que la conclusión
> depende de la mezcla de compras."

**30. ¿Por qué la salida casi no cambia entre escenarios?**
> "Porque las cajas no se mueven. Solo cambia el nodo de pago elegido según
> dónde termina el recorrido. En TO-BE B termina igual que en AS-IS, por eso la
> salida es 6,50 m en ambos; en TO-BE A sube apenas a 6,51 m."

**31. ¿Por qué casi todos pagan en P1W?**
> "Porque es la caja principal y el pasillo derecho está bloqueado por la caja
> C2. En AS-IS, P1W concentra 89,8% de los pagos, P1 9,8% y P2 apenas 0,3%. Es
> una consecuencia del plano, no un supuesto forzado."

### E. Software y edición 3D

**32. ¿Por qué JavaScript y Three.js y no ProModel?**
> "Porque la aplicación tenía que ser accesible desde el navegador, gratuita y
> reproducible. ProModel es una herramienta de escritorio, con licencia, y para
> este modelo —un grafo con una regla de ruta— no aportaba nada que no pudiera
> hacer con código propio. Además, la lógica queda visible y testeable."

**33. ¿Cómo separaste la simulación de la vista?**
> "`src/sim` es lógica pura: grafo, ruta, canastas, réplicas. No sabe que existe
> Three.js y se prueba con Node. `src/view` solo dibuja. Por eso puedo cambiar
> el dibujo sin cambiar los resultados, y los tests corren sin abrir el navegador."

**34. ¿Cómo se edita la distribución?**
> "Desde el 3D: se toca un estante, se elige una categoría y se toca el destino.
> El sistema valida el movimiento, recalcula la ruta y muestra el efecto en el
> momento. Hay deshacer, volver al AS-IS y guardar la propuesta en JSON."

**35. ¿Por qué algunos destinos se ponen rojos?**
> "Porque el movimiento es físicamente imposible. Congelados y lácteos necesitan
> frío; CARNES, HELADOS y T2 son muebles exclusivos de frío; I4 e I5A están bajo
> el techo de plástico amarillo y no admiten fríos. Las reglas están en
> `src/sim/estantes.js` y tienen pruebas propias."

**36. ¿Se puede mover el congelador de helados a un pasillo normal?**
> "No. Lo que se mueve es la **categoría**, no el mueble. HELADOS es un
> congelador y no se intercambia con una góndola. La categoría `congelados` solo
> puede ir a otro mueble de frío compatible."

**37. ¿El editor cambia los resultados del informe?**
> "No. Mover una categoría en la app muestra el efecto en pantalla, pero no
> reescribe los JSON ni los CSV. Para que una propuesta cuente, hay que guardarla
> y volver a correr `npm run comparar` con ese archivo como entrada."

**38. ¿Cómo se reproduce o se publica?**
> "Con `npm install`, `npm test` y `npm run dev` en local; `npm run build` genera
> `dist/`. La versión publicada está en Cloudflare Workers con assets estáticos.
> Cualquiera puede repetir los números con `npm run comparar`."

### F. Limitaciones y honestidad

**39. ¿Qué no modela el proyecto?**
> "No modela congestión entre clientes, venta por impulso, inventario, precios,
> productos individuales dentro de una categoría ni el tiempo variable de
> búsqueda. Tampoco tiene validación con recorridos observados todavía. Todo eso
> está declarado en el informe."

**40. ¿Por qué no hay varios clientes caminando a la vez?**
> "Porque el modelo simula compras independientes y no calcula congestión.
> Mostrar cinco clientes a la vez daría a entender que sí la calcula. La
> animación es una forma de leer una compra, no una promesa de realismo total."

**41. ¿El estudio sirve para otra pulpería?**
> "El método sí: grafo, canastas por ticket, comparación con las mismas semillas.
> Los números no son generalizables porque son de este local y de estas dos
> semanas. Es un estudio de caso con un procedimiento replicable."

**42. ¿Qué harías con más tiempo o más datos?**
> "Tres cosas: medir 10 a 15 recorridos reales para validar, repetir el cálculo
> con más semanas de ventas y calcular un intervalo de confianza para la
> diferencia entre escenarios. Después, pilotear el cambio de cuidado personal y
> medir el resultado en el local."

### G. Preguntas trampa

**43. "Entonces no encontraste una mejora importante, ¿el proyecto fracasó?"**
> "No. Encontré que el local actual ya está bien para compras pequeñas y que
> mover por intuición puede empeorar, como muestra TO-BE A. Un resultado
> negativo también es un resultado: evita una inversión innecesaria. El aporte
> principal es el criterio y la herramienta para seguir evaluando."

**44. "¿No era obvio que acercar lo más vendido funciona?"**
> "No, y TO-BE A lo demuestra. La categoría más frecuente no es la única que
> importa: hay que ver qué se compra junto y dónde termina el recorrido. Mover
> bebidas por frecuencia, sin mirar afinidad ni distancia, empeoró el promedio."

**45. "¿Por qué no pusiste Abarrotes al frente?"**
> "Porque Abarrotes ocupa 11 estantes y aparece en casi todas las compras. Ya
> hay un estante de abarrotes cerca en la mayoría de los recorridos; moverlo
> completo no reduce la distancia y sacrifica exposición. El modelo muestra que
> el problema no es su ubicación, sino la falta de criterio para el resto."

**46. "¿Los 12 segundos por categoría no son arbitrarios?"**
> "Son un valor real aproximado indicado por el autor, que acepta un rango de 12
> a 15 segundos. Además, el tiempo solo desplaza el nivel, no el ranking: si
> cambio los 12 s, cambian los segundos absolutos, pero la comparación entre
> escenarios se mantiene porque todos usan el mismo valor."

**47. "¿Una mejora de 1,5% justifica cambiar el local?"**
> "Por sí sola, no. Por eso la recomendación es pilotear un solo movimiento y
> medir, no reubicar todo. El valor del modelo es evitar cambios grandes que
> empeoran y enfocar el esfuerzo donde hay una señal, aunque sea pequeña."

**48. "¿Ajustaste TO-BE B hasta que diera mejor?"**
> "TO-BE B sigue un criterio de afinidad declarado y se reporta completa, junto
> con TO-BE A, que empeora. La ganancia es menor que la variabilidad, así que no
> la presento como una optimización ajustada. Para descartar sobreajuste hace
> falta otra muestra de ventas, y así queda dicho."

**49. "¿Por qué el informe tiene secciones marcadas como pendientes?"**
> "El informe final ya no tiene marcadores visibles: las limitaciones están
> redactadas como notas y trabajo futuro. Lo que sigue pendiente es la
> validación externa, y se dice explícitamente en la sección 3.4 y en las
> conclusiones."

**50. "¿Cómo sé que la aplicación muestra lo mismo que el modelo?"**
> "Porque la interfaz no recalcula: reproduce las compras y rutas que vienen de
> `src/sim`. Los tests comprueban los números de las canastas de ejemplo y la
> repetibilidad. Además, el panel muestra el promedio de las 30 réplicas y la
> compra elegida por separado."

## 4. Si no sabes la respuesta

No improvises un dato. Usa esta estructura:

> "Ese punto no lo medí. Lo tengo identificado como limitación. Lo que sí puedo
> afirmar es **[dato que sí sabes]**. Para cerrarlo habría que **[medición o
> análisis concreto]**."

Ejemplo:
> "No medí cuántos clientes entran por hora. Lo tengo como limitación. Lo que sí
> sé es que el reporte tiene 219 tickets en 14 días. Para dimensionarlo habría
> que contar clientes en varios momentos del día."

## 5. Errores que debes evitar

- No digas "los datos son inventados": son reales, con supuestos declarados.
- No vendas el 1,5% como una gran mejora: es menor que la variabilidad.
- No digas que la app "predice" clientes: simula compras reales.
- No digas que el modelo valida el comportamiento real: la validación externa
  está pendiente.
- No digas que TO-BE B es óptima: es una propuesta con criterio de afinidad.

## 6. Cierre (30 segundos)

> "El aporte del proyecto no es una reubicación espectacular, sino un criterio
> reproducible y una herramienta para decidir. Con 219 ventas reales, el local
> actual funciona bien para la mayoría de las compras; TO-BE B mejora 1,5% y
> TO-BE A empeora. La recomendación es no mover todo, pilotear cuidado personal
> cerca de I5B y volver a medir. Gracias."

## 7. Checklist 10 minutos antes

- [ ] Word final abierto: `Proyecto_Final_Borrador_actualizado.docx`.
- [ ] App abierta en la URL de Cloudflare y también en local por si falla la red.
- [ ] Modo simple listo con la canasta de ejemplo; modo técnico con AS-IS y TO-BE B.
- [ ] Saber decir de memoria: 219 tickets, 16,34 m, 16,10 m, 1,5%, 54 pruebas.
- [ ] Tener a mano `docs/ENTREGA.md` y `docs/defensa.md` por si preguntan por archivos.
