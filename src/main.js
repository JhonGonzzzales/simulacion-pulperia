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
import { crearEditor } from './view/editor.js';
import { nombreCategoria } from './view/nombres.js';
import { parsearCanastas } from './sim/canastas.js';
import { crearGrafo } from './sim/grafo.js';
import { crearEscenario } from './sim/escenario.js';
import { calcularRuta } from './sim/ruta.js';
import { correrReplicas, resumirReplicas } from './sim/simulacion.js';

// Escenarios disponibles. Solo cambia el archivo de distribucion: el plano, el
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

// Base de comparacion: la AS-IS original se calcula una vez, antes de mostrar
// la interfaz. Asi el porcentaje de mejora no depende de que el usuario haya
// hecho clic primero en AS-IS.
const datosAsis = await (await fetch('/data/asignacion_asis.json')).json();
const escenarioAsis = crearEscenario(plano, datosAsis);
const resumenAsis = resumirReplicas(
  correrReplicas(canastas, escenarioAsis, grafo),
  escenarioAsis
);

// Escena 3D: local y cliente (el cliente se reutiliza en todas las compras).
const contenedor = document.querySelector('#app');
const { escena, iniciar } = crearEscena(contenedor, plano);
crearLocal(escena, plano);

const cliente = crearCliente();
escena.add(cliente);

// Estado del escenario que se esta mostrando.
const estado = {
  escenario: null,
  distribucion: null,
  id: 'asis',
  nombre: 'AS-IS',
  grupoPlano: null,
  lineaRuta: null,
  animar: () => {},
  indiceCompra: 0,
  generacion: 0, // cambia al cambiar de escenario, para cortar animaciones viejas
  baseAsis: resumenAsis, // metricas del AS-IS original, para calcular el % de mejora
  historial: [], // distribuciones anteriores para el boton Deshacer
};

const panel = crearPanel(
  ESCENARIOS,
  (id) => cambiarEscenario(id),
  () => alternarEditor()
);

const editor = crearEditor({
  plano,
  alMover: moverCategoria,
  alDeshacer: deshacer,
  alRestablecer: restablecerAsis,
  alGuardar: guardarPropuesta,
  alCerrar: () => panel.marcarEditorActivo(false),
});

// Carga un escenario desde su archivo JSON.
async function cambiarEscenario(id) {
  const elegido = ESCENARIOS.find((e) => e.id === id);
  if (!elegido) return;

  const generacion = ++estado.generacion;
  const datos = await (await fetch(elegido.archivo)).json();
  if (generacion !== estado.generacion) return; // se eligio otro mientras cargaba

  estado.historial = [];
  aplicarDistribucion(datos, {
    id: elegido.id,
    nombre: elegido.nombre,
    generacion,
  });
}

// Aplica una distribucion: dibuja el plano, calcula las metricas y reinicia la
// animacion. La usan los botones de escenario y el editor.
function aplicarDistribucion(
  distribucion,
  { id, nombre, generacion = ++estado.generacion }
) {
  if (generacion !== estado.generacion) return;

  const escenario = crearEscenario(plano, distribucion);

  if (estado.grupoPlano) escena.remove(estado.grupoPlano);
  if (estado.lineaRuta) escena.remove(estado.lineaRuta);

  estado.escenario = escenario;
  estado.distribucion = clonar(distribucion);
  estado.id = id;
  estado.nombre = nombre;
  estado.grupoPlano = crearPlano3D(escena, plano, escenario);
  estado.lineaRuta = null;
  estado.indiceCompra = 0;

  panel.marcarActivo(id === 'custom' ? null : id);

  const replicas = correrReplicas(canastas, escenario, grafo);
  const resumen = resumirReplicas(replicas, escenario);

  // El AS-IS original es la base contra la que se mide la mejora. Si el usuario
  // edita la distribucion, la base no se sobreescribe.
  if (id === 'asis') estado.baseAsis = resumen;

  const mejora =
    estado.baseAsis && id !== 'asis'
      ? ((estado.baseAsis.distanciaPromedio - resumen.distanciaPromedio) /
          estado.baseAsis.distanciaPromedio) *
        100
      : null;

  panel.mostrarMetricas(resumen, nombre, mejora);
  editor.actualizar(estado.distribucion);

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

// Mueve UNA categoria de un estante a otro. No mueve muebles: conserva el
// numero total de apariciones de la categoria y solo cambia su ubicacion.
function moverCategoria({ desde, hasta, categoria }) {
  if (!estado.distribucion) {
    return { ok: false, mensaje: 'Todavía no hay una distribución cargada.' };
  }
  if (desde === hasta) {
    return { ok: false, mensaje: 'Ese ya es el estante de origen.' };
  }

  const origen = estado.distribucion.estantes[desde] ?? [];
  const destino = estado.distribucion.estantes[hasta] ?? [];

  if (!origen.includes(categoria)) {
    return { ok: false, mensaje: `El estante ${desde} no tiene esa categoría.` };
  }
  if (destino.includes(categoria)) {
    return {
      ok: false,
      mensaje: `El estante ${hasta} ya tiene ${nombreCategoria(categoria)}.`,
    };
  }

  const nueva = clonar(estado.distribucion);
  nueva.estantes[desde] = origen.filter((c) => c !== categoria);
  if (nueva.estantes[desde].length === 0) delete nueva.estantes[desde];
  nueva.estantes[hasta] = [...destino, categoria];
  nueva.escenario = 'Personalizado';
  nueva.criterio = 'Distribución editada en la aplicación';

  estado.historial.push(clonar(estado.distribucion));
  if (estado.historial.length > 50) estado.historial.shift();

  aplicarDistribucion(nueva, { id: 'custom', nombre: 'Personalizado' });
  return { ok: true };
}

function deshacer() {
  if (estado.historial.length === 0) {
    return { ok: false, mensaje: 'No hay cambios para deshacer.' };
  }
  const anterior = estado.historial.pop();
  aplicarDistribucion(anterior, { id: 'custom', nombre: 'Personalizado' });
  return { ok: true };
}

function restablecerAsis() {
  estado.historial = [];
  cambiarEscenario('asis');
  return { ok: true };
}

function guardarPropuesta() {
  if (!estado.distribucion) return;
  const datos = {
    escenario: 'Personalizado',
    criterio: 'Distribución editada en la aplicación',
    estantes: estado.distribucion.estantes,
  };
  const blob = new Blob([JSON.stringify(datos, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'asignacion_personalizada.json';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

function alternarEditor() {
  if (editor.estaAbierto()) {
    editor.cerrar();
    panel.marcarEditorActivo(false);
    return;
  }
  editor.abrir(estado.distribucion);
  panel.marcarEditorActivo(true);
}

function clonar(objeto) {
  return JSON.parse(JSON.stringify(objeto));
}

// El bucle de dibujo llama a la animacion de la compra en curso.
iniciar((delta) => estado.animar(delta));

aplicarDistribucion(datosAsis, { id: 'asis', nombre: 'AS-IS' });
