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
import { crearBienvenida } from './view/bienvenida.js';
import { crearControlesVista } from './view/vista.js';
import { nombreCategoria } from './view/nombres.js';
import { parsearCanastas } from './sim/canastas.js';
import { crearGrafo } from './sim/grafo.js';
import { crearEscenario } from './sim/escenario.js';
import { correrReplicas, resumirReplicas } from './sim/simulacion.js';
import {
  VELOCIDAD_CAMINATA,
  NUM_REPLICAS,
  SEMILLA_BASE,
} from './sim/config.js';

// Escenarios disponibles. Solo cambia el archivo de distribucion: el plano, el
// codigo de simulacion y el de dibujo son los mismos para todos.
const ESCENARIOS = [
  { id: 'asis', nombre: 'AS-IS', archivo: '/data/asignacion_asis.json' },
  { id: 'toba', nombre: 'TO-BE A', archivo: '/data/asignacion_tobe_a.json' },
  { id: 'tobb', nombre: 'TO-BE B', archivo: '/data/asignacion_tobe_b.json' },
];

// Texto corto por escenario. La idea es que el panel explique el problema y el
// criterio antes de mostrar numeros, no solo una tabla de resultados.
const EXPLICACIONES = {
  asis: {
    titulo: 'AS-IS · el local como está hoy',
    texto:
      'Esta es la distribución actual. Sirve de punto de partida: todo lo que se propone después se compara contra este recorrido.',
    criterio:
      'El cliente camina por los pasillos hasta el estante pendiente más cercano y después hasta la caja. No se mide en línea recta.',
  },
  toba: {
    titulo: 'TO-BE A · rotación primero',
    texto:
      'Mueve las categorías que más se venden cerca de la entrada y de la caja, sin comprar muebles nuevos. Es la propuesta con mayor ahorro.',
    criterio:
      'Misma cantidad de estantes por categoría que el AS-IS. Solo cambia la ubicación de los productos.',
  },
  tobb: {
    titulo: 'TO-BE B · afinidad primero',
    texto:
      'Agrupa categorías que suelen comprarse juntas, aunque alguna quede más lejos. La afinidad es un SUPUESTO del modelo.',
    criterio:
      'Prioriza que los productos relacionados estén cerca entre sí; por eso el ahorro es menor que en TO-BE A.',
  },
};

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
const { escena, camara, controles, iniciar, vistaGeneral } = crearEscena(
  contenedor,
  plano
);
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
  reproduciendo: false, // la simulacion arranca en pausa
  compraTerminada: false,
  velocidad: 2, // multiplicador visual de la caminata (no cambia el modelo)
  temporizador: null,
  ruta: null,
  replicas: [], // los 30 dias simulados con sus compras y canastas
  replica: 0, // dia que se esta mirando
  totalPorReplica: 0,
  nodosVisibles: true,
  etiquetasVisibles: true,
};

const panel = crearPanel(
  ESCENARIOS,
  (id) => cambiarEscenario(id),
  () => alternarEditor(),
  {
    alReproducir: reproducir,
    alPausar: pausar,
    alAnterior: compraAnterior,
    alSiguiente: compraSiguiente,
    alElegirCompra: irACompra,
    alElegirReplica: irAReplica,
    alCambiarVelocidad: cambiarVelocidad,
    alAbrirGuia: () => bienvenida.abrir(),
  }
);
panel.configurarReplicas(NUM_REPLICAS, SEMILLA_BASE);
panel.configurarCompras(canastas.length);

// Guia de bienvenida: problema, criterio y solucion en una sola pantalla.
// Se puede volver a abrir con el boton "?" del panel.
const bienvenida = crearBienvenida({ alElegirEscenario: cambiarEscenario });
const sinGuia = new URLSearchParams(location.search).get('guia') === '0';
if (!sinGuia) bienvenida.abrir({ forzar: false });

// Controles de camara y visibilidad. No cambian el modelo: solo ayudan a leer
// el plano (acercar, alejar, mostrar u ocultar nodos y etiquetas).
crearControlesVista({
  camara,
  controles,
  vistaGeneral,
  alAlternarNodos: alternarNodos,
  alAlternarEtiquetas: alternarEtiquetas,
});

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
  estado.compraTerminada = false;
  pausar({ actualizarPanel: false });

  panel.marcarActivo(id === 'custom' ? null : id);
  panel.mostrarExplicacion(
    EXPLICACIONES[id] ?? {
      titulo: `${nombre}`,
      texto:
        'Distribución personalizada: cambiaste categorías de estante. El recorrido se recalcula con la misma lógica que los escenarios.',
      criterio:
        'Mismas canastas, mismas semillas y mismo plano: solo cambió qué hay en cada estante.',
    }
  );

  const replicas = correrReplicas(canastas, escenario, grafo);
  const resumen = resumirReplicas(replicas, escenario);

  // La interfaz reproduce las mismas compras que resumio el modelo: cada
  // replica trae sus 45 canastas y la ruta ya calculada.
  estado.replicas = replicas;
  estado.replica = 0;
  estado.totalPorReplica = replicas[0]?.compras.length ?? 0;
  panel.configurarCompras(estado.totalPorReplica);

  // El AS-IS original es la base contra la que se mide la mejora. Si el usuario
  // edita la distribucion, la base no se sobreescribe.
  if (id === 'asis') estado.baseAsis = resumen;

  const mejora =
    estado.baseAsis && id !== 'asis'
      ? ((estado.baseAsis.distanciaPromedio - resumen.distanciaPromedio) /
          estado.baseAsis.distanciaPromedio) *
        100
      : null;

  panel.mostrarLeyenda(escenario.categorias);
  panel.mostrarMetricas(
    resumen,
    nombre,
    mejora,
    id === 'asis' ? null : estado.baseAsis
  );
  editor.actualizar(estado.distribucion);
  actualizarVisibilidad();

  iniciarCompra(generacion, 0);
}

// Muestra u oculta nodos y etiquetas sin volver a construir la escena.
function actualizarVisibilidad() {
  const grupo = estado.grupoPlano;
  if (!grupo) return;
  if (grupo.userData.nodos) grupo.userData.nodos.visible = estado.nodosVisibles;
  for (const etiqueta of grupo.userData.etiquetas ?? []) {
    etiqueta.visible = estado.etiquetasVisibles;
  }
}

function alternarNodos(visible) {
  estado.nodosVisibles = visible;
  actualizarVisibilidad();
}

function alternarEtiquetas(visible) {
  estado.etiquetasVisibles = visible;
  actualizarVisibilidad();
}

// Promedios de un dia simulado, para mostrarlos junto a la compra elegida.
function resumenDia(dia) {
  const compras = dia.compras;
  if (compras.length === 0) {
    return { distanciaPromedio: 0, tiempoPromedio: 0, compras: 0 };
  }
  let distancia = 0;
  let tiempo = 0;
  for (const compra of compras) {
    distancia += compra.distanciaTotal;
    tiempo += compra.tiempo;
  }
  return {
    distanciaPromedio: distancia / compras.length,
    tiempoPromedio: tiempo / compras.length,
    compras: compras.length,
  };
}

// Anima UNA compra de un dia simulado. La compra ya viene calculada por el
// modelo: aca solo se dibuja. Cuando termina, se queda quieto hasta que el
// usuario reproduce la siguiente o la elige en la linea de tiempo.
function iniciarCompra(
  generacion,
  indice = estado.indiceCompra,
  replica = estado.replica
) {
  if (generacion !== estado.generacion) return;
  if (estado.replicas.length === 0) return;

  if (estado.temporizador !== null) {
    clearTimeout(estado.temporizador);
    estado.temporizador = null;
  }

  const totalReplicas = estado.replicas.length;
  estado.replica =
    ((replica % totalReplicas) + totalReplicas) % totalReplicas;
  const dia = estado.replicas[estado.replica];
  const total = dia.compras.length;
  if (total === 0) return;

  estado.totalPorReplica = total;
  estado.indiceCompra = ((indice % total) + total) % total;

  const compra = dia.compras[estado.indiceCompra];
  const canasta = compra.canasta ?? canastas[estado.indiceCompra];
  const puntos = construirCamino(compra.camino, plano);

  estado.ruta = compra;
  estado.compraTerminada = false;

  if (estado.lineaRuta) escena.remove(estado.lineaRuta);
  estado.lineaRuta = dibujarRuta(escena, puntos);

  panel.mostrarCompra({
    numero: estado.indiceCompra + 1,
    total,
    nombres: canasta.map(nombreCategoria),
    distancia: compra.distanciaTotal,
    compra: compra.distanciaCompra,
    salida: compra.distanciaSalida,
    pago: compra.nodoPago,
    tiempo: compra.tiempo,
    paradas: compra.paradas.length,
    categorias: compra.orden.length,
    recorrido: compra.paradas.map((parada) => ({
      estante: parada.estante,
      categorias: parada.cubiertas.map(nombreCategoria),
    })),
    replica: estado.replica,
    totalReplicas,
    semilla: dia.semilla,
  });

  panel.mostrarResumenReplica(resumenDia(dia));
  panel.actualizarReproductor({
    indice: estado.indiceCompra,
    total,
    reproduciendo: estado.reproduciendo,
    terminada: false,
    replica: estado.replica,
    totalReplicas,
    semilla: dia.semilla,
  });

  estado.animar = crearAnimador(cliente, puntos, {
    velocidad: VELOCIDAD_CAMINATA * estado.velocidad,
    pausas: compra.indicesParadas,
    alTerminar: () => {
      estado.compraTerminada = true;
      panel.actualizarReproductor({
        indice: estado.indiceCompra,
        total,
        reproduciendo: estado.reproduciendo,
        terminada: true,
        replica: estado.replica,
        totalReplicas,
        semilla: dia.semilla,
      });

      if (!estado.reproduciendo) return;

      estado.temporizador = setTimeout(() => {
        estado.temporizador = null;
        if (generacion === estado.generacion && estado.reproduciendo) {
          siguienteCompra();
        }
      }, 900);
    },
  });
}

// Reproduce desde el punto donde esta o, si la compra ya termino, pasa a la
// siguiente. La pausa solo detiene el dibujo: las metricas del modelo no cambian.
function reproducir() {
  if (!estado.escenario) return;

  if (estado.compraTerminada) {
    estado.reproduciendo = true;
    siguienteCompra();
    return;
  }

  estado.reproduciendo = true;
  const dia = estado.replicas[estado.replica];
  panel.actualizarReproductor({
    indice: estado.indiceCompra,
    total: estado.totalPorReplica,
    reproduciendo: true,
    terminada: false,
    replica: estado.replica,
    totalReplicas: estado.replicas.length,
    semilla: dia?.semilla,
  });
}

function pausar({ actualizarPanel = true } = {}) {
  estado.reproduciendo = false;
  if (estado.temporizador !== null) {
    clearTimeout(estado.temporizador);
    estado.temporizador = null;
  }
  if (actualizarPanel && estado.escenario) {
    const dia = estado.replicas[estado.replica];
    panel.actualizarReproductor({
      indice: estado.indiceCompra,
      total: estado.totalPorReplica || canastas.length,
      reproduciendo: false,
      terminada: estado.compraTerminada,
      replica: estado.replica,
      totalReplicas: estado.replicas.length,
      semilla: dia?.semilla,
    });
  }
}

// Pasa a la compra siguiente. Al terminar un dia, sigue con el primero del
// dia siguiente; asi la reproduccion continua como en un videojuego.
function siguienteCompra() {
  if (!estado.escenario || estado.replicas.length === 0) return;
  if (estado.indiceCompra + 1 < estado.totalPorReplica) {
    iniciarCompra(
      estado.generacion,
      estado.indiceCompra + 1,
      estado.replica
    );
    return;
  }
  iniciarCompra(estado.generacion, 0, estado.replica + 1);
}

function anteriorCompra() {
  if (!estado.escenario || estado.replicas.length === 0) return;
  if (estado.indiceCompra > 0) {
    iniciarCompra(
      estado.generacion,
      estado.indiceCompra - 1,
      estado.replica
    );
    return;
  }
  iniciarCompra(
    estado.generacion,
    estado.totalPorReplica - 1,
    estado.replica - 1
  );
}

function compraSiguiente() {
  siguienteCompra();
}

function compraAnterior() {
  anteriorCompra();
}

// Salta a una compra de la linea de tiempo. Conserva el estado de reproduccion:
// si estaba pausado, queda pausado; si estaba corriendo, arranca de nuevo.
function irACompra(indice) {
  if (!estado.escenario) return;
  iniciarCompra(estado.generacion, indice, estado.replica);
}

// Cambia de dia. Queda en pausa para poder mirar los datos con calma.
function irAReplica(indice) {
  if (!estado.escenario) return;
  pausar({ actualizarPanel: false });
  iniciarCompra(estado.generacion, 0, indice);
}

function cambiarVelocidad(valor) {
  estado.velocidad = valor;
  if (!estado.escenario) return;
  // La velocidad es solo visual; se reinicia la compra actual para aplicarla.
  iniciarCompra(estado.generacion, estado.indiceCompra, estado.replica);
}

// Atajos de teclado, como en un reproductor de video: espacio pausa y las
// flechas recorren las compras. Se ignoran cuando el foco esta en un control.
window.addEventListener('keydown', (evento) => {
  const activo = document.activeElement;
  const enControl =
    activo &&
    ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(activo.tagName);
  if (enControl) return;

  if (evento.code === 'Space') {
    evento.preventDefault();
    if (estado.reproduciendo) pausar();
    else reproducir();
    return;
  }

  if (evento.key === 'ArrowRight') {
    evento.preventDefault();
    pausar({ actualizarPanel: false });
    siguienteCompra();
    return;
  }

  if (evento.key === 'ArrowLeft') {
    evento.preventDefault();
    pausar({ actualizarPanel: false });
    anteriorCompra();
  }
});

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

// El bucle de dibujo solo avanza la animacion cuando el usuario reproduce.
iniciar((delta) => {
  if (estado.reproduciendo) estado.animar(delta);
});

aplicarDistribucion(datosAsis, { id: 'asis', nombre: 'AS-IS' });
