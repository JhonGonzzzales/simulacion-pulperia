"""Genera data/canastas.csv a partir del reporte real de ventas por ticket.

Uso:
    python analisis/canastas_ventas.py "ruta/al/reporte.csv"

El reporte debe tener las columnas Fecha, Cliente, Producto (separadas por ';').
Cada Fecha-hora distinta es una venta/ticket: las filas repetidas de un mismo
cliente en esa venta se agrupan en una sola canasta. No se guardan nombres de
clientes en el archivo generado, solo el id de venta y las categorias del modelo.
"""

from __future__ import annotations

import collections
import csv
import re
import sys
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PRODUCTOS = RAIZ / "data" / "productos_categoria.csv"
SALIDA = RAIZ / "data" / "canastas.csv"

# Productos que aparecen en el reporte de diciembre y no estaban en el catalogo
# anterior. Se clasifican con el mismo criterio de sus similares del catalogo.
EXTRA = {
    "ALCOHOL BERMEJO 1 L": "bebidas",
    "ELITE ALOE 8U": "limpieza",
    "OLA MAXIMUS LIMPIA BAÑOS 800ML RECARGA": "limpieza",
    "PERLITA INSTITUCIONAL 500 SERV": "limpieza",
    "SUPREMA 5 K.": "abarrotes",
}


def normalizar(texto: str) -> str:
    texto = "".join(
        c for c in unicodedata.normalize("NFD", str(texto))
        if unicodedata.category(c) != "Mn"
    )
    return re.sub(r"\s+", " ", texto).strip().upper()


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Uso: python analisis/canastas_ventas.py <reporte.csv>")
    reporte = Path(sys.argv[1])

    with open(PRODUCTOS, encoding="utf-8") as f:
        productos = list(csv.DictReader(f))
    mapa = {normalizar(r["producto"]): r["categoria_modelo"] for r in productos}
    mapa.update({normalizar(k): v for k, v in EXTRA.items()})

    with open(reporte, encoding="utf-8-sig", newline="") as f:
        filas = [r for r in csv.DictReader(f, delimiter=";") if r["Fecha"].strip()]

    tickets = collections.OrderedDict()
    for r in filas:
        tickets.setdefault(r["Fecha"], []).append(r)

    salida = []
    for numero, (fecha, filas_ticket) in enumerate(tickets.items(), start=1):
        cats = []
        for r in filas_ticket:
            nombre = r["Producto"].strip()
            cat = mapa.get(normalizar(nombre))
            if not cat:
                raise SystemExit(f"Producto sin categoria: {nombre!r}")
            if cat not in cats:
                cats.append(cat)
        for cat in sorted(cats):
            salida.append((numero, cat))

    with open(SALIDA, "w", encoding="utf-8", newline="\n") as f:
        f.write("# VENTAS REALES POR TICKET - reporte del 2026-12-01 al 2026-12-14\n")
        f.write("# Cada fecha-hora distinta del reporte es un ticket; las filas repetidas\n")
        f.write("# de un cliente en esa venta se agrupan en una sola canasta.\n")
        f.write("# Se usa la categoria del modelo de cada producto (data/productos_categoria.csv).\n")
        f.write("# Una fila por categoria de cada canasta. Las lineas con # se ignoran.\n")
        f.write("venta_id,categoria\n")
        for numero, cat in salida:
            f.write(f"{numero},{cat}\n")

    tamano = collections.Counter(
        sum(1 for x in salida if x[0] == i) for i in range(1, len(tickets) + 1)
    )
    print(f"Tickets: {len(tickets)} | filas de categorias: {len(salida)}")
    print("Tamano de canasta:", dict(sorted(tamano.items())))
    frecuencia = collections.Counter(c for _, c in salida)
    for cat, veces in frecuencia.most_common():
        print(f"  {cat:18} {veces:4} {veces / len(tickets) * 100:5.1f}%")
    print(f"Archivo: {SALIDA}")


if __name__ == "__main__":
    main()
