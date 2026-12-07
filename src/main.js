import { crearEscena } from './view/escena.js';
import { crearLocal } from './view/local.js';
import { crearPlano3D } from './view/plano3d.js';
import {
  crearCliente,
  construirCamino,
  dibujarRuta,
  crearAnimador,
} from './view/clientes.js';
import { crearPanel } from './view/panel.js';
import { nombreCategoria } from './view/nombres.js';
import { parsearCanastas } from './sim/canastas.js';
import { crearGrafo } from './sim/grafo.js';
import { crearEscenario } from './sim/escenario.js';
import { calcularRuta } from './sim/ruta.js';
import { correrReplicas, resumirReplicas } from './sim/simulacion.js';

// Escenarios disponibles. Solo cambia el archivo de asignacion: el plano, el
// codigo de simulacion y el de dibujo son los mismos para todos.
const ESCENARIOS = [
  { id: 'asis', nombre: 'AS-IS', archivo: '/data/asignacion_asis.json' },
  { id: 'toba', nombre: 'TO-BE A', archivo: '/data/asignacion_tobe_a.json' },
  { id: 'tobb', nombre: 'TO-BE B', archivo: '/data/asignacion_tobe_b.json' },
];

// Datos de entrada: el plano (nodos, estantes, cajas) y las canastas.
const plano = await (await fetch('/data/plano_asis.json')).json();
const textoCanastas = await (await fetch('/data/canastas.csv')).text();
const canastas = parsearCanastas(textoCanastas);
const grafo = crearGrafo(plano);

// Escena 3D: local y cliente (el cliente se reutiliza en todas las compras).
const contenedor = document.querySelector('#app');
const { escena, iniciar } = crearEscena(contenedor, plano);
crearLocal(escena, plano);

const cliente = crearCliente();
escena.add(cliente);

// Estado del escenario que se esta mostrando.
const estado = {
  escenario: null,
  grupoPlano: null,
  lineaRuta: null,
  animar: () => {},
  indiceCompra: 0,
  generacion: 0, // cambia al cambiar de escenario, para cortar animaciones viejas
  baseAsis: null, // metricas del AS-IS, para calcular el % de mejora
};

const panel = crearPanel(ESCENARIOS, (id) => cambiarEscenario(id));

// Carga un escenario: dibuja el plano con las categorias asignadas, calcula
// las metricas y empieza a animar las compras una por una.
async function cambiarEscenario(id) {
  estado.generacion += 1;
  const generacion = estado.generacion;

  const elegido = ESCENARIOS.find((e) => e.id === id);
  const asignacion = await (await fetch(elegido.archivo)).json();
  if (generacion !== estado.generacion) return; // se eligio otro mientras cargaba

  const escenario = crearEscenario(plano, asignacion);

  if (estado.grupoPlano) escena.remove(estado.grupoPlano);
  if (estado.lineaRuta) escena.remove(estado.lineaRuta);

  estado.escenario = escenario;
  estado.grupoPlano = crearPlano3D(escena, plano, escenario);
  estado.lineaRuta = null;
  estado.indiceCompra = 0;

  panel.marcarActivo(id);

  // Metricas del escenario con el mismo metodo que en la terminal.
  const replicas = correrReplicas(canastas, escenario, grafo);
  const resumen = resumirReplicas(replicas, escenario);

  // El AS-IS es la base contra la que se mide la mejora.
  if (id === 'asis') estado.baseAsis = resumen;

  const mejora =
    estado.baseAsis && id !== 'asis'
      ? ((estado.baseAsis.distanciaPromedio - resumen.distanciaPromedio) /
          estado.baseAsis.distanciaPromedio) *
        100
      : null;

  panel.mostrarMetricas(resumen, elegido.nombre, mejora);

  iniciarCompra(generacion);
}

// Anima UNA compra. Cuando termina, empieza la siguiente (no se muestran
// varios clientes a la vez: el modelo simula compras independientes).
function iniciarCompra(generacion) {
  if (generacion !== estado.generacion) return;

  const canasta = canastas[estado.indiceCompra % canastas.length];
  const ruta = calcularRuta(canasta, estado.escenario, grafo);
  const puntos = construirCamino(ruta.camino, plano);

  if (estado.lineaRuta) escena.remove(estado.lineaRuta);
  estado.lineaRuta = dibujarRuta(escena, puntos);

  panel.mostrarCompra({
    numero: (estado.indiceCompra % canastas.length) + 1,
    total: canastas.length,
    nombres: canasta.map(nombreCategoria),
    distancia: ruta.distanciaTotal,
    compra: ruta.distanciaCompra,
    salida: ruta.distanciaSalida,
    pago: ruta.nodoPago,
    tiempo: ruta.tiempo,
    paradas: ruta.paradas.length,
    categorias: ruta.orden.length,
  });

  estado.animar = crearAnimador(cliente, puntos, {
    pausas: ruta.indicesParadas,
    alTerminar: () => {
      estado.indiceCompra += 1;
      setTimeout(() => iniciarCompra(generacion), 700);
    },
  });
}

// El bucle de dibujo llama a la animacion de la compra en curso.
iniciar((delta) => estado.animar(delta));

await cambiarEscenario('asis');
