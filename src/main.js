import * as THREE from 'three';
import { crearEscena } from './view/escena.js';
import { crearLocal } from './view/local.js';
import {
  crearPlano3D,
  resaltarEstantes,
  marcarEstantes,
  limpiarMarcas,
} from './view/plano3d.js';
import {
  crearCliente,
  construirCamino,
  dibujarRuta,
  crearAnimador,
} from './view/clientes.js';
import { crearPanel } from './view/panel.js';
import { crearEditor } from './view/editor.js';
import { crearEditor3d } from './view/editor3d.js';
import { crearBienvenida } from './view/bienvenida.js';
import { crearControlesVista } from './view/vista.js';
import { nombreCategoria } from './view/nombres.js';
import { parsearCanastas } from './sim/canastas.js';
import { crearGrafo } from './sim/grafo.js';
import { crearEscenario } from './sim/escenario.js';
import { calcularRuta } from './sim/ruta.js';
import { correrReplicas, resumirReplicas } from './sim/simulacion.js';
import {
  validarMovimiento,
  destinosCompatibles,
  buscarEstante,
} from './sim/estantes.js';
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
      'Mueve las categorías de mayor rotación en unidades cerca de la entrada, sin comprar muebles nuevos. Con las ventas reales por ticket, aleja bebidas de L5 y no reduce el promedio.',
    criterio:
      'Misma cantidad de estantes por categoría que el AS-IS. Solo cambia la ubicación de los productos.',
  },
  tobb: {
    titulo: 'TO-BE B · afinidad primero',
    texto:
      'Agrupa categorías que suelen comprarse juntas y mantiene bebidas en L5. Con las ventas reales por ticket es la que más reduce la distancia promedio, aunque la mejora es pequeña.',
    criterio:
      'Misma cantidad de estantes por categoría que el AS-IS. Prioriza que los productos relacionados estén cerca entre sí.',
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

// TO-BE B tambien se carga al inicio para comparar la MISMA canasta de ejemplo
// en las dos distribuciones, sin esperar a que el usuario cambie de escenario.
// Es la propuesta con mejor promedio usando las ventas reales por ticket.
const datosTobeB = await (await fetch('/data/asignacion_tobe_b.json')).json();
const escenarioTobeB = crearEscenario(plano, datosTobeB);

// Canastas de ejemplo para el modo simple. Se usan para mostrar el efecto de
// la ubicacion con pocos numeros; no representan el promedio de las ventas.
const EJEMPLOS = [
  {
    id: 'basico',
    nombre: 'Despensa, aseo y pan',
    categorias: ['pan', 'abarrotes', 'cuidado_personal'],
  },
  {
    id: 'ahorro',
    nombre: 'Despensa, limpieza y aseo',
    categorias: ['abarrotes', 'limpieza', 'cuidado_personal'],
  },
];

const ejemplos = EJEMPLOS.map((ejemplo) => ({
  ...ejemplo,
  asis: calcularRuta(ejemplo.categorias, escenarioAsis, grafo),
  tobb: calcularRuta(ejemplo.categorias, escenarioTobeB, grafo),
}));

// Escena 3D: local y cliente (el cliente se reutiliza en todas las compras).
const contenedor = document.querySelector('#app');
const { escena, camara, controles, renderer, iniciar, vistaGeneral } = crearEscena(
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
  modoEdicion: false, // editor dentro del plano 3D
  estante3d: null, // ultimo estante tocado en el 3D
  seleccionEdicion: null, // { desde, categoria } pendiente de destino
  demo: null, // recorrido de ejemplo (no es una compra de las replicas)
  ejemplo: 0, // canasta de ejemplo elegida en el modo simple
  ejemplos, // canastas de ejemplo ya calculadas para AS-IS y TO-BE B
};

const panel = crearPanel(
  ESCENARIOS,
  (id) => cambiarEscenario(id),
  () => alternarEditor3d(),
  {
    alReproducir: reproducir,
    alPausar: pausar,
    alAnterior: anteriorCompra,
    alSiguiente: siguienteCompra,
    alElegirCompra: irACompra,
    alElegirReplica: irAReplica,
    alCambiarVelocidad: cambiarVelocidad,
    alAbrirGuia: () => bienvenida.abrir(),
    alElegirEjemplo: elegirEjemplo,
    alVerEjemplo: verEjemplo,
    alCambiarModo: cambiarModoPanel,
    alEditarLista: alternarEditorLista,
  }
);
panel.configurarReplicas(NUM_REPLICAS, SEMILLA_BASE);
panel.configurarCompras(canastas.length);
panel.mostrarComparacion({ ejemplos, seleccionado: estado.ejemplo });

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
  alCerrar: () => panel.marcarListaActiva(false),
});

// Editor dentro del 3D: se toca un estante, se elige una categoria y despues
// el estante de destino. Los movimientos pasan por la misma validacion fisica
// que el editor en lista.
const editor3d = crearEditor3d({
  alSeleccionar: seleccionarCategoria3d,
  alDeshacer: deshacer,
  alRestablecer: restablecerAsis,
  alGuardar: () => {
    guardarPropuesta();
    editor3d.mostrarGuardado();
  },
  alSalir: salirEdicion3d,
});

// Raycasting para saber que estante se toco. Se guarda el punto de inicio para
// no confundir un clic con un arrastre de la camara.
const raycaster = new THREE.Raycaster();
const puntero = new THREE.Vector2();
let punteroInicio = null;

renderer.domElement.addEventListener('pointerdown', (evento) => {
  punteroInicio = { x: evento.clientX, y: evento.clientY };
});

renderer.domElement.addEventListener('pointerup', (evento) => {
  if (!estado.modoEdicion || !punteroInicio) return;
  const movido = Math.hypot(
    evento.clientX - punteroInicio.x,
    evento.clientY - punteroInicio.y
  );
  punteroInicio = null;
  if (movido > 6) return; // fue un arrastre de camara, no un clic

  const rect = renderer.domElement.getBoundingClientRect();
  puntero.x = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
  puntero.y = -((evento.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(puntero, camara);

  const grupo = estado.grupoPlano;
  if (!grupo) return;
  const intersecciones = raycaster.intersectObject(grupo, true);
  const id = estanteDeObjeto(intersecciones[0]?.object);
  if (id) clicEstante3d(id);
  else if (estado.seleccionEdicion) editor3d.cancelarSeleccion();
});

// Carga un escenario desde su archivo JSON.
async function cambiarEscenario(id) {
  const elegido = ESCENARIOS.find((e) => e.id === id);
  if (!elegido) return;

  estado.demo = null;
  panel.marcarDemo(false);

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
  // replica trae sus 219 compras reales y la ruta ya calculada.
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
  editor3d.actualizar(estado.distribucion, { conservarEstante: true });
  actualizarVisibilidad();

  if (estado.modoEdicion) {
    // Al cambiar de distribucion se limpia la seleccion pendiente para no
    // mover una categoria que ya no esta en el estante de origen.
    estado.seleccionEdicion = null;
    editor3d.limpiarDestino();
    limpiarMarcas(estado.grupoPlano);
    editor3d.mostrarAviso('');
    if (estado.estante3d) {
      const estante = buscarEstante(plano, estado.estante3d);
      editor3d.mostrarEstante(
        estado.estante3d,
        estado.distribucion.estantes[estado.estante3d] ?? [],
        estante
      );
      marcarEstantes(estado.grupoPlano, { seleccionado: estado.estante3d });
    }
  }

  if (panel.obtenerModo() === 'simple' && !estado.modoEdicion) {
    iniciarDemo(estado.ejemplos[estado.ejemplo]);
  } else {
    iniciarCompra(generacion, 0);
  }
  aplicarFocoEjemplo();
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

  const totalReplicas = estado.replicas.length;
  estado.replica =
    ((replica % totalReplicas) + totalReplicas) % totalReplicas;
  const dia = estado.replicas[estado.replica];
  const total = dia.compras.length;
  if (total === 0) return;

  estado.demo = null;
  panel.marcarDemo(false);
  estado.totalPorReplica = total;
  estado.indiceCompra = ((indice % total) + total) % total;

  const compra = dia.compras[estado.indiceCompra];
  const canasta = compra.canasta ?? canastas[estado.indiceCompra];

  panel.mostrarResumenReplica(resumenDia(dia));
  animarCompra(compra, canasta, {
    indice: estado.indiceCompra,
    numero: estado.indiceCompra + 1,
    total,
    replica: estado.replica,
    totalReplicas,
    semilla: dia.semilla,
    ejemplo: false,
    generacion,
  });
}

// Dibuja una compra ya calculada y prepara su animacion. Lo usan tanto las
// compras de las replicas como el recorrido de ejemplo del modo simple.
function animarCompra(compra, canasta, meta) {
  if (estado.temporizador !== null) {
    clearTimeout(estado.temporizador);
    estado.temporizador = null;
  }

  const puntos = construirCamino(compra.camino, plano);
  estado.ruta = compra;
  estado.compraTerminada = false;

  if (estado.lineaRuta) escena.remove(estado.lineaRuta);
  estado.lineaRuta = dibujarRuta(escena, puntos);

  panel.mostrarCompra({
    numero: meta.numero,
    total: meta.total,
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
    replica: meta.replica,
    totalReplicas: meta.totalReplicas,
    semilla: meta.semilla,
    ejemplo: meta.ejemplo,
  });

  panel.actualizarReproductor({
    indice: meta.indice ?? 0,
    total: meta.total,
    reproduciendo: estado.reproduciendo,
    terminada: false,
    replica: meta.replica,
    totalReplicas: meta.totalReplicas,
    semilla: meta.semilla,
  });
  if (meta.ejemplo) panel.marcarDemo(true);

  estado.animar = crearAnimador(cliente, puntos, {
    velocidad: VELOCIDAD_CAMINATA * estado.velocidad,
    pausas: compra.indicesParadas,
    alTerminar: () => {
      estado.compraTerminada = true;
      panel.actualizarReproductor({
        indice: meta.indice ?? 0,
        total: meta.total,
        reproduciendo: estado.reproduciendo,
        terminada: true,
        replica: meta.replica,
        totalReplicas: meta.totalReplicas,
        semilla: meta.semilla,
      });
      if (meta.ejemplo) {
        panel.marcarDemo(true);
        return; // el ejemplo no encadena con otra compra
      }

      if (!estado.reproduciendo) return;

      estado.temporizador = setTimeout(() => {
        estado.temporizador = null;
        if (meta.generacion === estado.generacion && estado.reproduciendo) {
          siguienteCompra();
        }
      }, 900);
    },
  });
}

// Recorrido de ejemplo: no sale de las replicas. Se calcula con la canasta
// elegida sobre la distribucion que se esta mostrando, para comparar la MISMA
// compra entre AS-IS y TO-BE B.
function iniciarDemo(ejemplo, { reproducir = false } = {}) {
  if (!estado.escenario || !ejemplo) return;

  let ruta;
  try {
    ruta = calcularRuta(ejemplo.categorias, estado.escenario, grafo);
  } catch {
    panel.mostrarAviso?.('No se pudo calcular el recorrido de ejemplo.');
    return;
  }

  estado.demo = { ejemplo, ruta };
  estado.reproduciendo = Boolean(reproducir);
  animarCompra(ruta, ejemplo.categorias, {
    indice: 0,
    numero: 1,
    total: 1,
    replica: undefined,
    totalReplicas: 0,
    semilla: undefined,
    ejemplo: true,
    generacion: estado.generacion,
  });
  resaltarEstantes(estado.grupoPlano, idsRuta(ruta));
}

// Reproduce desde el punto donde esta o, si la compra ya termino, pasa a la
// siguiente. La pausa solo detiene el dibujo: las metricas del modelo no cambian.
function reproducir() {
  if (!estado.escenario) return;

  if (estado.demo) {
    if (estado.compraTerminada) {
      iniciarDemo(estado.ejemplos[estado.ejemplo], { reproducir: true });
      return;
    }
    estado.reproduciendo = true;
    panel.actualizarReproductor({
      indice: 0,
      total: 1,
      reproduciendo: true,
      terminada: false,
      replica: undefined,
      totalReplicas: 0,
    });
    panel.marcarDemo(true);
    return;
  }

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
    if (estado.demo) {
      panel.actualizarReproductor({
        indice: 0,
        total: 1,
        reproduciendo: false,
        terminada: estado.compraTerminada,
        replica: undefined,
        totalReplicas: 0,
      });
      panel.marcarDemo(true);
      return;
    }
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
  if (estado.demo) return;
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
  if (estado.demo) return;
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

// Salta a una compra de la linea de tiempo. Conserva el estado de reproduccion:
// si estaba pausado, queda pausado; si estaba corriendo, arranca de nuevo.
function irACompra(indice) {
  if (!estado.escenario) return;
  estado.demo = null;
  panel.marcarDemo(false);
  iniciarCompra(estado.generacion, indice, estado.replica);
}

// Cambia de dia. Queda en pausa para poder mirar los datos con calma.
function irAReplica(indice) {
  if (!estado.escenario) return;
  estado.demo = null;
  panel.marcarDemo(false);
  pausar({ actualizarPanel: false });
  iniciarCompra(estado.generacion, 0, indice);
}

function cambiarVelocidad(valor) {
  estado.velocidad = valor;
  if (!estado.escenario) return;
  // La velocidad es solo visual; se reinicia la compra actual para aplicarla.
  if (estado.demo) {
    iniciarDemo(estado.ejemplos[estado.ejemplo], {
      reproducir: estado.reproduciendo,
    });
    return;
  }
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

// ----- Canastas de ejemplo y modo simple --------------------------------

// Cambia la canasta de ejemplo. Si se esta mirando un recorrido de ejemplo, se
// vuelve a calcular con la nueva canasta.
function elegirEjemplo(indice) {
  const ejemplo = estado.ejemplos[indice];
  if (!ejemplo) return;
  estado.ejemplo = indice;
  panel.mostrarComparacion({ ejemplos: estado.ejemplos, seleccionado: indice });

  if (estado.demo) {
    iniciarDemo(ejemplo, { reproducir: estado.reproduciendo });
  } else {
    aplicarFocoEjemplo();
  }
}

// Muestra en el 3D el recorrido de ejemplo de la MISMA canasta en el escenario
// elegido. Primero cambia la distribucion si hace falta y despues dibuja.
async function verEjemplo(id) {
  const ejemplo = estado.ejemplos[estado.ejemplo];
  if (!ejemplo) return;

  // Ver un ejemplo y editar a la vez confunde: las marcas del editor y la ruta
  // del ejemplo se pisan. Se sale del editor antes de dibujar el recorrido.
  if (estado.modoEdicion) salirEdicion3d();

  if (estado.id !== id) {
    await cambiarEscenario(id);
  }
  if (!estado.escenario) return;
  iniciarDemo(ejemplo);
  panel.marcarDemo(true);
}

// Atenua los estantes que no participan de la canasta de ejemplo. Es solo una
// ayuda visual del modo simple; no cambia el modelo.
function aplicarFocoEjemplo() {
  if (!estado.grupoPlano || estado.modoEdicion) return;
  if (panel.obtenerModo() !== 'simple') {
    resaltarEstantes(estado.grupoPlano, null);
    return;
  }
  const ejemplo = estado.ejemplos[estado.ejemplo];
  if (!ejemplo) return;

  let ruta = estado.demo?.ruta;
  if (!ruta) {
    try {
      ruta = calcularRuta(ejemplo.categorias, estado.escenario, grafo);
    } catch {
      ruta = null;
    }
  }
  resaltarEstantes(estado.grupoPlano, ruta ? idsRuta(ruta) : null);
}

function idsRuta(ruta) {
  return [...new Set(ruta.paradas.map((parada) => parada.estante))];
}

function cambiarModoPanel(modo) {
  panel.marcarModo(modo);
  if (estado.modoEdicion) return;

  if (modo === 'simple') {
    // En simple se muestra la canasta de ejemplo, para que la ruta dibujada y
    // los estantes resaltados coincidan con la comparacion del panel.
    iniciarDemo(estado.ejemplos[estado.ejemplo]);
  } else {
    estado.demo = null;
    panel.marcarDemo(false);
    if (estado.replicas.length > 0) {
      iniciarCompra(estado.generacion, estado.indiceCompra, estado.replica);
    }
  }
  aplicarFocoEjemplo();
}

// ----- Editor dentro del plano 3D ---------------------------------------

function alternarEditor3d() {
  if (estado.modoEdicion) {
    salirEdicion3d();
    return;
  }
  entrarEdicion3d();
}

function entrarEdicion3d() {
  if (editor.estaAbierto()) {
    editor.cerrar();
    panel.marcarListaActiva(false);
  }

  estado.modoEdicion = true;
  estado.seleccionEdicion = null;
  estado.demo = null;
  panel.marcarDemo(false);
  pausar({ actualizarPanel: false });

  // Vuelve a una compra normal para que la linea de la ruta no sea la del
  // ejemplo mientras se edita.
  if (estado.replicas.length > 0) {
    iniciarCompra(estado.generacion, estado.indiceCompra, estado.replica);
  }

  editor3d.abrir();
  panel.marcarEditorActivo(true);
  panel.marcarListaActiva(false);
  document.body.classList.add('editando-3d');
  limpiarMarcas(estado.grupoPlano);

  if (estado.estante3d) {
    mostrarEstante3d(estado.estante3d);
  }
}

function salirEdicion3d() {
  if (!estado.modoEdicion) return;
  estado.modoEdicion = false;
  estado.seleccionEdicion = null;
  editor3d.cerrar();
  panel.marcarEditorActivo(false);
  document.body.classList.remove('editando-3d');
  limpiarMarcas(estado.grupoPlano);

  // Al salir, el modo simple vuelve a mostrar la canasta de ejemplo para que la
  // ruta dibujada coincida con la comparacion del panel.
  if (panel.obtenerModo() === 'simple') {
    iniciarDemo(estado.ejemplos[estado.ejemplo]);
  } else if (estado.replicas.length > 0) {
    iniciarCompra(estado.generacion, estado.indiceCompra, estado.replica);
  }
  aplicarFocoEjemplo();
}

function alternarEditorLista() {
  if (estado.modoEdicion) salirEdicion3d();

  if (editor.estaAbierto()) {
    editor.cerrar();
    panel.marcarListaActiva(false);
    return;
  }
  pausar({ actualizarPanel: false });
  editor.abrir(estado.distribucion);
  panel.marcarListaActiva(true);
}

// Muestra en la tarjeta el estante tocado y lo marca en celeste.
function mostrarEstante3d(id) {
  if (!id || !estado.distribucion) return;
  estado.estante3d = id;
  const estante = buscarEstante(plano, id);
  const categorias = estado.distribucion.estantes[id] ?? [];
  editor3d.mostrarEstante(id, categorias, estante);
  marcarEstantes(estado.grupoPlano, { seleccionado: id });
}

// El usuario toco una categoria de la tarjeta: se pintan los destinos validos
// en verde y los invalidos en rojo. Si recibe null, se cancela la seleccion.
function seleccionarCategoria3d(seleccion) {
  if (!seleccion) {
    estado.seleccionEdicion = null;
    if (estado.estante3d) mostrarEstante3d(estado.estante3d);
    else limpiarMarcas(estado.grupoPlano);
    return;
  }

  const { desde, categoria } = seleccion;
  const { validos, invalidos } = destinosCompatibles(
    plano,
    estado.distribucion,
    { desde, categoria }
  );

  estado.seleccionEdicion = { desde, categoria };
  // Rojo solo para los destinos fisicamente incompatibles (frio, techo, mueble
  // exclusivo de frio). Los que simplemente ya tienen esa categoria quedan
  // atenuados: no son un error del local, solo no hace falta mover nada alli.
  const incompatibles = invalidos
    .filter((item) => item.codigo !== 'duplicado')
    .map((item) => item.id);
  marcarEstantes(estado.grupoPlano, {
    seleccionado: desde,
    validos,
    invalidos: incompatibles,
  });
  editor3d.pedirDestino({
    desde,
    categoria,
    validos: validos.length,
  });

  if (validos.length === 0) {
    editor3d.mostrarAviso(
      'No hay un destino válido para esta categoría: los muebles compatibles ya la tienen o no cumplen la regla de frío.',
      'error'
    );
  } else {
    editor3d.mostrarAviso('');
  }
}

// Clic sobre un estante del 3D. Si hay una categoria seleccionada, intenta
// moverla; si no, solo muestra el estante y sus categorias.
function clicEstante3d(id) {
  if (!estado.modoEdicion || !estado.distribucion) return;

  if (estado.seleccionEdicion) {
    const { desde, categoria } = estado.seleccionEdicion;
    if (id === desde) {
      seleccionarCategoria3d(null);
      return;
    }

    const resultado = moverCategoria({ desde, hasta: id, categoria });
    if (resultado.ok) {
      estado.seleccionEdicion = null;
      estado.estante3d = id;
      editor3d.limpiarDestino();
      editor3d.mostrarAviso(
        `Movido ${nombreCategoria(categoria)} a ${id}.`,
        'ok'
      );
      mostrarEstante3d(id);
    } else {
      editor3d.mostrarAviso(resultado.mensaje, 'error');
    }
    return;
  }

  mostrarEstante3d(id);
}

// Sube por los padres del objeto tocado hasta encontrar el grupo del estante.
function estanteDeObjeto(objeto) {
  let actual = objeto;
  while (actual) {
    if (actual.userData?.estante) return actual.userData.estante;
    actual = actual.parent;
  }
  return null;
}

function moverCategoria({ desde, hasta, categoria }) {
  if (!estado.distribucion) {
    return { ok: false, mensaje: 'Todavía no hay una distribución cargada.' };
  }

  const validacion = validarMovimiento(plano, estado.distribucion, {
    desde,
    hasta,
    categoria,
  });
  if (!validacion.ok) return validacion;

  const origen = estado.distribucion.estantes[desde] ?? [];
  const destino = estado.distribucion.estantes[hasta] ?? [];

  const nueva = clonar(estado.distribucion);
  nueva.estantes[desde] = origen.filter((c) => c !== categoria);
  if (nueva.estantes[desde].length === 0) delete nueva.estantes[desde];
  nueva.estantes[hasta] = [...destino, categoria];
  nueva.escenario = 'Personalizado';
  nueva.criterio = 'Distribución editada en la aplicación';

  estado.historial.push({
    distribucion: clonar(estado.distribucion),
    id: estado.id,
    nombre: estado.nombre,
  });
  if (estado.historial.length > 50) estado.historial.shift();

  aplicarDistribucion(nueva, { id: 'custom', nombre: 'Personalizado' });
  return { ok: true };
}

function deshacer() {
  if (estado.historial.length === 0) {
    return { ok: false, mensaje: 'No hay cambios para deshacer.' };
  }
  const anterior = estado.historial.pop();
  aplicarDistribucion(anterior.distribucion, {
    id: anterior.id,
    nombre: anterior.nombre,
  });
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

function clonar(objeto) {
  return JSON.parse(JSON.stringify(objeto));
}

// El bucle de dibujo solo avanza la animacion cuando el usuario reproduce.
iniciar((delta) => {
  if (estado.reproduciendo) estado.animar(delta);
});

aplicarDistribucion(datosAsis, { id: 'asis', nombre: 'AS-IS' });
