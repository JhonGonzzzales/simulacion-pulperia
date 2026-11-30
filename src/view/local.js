import * as THREE from 'three';
import { MEDIDAS_LOCAL, PUNTOS_FIJOS } from '../sim/config.js';

// El modelo de simulacion trabaja en un plano (x, y) en metros.
// En Three.js la altura es el eje Y, asi que la profundidad del local
// (la "y" del modelo) se dibuja sobre el eje Z.
export function aPosicion3D(punto, altura = 0) {
  return new THREE.Vector3(punto.x, altura, punto.y);
}

// Dibuja el cascaron del local: piso, cuadricula de 1 metro, entrada y caja.
export function crearLocal(escena) {
  const { ancho, profundidad } = MEDIDAS_LOCAL;

  // Piso: un rectangulo plano acostado sobre el piso (rotado -90 grados en X).
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, profundidad),
    new THREE.MeshStandardMaterial({ color: 0xd9d4c8 })
  );
  piso.rotation.x = -Math.PI / 2;
  piso.position.set(ancho / 2, 0, profundidad / 2);
  escena.add(piso);

  // Borde del local, para que se vea donde terminan las paredes.
  const borde = new THREE.LineSegments(
    new THREE.EdgesGeometry(piso.geometry),
    new THREE.LineBasicMaterial({ color: 0x6b665c })
  );
  borde.rotation.x = -Math.PI / 2;
  borde.position.copy(piso.position);
  escena.add(borde);

  // Cuadricula de 1 metro: ayuda a leer las distancias en metros.
  escena.add(crearCuadricula(ancho, profundidad));

  // Entrada: una franja verde en la puerta (y = 0).
  const entrada = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.02, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
  );
  entrada.position.copy(aPosicion3D(PUNTOS_FIJOS.entrada, 0.01));
  escena.add(entrada);

  // Caja: un mostrador marron. Se dibuja medio metro detras del punto de
  // parada, para que el cliente se detenga delante del mostrador.
  const caja = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x8d6e63 })
  );
  caja.position.copy(aPosicion3D(PUNTOS_FIJOS.caja, 0.5));
  caja.position.z += 0.5;
  escena.add(caja);
}

// Lineas cada 1 metro sobre el piso. Se construyen a mano porque el local
// no es cuadrado y el GridHelper de Three.js solo hace cuadriculas cuadradas.
function crearCuadricula(ancho, profundidad) {
  const puntos = [];

  for (let x = 0; x <= ancho; x += 1) {
    puntos.push(x, 0, 0, x, 0, profundidad);
  }
  for (let z = 0; z <= profundidad; z += 1) {
    puntos.push(0, 0, z, ancho, 0, z);
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(puntos, 3)
  );

  const cuadricula = new THREE.LineSegments(
    geometria,
    new THREE.LineBasicMaterial({ color: 0xb9b3a6 })
  );
  // Se dibuja un milimetro arriba del piso para que no se superponga.
  cuadricula.position.y = 0.002;
  return cuadricula;
}
