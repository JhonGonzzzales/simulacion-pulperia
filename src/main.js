import { crearEscena } from './view/escena.js';
import { crearLocal } from './view/local.js';
import { crearZonas } from './view/zonas.js';
import { crearCliente, dibujarRuta, crearAnimador } from './view/clientes.js';
import { calcularRecorrido } from './sim/recorrido.js';
import { parsearCanastas } from './sim/canastas.js';

// Punto de entrada del programa: arma la escena, dibuja el local y las zonas,
// y anima un cliente que recorre una canasta.

// El layout se lee de un archivo JSON. En la etapa 6 se podra cambiar por
// otro archivo (TO-BE) sin tocar el codigo de dibujo.
const layout = await (await fetch('/data/layout_asis.json')).json();

// Las canastas salen del archivo de ventas (por ahora, datos de prueba).
const textoCanastas = await (await fetch('/data/canastas.csv')).text();
const canastas = parsearCanastas(textoCanastas);

// Se anima una compra: la primera venta del archivo.
const canasta = canastas[0];
const recorrido = calcularRecorrido(canasta, layout.zonas);

console.log('Canasta:', canasta.join(', '));
console.log('Ruta:', recorrido.orden.join(' -> '));
console.log('Distancia:', recorrido.distancia.toFixed(2), 'm');
console.log('Tiempo:', recorrido.tiempo.toFixed(2), 's');

const contenedor = document.querySelector('#app');
const { escena, iniciar } = crearEscena(contenedor);

crearLocal(escena);
crearZonas(escena, layout);

// Ruta calculada por la simulacion y cliente que la recorre.
dibujarRuta(escena, recorrido.puntos);

const cliente = crearCliente();
escena.add(cliente);
const animarCliente = crearAnimador(cliente, recorrido.puntos);

// La escena llama al animador en cada cuadro.
iniciar(animarCliente);
