import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Crea lo minimo para poder dibujar: escena, camara, luces y renderer.
// Las medidas salen del plano, para que la camara se ajuste sola si el local
// cambia de tamano.
export function crearEscena(contenedor, plano) {
  const { ancho, largo } = plano.dimensiones_m;

  const escena = new THREE.Scene();
  escena.background = new THREE.Color(0x1b1f24);

  const camara = new THREE.PerspectiveCamera(
    52,
    contenedor.clientWidth / contenedor.clientHeight,
    0.1,
    120
  );
  // Vista aerea en perspectiva: mira el local desde la entrada hacia el fondo.
  // Asi la izquierda/derecha coincide con la de una persona que entra al local
  // y los estantes del fondo no tapan los de adelante. La camara esta mas alta
  // y mas atras que antes para que el local entre completo y los nodos se
  // distingan; el objetivo se corre un poco a la derecha para compensar el
  // panel de informacion. El boton "Vista general" recupera este encuadre.
  const posicionGeneral = new THREE.Vector3(ancho / 2 + 1.8, 11.8, -6.4);
  const objetivoGeneral = new THREE.Vector3(ancho / 2 + 1.1, 0, 6.7);
  camara.position.copy(posicionGeneral);
  camara.zoom = 1.18;
  camara.updateProjectionMatrix();

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  contenedor.appendChild(renderer.domElement);

  // Permite girar y acercar la camara con el mouse (util para revisar el
  // modelo durante la defensa). Viene incluido en Three.js.
  const controles = new OrbitControls(camara, renderer.domElement);
  controles.target.copy(objetivoGeneral);
  controles.enableDamping = true;
  controles.dampingFactor = 0.08;
  controles.minDistance = 3.5;
  controles.maxDistance = Math.max(24, largo * 2);
  controles.maxPolarAngle = Math.PI / 2.05;
  controles.update();

  // Luz general (para que nada quede completamente negro) y una luz
  // direccional que da sombra de volumen a las cajas.
  escena.add(new THREE.AmbientLight(0xffffff, 1.6));
  const luz = new THREE.DirectionalLight(0xffffff, 2);
  luz.position.set(4, 10, 8);
  escena.add(luz);

  // Si cambia el tamaño de la ventana, se ajusta la camara y el lienzo.
  window.addEventListener('resize', () => {
    const anchoVentana = contenedor.clientWidth;
    const altoVentana = contenedor.clientHeight;
    camara.aspect = anchoVentana / altoVentana;
    camara.updateProjectionMatrix();
    renderer.setSize(anchoVentana, altoVentana);
  });

  // Bucle de dibujo: se repite en cada cuadro del navegador.
  // alActualizar (opcional) recibe el tiempo transcurrido desde el cuadro
  // anterior, en segundos, y sirve para animar objetos.
  function iniciar(alActualizar = () => {}) {
    const reloj = new THREE.Timer();

    renderer.setAnimationLoop(() => {
      reloj.update();
      alActualizar(reloj.getDelta());
      controles.update();
      renderer.render(escena, camara);
    });
  }

  return {
    escena,
    camara,
    controles,
    renderer,
    iniciar,
    vistaGeneral: { posicion: posicionGeneral, objetivo: objetivoGeneral, zoom: 1.18 },
  };
}
