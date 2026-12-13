"""Cruza las ventas de 30 dias con el inventario y resume la rotacion real.

Entradas (no se guardan en el repositorio porque son datos del negocio):
  - inventario_valorado_2026-12-09.csv  (Producto;...;Categoria;...)
  - productos_vendidos_30d_2026-12-12.csv (Producto;Unidades;Vendido (Bs);...)

Salidas:
  - data/productos_categoria.csv   producto -> categoria del modelo
  - docs/rotacion_categoria.csv    unidades y monto por categoria

Uso:
  python analisis/rotacion.py [ruta_inventario] [ruta_ventas]
"""

import csv
import re
import sys
import unicodedata
from collections import defaultdict

INV = (
    sys.argv[1]
    if len(sys.argv) > 1
    else r"C:\Users\VICTUS\OneDrive\Escritorio\inventario_valorado_2026-12-09.csv"
)
VEN = (
    sys.argv[2]
    if len(sys.argv) > 2
    else r"C:\Users\VICTUS\OneDrive\Escritorio\productos_vendidos_30d_2026-12-12.csv"
)
SALIDA_PRODUCTOS = "data/productos_categoria.csv"
SALIDA_ROTACION = "docs/rotacion_categoria.csv"

RESUMEN = {
    "vendido (bs)", "utilidad (bs)", "unidades", "productos", "margen %",
    "mas vendidos (monto) orden", "menos vendidos (monto) orden",
}

MAPA_CATEGORIA = {
    "abarrotes": "abarrotes",
    "bebidas": "bebidas",
    "cuidado personal": "cuidado_personal",
    "limpieza del hogar": "limpieza",
    "lacteos y helados": "lacteos",
    "golosinas y galletas": "golosinas",
    "hogar y varios": "hogar",
    "snacks": "snacks",
    "cigarrillos": "cigarrillos",
    "mascotas": "mascotas",
    "congelados": "congelados",
}

# Helados: dentro de "Lácteos y helados" van a congelados.
HELADOS = (
    "cassatta", "cono ", "copa helada", "tentacion", "sandwich",
    "vaquita", "negrito", "rocky", "brownie", "megacono", "lenguix",
    "alfredo de canela", "familiar", "delipop", "granizado", "oveja negra",
)

ALIAS = {
    "pan casero": "abarrotes",
    "powerade multifruta 990 ml": "bebidas",
    "perlita extra plancha pack 2x1": "limpieza",
    "promo hadoquera l torito 20 u": "abarrotes",
    "famosa tallarin 1k": "abarrotes",
    "tira x5 ever bacon s c 24 g": "abarrotes",
    "gusta pollo 7g tira 10u": "abarrotes",
    "torito zampona 330 g": "abarrotes",
    "coca cola 300 ml": "bebidas",
    "torito mortadela cazador 140g": "abarrotes",
    "crema de placenta de ballerina": "cuidado_personal",
    "fridosita pollo 2 u 83 g": "congelados",
    "detergente omo limon 650 g": "limpieza",
    "suprema 1 k": "abarrotes",
    "del valle durazno 1 l": "bebidas",
    "queso de chancho torito": "congelados",
    "fridosa filete pollo 2 u 138 g": "congelados",
    "san gabriel cream cracker galleta agua 220 gr": "golosinas",
    "delizia sandwich": "congelados",
    "famosa 400 g": "abarrotes",
    "kris mayonesa 980 ml": "abarrotes",
    "ice frut mango 2 l": "bebidas",
    "gusta carne costilla 7g tira 10u": "abarrotes",
    "powerade multifruta 473 ml": "bebidas",
    "nescafe dolca original 170 g": "abarrotes",
    "extracto de tomate cajamar 140 g": "abarrotes",
    "detergente accion completa bristar 2000 g": "limpieza",
    "fridosa nuggets pollo crocante 300g caja": "congelados",
    "choco kids bolsa 400 g": "abarrotes",
    "pepsi 500 ml": "bebidas",
    "perlita extra naranja plancha": "limpieza",
    "crema de enjuague 900 g": "cuidado_personal",
    "mc food caldo de fricase 100gr": "abarrotes",
    "ceibo barra de chocolate castana amazonica 100g": "golosinas",
    "torito salchicha familiar 10u": "abarrotes",
    "surf bicarbonato coco 650 g": "limpieza",
    "lidita atun 170 g": "abarrotes",
    "luka 75 g": "snacks",
    "cocaquina 750 ml": "bebidas",
    "maximo bolsa carne 85 g": "snacks",
    "kris nectar mandarina 1lt": "bebidas",
    "delizia vaquita leche": "congelados",
    "famosa paq 20 u 400 g": "abarrotes",
    "toddy 1 8 kg": "abarrotes",
    "fridosa de res 12 u 83g": "congelados",
    "pil leche bolsa polvo 760 g": "lacteos",
    "famosa paq 10 u 400 g": "abarrotes",
    "san lucas sardina 425 g": "abarrotes",
    "shampoo ballerina palta": "cuidado_personal",
    "fridosa de res 1x2 166g": "congelados",
    "nosotras 8u": "cuidado_personal",
    "famosa largos 400g": "abarrotes",
    "kriskao 1000g": "abarrotes",
    "chanceler whisky": "bebidas",
    "pack x2 bristar lavavajilla 1050 ml": "limpieza",
    "la suprema crackers 1 kg": "golosinas",
    "axe 150 ml green geranium": "cuidado_personal",
    "ceibo barra de chocolate mani tostado 100g": "golosinas",
    "axe 150 ml ice chill": "cuidado_personal",
    "ola lavavajillas 1 05 l": "limpieza",
    "princesa avena mujer 400 gr": "abarrotes",
    "torito tocino ahumado": "abarrotes",
    "ladysoft normal 10 u": "cuidado_personal",
    "del valle manzana pack x6 200 ml": "bebidas",
    "bristar spray mango 360 ml": "limpieza",
    "los andes trigo en grano 454 g": "abarrotes",
    "harry limonero 632 ml": "bebidas",
    "maruchan sobre res 85g": "abarrotes",
    "salvietti papaya 1 l": "bebidas",
    "jabon bolivar antibacterial 190 g": "cuidado_personal",
    "maximo bolsa pollo picante 85 g": "snacks",
    "kris nectar naranja 1lt": "bebidas",
    "delizia delipop cherry": "congelados",
    "famosa tallarin 1 k paq x 10": "abarrotes",
    "tenis t adolescente melthon": "hogar",
    "famosa harina 11 5kg": "abarrotes",
    "aceite de oliva don boscolo 2 l": "abarrotes",
    "ceibo cocoa 500g": "abarrotes",
    "miel inalpa fresco 430g": "abarrotes",
    "don maximo 10p 400 g": "abarrotes",
    "ecco 170g": "abarrotes",
    "chocolike bolsa 1000 g": "abarrotes",
    "shampoo sedal luminous uv 850 ml": "cuidado_personal",
    "princesa choco leo": "golosinas",
    "te paris gold 100 u": "abarrotes",
    "yogurt coco delizia 2 l": "lacteos",
    "dove original 3x90g": "cuidado_personal",
    "shampoo liz a coco": "cuidado_personal",
    "gustossi cracker 1 kg": "golosinas",
    "axe 150 ml cherry spritz": "cuidado_personal",
    "shampoo liz ev coco 900 ml": "cuidado_personal",
    "liz jaboncillo liquido 900 ml sachet": "cuidado_personal",
    "delizia familiar pasas al ron 850 ml": "congelados",
    "aceite de oliva don boscolo 250 ml": "abarrotes",
    "cepillo dr dent suave 2 pack": "cuidado_personal",
    "acondicionador ballerina granada": "cuidado_personal",
    "cepillo dr dent super max 5 u": "cuidado_personal",
    "shampoo selfy uso diario 900 g": "cuidado_personal",
    "shampoo selfy cebolla 900 g": "cuidado_personal",
    "ola lav limon 900 ml": "limpieza",
    "surf bicarbonato rosas 650 g": "limpieza",
    "costa choco donuts 216 gr": "golosinas",
    "ambientador en aerosol bristar 360 ml": "limpieza",
    "poett totes 225g": "limpieza",
    "lidita pescado entero 425 g": "abarrotes",
    "bristar ac limon 700 g": "limpieza",
    "lavandina bristar 1000 ml": "limpieza",
    "lux jazmin cremoso 120 g": "cuidado_personal",
    "bristar lavavajilla 600 ml": "limpieza",
    "nickos comino molido frasco": "abarrotes",
    "nickos sal de ajo": "abarrotes",
    "nickos trigo": "abarrotes",
    "jaboncillo dove cuidado i 90 g": "cuidado_personal",
    "gelly light gelatina pina 100 gr": "abarrotes",
    "gelly light frutilla 100 g": "abarrotes",
    "kris gelatina frambuesa 250 gr": "abarrotes",
    "kris costilla tira 10 u 7 8 g": "abarrotes",
    "kris nectar damasco 1lt": "bebidas",
}


def norm(texto):
    texto = unicodedata.normalize("NFKD", texto)
    texto = "".join(c for c in texto if not unicodedata.combining(c))
    texto = texto.lower()
    texto = re.sub(r"[^a-z0-9]+", " ", texto)
    return re.sub(r"\s+", " ", texto).strip()


inventario = {}
with open(INV, encoding="utf-8-sig", newline="") as f:
    for fila in csv.DictReader(f, delimiter=";"):
        nombre = (fila.get("Producto") or "").strip()
        categoria = (fila.get("Categoria") or "").strip()
        if nombre and categoria:
            inventario[norm(nombre)] = MAPA_CATEGORIA.get(norm(categoria), norm(categoria))

ventas = []
with open(VEN, encoding="utf-8-sig", newline="") as f:
    for fila in csv.DictReader(f, delimiter=";"):
        prod = (fila.get("Producto") or "").strip()
        uni = (fila.get("Unidades") or "").strip()
        if not prod or not uni.isdigit() or norm(prod) in RESUMEN:
            continue
        vendido = (fila.get("Vendido (Bs)") or "0").strip().replace(",", ".")
        ventas.append((prod, int(uni), float(vendido or 0)))


def mapeo_de(prod):
    """Devuelve (categoria_negocio, categoria_modelo, fuente).

    `categoria_negocio` es la de los 11 rubros del inventario. `categoria_modelo`
    es la que usa el simulador. Solo difieren en dos casos:
      - PAN CASERO: negocio = abarrotes (confirmado por el autor), modelo = pan,
        porque tiene un punto de venta propio en la entrada y el modelo necesita
        una parada distinta para no mandar todo abarrotes al estante del pan.
      - Helados del rubro "Lacteos y helados": negocio = lacteos, modelo =
        congelados, porque en el local estan en el congelador.
    """
    clave = norm(prod)
    if clave == "pan casero":
        return "abarrotes", "pan", "pan casero (confirmado; separado para el recorrido)"
    if clave in inventario:
        cat = inventario[clave]
        if cat == "lacteos" and any(k in clave for k in HELADOS):
            return "lacteos", "congelados", "inventario (helado de lacteos)"
        return cat, cat, "inventario"
    if clave in ALIAS:
        cat = ALIAS[clave]
        return cat, cat, "alias revisado a mano"
    return None, None, None


def categoria_de(prod):
    return mapeo_de(prod)[1]


productos = []
sin_mapa = []
por_modelo = defaultdict(
    lambda: {"unidades": 0, "vendido": 0.0, "productos": 0}
)
por_detalle = defaultdict(
    lambda: {"unidades": 0, "vendido": 0.0, "productos": 0}
)

for prod, uni, vendido in ventas:
    negocio, modelo, fuente = mapeo_de(prod)
    if modelo is None:
        sin_mapa.append((prod, uni))
        continue
    productos.append((prod, negocio, modelo, uni, vendido, fuente))
    por_modelo[modelo]["unidades"] += uni
    por_modelo[modelo]["vendido"] += vendido
    por_modelo[modelo]["productos"] += 1
    por_detalle[(negocio, modelo)]["unidades"] += uni
    por_detalle[(negocio, modelo)]["vendido"] += vendido
    por_detalle[(negocio, modelo)]["productos"] += 1

total_unidades = sum(u for _, u, _ in ventas)
total_vendido = sum(v for _, _, v in ventas)

print(f"Productos: {len(ventas)} | Unidades: {total_unidades} | Vendido: Bs {total_vendido:,.2f}")
print(f"Sin mapear: {len(sin_mapa)} productos, {sum(u for _, u in sin_mapa)} unidades")
for p, u in sin_mapa:
    print("  SIN MAPA:", u, p)
if sin_mapa:
    raise SystemExit("Hay productos sin categoria: revisar el mapa antes de continuar.")

print("\nROTACION REAL POR CATEGORIA DEL MODELO (unidades, 30 dias):")
print(f"{'Categoria':22} {'Unid.':>7} {'% unid.':>8} {'% Bs':>7} {'Prod.':>6}")
for cat, d in sorted(por_modelo.items(), key=lambda x: -x[1]["unidades"]):
    print(
        f"{cat:22} {d['unidades']:7d} {d['unidades']/total_unidades*100:7.2f}% "
        f"{d['vendido']/total_vendido*100:6.2f}% {d['productos']:6d}"
    )

print("\nDETALLE NEGOCIO -> MODELO:")
for (negocio, modelo), d in sorted(
    por_detalle.items(), key=lambda x: -x[1]["unidades"]
):
    print(
        f"  {negocio:18} -> {modelo:18} {d['unidades']:5d} u "
        f"({d['unidades']/total_unidades*100:5.2f}%)"
    )

# Archivo producto -> categoria, para auditar el cruce.
productos.sort(key=lambda fila: (-fila[3], fila[0]))
with open(SALIDA_PRODUCTOS, "w", encoding="utf-8", newline="") as f:
    escritor = csv.writer(f, delimiter=",")
    escritor.writerow(
        [
            "producto",
            "categoria_negocio",
            "categoria_modelo",
            "unidades",
            "vendido_bs",
            "fuente",
        ]
    )
    for prod, negocio, modelo, uni, vendido, fuente in productos:
        escritor.writerow(
            [prod, negocio, modelo, uni, f"{vendido:.2f}", fuente]
        )

# Tabla de rotacion por categoria, para el informe.
with open(SALIDA_ROTACION, "w", encoding="utf-8", newline="") as f:
    escritor = csv.writer(f, delimiter=",")
    escritor.writerow(
        [
            "categoria_negocio",
            "categoria_modelo",
            "unidades",
            "porcentaje_unidades",
            "vendido_bs",
            "porcentaje_bs",
            "productos",
        ]
    )
    for (negocio, modelo), d in sorted(
        por_detalle.items(), key=lambda x: -x[1]["unidades"]
    ):
        escritor.writerow(
            [
                negocio,
                modelo,
                d["unidades"],
                f"{d['unidades'] / total_unidades * 100:.4f}",
                f"{d['vendido']:.2f}",
                f"{d['vendido'] / total_vendido * 100:.4f}",
                d["productos"],
            ]
        )

print(f"\nGuardado: {SALIDA_PRODUCTOS} ({len(productos)} productos)")
print(f"Guardado: {SALIDA_ROTACION}")
print("Nota: PAN CASERO sigue siendo abarrotes en la contabilidad, pero el modelo")
print("lo separa como 'pan' porque tiene su propio punto de venta en la entrada.")
print("Los alias revisados estan marcados en productos_categoria.csv.")
