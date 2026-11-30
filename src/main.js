import { crearEscena } from './view/escena.js';
import { crearLocal } from './view/local.js';
import { crearZonas } from './view/zonas.js';

// Punto de entrada del programa: arma la escena, dibuja el local y las zonas
// de categorias del layout AS-IS.
const contenedor = document.querySelector('#app');

// El layout se lee de un archivo JSON. En la etapa 6 se podra cambiar por
// otro archivo (TO-BE) sin tocar el codigo de dibujo.
const respuesta = await fetch('/data/layout_asis.json');
const layout = await respuesta.json();

const { escena, iniciar } = crearEscena(contenedor);

crearLocal(escena);
crearZonas(escena, layout);

iniciar();
