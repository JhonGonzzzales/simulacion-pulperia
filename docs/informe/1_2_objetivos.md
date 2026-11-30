# 1.2. Objetivo general y objetivos específicos

## Objetivo general

Simular en 3D la distribución actual de las categorías de una pulpería y evaluar
alternativas de reubicación que reduzcan la distancia y el tiempo promedio de
recorrido por compra.

## Objetivos específicos

1. Describir el proceso de compra actual y la ubicación de las categorías en el
   local.
2. Recolectar los datos de entrada del modelo: medidas del local, ubicación de
   las categorías y canastas de compra (categorías que se llevan juntas).
3. Construir un modelo de simulación del recorrido de los clientes, separando la
   lógica de cálculo de la visualización 3D.
4. Verificar el modelo con pruebas de cálculo manual y validarlo comparando sus
   resultados con recorridos medidos en el local.
5. Comparar la distribución actual (AS-IS) con al menos dos alternativas (TO-BE)
   y determinar cuál reduce más la distancia y el tiempo por compra.

## Relación con las métricas

Cada objetivo se comprueba con un resultado concreto del simulador:

| Objetivo | Cómo se comprueba |
|---|---|
| 1 y 2 | Plano del local y archivo de canastas en el proyecto |
| 3 | Simulador que corre en el navegador y en la terminal |
| 4 | Pruebas automáticas y tabla de error porcentual |
| 5 | Tabla comparativa AS-IS vs TO-BE con promedio y desviación estándar |
