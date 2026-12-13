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

// Nombres cortos para los carteles del 3D. En el panel se usa el nombre
// completo; en el plano hacen falta etiquetas que no tapen los estantes.
const CORTOS = {
  pan: 'Pan',
  abarrotes: 'Abarrotes',
  bebidas: 'Bebidas',
  lacteos: 'Lácteos',
  congelados: 'Congelados',
  golosinas: 'Golosinas',
  snacks: 'Snacks',
  cuidado_personal: 'Cuidado',
  limpieza: 'Limpieza',
  hogar: 'Hogar',
  cigarrillos: 'Cigarrillos',
  mascotas: 'Mascotas',
};

export function nombreCategoria(id) {
  return NOMBRES[id] ?? id;
}

export function nombreCategoriaCorto(id) {
  return CORTOS[id] ?? nombreCategoria(id);
}
