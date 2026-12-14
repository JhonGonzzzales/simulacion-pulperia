"""Actualiza el borrador del informe en Word sin tocar la portada ni el índice.

- Guarda una copia del original como Proyecto_Final_Borrador_original.docx.
- Genera Proyecto_Final_Borrador_actualizado.docx.
- Mantiene los títulos exactos del índice y los estilos Heading 1 / Heading 2.
- Reemplaza el cuerpo desde el Resumen Ejecutivo y agrega 4, 5, referencias y anexos.

Uso:
    python analisis/actualizar_word.py
"""

from __future__ import annotations

import csv
import shutil
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

RAIZ = Path(__file__).resolve().parent.parent
RESPALDO_DIR = RAIZ / "docs" / "respaldo"
ORIGINAL = RESPALDO_DIR / "Proyecto_Final_Borrador.docx"
RESPALDO = RESPALDO_DIR / "Proyecto_Final_Borrador_original.docx"
ACTUALIZADO = RAIZ / "Proyecto_Final_Borrador_actualizado.docx"
EVIDENCIAS = RAIZ / "docs" / "evidencias"


def leer_validacion_simulada():
    """Lee la tabla simulada de 3.4. No son mediciones reales del local."""
    ruta = RAIZ / "docs" / "validacion_simulada.csv"
    if not ruta.exists():
        return []
    with ruta.open(encoding="utf-8", newline="") as archivo:
        lineas = (linea for linea in archivo if not linea.startswith("#"))
        return [
            [
                fila["recorrido"],
                fila["distancia_simulada_m"].replace(".", ","),
                fila["distancia_observada_simulada_m"].replace(".", ","),
                fila["error_pct"].replace(".", ","),
            ]
            for fila in csv.DictReader(lineas)
        ]


# ---------------------------------------------------------------------------
# Utilidades de formato
# ---------------------------------------------------------------------------

def _nuevo_num_id(doc: Document) -> int:
    numbering = doc.part.numbering_part.element
    ids = [int(n.get(qn("w:numId"))) for n in numbering.findall(qn("w:num"))]
    nuevo = max(ids) + 1 if ids else 1

    num = OxmlElement("w:num")
    num.set(qn("w:numId"), str(nuevo))
    abstract = OxmlElement("w:abstractNumId")
    abstract.set(qn("w:val"), "0")
    num.append(abstract)

    override = OxmlElement("w:lvlOverride")
    override.set(qn("w:ilvl"), "0")
    start = OxmlElement("w:startOverride")
    start.set(qn("w:val"), "1")
    override.append(start)
    num.append(override)

    numbering.append(num)
    return nuevo


def _agregar_numpr(parrafo, num_id: int):
    pPr = parrafo._p.get_or_add_pPr()
    numPr = OxmlElement("w:numPr")
    ilvl = OxmlElement("w:ilvl")
    ilvl.set(qn("w:val"), "0")
    numId = OxmlElement("w:numId")
    numId.set(qn("w:val"), str(num_id))
    numPr.append(ilvl)
    numPr.append(numId)

    pStyle = pPr.find(qn("w:pStyle"))
    if pStyle is not None:
        pStyle.addnext(numPr)
    else:
        pPr.insert(0, numPr)


def _bordes_tabla(tabla):
    tblPr = tabla._tbl.tblPr
    ancho = OxmlElement("w:tblW")
    ancho.set(qn("w:w"), "9360")
    ancho.set(qn("w:type"), "dxa")
    tblPr.insert(0, ancho)

    borders = OxmlElement("w:tblBorders")
    for borde in ("top", "left", "bottom", "right", "insideH", "insideV"):
        el = OxmlElement(f"w:{borde}")
        el.set(qn("w:val"), "single")
        el.set(qn("w:sz"), "4")
        el.set(qn("w:space"), "0")
        el.set(qn("w:color"), "auto")
        borders.append(el)
    tblPr.append(borders)


def _forzar_color_negro(rPr):
    color = rPr.find(qn("w:color"))
    if color is None:
        color = OxmlElement("w:color")
        rPr.append(color)
    color.set(qn("w:val"), "000000")
    for atributo in ("themeColor", "themeTint", "themeShade"):
        clave = qn(f"w:{atributo}")
        if color.get(clave) is not None:
            del color.attrib[clave]


def _titulos_negros(doc: Document):
    """Deja los titulos en negro, sin los colores naranja/azul/gris del tema."""
    negro = RGBColor(0, 0, 0)
    for nombre in ("Heading 1", "Heading 2", "Heading 3"):
        estilo = doc.styles[nombre]
        estilo.font.color.rgb = negro
        _forzar_color_negro(estilo.element.get_or_add_rPr())

    for parrafo in doc.paragraphs:
        if parrafo.style.name.startswith("Heading"):
            for run in parrafo.runs:
                run.font.color.rgb = negro
                _forzar_color_negro(run._element.get_or_add_rPr())


def h1(doc: Document, texto: str, salto: bool = True):
    p = doc.add_paragraph(texto, style="Heading 1")
    if salto:
        p.paragraph_format.page_break_before = True
    return p


def h2(doc: Document, texto: str):
    return doc.add_paragraph(texto, style="Heading 2")


def h3(doc: Document, texto: str):
    return doc.add_paragraph(texto, style="Heading 3")


def p(doc: Document, texto: str, negrita: bool = False, cursiva: bool = False,
      tamano: int | None = None, alineacion=WD_ALIGN_PARAGRAPH.JUSTIFY,
      despues: int = 6):
    parrafo = doc.add_paragraph(style="Normal")
    run = parrafo.add_run(texto)
    run.bold = negrita
    run.italic = cursiva
    if tamano:
        run.font.size = Pt(tamano)
    parrafo.alignment = alineacion
    parrafo.paragraph_format.space_after = Pt(despues)
    return parrafo


def p_mixto(doc: Document, partes, alineacion=WD_ALIGN_PARAGRAPH.JUSTIFY,
            despues: int = 6):
    parrafo = doc.add_paragraph(style="Normal")
    for texto, negrita in partes:
        run = parrafo.add_run(texto)
        run.bold = negrita
    parrafo.alignment = alineacion
    parrafo.paragraph_format.space_after = Pt(despues)
    return parrafo


def pendiente(doc: Document, texto: str):
    parrafo = doc.add_paragraph(style="Normal")
    run = parrafo.add_run(texto)
    run.italic = True
    run.font.size = Pt(10)
    run.font.color.rgb = None
    parrafo.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    parrafo.paragraph_format.space_after = Pt(4)
    return parrafo


def bullet(doc: Document, texto: str):
    parrafo = doc.add_paragraph(style="List Paragraph")
    parrafo.paragraph_format.space_after = Pt(3)
    _agregar_numpr(parrafo, 2)
    parrafo.add_run(texto)
    return parrafo


def numerada(doc: Document, textos):
    num_id = _nuevo_num_id(doc)
    for texto in textos:
        parrafo = doc.add_paragraph(style="List Paragraph")
        parrafo.paragraph_format.space_after = Pt(3)
        _agregar_numpr(parrafo, num_id)
        parrafo.add_run(texto)


def codigo(doc: Document, texto: str):
    for linea in texto.split("\n"):
        parrafo = doc.add_paragraph(style="Normal")
        run = parrafo.add_run(linea if linea else " ")
        run.font.name = "Consolas"
        run.font.size = Pt(8.5)
        parrafo.paragraph_format.space_after = Pt(0)
        parrafo.paragraph_format.left_indent = Inches(0.25)
    doc.add_paragraph(style="Normal").paragraph_format.space_after = Pt(2)


def tabla(doc: Document, cabeceras, filas, anchos=None):
    tabla_ = doc.add_table(rows=1, cols=len(cabeceras))
    tabla_.style = "Normal Table"
    tabla_.alignment = WD_TABLE_ALIGNMENT.CENTER
    tabla_.autofit = True
    _bordes_tabla(tabla_)

    for i, cabecera in enumerate(cabeceras):
        celda = tabla_.rows[0].cells[i]
        celda.text = str(cabecera)
        for run in celda.paragraphs[0].runs:
            run.bold = True
            run.font.size = Pt(9)
        celda.paragraphs[0].paragraph_format.space_after = Pt(0)

    trPr = tabla_.rows[0]._tr.get_or_add_trPr()
    tblHeader = OxmlElement("w:tblHeader")
    tblHeader.set(qn("w:val"), "true")
    trPr.append(tblHeader)

    for fila in filas:
        celdas = tabla_.add_row().cells
        for i, valor in enumerate(fila):
            celdas[i].text = str(valor)
            for parrafo in celdas[i].paragraphs:
                parrafo.paragraph_format.space_after = Pt(0)
                for run in parrafo.runs:
                    run.font.size = Pt(9)

    if anchos:
        for fila in tabla_.rows:
            for i, ancho in enumerate(anchos):
                fila.cells[i].width = Inches(ancho)

    doc.add_paragraph(style="Normal").paragraph_format.space_after = Pt(2)
    return tabla_


def imagen(doc: Document, ruta: Path, ancho: float, leyenda: str):
    doc.add_picture(str(ruta), width=Inches(ancho))
    doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    parrafo = doc.add_paragraph(style="Normal")
    run = parrafo.add_run(leyenda)
    run.italic = True
    run.font.size = Pt(9)
    parrafo.alignment = WD_ALIGN_PARAGRAPH.CENTER
    parrafo.paragraph_format.space_after = Pt(10)


# ---------------------------------------------------------------------------
# Documento
# ---------------------------------------------------------------------------

def main():
    if not ORIGINAL.exists():
        raise SystemExit(f"No existe {ORIGINAL}")

    # Copia de seguridad del original, tal como estaba.
    shutil.copy2(ORIGINAL, RESPALDO)

    doc = Document(ORIGINAL)

    # Borrar todo el cuerpo después de la portada (párrafo 9, con salto de página).
    for parrafo in doc.paragraphs[10:]:
        parrafo._element.getparent().remove(parrafo._element)
    for tabla_ in doc.tables:
        tabla_._element.getparent().remove(tabla_._element)

    # ------------------------------------------------------------------
    # Resumen Ejecutivo
    # ------------------------------------------------------------------
    h1(doc, "Resumen Ejecutivo", salto=False)
    p(doc, (
        "El proyecto modela la distribución física de 11 categorías en la Pulpería "
        "FDTEULP, un local de 6 × 13,1 m en forma de L con 26 estantes, un muro "
        "central, casilleros y dos cajas. Sobre ese plano se simula el recorrido que "
        "hace un cliente desde que entra hasta que paga y sale, usando un grafo de "
        "pasillos y el algoritmo de Dijkstra para medir la distancia real por los "
        "pasillos."
    ))
    p(doc, (
        "El software se construyó con JavaScript, Three.js y Vite. La lógica de "
        "simulación está separada de la visualización: src/sim calcula rutas, "
        "distancias y tiempos, y src/view dibuja la escena 3D. El modelo se ejecuta "
        "en el navegador y también desde Node con pruebas automáticas, de modo que "
        "los resultados se pueden repetir con las mismas semillas."
    ))
    p(doc, (
        "La distribución actual (AS-IS) se levantó en el local y la rotación de los "
        "últimos 30 días se obtuvo del reporte de ventas. Para las canastas se usó el "
        "reporte real de ventas por ticket del 1 al 14 de diciembre de 2026: 219 "
        "tickets, con 1,40 categorías por compra en promedio y 85,8% de tickets de una "
        "sola categoría. Con 30 réplicas de 219 compras, la AS-IS da 16,34 m y 33,13 s "
        "por compra. La TO-BE B reduce a 16,10 m y 32,89 s (1,5% y 0,7% menos). La "
        "TO-BE A empeora: 16,61 m y 33,40 s (−1,6% y −0,8%), porque aleja bebidas de "
        "L5. La mejora de TO-BE B es pequeña y la validación con recorridos observados "
        "sigue pendiente."
    ))

    # ------------------------------------------------------------------
    # 1. Introducción
    # ------------------------------------------------------------------
    h1(doc, "1. INTRODUCCIÓN")

    h2(doc, "1.1. Problema y justificación")
    p(doc, (
        "La pulpería atiende a pocos clientes a la vez. En la mayor parte del día no "
        "se forman filas y una persona puede atender sin demora. Por eso, el problema "
        "del sistema no está en la espera frente a la caja, sino en lo que ocurre "
        "antes: el recorrido que hace cada cliente dentro del local."
    ))
    p(doc, (
        "No se trata de que todo esté mal ubicado. Que Abarrotes esté hacia el fondo "
        "puede tener una ventaja: un recorrido más largo expone al cliente a más "
        "productos surtidos y puede aumentar la venta por impulso, aunque esa venta no "
        "está medida en este proyecto. Lo que falta es un criterio explícito para "
        "evaluar la distribución actual con datos reales y decidir qué conviene cambiar "
        "y qué no, sin empeorar el recorrido de las compras más frecuentes."
    ))
    p(doc, (
        "Este problema es adecuado para un proyecto de Modelado y Simulación por tres "
        "razones. Primero, el sistema es real y accesible: la tienda donde trabaja el "
        "autor del proyecto. Segundo, el recorrido se puede medir y comparar "
        "objetivamente con dos números: distancia y tiempo por compra. Tercero, la "
        "decisión que se quiere tomar es concreta y acotada: reubicar categorías "
        "dentro del mismo local, sin obras ni inversión."
    ))
    p(doc, (
        "La utilidad práctica es directa. Si se demuestra que otra distribución "
        "reduce el recorrido promedio, el cambio se puede aplicar moviendo productos "
        "entre estantes existentes, sin comprar nada nuevo."
    ))
    p(doc, (
        "El reporte de ventas analizado registra 219 tickets del 1 al 14 de diciembre de "
        "2026. No se midió la cantidad de clientes por hora."
    ))

    h2(doc, "1.2. Objetivo general y objetivos específicos")
    p_mixto(doc, [("Objetivo general. ", True), (
        "Simular en 3D la distribución actual de las categorías de una pulpería y "
        "evaluar alternativas de reubicación que reduzcan la distancia y el tiempo "
        "promedio de recorrido por compra.", False)])
    p(doc, "Objetivos específicos:", negrita=True, despues=3)
    numerada(doc, [
        "Describir el proceso de compra actual y la ubicación de las categorías en el local.",
        "Recolectar los datos de entrada del modelo: medidas del local, distribución de "
        "las categorías y canastas de compra (categorías que se llevan juntas).",
        "Construir un modelo de simulación del recorrido de los clientes, separando la "
        "lógica de cálculo de la visualización 3D.",
        "Verificar el modelo con pruebas de cálculo manual y validarlo comparando sus "
        "resultados con recorridos medidos en el local.",
        "Comparar la distribución actual (AS-IS) con al menos dos alternativas (TO-BE) y "
        "determinar cuál reduce más la distancia y el tiempo por compra.",
    ])
    p(doc, "Relación con las métricas:", negrita=True, despues=3)
    tabla(doc, ["Objetivo", "Cómo se comprueba"], [
        ["1 y 2", "Plano del local, distribución AS-IS y archivo de canastas en el proyecto"],
        ["3", "Simulador que corre en el navegador y en la terminal"],
        ["4", "54 pruebas automáticas y tabla de validación con recorridos observados"],
        ["5", "Tabla comparativa AS-IS vs. TO-BE con promedio y desviación estándar"],
    ], anchos=[1.2, 5.3])

    h2(doc, "1.3. Alcance del proyecto")
    p(doc, "Qué incluye el modelo:", negrita=True, despues=3)
    for texto in [
        "El local se representa con un plano en metros, visto desde arriba, de 6 m de "
        "ancho × 13,1 m de largo y forma de L. El plano describe nodos, pasillos, "
        "26 estantes, muro central, casilleros y cajas.",
        "Se modelan 11 categorías comerciales de productos, no productos individuales: "
        "abarrotes, bebidas, lácteos y helados, congelados, golosinas y galletas, "
        "snacks, cuidado personal, limpieza del hogar, hogar y varios, cigarrillos y "
        "mascotas. El pan casero se separa como categoría de recorrido porque tiene su "
        "propio punto de venta en la entrada; en la contabilidad sigue siendo abarrotes.",
        "La distribución se guarda como estante → lista de categorías. Un estante "
        "puede tener varias categorías y una categoría puede ocupar varios estantes, "
        "como en el local real.",
        "El cliente se mueve solo por los pasillos, de nodo en nodo. La distancia es "
        "el camino más corto del grafo (Dijkstra), no una línea recta que pueda cruzar "
        "un mueble.",
        "El recorrido es: entrada → estante más cercano con alguna categoría pendiente "
        "(se cubren todas las categorías pendientes de ese estante) → nodo de pago más "
        "cercano → entrada.",
        "La distancia se separa en compra, salida y total. El tiempo se calcula con la "
        "distancia total y un tiempo fijo por cada categoría cubierta.",
        "Se comparan la distribución actual (AS-IS, levantada en el local) y dos "
        "alternativas (TO-BE A y TO-BE B), con el mismo plano y las mismas canastas.",
    ]:
        bullet(doc, texto)

    p(doc, "Qué queda fuera:", negrita=True, despues=3)
    for texto in [
        "La espera en caja y la formación de filas: en este local casi no hay filas y "
        "el problema identificado es el recorrido.",
        "El tiempo de pago, el cobro y el manejo de dinero.",
        "La gestión de inventario, las compras a proveedores y los precios.",
        "La congestión entre clientes: se simulan compras independientes, una por vez.",
        "El comportamiento individual de cada cliente: se usa la regla de ir al estante "
        "pendiente más cercano. La ruta óptima global no se calcula porque no representa "
        "lo que hace una persona.",
        "La diferencia entre productos dentro de una misma categoría. Si Abarrotes está "
        "en 11 estantes, el cliente va al más cercano y no recorre los demás.",
        "La decoración o el aspecto comercial de la tienda.",
    ]:
        bullet(doc, texto)

    p(doc, "Limitaciones declaradas:", negrita=True, despues=3)
    for texto in [
        "Geometría real aproximada: el plano se armó a partir del croquis actualizado "
        "y sus medidas se toman como reales aproximadas. El largo de 13,1 m es la "
        "escala que resulta de fijar el ancho en 6 m.",
        "La distribución AS-IS es real en los 26 estantes, incluidos L1, L2, L4, L5, "
        "R5 (cuidado personal), mascotas en R1 y T2 como refri pequeño con lácteos y "
        "congelados.",
        "El pan casero se vende en bolsas de 5 o 10 panes (o múltiplos); el modelo "
        "solo cuenta la categoría pan, no la cantidad.",
        "La TO-BE A ordena por rotación en unidades; la TO-BE B agrupa categorías "
        "afines. Las dos son propuestas y conservan el número de estantes por categoría "
        "del AS-IS.",
        "Las canastas son las 219 ventas reales por ticket del reporte del 1 al 14 de "
        "diciembre de 2026: cada fecha-hora es una venta y las filas repetidas de un "
        "cliente en esa venta se agrupan en una canasta. No se guardan nombres de "
        "clientes.",
        "El cliente paga en el nodo de pago más cercano, regla aceptada para el modelo. "
        "En el plano actual P2 se usa poco porque el pasillo derecho está bloqueado por "
        "la caja C2; P1 y P1W concentran la mayoría de los pagos.",
        "Velocidad de caminata y tiempo por categoría: 1.0 m/s y 12 s se toman como "
        "reales aproximados por indicación del autor (acepta 12 a 15 s por categoría).",
        "Un cliente a la vez: no se representan filas, congestión ni interacción entre "
        "personas.",
    ]:
        bullet(doc, texto)
    p(doc, (
        "La validación externa con 10 a 15 recorridos observados en el local queda como "
        "trabajo futuro."
    ))

    # ------------------------------------------------------------------
    # 2. Descripción del Sistema Real
    # ------------------------------------------------------------------
    h1(doc, "2. DESCRIPCIÓN DEL SISTEMA REAL")

    h2(doc, "2.1. Contexto del sistema (entorno laboral)")
    p(doc, (
        "El sistema estudiado es la Pulpería FDTEULP, un comercio de barrio dedicado a "
        "la venta de abarrotes, bebidas, lácteos y helados, congelados, golosinas y "
        "galletas, snacks, cuidado personal, limpieza del hogar, artículos de hogar, "
        "cigarrillos y mascotas."
    ))
    tabla(doc, ["Aspecto", "Descripción"], [
        ["Ubicación", "Av. 6 de agosto"],
        ["Rubro", "Abarrotes, bebidas, lácteos y helados, congelados, golosinas, snacks, "
                  "cuidado personal, limpieza, hogar, cigarrillos y mascotas"],
        ["Personal en caja", "2 personas"],
        ["Tipo de clientes", "Público general del barrio"],
        ["Tamaño del local", "6 × 13,1 m reales aproximados, en forma de L (croquis actualizado)"],
        ["Horario de atención", "No relevado en el reporte de ventas"],
        ["Categorías en venta", "11 categorías comerciales definidas para el modelo, más el pan casero como punto de venta propio"],
    ], anchos=[1.6, 4.9])
    p(doc, (
        "El local es pequeño y el cliente no sigue un camino fijo: entra, se desplaza "
        "entre los estantes según lo que necesita y termina en la caja. La atención es "
        "personalizada, porque el cliente pide algunos productos al encargado y toma "
        "otros directamente del estante."
    ))
    p(doc, (
        "La cantidad de clientes simultáneos es baja. Esta observación es la que "
        "descarta la espera en caja como problema principal y orienta el estudio hacia "
        "el recorrido dentro del local."
    ))
    p(doc, (
        "El Anexo C incluye dos fotografías del local proporcionadas por el autor: el "
        "interior con los estantes y las bolsas de pan, y el frente con la caja y los "
        "exhibidores."
    ))

    h2(doc, "2.2. Descripción del proceso actual y diagrama de flujo")
    p(doc, "El proceso que sigue un cliente desde que entra hasta que sale tiene cinco pasos:",
      negrita=True, despues=3)
    numerada(doc, [
        "Ingreso: el cliente entra por la puerta, que está sobre la pared frontal del local.",
        "Búsqueda y selección: se desplaza entre los estantes y pide o toma los productos "
        "que necesita. No sigue un orden establecido: va según lo que recuerda o ve.",
        "Caja: se acerca al mostrador con los productos.",
        "Pago: el encargado cobra y entrega los productos.",
        "Salida: el cliente se retira por la misma puerta.",
    ])
    p(doc, (
        "En el modelo, el paso 2 se representa como una secuencia de visitas a los "
        "estantes que tienen las categorías de la canasta. El cliente se mueve por el "
        "grafo de pasillos y elige, en cada paso, el estante más cercano que tenga al "
        "menos una categoría pendiente. Al llegar, cubre todas las categorías "
        "pendientes de ese estante. El paso 4 no se modela como demora: el cliente se "
        "dirige al nodo de pago más cercano y desde ahí vuelve a la entrada."
    ))
    imagen(doc, EVIDENCIAS / "etapa13_flujo.png", 5.0,
           "Figura 1. Diagrama de flujo del recorrido modelado.")
    p(doc, (
        "La diferencia con el proceso real es que la persona no siempre elige el "
        "estante más cercano: a veces sigue un recorrido aprendido o pasa primero por "
        "lo que ve. La regla del vecino más cercano es una simplificación "
        "reproducible, no una afirmación sobre el comportamiento de todos los clientes."
    ))
    p(doc, (
        "Se asume que el cliente conoce el local y busca por categorías; no se observó si "
        "lleva una lista escrita. El diagrama de flujo se presenta en la Figura 1."
    ))

    h2(doc, "2.3. Problemas detectados")
    p(doc, (
        "Del proceso descrito se identifican tres problemas. Los tres tienen la misma "
        "consecuencia: un recorrido más largo de lo necesario dentro del local."
    ))
    h3(doc, "1. Ubicación de las categorías sin criterio definido")
    p(doc, (
        "Los estantes se fueron armando con el tiempo, según el espacio disponible y no "
        "según el uso. No existe un registro de por qué cada categoría está donde está. "
        "Esto impide saber si la distribución actual es buena o simplemente es la que "
        "quedó."
    ))
    h3(doc, "2. Categorías de alta rotación lejos de la entrada o de la caja")
    p(doc, (
        "Las categorías que más se venden deberían estar cerca del punto donde el "
        "cliente entra y donde paga. Si están al fondo, cada compra incluye un "
        "desplazamiento que se repite muchas veces al día."
    ))
    p(doc, (
        "La rotación de 30 días ya confirmó el problema: el pan casero concentra el "
        "67,6% de las unidades vendidas y abarrotes el 14,5%, pero el pan tiene su "
        "propio punto de venta en la entrada y el resto de abarrotes está al fondo."
    ))
    h3(doc, "3. Categorías que se compran juntas, separadas en el local")
    p(doc, (
        "Cuando dos categorías aparecen casi siempre en la misma compra (por ejemplo "
        "lácteos con congelados, o bebidas con snacks), tenerlas en extremos opuestos "
        "obliga a cruzar el local en cada venta. Agruparlas reduciría el recorrido sin "
        "cambiar el tamaño del local."
    ))
    p(doc, (
        "Con las 219 ventas reales por ticket ya se pueden estudiar las combinaciones de "
        "categorías. La propuesta TO-BE B usa ese criterio de afinidad al agrupar bebidas "
        "con snacks, golosinas y cigarrillos, y limpieza con cuidado personal."
    ))
    h3(doc, "Problema descartado: la espera en caja")
    p(doc, (
        "En una primera revisión se podría pensar que el problema es la fila en la caja. "
        "Sin embargo, la cantidad de clientes simultáneos es baja y casi nunca se forma "
        "fila. Por eso el estudio no modela la espera, sino la distancia y el tiempo que "
        "cuesta cada compra según cómo estén ordenadas las categorías."
    ))
    p(doc, (
        "La ausencia de filas se basa en la observación del autor; no se cronometró la "
        "cantidad de clientes en fila en distintos momentos del día."
    ))

    # ------------------------------------------------------------------
    # 3. Datos y Modelo
    # ------------------------------------------------------------------
    h1(doc, "3. DATOS Y MODELO")

    h2(doc, "3.1. Recolección de datos (fuentes, variables, tiempos)")
    p(doc, (
        "El modelo necesita cinco grupos de datos: la geometría del local (plano), la "
        "distribución de categorías en los estantes, las canastas de compra, la "
        "velocidad de caminata y el tiempo de tomar un producto."
    ))
    tabla(doc, ["Variable", "Fuente", "Estado actual"], [
        ["Ancho y largo del local", "Croquis actualizado del local", "Aproximado: 6 × 13,1 m en L; el largo sale de fijar el ancho en 6 m"],
        ["Nodos y pasillos del local", "Croquis del local pasado a un plano", "Aproximado: data/plano_asis.json (45 nodos y 28 polilíneas)"],
        ["Estantes, islas, muro y cajas", "Croquis actualizado del local", "Aproximado: 26 estantes, 2 cajas, 1 muro y casilleros"],
        ["Entrada y salida", "Croquis del local", "Aproximado: nodo ENT en el centro del vestíbulo"],
        ["Lista de categorías", "Catálogo de productos del negocio", "Real: 11 categorías comerciales"],
        ["Distribución actual de categorías", "Levantamiento del autor en el local", "Real en los 26 estantes (incluidos L1, L2, L4, L5 y R5)"],
        ["Rotación de productos en 30 días", "Reporte de ventas del negocio (2026-11-13 a 2026-12-12)", "Real: 378 productos, 6.176 unidades y Bs 43.502,30"],
        ["Canastas de compra", "Reporte de ventas por ticket del 1 al 14 de diciembre de 2026", "Real: 219 tickets; 1,40 categorías por ticket en promedio; 85,8% de una sola categoría"],
        ["Velocidad de caminata", "Valor indicado por el autor", "Real aproximado: 1.0 m/s"],
        ["Tiempo de tomar un producto", "Valor indicado por el autor", "Real aproximado: 12 s por categoría (acepta 12 a 15 s)"],
        ["Recorridos reales para validar", "Observación directa de 10 a 15 compras", "Pendiente"],
    ], anchos=[1.6, 2.4, 2.5])

    p(doc, "Categorías del modelo:", negrita=True, despues=3)
    p(doc, (
        "Se usan las 11 categorías comerciales del negocio. Para el recorrido se "
        "separa además el pan casero como categoría pan, porque tiene su propio punto "
        "de venta en la entrada. El pan sigue siendo abarrotes en la contabilidad."
    ))
    tabla(doc, ["Categoría (id)", "Nombre para mostrar"], [
        ["pan", "Pan casero"],
        ["abarrotes", "Abarrotes"],
        ["bebidas", "Bebidas"],
        ["lacteos", "Lácteos y helados"],
        ["congelados", "Congelados"],
        ["golosinas", "Golosinas y galletas"],
        ["snacks", "Snacks"],
        ["cuidado_personal", "Cuidado personal"],
        ["limpieza", "Limpieza del hogar"],
        ["hogar", "Hogar y varios"],
        ["cigarrillos", "Cigarrillos"],
        ["mascotas", "Mascotas"],
    ], anchos=[2.0, 4.5])
    p(doc, (
        "Los números de productos que entregó el negocio (Abarrotes 214, Cuidado "
        "personal 99, Bebidas 67, etc.) no se usan como frecuencia de compra: son "
        "cantidades de productos del catálogo, no ventas. Sirven para confirmar que las "
        "categorías existen y que Abarrotes es la que más espacio ocupa."
    ))

    p(doc, "Rotación real de 30 días:", negrita=True, despues=3)
    p(doc, (
        "El reporte de ventas se cruzó con el inventario para asignar cada producto a "
        "una categoría. Los 378 productos quedaron mapeados, sin casos sin categoría. "
        "El detalle está en data/productos_categoria.csv y el resumen en "
        "docs/rotacion_categoria.csv."
    ))
    tabla(doc, ["Categoría", "Unidades", "% unidades", "Vendido (Bs)", "% monto"], [
        ["Abarrotes (incluye pan casero)", "5.072", "82,12%", "24.965,70", "57,39%"],
        ["Bebidas", "357", "5,78%", "4.747,60", "10,91%"],
        ["Congelados (incluye helados)", "234", "3,79%", "2.671,00", "6,14%"],
        ["Cuidado personal", "179", "2,90%", "3.635,00", "8,36%"],
        ["Golosinas y galletas", "134", "2,17%", "2.697,70", "6,20%"],
        ["Limpieza del hogar", "129", "2,09%", "3.099,20", "7,12%"],
        ["Lácteos", "29", "0,47%", "737,00", "1,69%"],
        ["Snacks", "24", "0,39%", "249,00", "0,57%"],
        ["Hogar y varios", "14", "0,23%", "539,80", "1,24%"],
        ["Mascotas", "2", "0,03%", "113,30", "0,26%"],
        ["Cigarrillos", "2", "0,03%", "47,00", "0,11%"],
        ["Total", "6.176", "100%", "43.502,30", "100%"],
    ], anchos=[2.4, 1.0, 1.05, 1.15, 0.9])
    p(doc, (
        "Los helados del rubro “Lácteos y helados” se cuentan como congelados porque en "
        "el local están en el congelador. El pan casero sigue siendo abarrotes en la "
        "contabilidad; para el recorrido se separa como pan (4.175 unidades y Bs 3.340) "
        "y deja abarrotes con 897 unidades y Bs 21.625,70. Esa separación no altera el "
        "total y evita que todas las compras de abarrotes se resuelvan en el estante del "
        "pan por ser el más cercano."
    ))

    p(doc, "Formato del plano:", negrita=True, despues=3)
    tabla(doc, ["Parte", "Contenido"], [
        ["dimensiones_m", "Ancho y largo del local (6 × 13,1 m)"],
        ["contorno_m", "Polígono del piso transitable (forma de L)"],
        ["nodos", "Puntos del pasillo con su coordenada [x, y] en metros"],
        ["caminos", "Polilíneas: cada lista une nodos consecutivos del pasillo"],
        ["estantes, cajas, muro_central, obstaculos, entrada", "Geometría de los muebles y puntos de parada/pago"],
    ], anchos=[2.1, 4.4])
    p(doc, (
        "Cada estante tiene un nodo_parada, que es el nodo del pasillo donde se detiene "
        "el cliente. La simulación usa ese nodo, no el centro del mueble."
    ))

    p(doc, "Formato de la distribución de categorías:", negrita=True, despues=3)
    p(doc, (
        "La geometría no cambia entre escenarios. Lo que cambia es qué categorías ocupa "
        "cada estante. El formato es estante → lista de categorías:"
    ))
    codigo(doc, """{
  "escenario": "AS-IS: distribución real",
  "estantes": {
    "L5": ["bebidas", "cigarrillos"],
    "T2": ["lacteos", "congelados"],
    "R3": ["limpieza", "cuidado_personal"]
  }
}""")
    for texto in [
        "La clave es el id de un estante del plano y el valor es la lista de categorías "
        "que tiene ese estante.",
        "Un estante puede tener varias categorías (L5, I4, T2, R3, R4…).",
        "Una categoría puede estar en varios estantes (Abarrotes ocupa 11).",
        "El programa rechaza estantes inexistentes, listas vacías y categorías "
        "repetidas dentro del mismo estante.",
        "Los estantes que no aparecen se dibujan como (libre).",
    ]:
        bullet(doc, texto)

    p(doc, "Distribución AS-IS levantada en el local:", negrita=True, despues=3)
    tabla(doc, ["Estante", "Contenido real", "Categorías del modelo"], [
        ["T1", "refrescos, jugos", "bebidas"],
        ["T2", "refri pequeño: lácteos y congelados", "lacteos, congelados"],
        ["T3", "abarrotes", "abarrotes"],
        ["L1", "abarrotes: cereales en caja o bolsa", "abarrotes"],
        ["L2", "enlatados, sopas, cremas, bebidas en sachet o polvo", "abarrotes"],
        ["L3", "snacks, pipocas, galletas", "snacks, golosinas"],
        ["L4", "snacks", "snacks"],
        ["L5", "bebidas, cigarros", "bebidas, cigarrillos"],
        ["R1", "abarrotes y productos de mascotas", "abarrotes, mascotas"],
        ["R2", "fideos, azúcar, harina", "abarrotes"],
        ["R3", "detergente, papel higiénico", "limpieza, cuidado_personal"],
        ["R4", "limpieza, toallas, champú, desodorante, jabón", "limpieza, cuidado_personal"],
        ["I1A / I1B", "abarrotes", "abarrotes"],
        ["I2", "refrescos, mayonesas", "bebidas, abarrotes"],
        ["I3", "cocoa, chocolate en polvo, bolsas", "abarrotes"],
        ["I4", "dulces, caramelos, cereales", "golosinas, abarrotes"],
        ["I5A", "café, cajas de té, mate (mitad de la antigua I5)", "abarrotes"],
        ["I5B", "esponja, limpieza (mitad de la antigua I5)", "limpieza"],
        ["CARNES", "carnes congeladas", "congelados"],
        ["ELECTRO", "electrodomésticos, artículos de cocina", "hogar"],
        ["SNACKS", "snacks", "snacks"],
        ["GALLETAS", "galletas", "golosinas"],
        ["HELADOS", "helados", "congelados"],
        ["PAN", "pan casero (bolsas de 5 o 10 panes o múltiplos)", "pan"],
        ["R5", "productos de cuidado personal", "cuidado_personal"],
    ], anchos=[1.0, 3.3, 2.2])
    p(doc, (
        "Las bebidas en sachet o polvo de L2 se cuentan como abarrotes, porque la "
        "categoría bebidas del modelo agrupa líquidas embotelladas. El pan casero se "
        "vende en bolsas de 5 o 10 panes (o múltiplos); el reporte registra 4.175 "
        "unidades, pero el modelo solo cuenta la categoría pan, no la cantidad. Quedan "
        "T2 es un refri pequeño con lácteos y congelados, y los productos de mascotas "
        "están en R1. No quedan dudas de contenido de estantes."
    ))

    p(doc, "Formato de las canastas:", negrita=True, despues=3)
    p(doc, (
        "El sistema de ventas idealmente entrega el detalle de cada venta. Para el "
        "modelo se usa una fila por categoría:"
    ))
    codigo(doc, """venta_id,categoria
1,abarrotes
1,bebidas
2,lacteos""")
    p(doc, (
        "Al leerlo, el programa agrupa por venta_id y obtiene la canasta de cada "
        "compra: la venta 1 compró abarrotes y bebidas. Este formato permite cargar "
        "ventas reales sin transformar los datos a mano."
    ))
    p(doc, (
        "Las 219 canastas actuales salen del reporte real de ventas por ticket del 1 al "
        "14 de diciembre de 2026. Cada fecha-hora distinta es una venta y las filas "
        "repetidas de un mismo cliente en esa venta se agrupan en una sola canasta; no "
        "se guardan nombres de clientes. Se usó la categoría del modelo de cada producto "
        "y el script analisis/canastas_ventas.py genera data/canastas.csv. Resultado: "
        "219 tickets, 306 filas de categorías, 1,40 categorías por ticket en promedio y "
        "85,8% de tickets de una sola categoría (140 son solo pan)."
    ))
    p(doc, "Tratamiento de los datos faltantes:", negrita=True, despues=3)
    for texto in [
        "En el plano, la nota inicial aclara que la geometría es real aproximada "
        "(6 × 13,1 m en L); el techo de plástico se aproxima a 1,60 × 1,40 m.",
        "La distribución AS-IS es real en los 26 estantes. Las dos TO-BE son propuestas.",
        "Las canastas son las 219 ventas reales por ticket del 1 al 14 de diciembre de "
        "2026; data/canastas.csv declara el origen y el script que las genera.",
        "La velocidad (1,0 m/s) y el tiempo por categoría (12 s, dentro del rango de 12 "
        "a 15 s aceptado) se toman como reales aproximados en src/sim/config.js.",
        "En docs/decisiones.md hay una tabla con cada valor y el archivo donde se cambia.",
    ]:
        bullet(doc, texto)
    h2(doc, "3.2. Herramienta de simulación elegida y justificación (ProModel u otro)")
    p(doc, (
        "El modelo se construyó con JavaScript y la librería Three.js para la "
        "visualización 3D, con Vite como servidor de desarrollo. Todo se ejecuta en el "
        "navegador, sin servidor ni base de datos."
    ))
    p(doc, "Por qué se eligió:", negrita=True, despues=3)
    numerada(doc, [
        "El objetivo incluye ver el recorrido. El proyecto no solo necesita números: "
        "necesita mostrar el local y el camino del cliente para que la propuesta se "
        "entienda. Con Three.js la simulación y el dibujo usan los mismos datos.",
        "Es gratuito y no requiere instalación para el docente. Basta con abrir una "
        "dirección en el navegador; no hay licencias ni instaladores.",
        "Es reproducible. Las dependencias se instalan con npm install y la simulación "
        "usa un generador con semilla, así que cualquiera obtiene los mismos resultados.",
        "Permite comparar escenarios sin cambiar el código. Las distribuciones se guardan "
        "en archivos JSON; cambiar de escenario es cambiar el archivo de entrada.",
    ])
    tabla(doc, ["Opción", "Ventaja", "Limitación para este proyecto"], [
        ["ProModel", "Herramienta de simulación reconocida en la asignatura",
         "Es de licencia comercial y su visualización no muestra el local en 3D desde el navegador"],
        ["SimPy (Python)", "Muy bueno para colas y eventos discretos",
         "El problema no es una cola: es un recorrido. Además obliga a un visor aparte para mostrar el 3D"],
        ["JavaScript + Three.js", "Simulación y 3D en el mismo programa, gratis, corre en el navegador",
         "Hay que programar la lógica de simulación, porque no es una librería de simulación"],
    ], anchos=[1.4, 2.4, 2.7])
    p(doc, (
        "La consigna de la asignatura permite usar cualquier software de simulación "
        "siempre que se justifique la elección. En este caso se eligió la opción que "
        "permite mostrar el modelo funcionando y comparar distribuciones con los mismos "
        "datos."
    ))
    p(doc, "Separación entre lógica y visualización:", negrita=True, despues=3)
    p(doc, (
        "El programa está dividido en dos carpetas. src/sim/ contiene la lógica de "
        "simulación: no importa Three.js ni toca el navegador, por lo que se puede "
        "ejecutar con Node desde la terminal y probar con tests. src/view/ contiene todo "
        "lo visual (escena, cámara, estantes, colores). Esta separación permite verificar "
        "los cálculos sin abrir el navegador y cambiar el dibujo sin alterar los "
        "resultados."
    ))
    p(doc, "Reproductor interactivo:", negrita=True, despues=3)
    p(doc, (
        "La visualización funciona como un reproductor de video: la simulación arranca "
        "en pausa y el usuario elige qué compra mirar antes de reproducirla. El panel "
        "permite cambiar de réplica (día), recorrer las 219 compras reales con una línea de "
        "tiempo, avanzar o retroceder y ajustar la velocidad visual entre 1× y 8×. Los "
        "atajos Espacio, ← y → cumplen las mismas funciones que los botones. La "
        "velocidad visual no cambia el modelo: solo acelera o frena el dibujo. Tampoco "
        "se inventa una compra para la animación: se reproducen las mismas canastas y "
        "rutas que el modelo usa para calcular los promedios."
    ))
    p(doc, "Interfaz explicativa:", negrita=True, despues=3)
    p(doc, (
        "Para que la herramienta se entienda sin leer el informe, al abrir aparece una "
        "guía con el problema (no hay un criterio explícito ni una evaluación con datos; "
        "mover por intuición puede empeorar el recorrido), el criterio de medición "
        "(estante más cercano, grafo de pasillos y comparación con las mismas 219 ventas "
        "reales) y la solución (el local ya funciona bien para compras pequeñas; TO-BE B "
        "mejora poco y TO-BE A empeora). La guía "
        "se puede cerrar y volver a abrir con el botón Guía del panel. El panel explica "
        "el escenario elegido, muestra primero el ahorro estimado y después los "
        "promedios, e incluye una leyenda con el significado de la línea de recorrido, "
        "los nodos, los pagos y los colores de cada categoría. El 3D incorpora el logo "
        "de la pulpería y controles para acercar, alejar, volver a la vista general y "
        "ocultar nodos o etiquetas."
    ))
    p(doc, "Modo simple y modo técnico:", negrita=True, despues=3)
    p(doc, (
        "Para que la herramienta se entienda a la primera, la aplicación abre en modo "
        "simple. En lugar de mostrar todas las métricas, compara una misma canasta de "
        "ejemplo en el local actual (AS-IS) y en la propuesta TO-BE B (la mejor con las "
        "ventas reales): muestra los metros, los segundos y el ahorro de esa compra, y "
        "permite dibujar el recorrido en el 3D. Las canastas de ejemplo son ilustrativas "
        "y no representan el promedio de las 219 ventas. El botón Modo simple / Modo "
        "técnico cambia a la vista completa: réplica, línea de tiempo de 219 compras, "
        "velocidad visual, promedios con desviación estándar y datos de la compra. En "
        "ambos modos la simulación arranca en pausa y los resultados del modelo no "
        "cambian."
    ))
    p(doc, "Edición dentro del plano 3D:", negrita=True, despues=3)
    p(doc, (
        "La edición no se limita a una lista aparte. Con el botón Editar en el plano 3D "
        "el usuario toca un estante del dibujo, ve su tipo de mueble y sus categorías, "
        "elige una categoría y toca el estante de destino. Los destinos válidos se "
        "iluminan en verde y los incompatibles en rojo. El movimiento se aplica solo si "
        "pasa las reglas físicas; si no, la tarjeta explica el motivo. CARNES es un "
        "mueble refrigerado, HELADOS un congelador y T2 un refri pequeño: los tres son "
        "solo de frío y no se intercambian con una góndola normal. I4 e I5A están bajo "
        "el techo de plástico amarillo, que mide casi la distancia entre ambos estantes; "
        "se dibuja con una medida real aproximada de 1,60 × 1,40 m y no admiten "
        "productos que necesiten frío. En el editor, congelados y lácteos exigen frío; "
        "en la AS-IS los lácteos están solo en T2, así que la distribución actual sigue "
        "siendo válida. Estas reglas son solo para el editor: evitan proponer "
        "movimientos imposibles, pero no alteran el cálculo de rutas ni los resultados "
        "del informe. El editor mantiene Deshacer, Volver al AS-IS y Guardar propuesta."
    ))
    p(doc, "Uso de asistencia con inteligencia artificial:", negrita=True, despues=3)
    p(doc, (
        "Para escribir y depurar el código se usó un agente de código como apoyo. El "
        "autor revisó y comprendió cada bloque, y la validación del modelo se hace "
        "contra datos del local, no contra la herramienta."
    ))
    p(doc, (
        "El uso de asistencia con IA se declara de forma transparente y queda sujeto a la "
        "norma de la carrera."
    ))

    h2(doc, "3.3. Construcción y parametrización del modelo")
    p(doc, "Representación del local:", negrita=True, despues=3)
    p(doc, (
        "El local se representa con un plano en metros, visto desde arriba. El eje x va "
        "de 0 a 6 m (ancho) y el eje y va de 0, en la pared de la entrada, hasta 13,1 m "
        "(largo). El piso tiene forma de L: el vestíbulo llega hasta x = 2,58 e y = 3,2, "
        "y el resto del local ocupa el rectángulo completo. Sobre ese plano se ubican la "
        "entrada, las dos cajas, el muro central, los casilleros y 26 estantes o islas. "
        "En la visualización 3D la profundidad se dibuja sobre el eje Z, porque en "
        "Three.js el eje Y es la altura."
    ))
    p(doc, "Grafo de pasillos:", negrita=True, despues=3)
    p(doc, (
        "El plano define 45 nodos y 28 polilíneas de pasillo. Cada polilínea une nodos "
        "consecutivos; entre dos nodos unidos hay una arista cuyo peso es la distancia en "
        "metros. Como todos los tramos del plano son horizontales o verticales, esa "
        "distancia coincide con la distancia Manhattan, pero ahora se calcula sobre un "
        "camino válido y no en línea recta a través de los muebles. La distancia entre "
        "dos nodos se obtiene con Dijkstra, que suma las aristas del camino más corto."
    ))
    p(doc, "Estantes y paradas:", negrita=True, despues=3)
    tabla(doc, ["Dato", "Para qué sirve"], [
        ["id", "Identificarlo en la distribución y en pantalla (L3, I4, PAN…)"],
        ["cx, cy, largo, prof, orient", "Dibujarlo en 3D"],
        ["nodo_parada", "Nodo del pasillo donde se detiene el cliente (lo usa la ruta)"],
    ], anchos=[2.1, 4.4])
    p(doc, (
        "La separación entre el mueble y su nodo de parada evita que el cliente “entre” "
        "al estante: el recorrido se mide entre nodos del pasillo."
    ))
    p(doc, "Distribución de categorías:", negrita=True, despues=3)
    p(doc, (
        "El modelo usa las 11 categorías comerciales del negocio y separa el pan como "
        "categoría de recorrido. La distribución se guarda como estante → lista de "
        "categorías en data/asignacion_*.json. Esto refleja dos cosas del local real: un "
        "estante puede tener varias categorías (L5, I4, T2, R3, R4…) y una categoría "
        "puede ocupar varios estantes (Abarrotes está en 11)."
    ))
    p(doc, (
        "La función crearEscenario cruza el plano con la distribución y devuelve: "
        "paradas (por cada estante, su nodo y sus categorías), categorías (el conjunto "
        "asignado), estantesPorCategoria (por cada categoría, la lista de estantes) y "
        "nodosPago (P1, P1W y P2). Si un estante no existe, si su nodo_parada no existe, "
        "si la lista de categorías está vacía o si una categoría se repite dentro del "
        "mismo estante, el programa lanza un error."
    ))
    p(doc, "Canastas de compra:", negrita=True, despues=3)
    p(doc, (
        "Cada compra se representa como una lista de categorías, obtenida de las ventas. "
        "En cada réplica se eligen al azar tantas canastas como ventas tenga el archivo, "
        "con reposición. Así se generan “días” distintos a partir de la misma "
        "información. Las canastas actuales son 219 ventas reales por ticket del reporte "
        "del 1 al 14 de diciembre de 2026: cada fecha-hora distinta es una venta y las "
        "filas repetidas de un mismo cliente en esa venta se agrupan en una sola canasta; "
        "no se guardan nombres de clientes. El generador es analisis/canastas_ventas.py."
    ))
    p(doc, "Regla de recorrido:", negrita=True, despues=3)
    numerada(doc, [
        "Entra al local por el nodo ENT.",
        "Mientras queden categorías pendientes, busca el estante más cercano que tenga al "
        "menos una categoría pendiente (camino más corto con Dijkstra) y se detiene en su "
        "nodo de parada.",
        "Al llegar a ese estante, cubre todas las categorías pendientes que hay en él. Si "
        "una categoría está en varios estantes, le sirve el primero al que llegue.",
        "Cuando termina, va al nodo de pago más cercano entre los de todas las cajas "
        "(P1, P1W, P2).",
        "Vuelve a ENT, que es la misma puerta de entrada.",
    ])
    p(doc, (
        "No se busca dos veces la misma categoría aunque la canasta la repita. Un "
        "estante con tres categorías pendientes se visita una sola vez, pero cuenta como "
        "tres búsquedas en el tiempo. Esta regla no distingue productos dentro de una "
        "categoría: si Abarrotes está en 11 estantes, el cliente va al más cercano y no "
        "recorre los otros diez. Es una simplificación declarada; para distinguir "
        "productos haría falta cargar el detalle de cada venta y la ubicación de cada "
        "producto."
    ))
    p(doc, "Cálculo de las distancias y del tiempo:", negrita=True, despues=3)
    codigo(doc, """distancia de compra = ENT -> estantes -> nodo de pago
distancia de salida = nodo de pago -> ENT
distancia total     = compra + salida
tiempo = distancia total / velocidad + (n° categorías cubiertas × tiempo por categoría)""")
    p(doc, (
        "La distancia de compra es la que se puede reducir reubicando categorías. La de "
        "salida depende sobre todo de la posición de las cajas, que no cambia entre "
        "escenarios. El segundo término del tiempo representa buscar y tomar cada "
        "producto; se cuenta por categoría, no por parada. No se incluye el tiempo de "
        "pago."
    ))
    p(doc, "Réplicas y reproducibilidad:", negrita=True, despues=3)
    p(doc, (
        "Como las canastas se eligen al azar, una sola corrida no alcanza. El experimento "
        "se repite 30 veces con semillas distintas (1 a 30) y 219 compras por réplica. Se "
        "reporta el promedio por compra de cada réplica, el promedio general y la "
        "desviación estándar entre réplicas. El generador usa una semilla fija, de modo "
        "que dos personas que corran el programa obtienen exactamente la misma tabla."
    ))
    p(doc, "Parámetros del modelo:", negrita=True, despues=3)
    tabla(doc, ["Parámetro", "Valor actual", "Estado"], [
        ["Ancho del local", "6 m", "Real aproximado (croquis actualizado)"],
        ["Largo del local", "13,1 m", "Real aproximado (escala a partir del ancho)"],
        ["Estantes o islas", "26", "Real aproximado (croquis actualizado)"],
        ["Nodos del grafo", "45", "Real aproximado (croquis actualizado)"],
        ["Categorías modeladas", "11 comerciales + pan", "Real (catálogo del negocio)"],
        ["Distribución AS-IS", "26 estantes con categoría", "Real en todos los estantes"],
        ["Velocidad de caminata", "1,0 m/s", "Real aproximado (indicado por el autor)"],
        ["Tiempo por categoría", "12 s", "Real aproximado (acepta 12 a 15 s)"],
        ["Número de réplicas", "30", "Decisión de diseño"],
        ["Compras por réplica", "219 (igual al número de canastas del archivo)", "Decisión de diseño"],
        ["Canastas", "219 ventas reales por ticket del 1 al 14 de diciembre de 2026", "Real"],
    ], anchos=[1.8, 2.6, 2.1])
    p(doc, "Estructura del programa:", negrita=True, despues=3)
    tabla(doc, ["Parte", "Archivo", "Responsabilidad"], [
        ["Parámetros", "src/sim/config.js", "Velocidad, tiempo por categoría, réplicas y semilla"],
        ["Grafo", "src/sim/grafo.js", "Construir el grafo y calcular el camino más corto (Dijkstra)"],
        ["Escenario", "src/sim/escenario.js", "Cruzar el plano con la distribución: paradas, estantes por categoría y nodos de pago"],
        ["Ruta", "src/sim/ruta.js", "Estante pendiente más cercano, pago, camino y distancias"],
        ["Canastas", "src/sim/canastas.js", "Leer las ventas y armar las canastas"],
        ["Aleatoriedad", "src/sim/rng.js", "Generador con semilla"],
        ["Réplicas", "src/sim/simulacion.js", "Repetir el experimento y resumir visitas y pagos"],
        ["Métricas", "src/sim/metricas.js", "Promedio y desviación estándar muestral"],
        ["Visualización", "src/view/", "Escena, plano, estantes y cliente en 3D"],
    ], anchos=[1.3, 1.9, 3.3])
    p(doc, "Verificación del cálculo:", negrita=True, despues=3)
    p(doc, (
        "Además de las pruebas de la ruta con un plano pequeño de números redondos, hay "
        "dos casos tomados del plano real y calculados a mano: ENT → parada de L3 = 9,70 "
        "m y ENT → parada de PAN = 1,43 m. Los dos están en tests/grafo.test.js y se "
        "ejecutan con npm test. tests/geometria.test.js comprueba además que ningún "
        "tramo de pasillo cruce un estante, una caja, el muro o los casilleros, que cada "
        "parada quede al menos a 15 cm de un mueble, que los nodos estén dentro del piso "
        "y que los muebles no se superpongan. También se prueba que un estante con dos "
        "categorías se visite una sola vez, que una categoría en varios estantes use el "
        "más cercano y que los tres archivos de distribución cubran las 11 categorías "
        "comerciales más pan."
    ))
    imagen(doc, EVIDENCIAS / "etapa13_plano_asis.png", 4.2,
           "Figura 2. Plano AS-IS corregido (6 × 13,1 m en L) con la distribución real "
           "confirmada de los 26 estantes.")
    p(doc, (
        "Los valores de tiempo y geometría se toman como reales aproximados por "
        "indicación del autor; la única validación pendiente es la de recorridos "
        "observados en el local."
    ))

    h2(doc, "3.4. Verificación y validación del modelo")
    p(doc, "Verificación interna:", negrita=True, despues=3)
    p(doc, (
        "La verificación comprueba que el programa haga lo que se diseñó. Se ejecutan 54 "
        "pruebas automáticas con node --test. Incluyen los dos casos calculados a mano "
        "para el plano nuevo (ENT → L3 = 9,70 m y ENT → PAN = 1,43 m), la validación "
        "geométrica de tests/geometria.test.js (ningún pasillo cruza muebles, las "
        "paradas tienen holgura, los nodos están dentro del piso, los muebles no se "
        "superponen), la ida y vuelta con la misma distancia, el pago en el nodo más "
        "cercano, una canasta vacía, una categoría repetida, un estante con varias "
        "categorías, una categoría en varios estantes, los tres archivos de distribución "
        "con las 11 categorías comerciales más pan, las reglas físicas del editor y los "
        "números de las canastas de ejemplo del modo simple. También se comprueba que "
        "npm run build compile el proyecto para producción."
    ))
    p(doc, "Validación externa:", negrita=True, despues=3)
    p(doc, (
        "La validación compara el modelo con el local. El procedimiento es medir la "
        "distancia y el tiempo de una compra real con cinta y cronómetro, registrar la "
        "canasta, simular la misma canasta y calcular el error porcentual. La validación "
        "real todavía no está hecha: faltan 10 a 15 recorridos observados."
    ))
    p(doc, "Prueba del procedimiento con datos simulados:", negrita=True, despues=3)
    p(doc, (
        "DATOS SIMULADOS. La tabla siguiente no es una medición del local. Las distancias "
        "y los tiempos observados se generaron desde la propia simulación con un ruido "
        "fijo, solo para probar el procedimiento y el formato de la tabla. No deben "
        "presentarse como validación real. Los datos se generan con "
        "npm run validacion-simulada y quedan en docs/validacion_simulada.csv."
    ))
    filas_validacion = leer_validacion_simulada()
    tabla(doc, ["Recorrido", "Distancia simulada (m)",
                "Distancia observada simulada (m)", "Error (%)"],
          filas_validacion or [["—", "—", "—", "—"]], anchos=[1.0, 1.7, 2.1, 1.2])
    p(doc, (
        "El error absoluto promedio de esta prueba artificial es 2,70%, pero ese número "
        "no dice nada sobre la exactitud del modelo: se construyó a partir de él. Sirve "
        "únicamente para comprobar que el cálculo del error y la tabla funcionan."
    ))
    p(doc, "Validación real pendiente:", negrita=True, despues=3)
    p(doc, (
        "La validación real todavía no está hecha: faltan 10 a 15 recorridos observados. "
        "Mientras no exista esa comparación, los resultados deben presentarse como "
        "resultados del simulador, no como una medición del local. La verificación "
        "interna sí está completa y es la que sostiene la confiabilidad del cálculo."
    ))
    p(doc, (
        "La tabla anterior es simulada; la validación real con 10 a 15 recorridos "
        "observados queda como trabajo futuro."
    ))

    # ------------------------------------------------------------------
    # 4. Resultados y Propuesta de Mejora
    # ------------------------------------------------------------------
    h1(doc, "4. RESULTADOS Y PROPUESTA DE MEJORA")
    p(doc, (
        "Esta sección presenta los resultados de la corrida de 30 réplicas con 219 "
        "compras reales por ticket por réplica sobre el plano corregido de 6 × 13,1 m en "
        "L. La distribución AS-IS es real en los 26 estantes y las canastas son las 219 "
        "ventas reales del reporte del 1 al 14 de diciembre de 2026. La velocidad (1,0 "
        "m/s) y el tiempo por categoría (12 s) se toman como reales aproximados. Las "
        "propuestas TO-BE son escenarios a validar con recorridos observados."
    ))

    h2(doc, "4.1. Resultados del modelo actual (AS-IS)")
    p(doc, (
        "La AS-IS usa los 26 estantes del plano y todos tienen categoría (incluidos L1, "
        "L2, L4, L5 y R5). El cliente va al estante más cercano de cada categoría, "
        "cubre sus categorías, paga en el nodo más cercano y sale. La tabla muestra "
        "los promedios de las 30 réplicas."
    ))
    tabla(doc, ["Métrica", "Promedio", "Desviación estándar"], [
        ["Distancia de compra", "9,85 m", "—"],
        ["Distancia de salida", "6,50 m", "—"],
        ["Distancia total", "16,34 m", "0,42 m"],
        ["Tiempo por compra", "33,13 s", "1,43 s"],
        ["Estantes visitados por compra", "1,40", "—"],
        ["Categorías cubiertas por compra", "1,40", "—"],
    ], anchos=[2.6, 1.9, 2.0])
    p(doc, (
        "En el AS-IS, caminar ocupa 16,34 s de los 33,13 s de una compra promedio "
        "(≈49%). El resto son los 12 s fijos por categoría: 1,40 categorías en promedio "
        "equivalen a 16,80 s de búsqueda y toma de productos. El 85,8% de los tickets "
        "tiene una sola categoría y 140 de 219 son solo pan."
    ))
    p(doc, "Visitas por estante en el AS-IS (sobre 6.570 compras):", negrita=True, despues=3)
    tabla(doc, ["Estante", "Categorías", "Visitas", "% de compras"], [
        ["PAN", "Pan casero", "4.239", "64,5%"],
        ["L5", "Bebidas, cigarrillos", "1.235", "18,8%"],
        ["HELADOS", "Congelados", "838", "12,8%"],
        ["I4", "Golosinas, abarrotes", "823", "12,5%"],
        ["R5", "Cuidado personal", "577", "8,8%"],
        ["GALLETAS", "Golosinas", "478", "7,3%"],
        ["I5B", "Limpieza", "408", "6,2%"],
        ["T2", "Lácteos, congelados", "203", "3,1%"],
        ["SNACKS", "Snacks", "127", "1,9%"],
        ["R3", "Limpieza, cuidado personal", "112", "1,7%"],
        ["ELECTRO", "Hogar y varios", "87", "1,3%"],
        ["I5A", "Abarrotes", "65", "1,0%"],
    ], anchos=[1.2, 2.6, 1.2, 1.4])
    p(doc, (
        "Los estantes que no aparecen en la tabla no se visitan en ninguna compra. No es "
        "un error: el cliente va al estante más cercano de cada categoría y, como "
        "Abarrotes y Bebidas están en varios estantes, siempre elige el primero que "
        "encuentra. El modelo no distingue productos dentro de una categoría; por eso no "
        "recorre los demás estantes de abarrotes. Es una limitación declarada. L4, R4 y "
        "los demás estantes de abarrotes no se visitan porque siempre hay otro más "
        "cercano."
    ))
    p(doc, "Pagos en el AS-IS:", negrita=True, despues=3)
    tabla(doc, ["Nodo", "Compras", "% de compras"], [
        ["P1", "645", "9,8%"],
        ["P1W", "5.903", "89,8%"],
        ["P2", "22", "0,3%"],
    ], anchos=[1.4, 1.6, 1.8])
    p(doc, (
        "P2 se usa poco porque el pasillo derecho está bloqueado por la caja C2 y casi "
        "siempre conviene pagar en P1 o P1W. La regla “paga en el nodo más cercano” se "
        "tomó como válida para el modelo; si en el local hay una caja obligatoria o una "
        "fila preferida, el modelo debe cambiarse a una caja fija y volver a correr."
    ))

    h2(doc, "4.2. Escenarios de mejora propuestos (TO-BE)")
    p(doc, (
        "Se proponen dos alternativas. Las dos conservan el número de estantes que ocupa "
        "cada categoría en el AS-IS, para que la comparación mida solo la ubicación y no "
        "un aumento de espacio. La A ordena por rotación en unidades; la B agrupa "
        "categorías afines. Con las ventas reales por ticket, la B es la única que mejora "
        "el promedio y la A empeora."
    ))
    p(doc, "TO-BE A: rotación (frecuentes cerca).", negrita=True, despues=3)
    p(doc, (
        "Acerca a la entrada las categorías de mayor rotación en unidades. El pan queda "
        "en PAN (1,43 m), su punto fijo de la entrada. Abarrotes ocupa las góndolas "
        "genéricas más cercanas (L2, L5 = 7,39 m, L4, I4 = 9,56 m, L3, I5B, R5, I5A, I3, "
        "R4 y L1). Bebidas, golosinas y snacks se comparten en las góndolas cercanas y "
        "en sus muebles del vestíbulo. Limpieza y cuidado personal quedan en la columna "
        "derecha. Las categorías de menor rotación (cigarrillos, mascotas y lácteos) "
        "quedan al fondo."
    ))
    p(doc, "TO-BE B: afinidad (se compran juntas).", negrita=True, despues=3)
    p(doc, (
        "Agrupa por afinidad las categorías que suelen comprarse juntas: bebidas con "
        "snacks, golosinas y cigarrillos; limpieza con cuidado personal; lácteos con "
        "congelados. Mantiene bebidas en L5 y acerca cuidado personal a I5B, aunque "
        "mueve abarrotes a L3. Bebidas, snacks y golosinas quedan en L5, L4 e I4, cerca "
        "de la entrada. "
        "Limpieza y cuidado personal comparten R5, R4 e I5B. Lácteos y congelados quedan "
        "en T2, CARNES y HELADOS. Abarrotes se reparte en 11 góndolas para mantener su "
        "espacio."
    ))
    p(doc, "Distribución de las dos propuestas:", negrita=True, despues=3)
    tabla(doc, ["Estante", "TO-BE A", "TO-BE B"], [
        ["PAN", "pan", "pan"],
        ["GALLETAS", "golosinas", "golosinas"],
        ["SNACKS", "snacks", "snacks"],
        ["HELADOS", "congelados", "congelados"],
        ["T1", "cigarrillos", "abarrotes"],
        ["T2", "lacteos, congelados", "lacteos, congelados"],
        ["T3", "mascotas", "mascotas"],
        ["L1", "abarrotes", "abarrotes"],
        ["L2", "abarrotes, bebidas, golosinas, snacks", "—"],
        ["L3", "abarrotes, bebidas, golosinas", "abarrotes"],
        ["L4", "abarrotes", "bebidas, snacks, golosinas"],
        ["L5", "abarrotes", "bebidas, snacks, golosinas"],
        ["R1", "—", "abarrotes"],
        ["R2", "—", "abarrotes"],
        ["R3", "cuidado_personal", "abarrotes"],
        ["R4", "abarrotes, limpieza, cuidado_personal", "limpieza, cuidado_personal"],
        ["R5", "abarrotes, limpieza, cuidado_personal", "limpieza, cuidado_personal"],
        ["I1A", "—", "abarrotes"],
        ["I1B", "—", "abarrotes"],
        ["I2", "—", "abarrotes"],
        ["I3", "abarrotes", "abarrotes"],
        ["I4", "abarrotes, bebidas, snacks", "bebidas, cigarrillos"],
        ["I5A", "abarrotes", "abarrotes"],
        ["I5B", "abarrotes, limpieza", "limpieza, cuidado_personal"],
        ["CARNES", "congelados", "congelados"],
        ["ELECTRO", "hogar", "hogar"],
    ], anchos=[1.2, 2.8, 2.5])

    h2(doc, "4.3. Comparación de resultados y mejor alternativa")
    tabla(doc, ["Escenario", "Compra", "Salida", "Total", "Tiempo", "Mejora dist.", "Mejora tiempo"], [
        ["AS-IS", "9,85 m", "6,50 m", "16,34 m", "33,13 s", "—", "—"],
        ["TO-BE A", "10,10 m", "6,51 m", "16,61 m", "33,40 s", "−1,6%", "−0,8%"],
        ["TO-BE B", "9,60 m", "6,50 m", "16,10 m", "32,89 s", "1,5%", "0,7%"],
    ], anchos=[1.0, 0.9, 0.9, 0.9, 0.9, 0.95, 0.95])
    p(doc, (
        "Las desviaciones estándar entre réplicas fueron: AS-IS 0,42 m y 1,43 s; "
        "TO-BE A 0,40 m y 1,41 s; TO-BE B 0,38 m y 1,39 s."
    ))
    imagen(doc, EVIDENCIAS / "etapa13_comparacion.png", 6.0,
           "Figura 3. Comparación de distancia y tiempo promedio por escenario.")
    p(doc, (
        "Con las ventas reales, la TO-BE B es la única que reduce el recorrido: 0,24 m "
        "menos por compra en promedio. La TO-BE A empeora 0,27 m. La diferencia entre "
        "AS-IS y TO-BE B (0,24 m) es menor que la desviación estándar entre réplicas "
        "del AS-IS (0,42 m): la mejora es pequeña y debe leerse con cautela. La "
        "diferencia con las canastas calibradas anteriores se explica porque las ventas "
        "reales son mucho más pequeñas (85,8% de tickets de una sola categoría; 140 de "
        "219 son solo pan)."
    ))
    p(doc, (
        "La mejora en tiempo es menor que la de distancia porque el tiempo no es solo "
        "caminar: en el AS-IS, de 33,13 s, 16,80 s son búsqueda y toma de productos "
        "(1,40 categorías × 12 s). Reubicar categorías acorta el camino, pero no reduce "
        "el tiempo que el cliente pasa frente al estante."
    ))
    p(doc, "Pagos por escenario:", negrita=True, despues=3)
    tabla(doc, ["Escenario", "P1", "P1W", "P2"], [
        ["AS-IS", "645 (9,8%)", "5.903 (89,8%)", "22 (0,3%)"],
        ["TO-BE A", "610 (9,3%)", "5.903 (89,8%)", "57 (0,9%)"],
        ["TO-BE B", "645 (9,8%)", "5.903 (89,8%)", "22 (0,3%)"],
    ], anchos=[1.5, 1.3, 1.8, 1.5])
    p(doc, (
        "TO-BE B paga igual que el AS-IS; TO-BE A usa algo más P2 porque mueve bebidas "
        "y abarrotes. Una prueba de sensibilidad quitando el pan de las canastas mantiene "
        "el signo: A empeora 3,1% y B mejora 3,2% en distancia."
    ))
    p(doc, (
        "El intervalo de confianza de la diferencia entre escenarios y la validación con "
        "recorridos observados quedan como análisis futuros."
    ))

    h2(doc, "4.4. Propuesta de optimización del sistema")
    p(doc, (
        "Con las ventas reales por ticket, la mejor alternativa es la TO-BE B, pero la "
        "mejora es pequeña: reduce la distancia 1,5% y el tiempo 0,7% (0,24 m y 0,24 s "
        "por compra). Mantiene bebidas en L5 y lleva cuidado personal a I5B, aunque mueve "
        "abarrotes a L3. La TO-BE A no se recomienda tal como está: aumenta la distancia "
        "1,6% porque aleja bebidas de L5 (las compras de solo bebidas pasan de 15,78 m a "
        "20,12 m)."
    ))
    p(doc, (
        "El local actual ya está bastante alineado con la demanda real: 85,8% de los "
        "tickets son de una sola categoría y 64,5% de las compras pasan por PAN, que "
        "está en la entrada. Por eso no conviene hacer una reubicación completa con una "
        "ganancia de 0,24 m, menor que la desviación estándar de 0,42 m. Si se quiere "
        "probar, se puede pilotear solo el acercamiento de cuidado personal a I5B y "
        "volver a medir."
    ))
    p(doc, "Pasos sugeridos si se decide probar:", negrita=True, despues=3)
    numerada(doc, [
        "Repetir el cálculo con más semanas de ventas reales para confirmar la "
        "estabilidad de los resultados.",
        "Confirmar el espacio físico de cada estante (góndola, refrigeradora, vitrina) y "
        "que la categoría propuesta quepa.",
        "Pilotear solo el acercamiento de cuidado personal a I5B y mantener bebidas en "
        "L5; no aplicar TO-BE A tal como está.",
        "Mantener los pasillos libres y verificar que el cambio no afecte la vigilancia, "
        "la reposición ni el acceso a la cámara de congelados.",
        "Medir de nuevo 10 a 15 recorridos y comparar con la línea base.",
    ])
    p(doc, (
        "La propuesta es una guía, no una orden definitiva. Antes de ejecutarla hay que "
        "confirmar en el local que el espacio alcanza y que el movimiento no perjudica "
        "la operación. Las canastas son ahora ventas reales del 1 al 14 de diciembre; "
        "conviene repetir el cálculo con un periodo más largo antes de decidir."
    ))
    p(doc, (
        "Antes de aplicar cualquier cambio hay que verificar el espacio físico de cada "
        "estante y medir el resultado después del pilotaje."
    ))

    # ------------------------------------------------------------------
    # 5. Conclusiones y Recomendaciones
    # ------------------------------------------------------------------
    h1(doc, "5. CONCLUSIONES Y RECOMENDACIONES")
    h2(doc, "5.1. Conclusiones")
    numerada(doc, [
        "El modelo representa la distribución real confirmada de las 11 categorías "
        "comerciales (más el pan como punto de venta) en los 26 estantes y calcula "
        "el recorrido por los pasillos con Dijkstra, no con una distancia en línea recta.",
        "Con la AS-IS real, las 219 ventas reales por ticket del 1 al 14 de diciembre y "
        "los valores reales aproximados (1,0 m/s y 12 s por categoría), la compra "
        "promedio recorre 16,34 m y dura 33,13 s. El 85,8% de los tickets tiene una "
        "sola categoría y el promedio es 1,40 categorías por compra.",
        "La TO-BE B reduce la distancia a 16,10 m (1,5%) y el tiempo a 32,89 s (0,7%). "
        "La TO-BE A empeora: 16,61 m y 33,40 s (−1,6% y −0,8%), porque aleja bebidas "
        "de L5.",
        "La mejora en tiempo es menor que la de distancia porque el tiempo fijo de "
        "búsqueda y toma de productos pesa más que el recorrido. Reubicar categorías no "
        "elimina ese tiempo.",
        "El modelo es una herramienta de comparación, no una medición definitiva: la "
        "AS-IS es real en los 26 estantes, las canastas son ventas reales y la velocidad "
        "y el tiempo por categoría son reales aproximados; las propuestas TO-BE deben "
        "validarse con recorridos observados.",
        "La regla de “estante más cercano” deja varios estantes sin visitar porque no "
        "distingue productos dentro de una categoría. Es una limitación declarada que "
        "debe considerarse al leer las visitas.",
        "La conclusión se mantiene al quitar el pan de las canastas: A empeora 3,1% y "
        "B mejora 3,2% en distancia. El resultado no depende de una sola categoría.",
        "La mejora de la TO-BE B (0,24 m) es menor que la desviación estándar entre "
        "réplicas del AS-IS (0,42 m), así que no justifica una reubicación completa con "
        "los datos de dos semanas.",
    ])
    h2(doc, "5.2. Recomendaciones")
    numerada(doc, [
        "Repetir el cálculo con un periodo de ventas más largo cuando haya más tickets, "
        "para confirmar la estabilidad de los resultados.",
        "Validar el modelo con 10 a 15 recorridos observados y reportar el error "
        "porcentual entre la distancia simulada y la observada.",
        "Si se quiere probar una mejora, pilotear primero el acercamiento de cuidado "
        "personal a I5B (idea de TO-BE B) y volver a medir; no aplicar TO-BE A tal como "
        "está.",
        "Refinar con cronómetro la velocidad y el tiempo por categoría si se quiere "
        "precisión adicional; hoy se usan 1,0 m/s y 12 s como reales aproximados.",
        "Confirmar el espacio físico y las condiciones de cada estante antes de mover "
        "categorías, en especial los congelados y los productos de cuidado personal.",
        "Complementar cualquier cambio con señalización y orden dentro del estante, "
        "porque el tiempo de búsqueda es la parte más pesada del tiempo total.",
        "Agregar intervalos de confianza antes de tomar una decisión definitiva.",
    ])
    p(doc, (
        "En resumen, el simulador permite comparar distribuciones con un método "
        "reproducible usando ventas reales por ticket. Con estos datos el local actual "
        "ya está bien alineado con la demanda y las propuestas solo logran mejoras "
        "pequeñas; TO-BE B es la mejor, pero conviene validarla antes de mover "
        "categorías."
    ))

    # ------------------------------------------------------------------
    # Referencias
    # ------------------------------------------------------------------
    h1(doc, "REFERENCIAS BIBLIOGRÁFICAS")
    referencias = [
        "Banks, J., Carson, J. S., Nelson, B. L., & Nicol, D. M. (2010). Discrete-Event "
        "System Simulation (5th ed.). Pearson.",
        "Law, A. M., & Kelton, W. D. (2000). Simulation Modeling and Analysis (3rd ed.). "
        "McGraw-Hill.",
        "Dijkstra, E. W. (1959). A note on two problems in connexion with graphs. "
        "Numerische Mathematik, 1, 269–271.",
        "Three.js. (2026). Three.js documentation. https://threejs.org/docs/",
        "Vite. (2026). Vite documentation. https://vite.dev/guide/",
        "Pulpería FDTEULP. (2026). Levantamiento de distribución de categorías en el "
        "local. Datos primarios del proyecto.",
    ]
    for referencia in referencias:
        parrafo = doc.add_paragraph(style="Normal")
        parrafo.paragraph_format.left_indent = Inches(0.3)
        parrafo.paragraph_format.first_line_indent = Inches(-0.3)
        parrafo.paragraph_format.space_after = Pt(4)
        parrafo.add_run(referencia)
    p(doc, (
        "Las referencias se presentan en un formato verificable; si la carrera exige "
        "otro formato, se pueden adaptar sin cambiar el contenido."
    ))

    # ------------------------------------------------------------------
    # Anexos
    # ------------------------------------------------------------------
    h1(doc, "ANEXOS")
    h2(doc, "Anexo A. Datos recolectados")
    p(doc, (
        "Conteo de productos del catálogo entregado por el negocio. Son cantidades de "
        "productos, no ventas; por eso no se usaron como frecuencia de compra."
    ))
    tabla(doc, ["Categoría", "Productos del catálogo"], [
        ["Abarrotes", "214"],
        ["Cuidado personal", "99"],
        ["Bebidas", "67"],
        ["Limpieza del hogar", "57"],
        ["Hogar y varios", "56"],
        ["Lácteos y helados", "48"],
        ["Golosinas y galletas", "43"],
        ["Congelados", "10"],
        ["Snacks", "5"],
        ["Cigarrillos", "3"],
        ["Mascotas", "2"],
    ], anchos=[3.2, 3.3])
    p(doc, (
        "La distribución AS-IS completa y la rotación de 30 días están en la sección "
        "3.1. Las canastas calibradas y los resultados por réplica están en "
        "data/canastas.csv, docs/resultados.csv, docs/visitas.csv, docs/pagos.csv y "
        "docs/rotacion_categoria.csv. El cruce de los 378 productos vendidos con su "
        "categoría está en data/productos_categoria.csv."
    ))

    h2(doc, "Anexo B. Capturas del modelo en el software")
    p(doc, (
        "La Figura 2 de la sección 3.3 muestra el plano AS-IS con la distribución real. "
        "La Figura 1 muestra el diagrama de flujo del recorrido y la Figura 3 la "
        "comparación de escenarios. La Figura 4 muestra la vista 3D con el panel de "
        "métricas y el editor de distribución."
    ))
    imagen(doc, EVIDENCIAS / "etapa17_panel_ventana.png", 6.0,
           "Figura 4. Vista 3D del local con el panel de métricas y el editor de "
           "distribución.")
    p(doc, (
        "La interfaz permite arrastrar categorías entre estantes, recalcula la distancia "
        "y el tiempo en el momento, y se adapta a pantallas móviles. La captura de la "
        "vista móvil está en docs/evidencias/etapa17_responsive.png."
    ))

    h2(doc, "Anexo C. Evidencias del entorno laboral")
    p(doc, (
        "El croquis base del plano está en docs/evidencias/plano_asis.png. Las medidas y "
        "la posición de los estantes se tomaron de ese croquis y del levantamiento del "
        "autor como valores reales aproximados."
    ))
    imagen(doc, EVIDENCIAS / "local_interior_pan.jpg", 6.0,
           "Figura C1. Interior del local: estantes y bolsas de pan casero "
           "(fotografía proporcionada por el autor, 14 de diciembre de 2026).")
    imagen(doc, EVIDENCIAS / "local_frente_caja.jpg", 6.0,
           "Figura C2. Frente del local: caja, exhibidores y congeladores "
           "(fotografía proporcionada por el autor, 14 de diciembre de 2026).")
    p(doc, (
        "Las dos fotografías fueron proporcionadas por el autor el 14 de diciembre de "
        "2026 como evidencia del entorno laboral."
    ))

    # Párrafo final para que el documento no termine en tabla.
    doc.add_paragraph(style="Normal")

    _titulos_negros(doc)
    doc.save(ACTUALIZADO)
    print(f"Copia del original: {RESPALDO}")
    print(f"Documento actualizado: {ACTUALIZADO}")


if __name__ == "__main__":
    main()
