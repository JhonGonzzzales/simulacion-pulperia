import { crearEscena } from './view/escena.js';
import { crearLocal } from './view/local.js';
import { crearZonas } from './view/zonas.js';
import {
  crearCliente,
  construirCamino,
  dibujarRuta,
  crearAnimador,
} from './view/clientes.js';
import { crearPanel } from './view/panel.js';
import { calcularRecorrido } from './sim/recorrido.js';
import { parsearCanastas } from './sim/canastas.js';
import { correrReplicas } from './sim/replicas.js';
import { resumirReplicas } from './sim/metricas.js';

// Escenarios disponibles. Solo cambia el archivo de layout: el codigo de
// simulacion y de dibujo es el mismo para todos.
const ESCENARIOS = [
  { id: 'asis', nombre: 'AS-IS', archivo: '/data/layout_asis.json' },
  { id: 'toba', nombre: 'TO-BE 1', archivo: '/data/layout_toba.json' },
  { id: 'tob2', nombre: 'TO-BE 2', archivo: '/data/layout_tob2.json' },
];

// Datos de entrada: las canastas de compra.
const textoCanastas = await (await fetch('/data/canastas.csv')).text();
const canastas = parsearCanastas(textoCanastas);

// Escena 3D: local y cliente (el cliente se reutiliza en todas las compras).
const contenedor = document.querySelector('#app');
const { escena, iniciar } = crearEscena(contenedor);
crearLocal(escena);

const cliente = crearCliente();
escena.add(cliente);

// Estado del escenario que se esta mostrando.
const estado = {
  layout: null,
  grupoZonas: null,
  lineaRuta: null,
  animar: () => {},
  indiceCompra: 0,
  generacion: 0, // cambia al cambiar de escenario, para cortar animaciones viejas
  baseAsis: null, // metricas del AS-IS, para calcular el % de mejora
};

const panel = crearPanel(ESCENARIOS, (id) => cambiarEscenario(id));

// Carga un escenario: redibuja las zonas, recalcula las metricas y empieza a
// animar las compras una por una.
async function cambiarEscenario(id) {
  const escenario = ESCENARIOS.find((e) => e.id === id);
  const layout = await (await fetch(escenario.archivo)).json();

  estado.generacion += 1;
  const generacion = estado.generacion;

  if (estado.grupoZonas) escena.remove(estado.grupoZonas);
  if (estado.lineaRuta) escena.remove(estado.lineaRuta);

  estado.layout = layout;
  estado.grupoZonas = crearZonas(escena, layout);
  estado.lineaRuta = null;
  estado.indiceCompra = 0;

  panel.marcarActivo(id);

  // Metricas del escenario con el mismo metodo que en la terminal.
  const replicas = correrReplicas(canastas, layout.zonas);
  const resumen = resumirReplicas(replicas, layout.zonas);

  // El AS-IS es la base contra la que se mide la mejora.
  if (id === 'asis') estado.baseAsis = resumen;

  const mejora =
    estado.baseAsis && id !== 'asis'
      ? ((estado.baseAsis.distanciaPromedio - resumen.distanciaPromedio) /
          estado.baseAsis.distanciaPromedio) *
        100
      : null;

  panel.mostrarMetricas(resumen, escenario.nombre, mejora);

  iniciarCompra(generacion);
}

// Anima UNA compra. Cuando termina, empieza la siguiente (no se muestran
// varios clientes a la vez: el modelo simula compras independientes).
function iniciarCompra(generacion) {
  if (generacion !== estado.generacion) return;

  const canasta = canastas[estado.indiceCompra % canastas.length];
  const recorrido = calcularRecorrido(canasta, estado.layout.zonas);

  if (estado.lineaRuta) escena.remove(estado.lineaRuta);
  estado.lineaRuta = dibujarRuta(escena, construirCamino(recorrido.puntos));

  panel.mostrarCompra({
    numero: (estado.indiceCompra % canastas.length) + 1,
    total: canastas.length,
    nombres: canasta.map(nombreDeCategoria),
    distancia: recorrido.distancia,
    tiempo: recorrido.tiempo,
  });

  estado.animar = crearAnimador(cliente, recorrido.puntos, {
    alTerminar: () => {
      estado.indiceCompra += 1;
      setTimeout(() => iniciarCompra(generacion), 700);
    },
  });
}

function nombreDeCategoria(id) {
  const zona = estado.layout.zonas.find((z) => z.id === id);
  return zona ? zona.nombre : id;
}

// El bucle de dibujo llama a la animacion de la compra en curso.
iniciar((delta) => estado.animar(delta));

await cambiarEscenario('asis');
