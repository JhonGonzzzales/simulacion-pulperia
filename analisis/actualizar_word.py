"""Actualiza el borrador del informe en Word sin tocar la portada ni el índice.

- Guarda una copia del original como Proyecto_Final_Borrador_original.docx.
- Genera Proyecto_Final_Borrador_actualizado.docx.
- Mantiene los títulos exactos del índice y los estilos Heading 1 / Heading 2.
- Reemplaza el cuerpo desde el Resumen Ejecutivo y agrega 4, 5, referencias y anexos.

Uso:
    python analisis/actualizar_word.py
"""

from __future__ import annotations

import shutil
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

RAIZ = Path(__file__).resolve().parent.parent
ORIGINAL = RAIZ / "Proyecto_Final_Borrador.docx"
RESPALDO = RAIZ / "Proyecto_Final_Borrador_original.docx"
ACTUALIZADO = RAIZ / "Proyecto_Final_Borrador_actualizado.docx"
EVIDENCIAS = RAIZ / "docs" / "evidencias"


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
        "FDTEULP, un local de 6 × 12 m con 17 estantes, un muro central y dos cajas. "
        "Sobre ese plano se simula el recorrido que hace un cliente desde que entra "
        "hasta que paga y sale, usando un grafo de pasillos y el algoritmo de "
        "Dijkstra para medir la distancia real por los pasillos."
    ))
    p(doc, (
        "El software se construyó con JavaScript, Three.js y Vite. La lógica de "
        "simulación está separada de la visualización: src/sim calcula rutas, "
        "distancias y tiempos, y src/view dibuja la escena 3D. El modelo se ejecuta "
        "en el navegador y también desde Node con pruebas automáticas, de modo que "
        "los resultados se pueden repetir con las mismas semillas."
    ))
    p(doc, (
        "La distribución actual (AS-IS) se levantó en el local. Con 30 réplicas de "
        "45 compras y datos de prueba para las canastas y los tiempos, la AS-IS da "
        "17.31 m y 40.17 s por compra. La propuesta TO-BE A, que acerca las "
        "categorías más frecuentes a la entrada, reduce el recorrido a 13.23 m y "
        "36.09 s: 23.6% menos distancia y 10.2% menos tiempo. La TO-BE B reduce "
        "12.7% y 5.5%. La mejora es preliminar porque las ventas reales y los "
        "tiempos medidos todavía no están cargados."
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
        "Las categorías de productos están ubicadas sin un criterio definido. No se "
        "analizó qué productos se compran juntos, ni cuáles se piden con más "
        "frecuencia, ni qué tan lejos quedan de la entrada o de la caja. Como "
        "consecuencia, un cliente que busca pocos productos puede caminar más de lo "
        "necesario, y el recorrido cambia de una compra a otra según lo que lleve."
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
    pendiente(doc, "[PENDIENTE: cantidad de ventas por día y cantidad aproximada de "
                   "clientes por hora, para dimensionar el problema en el informe.]")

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
        ["4", "37 pruebas automáticas y tabla de validación con recorridos observados"],
        ["5", "Tabla comparativa AS-IS vs. TO-BE con promedio y desviación estándar"],
    ], anchos=[1.2, 5.3])

    h2(doc, "1.3. Alcance del proyecto")
    p(doc, "Qué incluye el modelo:", negrita=True, despues=3)
    for texto in [
        "El local se representa con un plano en metros, visto desde arriba, de 6 m de "
        "ancho × 12 m de largo. El plano describe nodos, pasillos, estantes, muro "
        "central y cajas.",
        "Se modelan 11 categorías reales de productos, no productos individuales: "
        "abarrotes, bebidas, lácteos y helados, congelados, golosinas y galletas, "
        "snacks, cuidado personal, limpieza del hogar, hogar y varios, cigarrillos y "
        "mascotas.",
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
        "en 10 estantes, el cliente va al más cercano y no recorre los demás.",
        "La decoración o el aspecto comercial de la tienda.",
    ]:
        bullet(doc, texto)

    p(doc, "Limitaciones declaradas:", negrita=True, despues=3)
    for texto in [
        "Geometría aproximada: el plano se armó a partir de un croquis a mano que no "
        "está a escala. Las medidas y la posición de los estantes deben confirmarse con "
        "cinta métrica.",
        "La distribución AS-IS es real, pero quedan dudas menores: si T2 incluye los "
        "congelados y si los 2 productos de mascotas están exactamente en T3.",
        "Las TO-BE A y B son datos de prueba: se armaron con una frecuencia supuesta y "
        "con afinidades de las canastas de prueba, no con ventas reales.",
        "Las canastas son de prueba: 45 ventas generadas con las 11 categorías reales.",
        "El cliente paga en el nodo de pago más cercano. En el plano actual eso hace "
        "que P1 nunca se elija, porque P1W y P2 siempre quedan más cerca de la última "
        "parada.",
        "Velocidad de caminata y tiempo por categoría: 1.0 m/s y 12 s son supuestos "
        "hasta medirlos con cronómetro.",
        "Un cliente a la vez: no se representan filas, congestión ni interacción entre "
        "personas.",
    ]:
        bullet(doc, texto)
    pendiente(doc, "[PENDIENTE: medir el local con cinta métrica y validar el modelo "
                   "con 10 a 15 recorridos observados.]")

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
        ["Tamaño del local", "6 × 12 m aproximados (croquis); falta medir con cinta"],
        ["Horario de atención", "[PENDIENTE: confirmar]"],
        ["Categorías en venta", "11 categorías definidas para el modelo"],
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
    pendiente(doc, "[PENDIENTE: incluir una fotografía del frente del local y del "
                   "interior como evidencia del entorno laboral (anexo).]")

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
    pendiente(doc, "[PENDIENTE: confirmar si el cliente entrega una lista o pide de "
                   "memoria, y reemplazar la Figura 1 por el diagrama definitivo si la "
                   "carrera exige otro formato.]")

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
    pendiente(doc, "[PENDIENTE: confirmar con las ventas reales cuáles son las "
                   "categorías de mayor rotación.]")
    h3(doc, "3. Categorías que se compran juntas, separadas en el local")
    p(doc, (
        "Cuando dos categorías aparecen casi siempre en la misma compra (por ejemplo "
        "lácteos con congelados, o bebidas con snacks), tenerlas en extremos opuestos "
        "obliga a cruzar el local en cada venta. Agruparlas reduciría el recorrido sin "
        "cambiar el tamaño del local."
    ))
    pendiente(doc, "[PENDIENTE: calcular la frecuencia con que aparecen juntas cada par "
                   "de categorías, a partir de las ventas reales.]")
    h3(doc, "Problema descartado: la espera en caja")
    p(doc, (
        "En una primera revisión se podría pensar que el problema es la fila en la caja. "
        "Sin embargo, la cantidad de clientes simultáneos es baja y casi nunca se forma "
        "fila. Por eso el estudio no modela la espera, sino la distancia y el tiempo que "
        "cuesta cada compra según cómo estén ordenadas las categorías."
    ))
    pendiente(doc, "[PENDIENTE: respaldar esta afirmación con una observación de campo "
                   "(por ejemplo, cantidad de clientes en fila en varios momentos del día).]")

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
        ["Ancho y largo del local", "Medición con cinta métrica", "Aproximado: 6 × 12 m desde un croquis"],
        ["Nodos y pasillos del local", "Croquis del local pasado a un plano", "Aproximado: data/plano_asis.json"],
        ["Estantes, islas, muro y cajas", "Croquis del local", "Aproximado: 17 estantes y 2 cajas"],
        ["Entrada y salida", "Croquis del local", "Aproximado: nodo ENT"],
        ["Lista de categorías", "Catálogo de productos del negocio", "Real: 11 categorías"],
        ["Distribución actual de categorías", "Levantamiento del autor en el local", "Real: data/asignacion_asis.json"],
        ["Canastas de compra", "Sistema de ventas de la pulpería", "Datos de prueba: 45 ventas generadas"],
        ["Velocidad de caminata", "Cronómetro sobre una distancia conocida", "Supuesto: 1.0 m/s"],
        ["Tiempo de tomar un producto", "Cronómetro durante la atención", "Supuesto: 12 s por categoría"],
        ["Recorridos reales para validar", "Observación directa de 10 a 15 compras", "Pendiente"],
    ], anchos=[1.6, 2.4, 2.5])

    p(doc, "Categorías del modelo:", negrita=True, despues=3)
    tabla(doc, ["Categoría (id)", "Nombre para mostrar"], [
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

    p(doc, "Formato del plano:", negrita=True, despues=3)
    tabla(doc, ["Parte", "Contenido"], [
        ["dimensiones_m", "Ancho y largo del local (6 × 12 m)"],
        ["nodos", "Puntos del pasillo con su coordenada [x, y] en metros"],
        ["caminos", "Polilíneas: cada lista une nodos consecutivos del pasillo"],
        ["estantes, cajas, muro_central, entrada", "Geometría de los muebles y puntos de parada/pago"],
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
    "L2": ["bebidas", "cigarrillos", "snacks"],
    "T2": ["lacteos", "congelados"],
    "R3": ["limpieza", "cuidado_personal"]
  }
}""")
    for texto in [
        "La clave es el id de un estante del plano y el valor es la lista de categorías "
        "que tiene ese estante.",
        "Un estante puede tener varias categorías (L2, T2, R3, R4…).",
        "Una categoría puede estar en varios estantes (Abarrotes ocupa 10).",
        "El programa rechaza estantes inexistentes, listas vacías y categorías "
        "repetidas dentro del mismo estante.",
        "Los estantes que no aparecen se dibujan como (libre).",
    ]:
        bullet(doc, texto)

    p(doc, "Distribución AS-IS levantada en el local:", negrita=True, despues=3)
    tabla(doc, ["Estante", "Contenido real", "Categorías del modelo"], [
        ["T1", "refrescos, jugos", "bebidas"],
        ["T2", "carnes frías y/o lácteos, congelados", "lacteos, congelados"],
        ["T3", "abarrotes, mascotas", "abarrotes, mascotas"],
        ["L1", "avena, gelatina, enlatados", "abarrotes"],
        ["I1A / I1B", "abarrotes", "abarrotes"],
        ["R1 / R2", "fideos, azúcar, harina", "abarrotes"],
        ["I2", "refrescos, mayonesas", "bebidas, abarrotes"],
        ["I3", "cocoa, chocolate en polvo, bolsas", "abarrotes"],
        ["L2", "bebidas alcohólicas, cigarros, snacks, chizitos", "bebidas, cigarrillos, snacks"],
        ["I4", "dulces, caramelos, cereales", "golosinas, abarrotes"],
        ["I5", "café, esponja, cajas de té, mate", "abarrotes, limpieza"],
        ["R3", "detergente, papel higiénico", "limpieza, cuidado_personal"],
        ["R4", "limpieza, toallas, champú, desodorante, jabón", "limpieza, cuidado_personal"],
        ["L3", "snacks, pipocas, galletas", "snacks, golosinas"],
        ["B1", "electrodomésticos, artículos de cocina", "hogar"],
    ], anchos=[1.0, 3.3, 2.2])
    p(doc, (
        "Quedan dos dudas menores: si “carnes frías y/o lácteos” incluye los "
        "congelados en T2 y si los 2 productos de mascotas están exactamente en T3. Se "
        "registran en docs/informe/_pendientes.md."
    ))

    p(doc, "Formato de las canastas:", negrita=True, despues=3)
    p(doc, (
        "El sistema de ventas entrega el detalle de cada venta. Para el modelo se usa "
        "una fila por categoría:"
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
    p(doc, "Tratamiento de los datos faltantes:", negrita=True, despues=3)
    for texto in [
        "En el plano, la nota inicial aclara que la geometría es aproximada.",
        "La distribución AS-IS es real; las dos TO-BE llevan la advertencia DATOS DE PRUEBA.",
        "El archivo de canastas lleva la advertencia DATOS DE PRUEBA.",
        "En el código, los supuestos de tiempo están marcados con SUPUESTO en "
        "src/sim/config.js.",
        "En docs/decisiones.md hay una tabla con cada supuesto y el archivo donde se cambia.",
    ]:
        bullet(doc, texto)
    pendiente(doc, "[PENDIENTE: completar la tabla con las ventas reales, la velocidad "
                   "y el tiempo medidos, e indicar la fecha y la persona que hizo cada "
                   "medición.]")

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
    p(doc, "Uso de asistencia con inteligencia artificial:", negrita=True, despues=3)
    p(doc, (
        "Para escribir y depurar el código se usó un agente de código como apoyo. El "
        "autor revisó y comprendió cada bloque, y la validación del modelo se hace "
        "contra datos del local, no contra la herramienta."
    ))
    pendiente(doc, "[PENDIENTE: confirmar cómo debe declararse el uso de asistencia con "
                   "IA según la norma de la carrera.]")

    h2(doc, "3.3. Construcción y parametrización del modelo")
    p(doc, "Representación del local:", negrita=True, despues=3)
    p(doc, (
        "El local se representa con un plano en metros, visto desde arriba. El eje x va "
        "de 0 a 6 m (ancho). El eje y va de 0, en la pared de la entrada, hasta 12 m "
        "(largo). Sobre ese plano se ubican la entrada, las dos cajas, el muro central y "
        "17 estantes o islas. En la visualización 3D la profundidad se dibuja sobre el "
        "eje Z, porque en Three.js el eje Y es la altura."
    ))
    p(doc, "Grafo de pasillos:", negrita=True, despues=3)
    p(doc, (
        "El plano define 31 nodos y 12 polilíneas de pasillo. Cada polilínea une nodos "
        "consecutivos; entre dos nodos unidos hay una arista cuyo peso es la distancia en "
        "metros. Como todos los tramos del plano son horizontales o verticales, esa "
        "distancia coincide con la distancia Manhattan, pero ahora se calcula sobre un "
        "camino válido y no en línea recta a través de los muebles. La distancia entre "
        "dos nodos se obtiene con Dijkstra, que suma las aristas del camino más corto."
    ))
    p(doc, "Estantes y paradas:", negrita=True, despues=3)
    tabla(doc, ["Dato", "Para qué sirve"], [
        ["id", "Identificarlo en la distribución y en pantalla (L3, B1, I4…)"],
        ["cx, cy, largo, prof, orient", "Dibujarlo en 3D"],
        ["nodo_parada", "Nodo del pasillo donde se detiene el cliente (lo usa la ruta)"],
    ], anchos=[2.1, 4.4])
    p(doc, (
        "La separación entre el mueble y su nodo de parada evita que el cliente “entre” "
        "al estante: el recorrido se mide entre nodos del pasillo."
    ))
    p(doc, "Distribución de categorías:", negrita=True, despues=3)
    p(doc, (
        "El modelo usa las 11 categorías reales del negocio. La distribución se guarda "
        "como estante → lista de categorías en data/asignacion_*.json. Esto refleja dos "
        "cosas del local real: un estante puede tener varias categorías (L2, T2, R3, "
        "R4…) y una categoría puede ocupar varios estantes (Abarrotes está en 10)."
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
        "información. Mientras no se carguen las ventas reales, data/canastas.csv "
        "contiene 45 ventas de ejemplo con las 11 categorías y está marcado como DATOS "
        "DE PRUEBA."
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
        "categoría: si Abarrotes está en 10 estantes, el cliente va al más cercano y no "
        "recorre los otros nueve. Es una simplificación declarada; para distinguir "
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
        "se repite 30 veces con semillas distintas (1 a 30) y 45 compras por réplica. Se "
        "reporta el promedio por compra de cada réplica, el promedio general y la "
        "desviación estándar entre réplicas. El generador usa una semilla fija, de modo "
        "que dos personas que corran el programa obtienen exactamente la misma tabla."
    ))
    p(doc, "Parámetros del modelo:", negrita=True, despues=3)
    tabla(doc, ["Parámetro", "Valor actual", "Estado"], [
        ["Ancho del local", "6 m", "Aproximado (croquis a mano)"],
        ["Largo del local", "12 m", "Aproximado (croquis a mano)"],
        ["Estantes o islas", "17", "Aproximado (croquis a mano)"],
        ["Nodos del grafo", "31", "Aproximado (croquis a mano)"],
        ["Categorías modeladas", "11", "Real (catálogo del negocio)"],
        ["Distribución AS-IS", "17 estantes", "Real (levantamiento del autor)"],
        ["Velocidad de caminata", "1.0 m/s", "Supuesto"],
        ["Tiempo por categoría", "12 s", "Supuesto"],
        ["Número de réplicas", "30", "Decisión de diseño"],
        ["Compras por réplica", "45 (igual al número de ventas del archivo)", "Decisión de diseño"],
        ["Canastas", "45 ventas de ejemplo", "Datos de prueba"],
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
        "dos casos tomados del plano real y calculados a mano: ENT → parada de L3 = 3.50 "
        "m y ENT → parada de B1 = 4.50 m. Los dos están en tests/grafo.test.js y se "
        "ejecutan con npm test. También se prueba que un estante con dos categorías se "
        "visite una sola vez, que una categoría en varios estantes use el más cercano y "
        "que los tres archivos de distribución cubran las 11 categorías reales."
    ))
    imagen(doc, EVIDENCIAS / "etapa13_plano_asis.png", 4.2,
           "Figura 2. Plano AS-IS con la distribución real de las 11 categorías.")
    pendiente(doc, "[PENDIENTE: actualizar la tabla de parámetros cuando se midan los "
                   "valores reales del local y se carguen las ventas.]")

    h2(doc, "3.4. Verificación y validación del modelo")
    p(doc, "Verificación interna:", negrita=True, despues=3)
    p(doc, (
        "La verificación comprueba que el programa haga lo que se diseñó. Se ejecutan 37 "
        "pruebas automáticas con node --test. Incluyen los dos casos obligatorios del "
        "plano (ENT → L3 = 3.50 m y ENT → B1 = 4.50 m), la ida y vuelta con la misma "
        "distancia, el pago en el nodo más cercano, una canasta vacía, una categoría "
        "repetida, un estante con varias categorías, una categoría en varios estantes y "
        "los tres archivos de distribución con las 11 categorías. También se comprueba "
        "que npm run build compile el proyecto para producción."
    ))
    p(doc, "Validación externa:", negrita=True, despues=3)
    p(doc, (
        "La validación compara el modelo con el local. Todavía no está hecha: faltan 10 a "
        "15 recorridos observados. El procedimiento previsto es medir la distancia y el "
        "tiempo de una compra real con cinta y cronómetro, simular la misma canasta y "
        "calcular el error porcentual. La tabla se completará cuando existan los datos."
    ))
    tabla(doc, ["Recorrido", "Distancia observada (m)", "Distancia simulada (m)", "Error (%)"], [
        ["1", "[PENDIENTE]", "[PENDIENTE]", "[PENDIENTE]"],
        ["2", "[PENDIENTE]", "[PENDIENTE]", "[PENDIENTE]"],
        ["3", "[PENDIENTE]", "[PENDIENTE]", "[PENDIENTE]"],
        ["…", "[PENDIENTE]", "[PENDIENTE]", "[PENDIENTE]"],
        ["10 a 15", "[PENDIENTE]", "[PENDIENTE]", "[PENDIENTE]"],
    ], anchos=[1.0, 1.8, 1.8, 1.4])
    p(doc, (
        "Mientras no exista esta comparación, los resultados deben presentarse como "
        "resultados del simulador, no como una medición del local. La verificación "
        "interna sí está completa y es la que sostiene la confiabilidad del cálculo."
    ))
    pendiente(doc, "[PENDIENTE: completar la tabla con los recorridos observados y "
                   "calcular el error porcentual promedio.]")

    # ------------------------------------------------------------------
    # 4. Resultados y Propuesta de Mejora
    # ------------------------------------------------------------------
    h1(doc, "4. RESULTADOS Y PROPUESTA DE MEJORA")
    p(doc, (
        "Esta sección presenta los resultados de la corrida de 30 réplicas con 45 "
        "compras por réplica. La distribución AS-IS es real; las canastas, la velocidad "
        "y el tiempo por categoría siguen siendo datos de prueba o supuestos. Por eso "
        "los números son preliminares y deben volver a calcularse cuando se carguen las "
        "ventas reales."
    ))

    h2(doc, "4.1. Resultados del modelo actual (AS-IS)")
    p(doc, (
        "La AS-IS usa los 17 estantes del levantamiento real. El cliente va al estante "
        "más cercano de cada categoría, cubre sus categorías, paga en el nodo más "
        "cercano y sale. La tabla muestra los promedios de las 30 réplicas."
    ))
    tabla(doc, ["Métrica", "Promedio", "Desviación estándar"], [
        ["Distancia de compra", "14.15 m", "—"],
        ["Distancia de salida", "3.16 m", "—"],
        ["Distancia total", "17.31 m", "1.07 m"],
        ["Tiempo por compra", "40.17 s", "2.09 s"],
        ["Estantes visitados por compra", "1.69", "—"],
        ["Categorías cubiertas por compra", "1.91", "—"],
    ], anchos=[2.6, 1.9, 2.0])
    p(doc, (
        "En el AS-IS, caminar ocupa 17.31 s de los 40.17 s de una compra promedio "
        "(≈43%). El resto son los 12 s fijos por categoría: 1.91 categorías en promedio "
        "equivalen a 22.86 s de búsqueda y toma de productos. Por eso una mejora en "
        "distancia no se traduce en la misma proporción de mejora en tiempo."
    ))
    p(doc, "Visitas por estante en el AS-IS (sobre 1.350 compras):", negrita=True, despues=3)
    tabla(doc, ["Estante", "Categorías", "Visitas", "% de compras"], [
        ["L2", "Bebidas, cigarrillos, snacks", "464", "34.4%"],
        ["I4", "Golosinas, abarrotes", "426", "31.6%"],
        ["L3", "Snacks, golosinas", "349", "25.9%"],
        ["T2", "Lácteos, congelados", "317", "23.5%"],
        ["R4", "Limpieza, cuidado personal", "306", "22.7%"],
        ["I3", "Abarrotes", "185", "13.7%"],
        ["B1", "Hogar y varios", "126", "9.3%"],
        ["T3", "Abarrotes, mascotas", "63", "4.7%"],
        ["R3", "Limpieza, cuidado personal", "50", "3.7%"],
    ], anchos=[1.0, 2.8, 1.2, 1.4])
    p(doc, (
        "Ocho estantes (T1, L1, I1A, I1B, R1, R2, I2, I5) no se visitan en ninguna "
        "compra. No es un error: el cliente va al estante más cercano de cada categoría "
        "y, como Abarrotes y Bebidas están en varios estantes, siempre elige el primero "
        "que encuentra. El modelo no distingue productos dentro de una categoría; por eso "
        "no recorre los demás estantes de abarrotes. Es una limitación declarada."
    ))
    p(doc, "Pagos en el AS-IS:", negrita=True, despues=3)
    tabla(doc, ["Nodo", "Compras", "% de compras"], [
        ["P1", "0", "0.0%"],
        ["P1W", "998", "73.9%"],
        ["P2", "352", "26.1%"],
    ], anchos=[1.4, 1.6, 1.8])
    p(doc, (
        "P1 nunca se elige porque P1W y P2 siempre quedan más cerca de la última parada. "
        "Es una consecuencia de la regla “paga en el nodo más cercano” y está declarada "
        "como supuesto. Si en el local hay una caja obligatoria o una fila preferida, el "
        "modelo debe cambiarse a una caja fija y volver a correr."
    ))

    h2(doc, "4.2. Escenarios de mejora propuestos (TO-BE)")
    p(doc, (
        "Se proponen dos alternativas. Las dos conservan el número de estantes que ocupa "
        "cada categoría en el AS-IS, para que la comparación mida solo la ubicación y no "
        "un aumento de espacio. Las dos son datos de prueba porque la frecuencia real de "
        "venta todavía no está cargada."
    ))
    p(doc, "TO-BE A: rotación (frecuentes cerca).", negrita=True, despues=3)
    p(doc, (
        "Acerca a la entrada las categorías de mayor rotación. Las categorías más "
        "frecuentes ocupan las paradas más cercanas a ENT: L3 = 3.50 m, B1 = 4.50 m y L2 "
        "= 5.20 m. Abarrotes, que es la categoría con más espacio, se reparte en las diez "
        "paradas más cercanas. Las categorías de menor rotación quedan al fondo. El "
        "criterio de frecuencia es supuesto y debe reemplazarse por las ventas reales."
    ))
    p(doc, "TO-BE B: afinidad (se compran juntas).", negrita=True, despues=3)
    p(doc, (
        "Agrupa por afinidad las categorías que más aparecen juntas en las canastas de "
        "prueba: bebidas con snacks y cigarrillos; lácteos con congelados; limpieza con "
        "cuidado personal; abarrotes con golosinas y mascotas. Cada par afin queda en la "
        "misma zona para no cruzar el local dos veces."
    ))
    p(doc, "Distribución de las dos propuestas:", negrita=True, despues=3)
    tabla(doc, ["Estante", "TO-BE A", "TO-BE B"], [
        ["T1", "limpieza", "hogar"],
        ["T2", "—", "—"],
        ["T3", "—", "abarrotes, mascotas"],
        ["L1", "abarrotes, hogar", "abarrotes"],
        ["I1A", "cuidado_personal", "abarrotes"],
        ["I1B", "—", "abarrotes"],
        ["R1", "limpieza", "abarrotes"],
        ["R2", "snacks, golosinas", "abarrotes"],
        ["I2", "abarrotes, bebidas", "abarrotes"],
        ["I3", "abarrotes, mascotas", "abarrotes, congelados"],
        ["L2", "abarrotes, bebidas, snacks", "bebidas, snacks, golosinas"],
        ["I4", "abarrotes, cuidado_personal", "abarrotes, lacteos"],
        ["I5", "abarrotes, limpieza", "limpieza, abarrotes"],
        ["R3", "abarrotes, cigarrillos", "limpieza, cuidado_personal"],
        ["R4", "abarrotes, golosinas", "limpieza, cuidado_personal"],
        ["L3", "abarrotes, bebidas", "bebidas, golosinas"],
        ["B1", "abarrotes, lacteos, congelados", "bebidas, snacks, cigarrillos"],
    ], anchos=[1.0, 2.8, 2.7])

    h2(doc, "4.3. Comparación de resultados y mejor alternativa")
    tabla(doc, ["Escenario", "Compra", "Salida", "Total", "Tiempo", "Mejora dist.", "Mejora tiempo"], [
        ["AS-IS", "14.15 m", "3.16 m", "17.31 m", "40.17 s", "—", "—"],
        ["TO-BE A", "9.89 m", "3.34 m", "13.23 m", "36.09 s", "23.6%", "10.2%"],
        ["TO-BE B", "11.94 m", "3.16 m", "15.10 m", "37.96 s", "12.7%", "5.5%"],
    ], anchos=[1.0, 0.9, 0.9, 0.9, 0.9, 0.95, 0.95])
    p(doc, (
        "Las desviaciones estándar entre réplicas fueron: AS-IS 1.07 m y 2.09 s; "
        "TO-BE A 0.47 m y 1.56 s; TO-BE B 0.78 m y 1.74 s."
    ))
    imagen(doc, EVIDENCIAS / "etapa13_comparacion.png", 6.0,
           "Figura 3. Comparación de distancia y tiempo promedio por escenario.")
    p(doc, (
        "La TO-BE A es la que más reduce el recorrido: 4.08 m menos por compra en "
        "promedio. La TO-BE B reduce 2.21 m. En los dos casos la mejora viene casi toda "
        "del tramo de compra; la salida cambia apenas (3.16 → 3.34 / 3.16 m) porque las "
        "dos cajas están cerca de la puerta y no se mueven."
    ))
    p(doc, (
        "La mejora en tiempo es menor que la de distancia porque el tiempo no es solo "
        "caminar: en el AS-IS, de 40.17 s, 22.86 s son búsqueda y toma de productos. "
        "Reubicar categorías acorta el camino, pero no reduce el tiempo que el cliente "
        "pasa frente al estante. Para bajar el tiempo de forma significativa habría que "
        "actuar también sobre el surtido, la señalización o el tiempo de atención."
    ))
    p(doc, "Pagos por escenario:", negrita=True, despues=3)
    tabla(doc, ["Escenario", "P1", "P1W", "P2"], [
        ["AS-IS", "0 (0.0%)", "998 (73.9%)", "352 (26.1%)"],
        ["TO-BE A", "0 (0.0%)", "761 (56.4%)", "589 (43.6%)"],
        ["TO-BE B", "0 (0.0%)", "994 (73.6%)", "356 (26.4%)"],
    ], anchos=[1.5, 1.3, 1.8, 1.5])
    p(doc, (
        "La diferencia entre AS-IS y TO-BE A (4.08 m) es casi cuatro veces la desviación "
        "estándar entre réplicas del AS-IS (1.07 m). Eso indica que la mejora no se "
        "explica solo por la variabilidad de las canastas, aunque todavía falta el "
        "intervalo de confianza formal y la validación con recorridos reales."
    ))
    pendiente(doc, "[PENDIENTE: calcular el intervalo de confianza de la diferencia "
                   "entre escenarios y repetir la comparación con las ventas reales.]")

    h2(doc, "4.4. Propuesta de optimización del sistema")
    p(doc, (
        "Con los datos actuales, la propuesta es aplicar la TO-BE A: acercar a la entrada "
        "las categorías de mayor frecuencia y dejar hacia el fondo las de menor rotación. "
        "La propuesta conserva el número de estantes por categoría del AS-IS, no requiere "
        "obras ni compra de equipo y se puede ejecutar moviendo productos entre estantes "
        "existentes."
    ))
    p(doc, "Pasos sugeridos para aplicarla:", negrita=True, despues=3)
    numerada(doc, [
        "Cargar las ventas reales por ticket y recalcular la frecuencia de cada categoría.",
        "Confirmar el espacio físico de cada estante (góndola, refrigeradora, vitrina) y "
        "que la categoría propuesta quepa.",
        "Mover primero las categorías de mayor rotación a L3, B1 y L2, y luego reubicar "
        "Abarrotes en las diez paradas más cercanas.",
        "Mantener los pasillos libres y verificar que el cambio no afecte la vigilancia, "
        "la reposición ni el acceso a la cámara de congelados.",
        "Medir de nuevo 10 a 15 recorridos y comparar con la línea base.",
    ])
    p(doc, (
        "La propuesta es una guía, no una orden definitiva. Antes de ejecutarla hay que "
        "confirmar en el local que el espacio alcanza y que el movimiento no perjudica "
        "la operación. La frecuencia usada para ordenar es supuesta; con las ventas "
        "reales la alternativa puede cambiar."
    ))
    pendiente(doc, "[PENDIENTE: validar la propuesta con las ventas reales, el espacio "
                   "físico de cada estante y una medición después del cambio.]")

    # ------------------------------------------------------------------
    # 5. Conclusiones y Recomendaciones
    # ------------------------------------------------------------------
    h1(doc, "5. CONCLUSIONES Y RECOMENDACIONES")
    h2(doc, "5.1. Conclusiones")
    numerada(doc, [
        "El modelo representa la distribución real de las 11 categorías en los 17 "
        "estantes y calcula el recorrido por los pasillos con Dijkstra, no con una "
        "distancia en línea recta.",
        "Con la AS-IS real y datos de prueba para las canastas y los tiempos, la compra "
        "promedio recorre 17.31 m y dura 40.17 s.",
        "La TO-BE A reduce la distancia a 13.23 m (23.6%) y el tiempo a 36.09 s (10.2%). "
        "La TO-BE B también mejora, pero menos: 15.10 m y 37.96 s (12.7% y 5.5%).",
        "La mejora en tiempo es menor que la de distancia porque el tiempo fijo de "
        "búsqueda y toma de productos pesa más que el recorrido. Reubicar categorías no "
        "elimina ese tiempo.",
        "El modelo es una herramienta de comparación, no una medición definitiva: la "
        "AS-IS es real, pero las canastas, la velocidad, el tiempo por categoría y las "
        "propuestas TO-BE todavía son datos de prueba o supuestos.",
        "La regla de “estante más cercano” deja varios estantes sin visitar porque no "
        "distingue productos dentro de una categoría. Es una limitación declarada que "
        "debe considerarse al leer las visitas.",
    ])
    h2(doc, "5.2. Recomendaciones")
    numerada(doc, [
        "Cargar las ventas reales por ticket para reemplazar las canastas de prueba y "
        "recalcular la rotación y la afinidad.",
        "Medir la velocidad de caminata y el tiempo de tomar un producto con cronómetro, "
        "en varias horas del día.",
        "Validar el modelo con 10 a 15 recorridos observados y reportar el error "
        "porcentual entre la distancia simulada y la observada.",
        "Confirmar el espacio físico y las condiciones de cada estante antes de mover "
        "categorías, en especial los congelados y los productos de cuidado personal.",
        "Aplicar la reubicación por etapas y volver a medir después del cambio para "
        "verificar la mejora.",
        "Complementar la reubicación con señalización y orden dentro del estante, porque "
        "el tiempo de búsqueda es la parte más pesada del tiempo total.",
        "Agregar intervalos de confianza y un análisis de sensibilidad con distintos "
        "escenarios de demanda antes de tomar una decisión definitiva.",
    ])
    p(doc, (
        "En resumen, el simulador ya permite comparar distribuciones con un método "
        "reproducible y muestra que acercar las categorías frecuentes reduce el "
        "recorrido. La decisión final debe esperar las ventas reales, los tiempos medidos "
        "y la validación en el local."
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
    pendiente(doc, "[PENDIENTE: ajustar las referencias al formato exigido por la "
                   "carrera y agregar las fuentes que el docente indique.]")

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
        "La distribución AS-IS completa está en la sección 3.1. Las canastas de prueba y "
        "los resultados por réplica están en data/canastas.csv, docs/resultados.csv, "
        "docs/visitas.csv y docs/pagos.csv."
    ))

    h2(doc, "Anexo B. Capturas del modelo en el software")
    p(doc, (
        "La Figura 2 de la sección 3.3 muestra el plano AS-IS con la distribución real. "
        "La Figura 1 muestra el diagrama de flujo del recorrido y la Figura 3 la "
        "comparación de escenarios."
    ))
    pendiente(doc, "[PENDIENTE: insertar una captura actualizada de la vista 3D en el "
                   "navegador, con los botones AS-IS / TO-BE A / TO-BE B y el panel de "
                   "métricas.]")

    h2(doc, "Anexo C. Evidencias del entorno laboral")
    p(doc, (
        "El croquis base del plano está en docs/evidencias/plano_asis.png. Las medidas y "
        "la posición de los estantes se tomaron de ese croquis y del levantamiento del "
        "autor; todavía falta la medición con cinta métrica."
    ))
    pendiente(doc, "[PENDIENTE: incluir fotografías del frente y del interior del local, "
                   "con fecha, y la medición definitiva de ancho y largo.]")

    # Párrafo final para que el documento no termine en tabla.
    doc.add_paragraph(style="Normal")

    _titulos_negros(doc)
    doc.save(ACTUALIZADO)
    print(f"Copia del original: {RESPALDO}")
    print(f"Documento actualizado: {ACTUALIZADO}")


if __name__ == "__main__":
    main()
