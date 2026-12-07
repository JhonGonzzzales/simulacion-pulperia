import * as THREE from 'three';
import { ALTO_ESTANTE } from '../sim/config.js';
import { aPosicion3D } from './local.js';
import { nombreCategoria } from './nombres.js';

// Colores por categoria. Solo son para la vista: la simulacion no los usa.
const COLORES = {
  bebidas: 0x3d7bd9,
  snacks: 0xd9822b,
  panaderia: 0xb08d57,
  lacteos: 0x58a6b8,
  abarrotes: 0x4e8c4a,
  limpieza: 0x8e6fb5,
  higiene: 0xc76f9e,
  conservas: 0xd4b03a,
};
const COLOR_LIBRE = 0xb3aea5;
const ALTO_MURO = 1.9;

// Dibuja el plano del local y la asignacion del escenario:
//   - red de pasillos (las lineas del croquis) y nodos
//   - muro central, estantes, islas y cajas
//   - entrada
// Los estantes sin categoria se dibujan grises y con su id.
//
// Devuelve un grupo para poder borrarlo entero al cambiar de escenario.
export function crearPlano3D(escena, plano, escenario) {
  const grupo = new THREE.Group();

  const categoriaPorEstante = new Map();
  for (const parada of escenario.paradas.values()) {
    categoriaPorEstante.set(parada.estante, parada.categoria);
  }

  grupo.add(crearPasillos(plano));
  grupo.add(crearMuro(plano.muro_central));

  for (let i = 0; i < plano.estantes.length; i++) {
    grupo.add(
      crearEstante(
        plano.estantes[i],
        categoriaPorEstante.get(plano.estantes[i].id),
        i
      )
    );
  }

  for (const caja of plano.cajas) {
    grupo.add(crearCaja(caja, plano));
  }

  grupo.add(crearEntrada(plano.entrada));

  escena.add(grupo);
  return grupo;
}

// Red de pasillos y nodos, dibujada apenas arriba del piso. Sirve para ver
// que el cliente solo camina por los pasillos y para ubicar las paradas.
function crearPasillos(plano) {
  const grupo = new THREE.Group();
  const materialLinea = new THREE.LineBasicMaterial({
    color: 0x8a93a0,
    transparent: true,
    opacity: 0.55,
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

  const materialNodo = new THREE.MeshStandardMaterial({ color: 0x6b7280 });
  for (const [x, y] of Object.values(plano.nodos)) {
    const nodo = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      materialNodo
    );
    nodo.position.copy(aPosicion3D({ x, y }, 0.05));
    grupo.add(nodo);
  }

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

// Estante individual. orient "V" = largo sobre el eje y (profundidad);
// "H" = largo sobre el eje x (ancho).
// El indice alterna la altura de la etiqueta para que dos estantes vecinos
// (por ejemplo I1A e I1B) no se tapen el cartel.
function crearEstante(estante, categoria, indice) {
  const vertical = estante.orient === 'V';
  const anchoX = vertical ? estante.prof : estante.largo;
  const anchoZ = vertical ? estante.largo : estante.prof;
  const color = categoria ? (COLORES[categoria] ?? 0x8a8a8a) : COLOR_LIBRE;

  const grupo = new THREE.Group();

  const malla = new THREE.Mesh(
    new THREE.BoxGeometry(anchoX, ALTO_ESTANTE, anchoZ),
    new THREE.MeshStandardMaterial({ color })
  );
  malla.position.copy(
    aPosicion3D({ x: estante.cx, y: estante.cy }, ALTO_ESTANTE / 2)
  );
  grupo.add(malla);

  const contorno = new THREE.LineSegments(
    new THREE.EdgesGeometry(malla.geometry),
    new THREE.LineBasicMaterial({ color: 0x333333 })
  );
  contorno.position.copy(malla.position);
  grupo.add(contorno);

  const texto = categoria
    ? `${estante.id} · ${nombreCategoria(categoria)}`
    : `${estante.id} (libre)`;
  const etiqueta = crearEtiqueta(
    texto,
    1.5,
    0.375,
    categoria ? '#ffffff' : '#d8d4cc'
  );
  etiqueta.position.copy(
    aPosicion3D(
      { x: estante.cx, y: estante.cy },
      ALTO_ESTANTE + 0.35 + (indice % 2) * 0.5
    )
  );
  grupo.add(etiqueta);

  return grupo;
}

// Caja o mostrador de pago, con una marca verde en cada nodo de pago.
function crearCaja(caja, plano) {
  const grupo = new THREE.Group();

  const malla = new THREE.Mesh(
    new THREE.BoxGeometry(caja.ancho, 1.0, caja.prof),
    new THREE.MeshStandardMaterial({ color: 0x8d6e63 })
  );
  malla.position.copy(aPosicion3D({ x: caja.cx, y: caja.cy }, 0.5));
  grupo.add(malla);

  const etiqueta = crearEtiqueta(caja.id, 0.6, 0.15);
  etiqueta.position.copy(aPosicion3D({ x: caja.cx, y: caja.cy }, 1.3));
  grupo.add(etiqueta);

  for (const nodo of caja.nodos_pago) {
    const [x, y] = plano.nodos[nodo];
    const disco = new THREE.Mesh(
      new THREE.CircleGeometry(0.11, 16),
      new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
    );
    disco.rotation.x = -Math.PI / 2;
    disco.position.copy(aPosicion3D({ x, y }, 0.03));
    grupo.add(disco);

    const marca = crearEtiqueta(nodo, 0.55, 0.14);
    marca.position.copy(aPosicion3D({ x, y }, 0.32));
    grupo.add(marca);
  }

  return grupo;
}

// Franja verde de la puerta y su cartel.
function crearEntrada(entrada) {
  const grupo = new THREE.Group();

  const franja = new THREE.Mesh(
    new THREE.BoxGeometry(entrada.ancho_aprox_m ?? 1.2, 0.02, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
  );
  franja.position.copy(aPosicion3D({ x: entrada.x, y: entrada.y }, 0.01));
  grupo.add(franja);

  const etiqueta = crearEtiqueta('Entrada', 0.9, 0.22, '#7ed957');
  etiqueta.position.copy(aPosicion3D({ x: entrada.x, y: entrada.y }, 0.6));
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
  ctx.fillStyle = 'rgba(20, 20, 20, 0.85)';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.fillStyle = colorTexto;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, lienzo.width / 2, lienzo.height / 2, lienzo.width - 30);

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
