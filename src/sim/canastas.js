// Lectura de las canastas de compra.
//
// El archivo tiene una fila por categoria de cada venta:
//   venta_id,categoria
//   1,bebidas
//   1,snacks
//   2,panaderia
// Las lineas que empiezan con # se ignoran (se usan para avisos y comentarios).

// Convierte el texto del CSV en una lista de canastas.
// Devuelve, por ejemplo: [['bebidas','snacks'], ['panaderia'], ...]
export function parsearCanastas(texto) {
  const porVenta = new Map();

  for (const linea of texto.split(/\r?\n/)) {
    const limpia = linea.trim();
    if (limpia === '' || limpia.startsWith('#')) continue;

    const [ventaId, categoria] = limpia.split(',').map((parte) => parte.trim());
    if (!ventaId || !categoria) continue;
    if (ventaId.toLowerCase() === 'venta_id') continue; // encabezado

    if (!porVenta.has(ventaId)) porVenta.set(ventaId, []);
    porVenta.get(ventaId).push(categoria);
  }

  return [...porVenta.values()];
}
