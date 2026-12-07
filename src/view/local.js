import * as THREE from 'three';

// El modelo de simulacion trabaja en un plano (x, y) en metros.
// En Three.js la altura es el eje Y, asi que la profundidad del local
// (la "y" del modelo) se dibuja sobre el eje Z.
//
// La camara mira desde la entrada hacia el fondo. Para que la izquierda y la
// derecha coincidan con las de una persona que entra al local, el eje X del
// modelo se invierte al pasarlo a 3D. Asi x=0 (izquierda del plano) queda a la
// izquierda de la pantalla y x=6 (derecha) a la derecha.
let anchoLocal = 6;

export function aPosicion3D(punto, altura = 0) {
  return new THREE.Vector3(anchoLocal - punto.x, altura, punto.y);
}

// Dibuja el cascaron del local: piso y cuadricula de 1 metro.
// Las medidas salen del plano (6 x 12 m), no de constantes.
export function crearLocal(escena, plano) {
  const { ancho, largo } = plano.dimensiones_m;
  anchoLocal = ancho;

  // Piso: un rectangulo plano acostado sobre el piso (rotado -90 grados en X).
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, largo),
    new THREE.MeshStandardMaterial({ color: 0xd9d4c8 })
  );
  piso.rotation.x = -Math.PI / 2;
  piso.position.set(ancho / 2, 0, largo / 2);
  escena.add(piso);

  // Borde del local, para que se vea donde terminan las paredes.
  const borde = new THREE.LineSegments(
    new THREE.EdgesGeometry(piso.geometry),
    new THREE.LineBasicMaterial({ color: 0x6b665c })
  );
  borde.rotation.x = -Math.PI / 2;
  borde.position.copy(piso.position);
  escena.add(borde);

  escena.add(crearCuadricula(ancho, largo));
}

// Lineas cada 1 metro sobre el piso.
function crearCuadricula(ancho, largo) {
  const puntos = [];

  for (let x = 0; x <= ancho; x += 1) {
    puntos.push(x, 0, 0, x, 0, largo);
  }
  for (let z = 0; z <= largo; z += 1) {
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
