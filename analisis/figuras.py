"""Genera las figuras del informe con Pillow.

Uso:
    python analisis/figuras.py

Salidas:
    docs/evidencias/etapa13_flujo.png
    docs/evidencias/etapa13_plano_asis.png
    docs/evidencias/etapa13_comparacion.png

No usa datos inventados: lee el plano y la distribucion AS-IS del proyecto y
toma los resultados de la corrida de 30 replicas que ya esta en el informe.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
EVIDENCIAS = RAIZ / "docs" / "evidencias"

FUENTE = "C:/Windows/Fonts/segoeui.ttf"
FUENTE_NEGRITA = "C:/Windows/Fonts/segoeuib.ttf"

COLORES = {
    "pan": "#d9a441",
    "abarrotes": "#4e8c4a",
    "bebidas": "#3d7bd9",
    "lacteos": "#58a6b8",
    "congelados": "#6fc3e8",
    "golosinas": "#d46fa8",
    "snacks": "#d9822b",
    "cuidado_personal": "#9b59b6",
    "limpieza": "#8e6fb5",
    "hogar": "#8d6e63",
    "cigarrillos": "#7a7a52",
    "mascotas": "#d4b03a",
}

NOMBRES = {
    "pan": "Pan casero",
    "abarrotes": "Abarrotes",
    "bebidas": "Bebidas",
    "lacteos": "Lácteos",
    "congelados": "Congelados",
    "golosinas": "Golosinas",
    "snacks": "Snacks",
    "cuidado_personal": "Cuidado personal",
    "limpieza": "Limpieza",
    "hogar": "Hogar",
    "cigarrillos": "Cigarrillos",
    "mascotas": "Mascotas",
}


def fuente(tamano: int, negrita: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FUENTE_NEGRITA if negrita else FUENTE, tamano)


def texto_centrado(draw, caja, texto, fnt, fill="#1b1f24"):
    x0, y0, x1, y1 = caja
    bbox = draw.textbbox((0, 0), texto, font=fnt)
    ancho = bbox[2] - bbox[0]
    alto = bbox[3] - bbox[1]
    draw.text(
        (x0 + (x1 - x0 - ancho) / 2, y0 + (y1 - y0 - alto) / 2 - bbox[1]),
        texto,
        font=fnt,
        fill=fill,
    )


def flecha(draw, x0, y0, x1, y1, color="#3a414b", ancho=4):
    draw.line((x0, y0, x1, y1), fill=color, width=ancho)
    if y1 > y0:
        draw.polygon(
            [(x1, y1), (x1 - 9, y1 - 16), (x1 + 9, y1 - 16)], fill=color
        )
    elif y1 < y0:
        draw.polygon(
            [(x1, y1), (x1 - 9, y1 + 16), (x1 + 9, y1 + 16)], fill=color
        )
    elif x1 > x0:
        draw.polygon(
            [(x1, y1), (x1 - 16, y1 - 9), (x1 - 16, y1 + 9)], fill=color
        )
    else:
        draw.polygon(
            [(x1, y1), (x1 + 16, y1 - 9), (x1 + 16, y1 + 9)], fill=color
        )


def generar_flujo():
    ancho, alto = 1200, 1500
    img = Image.new("RGB", (ancho, alto), "#f6f4ef")
    draw = ImageDraw.Draw(img)

    draw.text(
        (ancho / 2, 45),
        "Modelo del recorrido del cliente",
        font=fuente(38, True),
        fill="#1b1f24",
        anchor="mm",
    )
    draw.text(
        (ancho / 2, 85),
        "Pulpería FDTEULP · AS-IS y TO-BE",
        font=fuente(22),
        fill="#5b6470",
        anchor="mm",
    )

    caja_ancho, caja_alto = 620, 100
    x0 = (ancho - caja_ancho) / 2
    y = 150

    def caja(texto, alto_caja=caja_alto, relleno="#ffffff"):
        nonlocal y
        caja = (x0, y, x0 + caja_ancho, y + alto_caja)
        draw.rounded_rectangle(
            caja, radius=18, fill=relleno, outline="#3a414b", width=3
        )
        texto_centrado(draw, caja, texto, fuente(24, True))
        centro = (ancho / 2, y + alto_caja)
        y += alto_caja
        return centro

    def conectar(desde, hasta):
        flecha(draw, desde[0], desde[1] + 5, hasta[0], hasta[1] - 6)

    # Entrada
    c1 = caja("Entrada por el nodo ENT", relleno="#e8f5e9")
    y += 45
    c2 = caja(
        "Buscar el estante más cercano\nque tenga una categoría pendiente",
        alto_caja=130,
        relleno="#e3f2fd",
    )
    conectar(c1, c2)
    y += 45
    c3 = caja(
        "Cubrir todas las categorías\npendientes de ese estante",
        alto_caja=120,
        relleno="#fff3e0",
    )
    conectar(c2, c3)

    # Rombo de decisión
    y += 55
    diamante = [
        (ancho / 2, y),
        (ancho / 2 + 260, y + 95),
        (ancho / 2, y + 190),
        (ancho / 2 - 260, y + 95),
    ]
    draw.polygon(diamante, fill="#ffffff", outline="#3a414b", width=3)
    draw.text(
        (ancho / 2, y + 95),
        "¿Quedan categorías?",
        font=fuente(26, True),
        fill="#1b1f24",
        anchor="mm",
    )
    flecha(draw, ancho / 2, c3[1] + 5, ancho / 2, y - 6)
    y += 190

    # Ciclo "si"
    draw.line(
        (ancho / 2 + 260, y - 95, 1040, y - 95), fill="#3a414b", width=4
    )
    draw.line((1040, y - 95, 1040, 300), fill="#3a414b", width=4)
    flecha(draw, 1040, 300, x0 + caja_ancho + 6, 300)
    draw.text(
        (1060, 300),
        "Sí",
        font=fuente(22, True),
        fill="#2e7d32",
        anchor="lm",
    )

    # Continua "no"
    y += 45
    c4 = caja(
        "Pago en el nodo más cercano\n(P1, P1W o P2)",
        alto_caja=120,
        relleno="#f3e5f5",
    )
    flecha(draw, ancho / 2, y - 190, ancho / 2, y - 6)
    draw.text(
        (ancho / 2 + 18, y - 132),
        "No",
        font=fuente(22, True),
        fill="#c62828",
        anchor="lm",
    )
    y += 45
    c5 = caja("Salida por ENT", relleno="#e8f5e9")
    conectar(c4, c5)

    draw.text(
        (ancho / 2, alto - 70),
        "El tiempo suma 12 s por cada categoría cubierta, no por cada parada.",
        font=fuente(20),
        fill="#5b6470",
        anchor="mm",
    )
    EVIDENCIAS.mkdir(parents=True, exist_ok=True)
    img.save(EVIDENCIAS / "etapa13_flujo.png", quality=95)


def generar_plano():
    plano = json.loads((RAIZ / "data" / "plano_asis.json").read_text("utf-8"))
    distribucion = json.loads(
        (RAIZ / "data" / "asignacion_asis.json").read_text("utf-8")
    )
    estantes = distribucion["estantes"]

    ancho_m = plano["dimensiones_m"]["ancho"]
    largo_m = plano["dimensiones_m"]["largo"]

    margen = 110
    escala = 95
    ancho = int(ancho_m * escala + margen * 2)
    alto = int(largo_m * escala + margen * 2 + 100)
    img = Image.new("RGB", (ancho, alto), "#f6f4ef")
    draw = ImageDraw.Draw(img)

    draw.text(
        (ancho / 2, 38),
        "Plano AS-IS de la Pulpería FDTEULP",
        font=fuente(34, True),
        fill="#1b1f24",
        anchor="mm",
    )
    draw.text(
        (ancho / 2, 75),
        f"{ancho_m:g} × {largo_m:g} m · {len(plano['estantes'])} estantes · "
        "distribución real (geometría aproximada)",
        font=fuente(19),
        fill="#5b6470",
        anchor="mm",
    )

    def px(x):
        return margen + x * escala

    def py(y):
        # La entrada (y=0) queda abajo; el fondo queda arriba.
        return margen + 100 + (largo_m - y) * escala

    def dentro(x, y):
        contorno = plano.get("contorno_m")
        if not contorno:
            return 0 <= x <= ancho_m and 0 <= y <= largo_m
        adentro = False
        for i in range(len(contorno)):
            xi, yi = contorno[i]
            xj, yj = contorno[i - 1]
            cruza = (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi
            if cruza:
                adentro = not adentro
        return adentro

    # Piso con la forma real del local y cuadrícula recortada al contorno.
    if plano.get("contorno_m"):
        puntos = [(px(x), py(y)) for x, y in plano["contorno_m"]]
        draw.polygon(puntos, fill="#ffffff")
        draw.line(puntos + [puntos[0]], fill="#1b1f24", width=3)
    else:
        draw.rectangle(
            (px(0), py(largo_m), px(ancho_m), py(0)),
            fill="#ffffff",
            outline="#1b1f24",
            width=3,
        )

    paso = 0.05
    for i in range(1, int(ancho_m)):
        t = 0.0
        while t <= largo_m:
            if dentro(i, t):
                inicio = t
                while t <= largo_m and dentro(i, t):
                    t += paso
                draw.line((px(i), py(inicio), px(i), py(t)), fill="#e3e0d8", width=1)
            t += paso
    for j in range(1, int(largo_m)):
        t = 0.0
        while t <= ancho_m:
            if dentro(t, j):
                inicio = t
                while t <= ancho_m and dentro(t, j):
                    t += paso
                draw.line((px(inicio), py(j), px(t), py(j)), fill="#e3e0d8", width=1)
            t += paso

    # Muro central
    muro = plano["muro_central"]
    draw.rectangle(
        (px(muro["x_min"]), py(muro["y_max"]), px(muro["x_max"]), py(muro["y_min"])),
        fill="#8a8578",
        outline="#3a414b",
        width=2,
    )

    # Estantes
    for estante in plano["estantes"]:
        vertical = estante["orient"] == "V"
        ancho_est = estante["prof"] if vertical else estante["largo"]
        alto_est = estante["largo"] if vertical else estante["prof"]
        x0 = px(estante["cx"] - ancho_est / 2)
        x1 = px(estante["cx"] + ancho_est / 2)
        y0 = py(estante["cy"] + alto_est / 2)
        y1 = py(estante["cy"] - alto_est / 2)

        categorias = estantes.get(estante["id"], [])
        color = COLORES.get(categorias[0], "#b3aea5") if categorias else "#b3aea5"
        draw.rectangle((x0, y0, x1, y1), fill=color, outline="#1b1f24", width=2)

        nombres = [NOMBRES.get(c, c) for c in categorias]
        if not nombres:
            etiqueta = f'{estante["id"]} (libre)'
        elif len(nombres) <= 2:
            etiqueta = f'{estante["id"]} · ' + " + ".join(nombres)
        else:
            etiqueta = f'{estante["id"]} · ' + " + ".join(nombres[:2]) + f" +{len(nombres) - 2}"

        # Etiqueta al lado del estante, con fondo blanco para que se lea.
        fnt = fuente(12, True)
        bbox = draw.textbbox((0, 0), etiqueta, font=fnt)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        tx = (x0 + x1) / 2
        ty = y0 - 16
        draw.rectangle(
            (tx - tw / 2 - 4, ty - th - 4, tx + tw / 2 + 4, ty + 4),
            fill="#ffffff",
            outline="#c9c3b8",
        )
        draw.text((tx, ty - th / 2 - 2), etiqueta, font=fnt, fill="#1b1f24", anchor="mm")

    # Obstaculos (muebles que no venden, por ejemplo los casilleros)
    for obstaculo in plano.get("obstaculos", []):
        x0 = px(obstaculo["cx"] - obstaculo["ancho"] / 2)
        x1 = px(obstaculo["cx"] + obstaculo["ancho"] / 2)
        y0 = py(obstaculo["cy"] + obstaculo["prof"] / 2)
        y1 = py(obstaculo["cy"] - obstaculo["prof"] / 2)
        draw.rectangle((x0, y0, x1, y1), fill="#555b63", outline="#1b1f24", width=2)
        draw.text(
            ((x0 + x1) / 2, (y0 + y1) / 2 - 10),
            obstaculo["id"],
            font=fuente(10, True),
            fill="#ffffff",
            anchor="mm",
        )

    # Cajas
    for caja in plano["cajas"]:
        x0 = px(caja["cx"] - caja["ancho"] / 2)
        x1 = px(caja["cx"] + caja["ancho"] / 2)
        y0 = py(caja["cy"] + caja["prof"] / 2)
        y1 = py(caja["cy"] - caja["prof"] / 2)
        draw.rectangle((x0, y0, x1, y1), fill="#8d6e63", outline="#1b1f24", width=2)
        draw.text(
            ((x0 + x1) / 2, (y0 + y1) / 2),
            caja["id"],
            font=fuente(16, True),
            fill="#ffffff",
            anchor="mm",
        )

    # Entrada
    entrada = plano["entrada"]
    ex = px(entrada["x"])
    ey = py(entrada["y"])
    draw.rectangle((ex - 55, ey - 12, ex + 55, ey + 12), fill="#2e7d32")
    draw.text(
        (ex, ey + 35),
        "ENTRADA",
        font=fuente(18, True),
        fill="#2e7d32",
        anchor="mm",
    )

    draw.text(
        (ancho / 2, alto - 38),
        "Cada rectángulo es un estante. El color indica la primera categoría; "
        "la etiqueta resume su contenido.",
        font=fuente(16),
        fill="#5b6470",
        anchor="mm",
    )
    EVIDENCIAS.mkdir(parents=True, exist_ok=True)
    img.save(EVIDENCIAS / "etapa13_plano_asis.png", quality=95)


def generar_comparacion():
    # Los promedios se leen de docs/resultados.csv para que la figura no quede
    # desactualizada si se vuelve a correr la simulacion.
    import csv
    from collections import defaultdict

    distancias = defaultdict(list)
    tiempos = defaultdict(list)
    with open(RAIZ / "docs" / "resultados.csv", encoding="utf-8", newline="") as f:
        for fila in csv.DictReader(f):
            distancias[fila["escenario"]].append(float(fila["distancia_total_m"]))
            tiempos[fila["escenario"]].append(float(fila["tiempo_s"]))

    def promedio(valores):
        return sum(valores) / len(valores) if valores else 0.0

    colores = {"AS-IS": "#5b6470", "TO-BE A": "#2e7d32", "TO-BE B": "#d9822b"}
    escenarios = [
        (nombre, promedio(distancias[nombre]), promedio(tiempos[nombre]), color)
        for nombre, color in colores.items()
        if distancias[nombre]
    ]

    ancho, alto = 1400, 900
    img = Image.new("RGB", (ancho, alto), "#f6f4ef")
    draw = ImageDraw.Draw(img)

    draw.text(
        (ancho / 2, 45),
        "Comparación de escenarios",
        font=fuente(38, True),
        fill="#1b1f24",
        anchor="mm",
    )
    draw.text(
        (ancho / 2, 85),
        "30 réplicas · 45 compras por réplica · AS-IS real (26 estantes) y canastas asumidas reales",
        font=fuente(20),
        fill="#5b6470",
        anchor="mm",
    )

    def panel(x0, titulo, valores, unidad, maximo, color_fn):
        ancho_panel = 560
        alto_panel = 560
        y0 = 150
        draw.rounded_rectangle(
            (x0, y0, x0 + ancho_panel, y0 + alto_panel),
            radius=18,
            fill="#ffffff",
            outline="#d8d2c6",
            width=2,
        )
        draw.text(
            (x0 + ancho_panel / 2, y0 + 35),
            titulo,
            font=fuente(26, True),
            fill="#1b1f24",
            anchor="mm",
        )
        base_y = y0 + alto_panel - 70
        alto_barras = 340
        ancho_barra = 90
        separacion = 170
        inicio_x = x0 + (ancho_panel - (len(valores) * ancho_barra + (len(valores) - 1) * (separacion - ancho_barra))) / 2
        for i, (nombre, valor, color) in enumerate(valores):
            bx = inicio_x + i * separacion
            altura = alto_barras * valor / maximo
            draw.rectangle(
                (bx, base_y - altura, bx + ancho_barra, base_y),
                fill=color_fn(color),
            )
            draw.text(
                (bx + ancho_barra / 2, base_y - altura - 25),
                f"{valor:.2f} {unidad}",
                font=fuente(18, True),
                fill="#1b1f24",
                anchor="mm",
            )
            draw.text(
                (bx + ancho_barra / 2, base_y + 28),
                nombre,
                font=fuente(16),
                fill="#3a414b",
                anchor="mm",
            )
        draw.line(
            (x0 + 30, base_y, x0 + ancho_panel - 30, base_y),
            fill="#3a414b",
            width=2,
        )

    max_distancia = max(d for _, d, _, _ in escenarios) * 1.15
    max_tiempo = max(t for _, _, t, _ in escenarios) * 1.15
    panel(
        60,
        "Distancia total promedio",
        [(n, d, c) for n, d, _, c in escenarios],
        "m",
        max_distancia,
        lambda c: c,
    )
    panel(
        760,
        "Tiempo promedio",
        [(n, t, c) for n, _, t, c in escenarios],
        "s",
        max_tiempo,
        lambda c: c,
    )

    draw.text(
        (ancho / 2, alto - 55),
        "La AS-IS es la distribución real en 26 estantes; los tiempos y las propuestas TO-BE son supuestos.",
        font=fuente(18),
        fill="#5b6470",
        anchor="mm",
    )
    EVIDENCIAS.mkdir(parents=True, exist_ok=True)
    img.save(EVIDENCIAS / "etapa13_comparacion.png", quality=95)


if __name__ == "__main__":
    generar_flujo()
    generar_plano()
    generar_comparacion()
    print("Figuras generadas en docs/evidencias/")
