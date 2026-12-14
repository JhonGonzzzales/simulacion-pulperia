import * as THREE from 'three';
import { ALTO_ESTANTE } from '../sim/config.js';
import { aPosicion3D } from './local.js';
import { nombreCategoriaCorto } from './nombres.js';
import { colorCategoria, COLOR_LIBRE } from './colores.js';

const ALTO_MURO = 1.9;
const COLOR_ESTRUCTURA = 0x8d8578;
const COLOR_ESTRUCTURA_CLARA = 0xb8b0a2;
const COLOR_BASE = 0x5f5a52;

// Dibuja el plano del local y la asignacion del escenario:
//   - red de pasillos y nodos
//   - muro central, estantes con productos, islas y cajas
//   - entrada
// Los estantes sin categoria se dibujan vacios y con su id.
//
// Devuelve un grupo para poder borrarlo entero al cambiar de escenario.
// En userData deja las etiquetas y el grupo de nodos para poder ocultarlos.
export function crearPlano3D(escena, plano, escenario) {
  const grupo = new THREE.Group();

  const categoriasPorEstante = new Map();
  for (const parada of escenario.paradas.values()) {
    categoriasPorEstante.set(parada.estante, parada.categorias);
  }

  const pasillos = crearPasillos(plano);
  grupo.add(pasillos);
  grupo.add(crearMuro(plano.muro_central));

  const estantes = new Map();
  for (let i = 0; i < plano.estantes.length; i++) {
    const estante = plano.estantes[i];
    const grupoEstante = crearEstante(
      estante,
      categoriasPorEstante.get(estante.id) ?? [],
      i
    );
    estantes.set(estante.id, grupoEstante);
    grupo.add(grupoEstante);
  }

  for (const obstaculo of plano.obstaculos ?? []) {
    grupo.add(crearObstaculo(obstaculo));
  }

  // Techo de plastico amarillo entre I4 e I5A. Se dibuja semitransparente y no
  // intercepta clics: es una referencia visual de la restriccion del editor.
  if (plano.techo_plastico) {
    grupo.add(crearTechoPlastico(plano.techo_plastico));
  }

  for (const caja of plano.cajas) {
    grupo.add(crearCaja(caja, plano));
  }

  grupo.add(crearEntrada(plano.entrada));

  // Las etiquetas se guardan para poder ocultarlas sin recorrer la escena.
  const etiquetas = [];
  grupo.traverse((objeto) => {
    if (objeto.isSprite) etiquetas.push(objeto);
  });
  grupo.userData.etiquetas = etiquetas;
  grupo.userData.nodos = pasillos.userData.nodos;
  grupo.userData.estantes = estantes;

  escena.add(grupo);
  return grupo;
}

// Resalta los estantes que participan de la compra que se esta mostrando.
// No cambia el modelo: solo agrega un brillo suave a los muebles de la ruta.
// Si `ids` es null o vacio, todos vuelven a su color normal.
export function resaltarEstantes(grupoPlano, ids = null) {
  if (!grupoPlano) return;
  const seleccion = ids && ids.length > 0 ? new Set(ids) : null;

  for (const [id, estante] of grupoPlano.userData.estantes ?? []) {
    aplicarOpacidad(estante, 1);
    aplicarEmisivo(
      estante,
      seleccion?.has(id)
        ? { color: 0xffc107, intensidad: 0.35 }
        : null
    );
  }
}

// Marcas del editor en 3D: el estante elegido en celeste, los destinos validos
// en verde, los invalidos en rojo y el resto atenuado. No cambia el modelo ni
// la posicion de nada: solo el color del dibujo.
export function marcarEstantes(
  grupoPlano,
  { seleccionado = null, validos = [], invalidos = [] } = {}
) {
  if (!grupoPlano) return;
  const setValidos = new Set(validos);
  const setInvalidos = new Set(invalidos);

  for (const [id, estante] of grupoPlano.userData.estantes ?? []) {
    let opacidad = 0.65;
    let marca = null;

    if (id === seleccionado) {
      opacidad = 1;
      marca = { color: 0x5bc0de, intensidad: 0.65 };
    } else if (setValidos.has(id)) {
      opacidad = 1;
      marca = { color: 0x2ecc71, intensidad: 0.5 };
    } else if (setInvalidos.has(id)) {
      opacidad = 0.9;
      marca = { color: 0xe74c3c, intensidad: 0.35 };
    }

    aplicarOpacidad(estante, opacidad);
    aplicarEmisivo(estante, marca);
  }
}

// Vuelve todos los estantes a su color y opacidad normal.
export function limpiarMarcas(grupoPlano) {
  if (!grupoPlano) return;
  for (const estante of grupoPlano.userData.estantes?.values() ?? []) {
    aplicarOpacidad(estante, 1);
    aplicarEmisivo(estante, null);
  }
}

function aplicarOpacidad(objeto, factor) {
  objeto.traverse((hijo) => {
    if (!hijo.material) return;
    const materiales = Array.isArray(hijo.material)
      ? hijo.material
      : [hijo.material];

    for (const material of materiales) {
      if (!material.userData) material.userData = {};
      if (material.userData.opacidadOriginal === undefined) {
        material.userData.opacidadOriginal = material.opacity;
        material.userData.transparenteOriginal = material.transparent;
      }
      material.transparent =
        factor < 1 || material.userData.transparenteOriginal;
      material.opacity = material.userData.opacidadOriginal * factor;
      material.depthWrite = factor >= 0.5;
    }
  });
}

// Guarda el color emisivo original de cada material para poder restaurarlo.
// Solo afecta a los materiales que tienen emisivo (los estandares); los sprites
// y las lineas se quedan como estan.
function aplicarEmisivo(objeto, marca) {
  objeto.traverse((hijo) => {
    if (!hijo.material) return;
    const materiales = Array.isArray(hijo.material)
      ? hijo.material
      : [hijo.material];

    for (const material of materiales) {
      if (!material.emissive) continue;
      if (!material.userData) material.userData = {};
      if (material.userData.emisivoOriginal === undefined) {
        material.userData.emisivoOriginal = material.emissive.getHex();
        material.userData.emisivoIntensidadOriginal =
          material.emissiveIntensity ?? 1;
      }

      if (marca) {
        material.emissive.setHex(marca.color);
        material.emissiveIntensity = marca.intensidad;
      } else {
        material.emissive.setHex(material.userData.emisivoOriginal);
        material.emissiveIntensity =
          material.userData.emisivoIntensidadOriginal;
      }
    }
  });
}

// Red de pasillos y nodos, dibujada apenas arriba del piso. Los nodos tienen
// un pin para que se vean desde la vista aerea, no solo un punto plano.
function crearPasillos(plano) {
  const grupo = new THREE.Group();

  const materialLinea = new THREE.LineBasicMaterial({
    color: 0x748094,
    transparent: true,
    opacity: 0.5,
  });

  for (const camino of plano.caminos) {
    const puntos = camino.map((id) =>
      aPosicion3D({ x: plano.nodos[id][0], y: plano.nodos[id][1] }, 0.02)
    );
    const linea = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(puntos),
      materialLinea
    );
    grupo.add(linea);
  }

  const nodos = new THREE.Group();
  nodos.name = 'nodos';
  const materialNodo = new THREE.MeshStandardMaterial({
    color: 0x4f6d7a,
    emissive: 0x10242c,
    emissiveIntensity: 0.6,
  });
  const materialAnillo = new THREE.MeshBasicMaterial({
    color: 0x7fb3c8,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });

  for (const [x, y] of Object.values(plano.nodos)) {
    const posicion = aPosicion3D({ x, y }, 0);

    const anillo = new THREE.Mesh(
      new THREE.RingGeometry(0.115, 0.175, 18),
      materialAnillo
    );
    anillo.rotation.x = -Math.PI / 2;
    anillo.position.set(posicion.x, 0.012, posicion.z);
    nodos.add(anillo);

    const poste = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.23, 6),
      materialNodo
    );
    poste.position.set(posicion.x, 0.115, posicion.z);
    nodos.add(poste);

    const esfera = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      materialNodo
    );
    esfera.position.set(posicion.x, 0.25, posicion.z);
    nodos.add(esfera);
  }

  grupo.add(nodos);
  grupo.userData.nodos = nodos;
  return grupo;
}

// Muro central: separa la zona de adelante (I2) de la de atras (I3).
function crearMuro(muro) {
  const ancho = muro.x_max - muro.x_min;
  const profundo = muro.y_max - muro.y_min;
  const malla = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, ALTO_MURO, profundo),
    new THREE.MeshStandardMaterial({ color: 0x8a8578 })
  );
  malla.position.copy(
    aPosicion3D(
      { x: (muro.x_min + muro.x_max) / 2, y: (muro.y_min + muro.y_max) / 2 },
      ALTO_MURO / 2
    )
  );
  return malla;
}

// Estante con estructura de madera y productos. orient "V" = largo sobre el
// eje y (profundidad); "H" = largo sobre el eje x (ancho).
// Un estante puede tener varias categorias: los productos se reparten por
// zonas y la etiqueta resume la lista.
function crearEstante(estante, categorias, indice) {
  const vertical = estante.orient === 'V';
  const anchoX = vertical ? estante.prof : estante.largo;
  const anchoZ = vertical ? estante.largo : estante.prof;
  const centro = aPosicion3D({ x: estante.cx, y: estante.cy }, 0);

  const grupo = new THREE.Group();
  grupo.position.copy(centro);
  grupo.name = estante.id;
  grupo.userData.estante = estante.id;

  // Zocalo y estructura.
  grupo.add(caja(anchoX + 0.02, 0.1, anchoZ + 0.02, COLOR_BASE, 0.05));

  const niveles = [0.14, 0.52, 0.9, 1.28];
  for (const altura of niveles) {
    grupo.add(
      caja(anchoX, 0.035, anchoZ, COLOR_ESTRUCTURA_CLARA, altura)
    );
  }

  for (const lado of [-1, 1]) {
    const panel = caja(
      0.05,
      ALTO_ESTANTE,
      anchoZ,
      COLOR_ESTRUCTURA,
      ALTO_ESTANTE / 2
    );
    panel.position.x = lado * (anchoX / 2 - 0.025);
    grupo.add(panel);
  }

  // Productos: cada categoria ocupa una zona a lo largo del estante. La
  // posicion y el tamano usan una funcion determinista para que no cambien
  // entre cuadros ni entre escenarios.
  if (categorias.length > 0) {
    const zonas = categorias;
    const largoZona = (vertical ? anchoZ : anchoX) / zonas.length;

    for (let nivel = 0; nivel < niveles.length - 1; nivel++) {
      const base = niveles[nivel] + 0.035;
      const altoNivel = niveles[nivel + 1] - base;

      for (let z = 0; z < zonas.length; z++) {
        const categoria = zonas[z];
        const centroZona =
          -(vertical ? anchoZ : anchoX) / 2 + largoZona * (z + 0.5);
        const cantidad = 4;

        for (let k = 0; k < cantidad; k++) {
          const ruido = aleatorio(indice * 97 + nivel * 31 + z * 13 + k);
          const desvio = (ruido - 0.5) * largoZona * 0.42;
          const alto = Math.min(
            altoNivel - 0.04,
            0.09 + aleatorio(indice * 53 + k * 7 + nivel) * 0.13
          );
          const color = variarColor(colorCategoria(categoria), ruido);

          let producto;
          if (vertical) {
            producto = caja(
              estante.prof * 0.52,
              alto,
              0.09 + ruido * 0.07,
              color,
              base + alto / 2
            );
            producto.position.z = centroZona + desvio;
          } else {
            producto = caja(
              0.09 + ruido * 0.07,
              alto,
              estante.prof * 0.52,
              color,
              base + alto / 2
            );
            producto.position.x = centroZona + desvio;
          }
          grupo.add(producto);
        }
      }
    }

    // Banda blanca de precio en el frente de cada nivel.
    for (const altura of niveles.slice(0, -1)) {
      grupo.add(
        caja(anchoX * 0.94, 0.035, 0.012, 0xf3eee4, altura + 0.05)
      );
    }
  }

  const texto = textoDeEstante(estante.id, categorias);
  const anchoEtiqueta = Math.min(
    1.75,
    Math.max(0.9, 0.5 + texto.length * 0.035)
  );
  const etiqueta = crearEtiqueta(
    texto,
    anchoEtiqueta,
    anchoEtiqueta / 4,
    categorias.length > 0 ? '#ffffff' : '#d8d4cc'
  );
  etiqueta.position.set(
    0,
    ALTO_ESTANTE + 0.24 + (indice % 3) * 0.46,
    0
  );
  etiqueta.userData.estante = estante.id;
  grupo.add(etiqueta);

  return grupo;
}

function caja(ancho, alto, profundo, color, altura) {
  const malla = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, alto, profundo),
    new THREE.MeshStandardMaterial({ color })
  );
  malla.position.y = altura;
  return malla;
}

// Numero pseudoaleatorio determinista en [0, 1). No usa Math.random para que
// el dibujo sea igual en cada carga y no cambie al cambiar de escenario.
function aleatorio(semilla) {
  const x = Math.sin(semilla * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function variarColor(color, factor) {
  const resultado = new THREE.Color(color);
  resultado.offsetHSL(0, 0, (factor - 0.5) * 0.16);
  return resultado;
}

// Texto corto para el cartel del estante. Con tres o mas categorias se muestran
// las dos primeras y "+N" para que la etiqueta no tape los estantes vecinos.
// La lista completa se ve en el panel y en los archivos de datos.
function textoDeEstante(id, categorias) {
  if (categorias.length === 0) return id;

  const nombres = categorias.map(nombreCategoriaCorto);
  if (nombres.length <= 2) return `${id} · ${nombres.join(' + ')}`;
  return `${id} · ${nombres.slice(0, 2).join(' + ')} +${nombres.length - 2}`;
}

// Mueble fijo que no vende productos (por ejemplo, los casilleros del
// personal). Se dibuja gris oscuro para no confundirlo con un estante libre.
// Techo de plastico amarillo: una lamina semitransparente sobre el pasillo
// entre I4 e I5A. La medida es aproximada (SUPUESTO) y solo sirve como
// referencia visual; la regla del editor esta en src/sim/estantes.js.
function crearTechoPlastico(techo) {
  const grupo = new THREE.Group();
  const centro = aPosicion3D(
    {
      x: (techo.x_min + techo.x_max) / 2,
      y: (techo.y_min + techo.y_max) / 2,
    },
    0
  );
  grupo.position.copy(centro);
  grupo.name = 'techo-plastico';

  const ancho = techo.x_max - techo.x_min;
  const profundo = techo.y_max - techo.y_min;
  const alto = techo.alto_m ?? 2.0;

  const lamina = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, 0.03, profundo),
    new THREE.MeshStandardMaterial({
      color: 0xf2c94c,
      transparent: true,
      opacity: 0.22,
      roughness: 0.65,
      metalness: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  lamina.position.y = alto;
  lamina.raycast = () => {};
  grupo.add(lamina);

  const borde = new THREE.LineSegments(
    new THREE.EdgesGeometry(lamina.geometry),
    new THREE.LineBasicMaterial({
      color: 0xf2c94c,
      transparent: true,
      opacity: 0.95,
    })
  );
  borde.position.copy(lamina.position);
  grupo.add(borde);

  // Sin texto flotante: en la vista general se superponia con las etiquetas de
  // I4 e I5A. La tarjeta del editor explica el tipo de mueble al tocarlo.
  return grupo;
}

function crearObstaculo(obstaculo) {
  const grupo = new THREE.Group();
  const alto = 1.8;
  const centro = aPosicion3D({ x: obstaculo.cx, y: obstaculo.cy }, 0);
  grupo.position.copy(centro);

  const malla = caja(obstaculo.ancho, alto, obstaculo.prof, 0x555b63, alto / 2);
  grupo.add(malla);

  const contorno = new THREE.LineSegments(
    new THREE.EdgesGeometry(malla.geometry),
    new THREE.LineBasicMaterial({ color: 0x2b2f34 })
  );
  contorno.position.copy(malla.position);
  grupo.add(contorno);

  const etiqueta = crearEtiqueta(obstaculo.id, 1.15, 0.28, '#d8d4cc');
  etiqueta.position.set(0, alto + 0.3, 0);
  grupo.add(etiqueta);

  return grupo;
}

// Caja o mostrador de pago, con una marca verde en cada nodo de pago.
function crearCaja(cajaDatos, plano) {
  const grupo = new THREE.Group();
  const centro = aPosicion3D({ x: cajaDatos.cx, y: cajaDatos.cy }, 0);
  grupo.position.copy(centro);

  grupo.add(
    caja(cajaDatos.ancho, 0.92, cajaDatos.prof, 0x9c7b5a, 0.46)
  );
  grupo.add(
    caja(cajaDatos.ancho + 0.06, 0.06, cajaDatos.prof + 0.06, 0x6d4c41, 0.95)
  );

  // Caja registradora y pantalla.
  const registradora = caja(0.3, 0.22, 0.22, 0x30363b, 1.09);
  registradora.position.x = 0.18;
  grupo.add(registradora);

  const pantalla = caja(0.24, 0.14, 0.025, 0x5bc0de, 1.24);
  pantalla.position.set(0.18, 1.24, 0.12);
  grupo.add(pantalla);

  const etiqueta = crearEtiqueta(cajaDatos.id, 0.6, 0.15);
  etiqueta.position.set(0, 1.42, 0);
  grupo.add(etiqueta);

  for (const nodo of cajaDatos.nodos_pago) {
    const [x, y] = plano.nodos[nodo];
    const posicionMundo = aPosicion3D({ x, y }, 0.03);
    const local = posicionMundo.clone().sub(centro);

    const disco = new THREE.Mesh(
      new THREE.CircleGeometry(0.13, 20),
      new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
    );
    disco.rotation.x = -Math.PI / 2;
    disco.position.copy(local);
    grupo.add(disco);

    const anillo = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.19, 20),
      new THREE.MeshBasicMaterial({
        color: 0x7ed957,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
      })
    );
    anillo.rotation.x = -Math.PI / 2;
    anillo.position.set(local.x, 0.035, local.z);
    grupo.add(anillo);

    const marca = crearEtiqueta(nodo, 0.55, 0.14);
    marca.position.set(local.x, 0.34, local.z);
    grupo.add(marca);
  }

  return grupo;
}

// Franja verde de la puerta, felpudo y marco simple.
function crearEntrada(entrada) {
  const grupo = new THREE.Group();
  const centro = aPosicion3D({ x: entrada.x, y: entrada.y }, 0);
  grupo.position.copy(centro);

  const ancho = entrada.ancho_aprox_m ?? 1.2;
  const felpudo = caja(ancho, 0.012, 0.55, 0x2f4a36, 0.01);
  felpudo.position.z = 0.12;
  grupo.add(felpudo);

  const franja = caja(ancho, 0.018, 0.12, 0x7ed957, 0.02);
  franja.position.z = -0.22;
  grupo.add(franja);

  // Marco de puerta: dos postes y un dintel.
  for (const lado of [-1, 1]) {
    const poste = caja(0.06, 1.9, 0.06, 0x4a4f55, 0.95);
    poste.position.x = lado * (ancho / 2 + 0.04);
    grupo.add(poste);
  }
  grupo.add(caja(ancho + 0.18, 0.06, 0.06, 0x4a4f55, 1.93));

  const etiqueta = crearEtiqueta('Entrada', 0.9, 0.22, '#7ed957');
  etiqueta.position.set(0, 0.6, 0);
  grupo.add(etiqueta);

  return grupo;
}

// Cartel con texto dibujado en un canvas 2D. Se usa como "sprite": siempre
// mira hacia la camara.
function crearEtiqueta(texto, ancho = 1.6, alto = 0.4, colorTexto = '#ffffff') {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 128;

  const ctx = lienzo.getContext('2d');
  ctx.clearRect(0, 0, lienzo.width, lienzo.height);

  // Fondo redondeado semitransparente, no una caja negra opaca.
  ctx.beginPath();
  ctx.roundRect(3, 3, lienzo.width - 6, lienzo.height - 6, 20);
  ctx.fillStyle = 'rgba(18, 22, 28, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = colorTexto;
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, lienzo.width / 2, lienzo.height / 2 + 2, lienzo.width - 34);

  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;

  const etiqueta = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textura,
      depthTest: false, // se dibuja encima de los estantes, para que no quede tapada
    })
  );
  etiqueta.scale.set(ancho, alto, 1);
  return etiqueta;
}
