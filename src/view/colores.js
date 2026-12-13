// Colores de las categorias. Se usan en el plano 3D y en el editor.
// La simulacion no los usa: son solo para la vista.

const COLORES = {
  pan: 0xd9a441,
  abarrotes: 0x4e8c4a,
  bebidas: 0x3d7bd9,
  lacteos: 0x58a6b8,
  congelados: 0x6fc3e8,
  golosinas: 0xd46fa8,
  snacks: 0xd9822b,
  cuidado_personal: 0x9b59b6,
  limpieza: 0x8e6fb5,
  hogar: 0x8d6e63,
  cigarrillos: 0x7a7a52,
  mascotas: 0xd4b03a,
};

export const COLOR_LIBRE = 0xb3aea5;

export function colorCategoria(id) {
  return COLORES[id] ?? 0x8a8a8a;
}

export function colorCategoriaCss(id) {
  return `#${colorCategoria(id).toString(16).padStart(6, "0")}`;
}

export function textoParaCategoria(id) {
  const color = colorCategoria(id);
  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;
  const luminancia = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminancia > 160 ? "#1b1f24" : "#ffffff";
}
