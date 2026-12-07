// Nombres para mostrar en pantalla.
// El modelo usa ids sin acentos (los mismos que el CSV); aqui solo se
// embellecen para el panel y las etiquetas del 3D.

const NOMBRES = {
  bebidas: 'Bebidas',
  snacks: 'Snacks',
  panaderia: 'Panadería',
  lacteos: 'Lácteos',
  abarrotes: 'Abarrotes',
  limpieza: 'Limpieza',
  higiene: 'Higiene',
  conservas: 'Conservas',
};

export function nombreCategoria(id) {
  return NOMBRES[id] ?? id;
}
