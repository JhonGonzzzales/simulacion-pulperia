import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MEDIDAS_LOCAL } from '../sim/config.js';

// Crea lo minimo para poder dibujar: escena, camara, luces y renderer.
// Devuelve las piezas por separado para que otras partes del programa
// puedan agregar objetos a la escena.
export function crearEscena(contenedor) {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(0x1b1f24);

  const camara = new THREE.PerspectiveCamera(
    50,
    contenedor.clientWidth / contenedor.clientHeight,
    0.1,
    100
  );
  // Vista en perspectiva mirando el local desde arriba y desde el fondo,
  // de modo que la entrada quede al frente del local y el eje X coincida
  // con la izquierda/derecha del plano (asi el 3D no sale espejado).
  camara.position.set(MEDIDAS_LOCAL.ancho / 2, 7.5, MEDIDAS_LOCAL.profundidad + 5);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  contenedor.appendChild(renderer.domElement);

  // Permite girar y acercar la camara con el mouse (util para revisar el
  // modelo durante la defensa). Viene incluido en Three.js.
  const controles = new OrbitControls(camara, renderer.domElement);
  controles.target.set(MEDIDAS_LOCAL.ancho / 2, 0, MEDIDAS_LOCAL.profundidad / 2 - 0.5);
  controles.update();

  // Luz general (para que nada quede completamente negro) y una luz
  // direccional que da sombra de volumen a las cajas.
  escena.add(new THREE.AmbientLight(0xffffff, 1.6));
  const luz = new THREE.DirectionalLight(0xffffff, 2);
  luz.position.set(4, 10, 8);
  escena.add(luz);

  // Si cambia el tamaño de la ventana, se ajusta la camara y el lienzo.
  window.addEventListener('resize', () => {
    const ancho = contenedor.clientWidth;
    const alto = contenedor.clientHeight;
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    renderer.setSize(ancho, alto);
  });

  // Bucle de dibujo: se repite en cada cuadro del navegador.
  function iniciar() {
    renderer.setAnimationLoop(() => {
      controles.update();
      renderer.render(escena, camara);
    });
  }

  return { escena, camara, renderer, iniciar };
}
