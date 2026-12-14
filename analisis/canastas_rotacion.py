"""Genera canastas de compra calibradas con la rotacion real de 30 dias.

El autor indico que las ventas por ticket son variables y que se asuman como
reales. El sistema no entrega el detalle por ticket, asi que este script
construye 45 canastas cuya frecuencia por categoria sigue la participacion real
en unidades de `docs/rotacion_categoria.csv`. El archivo generado declara ese
origen; sirve para que el simulador pese las categorias como se venden.

Metodo:
  1. Se conserva el tamano de las 45 canastas anteriores (13 de 1 categoria,
     23 de 2 y 9 de 3; promedio 1.91).
  2. Cada categoria se sortea sin repeticion con probabilidad proporcional a sus
     unidades vendidas en 30 dias.
  3. Si una categoria no sale en ninguna canasta, se agrega a una canasta con
     espacio para que el modelo evalue las 11 ubicaciones. Ese ajuste se avisa.

Uso:
  python analisis/canastas_rotacion.py
"""

import csv
import random
from collections import Counter

ROTACION = "docs/rotacion_categoria.csv"
SALIDA = "data/canastas.csv"
SEMILLA = 20261212
TAMANOS = [1] * 13 + [2] * 23 + [3] * 9  # mismas 45 canastas de antes


def rng_mulberry32(semilla):
    """Mismo generador que src/sim/rng.js, para que el resultado sea repetible."""
    estado = semilla & 0xFFFFFFFF

    def siguiente():
        nonlocal estado
        estado = (estado + 0x6D2B79F5) & 0xFFFFFFFF
        t = estado
        t = (t ^ (t >> 15)) * (t | 1) & 0xFFFFFFFF
        t ^= (t + ((t ^ (t >> 7)) * (t | 61) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return siguiente


def leer_rotacion():
    """Unidades por categoria del MODELO (pan separado de abarrotes)."""
    with open(ROTACION, encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    por_categoria = {}
    for fila in filas:
        categoria = fila["categoria_modelo"]
        por_categoria[categoria] = por_categoria.get(categoria, 0) + int(
            fila["unidades"]
        )
    return por_categoria


def elegir_sin_repeso(rng, pesos, cantidad):
    """Elige `cantidad` claves distintas con probabilidad proporcional al peso."""
    disponibles = dict(pesos)
    elegidas = []
    for _ in range(min(cantidad, len(disponibles))):
        total = sum(disponibles.values())
        punto = rng() * total
        acumulado = 0.0
        for clave, peso in disponibles.items():
            acumulado += peso
            if punto <= acumulado:
                elegidas.append(clave)
                del disponibles[clave]
                break
    return elegidas


def main():
    unidades = leer_rotacion()
    pesos = {cat: float(u) for cat, u in unidades.items()}
    rng = rng_mulberry32(SEMILLA)

    tamanos = TAMANOS[:]
    # Fisher-Yates con el mismo generador.
    for i in range(len(tamanos) - 1, 0, -1):
        j = int(rng() * (i + 1))
        tamanos[i], tamanos[j] = tamanos[j], tamanos[i]

    canastas = [elegir_sin_repeso(rng, pesos, tamano) for tamano in tamanos]

    # Cobertura: todas las categorias deben aparecer al menos una vez.
    forzadas = []
    for categoria in pesos:
        if any(categoria in canasta for canasta in canastas):
            continue
        destino = next(
            (i for i, canasta in enumerate(canastas) if len(canasta) < 3),
            None,
        )
        if destino is None:
            # Ultimo recurso: reemplazar la categoria que mas se repite.
            conteo = Counter(c for canasta in canastas for c in canasta)
            destino = next(
                i
                for i, canasta in enumerate(canastas)
                if max(conteo[c] for c in canasta) == max(conteo.values())
            )
            canastas[destino].pop()
        canastas[destino].append(categoria)
        forzadas.append((categoria, destino + 1))

    with open(SALIDA, "w", encoding="utf-8", newline="") as f:
        f.write("# CANASTAS DE TRABAJO - EL AUTOR LAS ASUME COMO REALES (diciembre 2026)\n")
        f.write("# 45 canastas; la frecuencia de cada categoria sigue sus unidades vendidas\n")
        f.write("# en 30 dias (docs/rotacion_categoria.csv). El sistema no entrega el detalle\n")
        f.write("# por ticket, asi que se declara ese origen.\n")
        f.write("# Una fila por categoria de cada canasta. Las lineas con # se ignoran.\n")
        f.write("venta_id,categoria\n")
        for i, canasta in enumerate(canastas, start=1):
            for categoria in sorted(canasta):
                f.write(f"{i},{categoria}\n")

    total = sum(len(c) for c in canastas)
    frecuencia = Counter(c for canasta in canastas for c in canasta)
    presencia = Counter(c for canasta in canastas for c in set(canasta))

    print(f"Canastas: {len(canastas)} | Categorias: {total} | Promedio: {total/len(canastas):.3f}")
    print(f"Semilla: {SEMILLA} | Forzadas por cobertura: {forzadas or 'ninguna'}")
    print("\nFRECUENCIA EN LAS CANASTAS")
    print(f"{'Categoria':20} {'Apar.':>6} {'% canastas':>11} {'Unid. 30d':>10} {'% unidades':>11}")
    for cat, u in sorted(unidades.items(), key=lambda x: -x[1]):
        print(
            f"{cat:20} {presencia[cat]:6d} {presencia[cat]/len(canastas)*100:10.1f}% "
            f"{u:10d} {u/sum(unidades.values())*100:10.2f}%"
        )
    print(f"\nGuardado: {SALIDA}")


if __name__ == "__main__":
    main()
