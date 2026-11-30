import { crearEscena } from './view/escena.js';
import { crearLocal } from './view/local.js';

// Punto de entrada del programa: arma la escena y dibuja el local vacio.
const contenedor = document.querySelector('#app');

const { escena, iniciar } = crearEscena(contenedor);

crearLocal(escena);

iniciar();
