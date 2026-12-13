// Nombres para mostrar en pantalla.
// El modelo usa ids sin acentos (los mismos que el CSV); aqui solo se
// embellecen para el panel y las etiquetas del 3D.

const NOMBRES = {
  pan: 'Pan casero',
  abarrotes: 'Abarrotes',
  bebidas: 'Bebidas',
  lacteos: 'Lácteos y helados',
  congelados: 'Congelados',
  golosinas: 'Golosinas y galletas',
  snacks: 'Snacks',
  cuidado_personal: 'Cuidado personal',
  limpieza: 'Limpieza del hogar',
  hogar: 'Hogar y varios',
  cigarrillos: 'Cigarrillos',
  mascotas: 'Mascotas',
};

export function nombreCategoria(id) {
  return NOMBRES[id] ?? id;
}
