import * as THREE from 'three';
import { ALTO_ESTANTE } from '../sim/config.js';
import { aPosicion3D } from './local.js';

// Dibuja las zonas de categorias de un layout.
// Para cada zona usa dos datos distintos:
//   centro -> donde se dibuja el estante
//   parada -> el punto donde el cliente se detiene (lo usara la simulacion)
//
// Devuelve un grupo con todo lo dibujado, para poder borrarlo de una vez
// cuando se cambia de escenario.
export function crearZonas(escena, layout) {
  const grupo = new THREE.Group();

  for (const zona of layout.zonas) {
    const estante = new THREE.Mesh(
      new THREE.BoxGeometry(zona.ancho, ALTO_ESTANTE, zona.profundidad),
      new THREE.MeshStandardMaterial({ color: zona.color })
    );
    estante.position.copy(aPosicion3D(zona.centro, ALTO_ESTANTE / 2));
    grupo.add(estante);

    // Contorno oscuro para que el estante se distinga del piso.
    const contorno = new THREE.LineSegments(
      new THREE.EdgesGeometry(estante.geometry),
      new THREE.LineBasicMaterial({ color: 0x333333 })
    );
    contorno.position.copy(estante.position);
    grupo.add(contorno);

    // Etiqueta flotante con el nombre de la categoria.
    const etiqueta = crearEtiqueta(zona.nombre);
    etiqueta.position.copy(aPosicion3D(zona.centro, ALTO_ESTANTE + 0.45));
    grupo.add(etiqueta);
  }

  escena.add(grupo);
  return grupo;
}

// Crea un cartel con texto usando un canvas 2D como textura.
// Se dibuja como "sprite", que siempre mira hacia la camara.
function crearEtiqueta(texto) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 128;

  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = 'rgba(20, 20, 20, 0.85)';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, lienzo.width / 2, lienzo.height / 2);

  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;

  const etiqueta = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textura,
      // Se dibuja siempre encima de los estantes, para que no quede tapada.
      depthTest: false,
    })
  );
  etiqueta.scale.set(2, 0.5, 1);
  return etiqueta;
}
