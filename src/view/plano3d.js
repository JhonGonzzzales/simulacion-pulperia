import * as THREE from 'three';
import { ALTO_ESTANTE } from '../sim/config.js';
import { aPosicion3D } from './local.js';
import { nombreCategoria } from './nombres.js';
import { colorCategoria, COLOR_LIBRE } from './colores.js';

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

  const categoriasPorEstante = new Map();
  for (const parada of escenario.paradas.values()) {
    categoriasPorEstante.set(parada.estante, parada.categorias);
  }

  grupo.add(crearPasillos(plano));
  grupo.add(crearMuro(plano.muro_central));

  for (let i = 0; i < plano.estantes.length; i++) {
    const estante = plano.estantes[i];
    grupo.add(
      crearEstante(estante, categoriasPorEstante.get(estante.id) ?? [], i)
    );
  }

  for (const obstaculo of plano.obstaculos ?? []) {
    grupo.add(crearObstaculo(obstaculo));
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
// Un estante puede tener varias categorias: se dibuja con el color de la
// primera y la etiqueta resume la lista. El indice alterna la altura de la
// etiqueta para que dos estantes vecinos (por ejemplo I1A e I1B) no se tapen.
function crearEstante(estante, categorias, indice) {
  const vertical = estante.orient === 'V';
  const anchoX = vertical ? estante.prof : estante.largo;
  const anchoZ = vertical ? estante.largo : estante.prof;
  const color =
    categorias.length > 0 ? colorCategoria(categorias[0]) : COLOR_LIBRE;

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

  const texto = textoDeEstante(estante.id, categorias);
  const anchoEtiqueta = Math.min(2.9, Math.max(1.5, 0.55 + texto.length * 0.04));
  const etiqueta = crearEtiqueta(
    texto,
    anchoEtiqueta,
    0.375,
    categorias.length > 0 ? '#ffffff' : '#d8d4cc'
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

// Texto corto para el cartel del estante. Con tres o mas categorias se muestran
// las dos primeras y "+N" para que la etiqueta no tape los estantes vecinos.
// La lista completa se ve en el panel y en los archivos de datos.
function textoDeEstante(id, categorias) {
  if (categorias.length === 0) return `${id} (libre)`;

  const nombres = categorias.map(nombreCategoria);
  if (nombres.length <= 2) return `${id} · ${nombres.join(' + ')}`;
  return `${id} · ${nombres.slice(0, 2).join(' + ')} +${nombres.length - 2}`;
}

// Mueble fijo que no vende productos (por ejemplo, los casilleros del
// personal). Se dibuja gris oscuro para no confundirlo con un estante libre.
function crearObstaculo(obstaculo) {
  const grupo = new THREE.Group();
  const alto = 1.8;

  const malla = new THREE.Mesh(
    new THREE.BoxGeometry(obstaculo.ancho, alto, obstaculo.prof),
    new THREE.MeshStandardMaterial({ color: 0x555b63 })
  );
  malla.position.copy(
    aPosicion3D({ x: obstaculo.cx, y: obstaculo.cy }, alto / 2)
  );
  grupo.add(malla);

  const contorno = new THREE.LineSegments(
    new THREE.EdgesGeometry(malla.geometry),
    new THREE.LineBasicMaterial({ color: 0x2b2f34 })
  );
  contorno.position.copy(malla.position);
  grupo.add(contorno);

  const etiqueta = crearEtiqueta(obstaculo.id, 1.15, 0.28, '#d8d4cc');
  etiqueta.position.copy(
    aPosicion3D({ x: obstaculo.cx, y: obstaculo.cy }, alto + 0.3)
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
