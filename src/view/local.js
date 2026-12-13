import * as THREE from 'three';
import logoUrl from '../../img/logo.png';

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

// Dibuja el piso con la forma real del local (L) y una cuadricula de 1 metro.
// Si el plano no trae contorno, cae en un rectangulo.
export function crearLocal(escena, plano) {
  const { ancho, largo } = plano.dimensiones_m;
  anchoLocal = ancho;

  const contorno = plano.contorno_m;

  if (Array.isArray(contorno) && contorno.length >= 3) {
    escena.add(crearPisoConContorno(contorno));
    escena.add(crearBordeConContorno(contorno));
    escena.add(crearCuadriculaDentro(contorno, ancho, largo));
  } else {
    escena.add(crearPisoRectangular(ancho, largo));
    escena.add(crearCuadriculaRectangular(ancho, largo));
  }

  // Pared del fondo con el letrero de la pulperia. Ayuda a que la escena se
  // lea como un local y no como cajas flotando sobre una cuadricula.
  escena.add(crearParedFondo(ancho, largo));
}

function crearParedFondo(ancho, largo) {
  const grupo = new THREE.Group();

  const pared = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, 2.7, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xe7dfd1 })
  );
  pared.position.set(ancho / 2, 1.35, largo - 0.04);
  grupo.add(pared);

  const zocalo = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, 0.16, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x8d8578 })
  );
  zocalo.position.set(ancho / 2, 0.08, largo - 0.085);
  grupo.add(zocalo);

  // Tarjeta blanca y logo. La textura se carga desde el archivo del proyecto
  // para que Vite la incluya tambien en la version de produccion.
  const tarjeta = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.82),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  tarjeta.position.set(ancho / 2, 2.18, largo - 0.095);
  tarjeta.rotation.y = Math.PI;
  grupo.add(tarjeta);

  const textura = new THREE.TextureLoader().load(logoUrl);
  textura.colorSpace = THREE.SRGBColorSpace;
  const logo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.95, 0.6),
    new THREE.MeshBasicMaterial({
      map: textura,
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  logo.position.set(ancho / 2, 2.18, largo - 0.1);
  logo.rotation.y = Math.PI;
  grupo.add(logo);

  return grupo;
}

// Convierte un punto del modelo (x, y) a coordenadas del plano 2D que luego se
// acuesta sobre el piso: u = ancho - x (inversion de pantalla) y v = -y.
// Al rotar -90 grados sobre X, v vuelve a quedar como la profundidad z.
function aPlano2D([x, y]) {
  return [anchoLocal - x, -y];
}

function crearPisoConContorno(contorno) {
  const forma = new THREE.Shape();
  const [primero, ...resto] = contorno.map(aPlano2D);
  forma.moveTo(primero[0], primero[1]);
  for (const [u, v] of resto) forma.lineTo(u, v);
  forma.closePath();

  const geometria = new THREE.ShapeGeometry(forma);
  const malla = new THREE.Mesh(
    geometria,
    new THREE.MeshStandardMaterial({
      color: 0xd9d4c8,
      side: THREE.DoubleSide,
    })
  );
  malla.rotation.x = -Math.PI / 2;
  return malla;
}

function crearBordeConContorno(contorno) {
  const puntos = contorno.map(([x, y]) => {
    const [u, v] = aPlano2D([x, y]);
    return new THREE.Vector3(u, 0.003, -v);
  });
  puntos.push(puntos[0]);
  const geometria = new THREE.BufferGeometry().setFromPoints(puntos);
  const borde = new THREE.Line(
    geometria,
    new THREE.LineBasicMaterial({ color: 0x6b665c })
  );
  return borde;
}

function crearPisoRectangular(ancho, largo) {
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, largo),
    new THREE.MeshStandardMaterial({ color: 0xd9d4c8 })
  );
  piso.rotation.x = -Math.PI / 2;
  piso.position.set(ancho / 2, 0, largo / 2);
  return piso;
}

// Cuadricula de 1 m recortada al contorno: solo se dibujan los tramos que caen
// dentro del piso, para no pintar lineas en el hueco del vestibulo.
function crearCuadriculaDentro(contorno, ancho, largo) {
  const puntos = [];
  const paso = 0.05;

  for (let x = 0; x <= ancho; x += 1) {
    agregarTramos(
      puntos,
      (t) => [x, t],
      (t) => [x, t],
      0,
      largo,
      paso,
      contorno
    );
  }
  for (let y = 0; y <= largo; y += 1) {
    agregarTramos(
      puntos,
      (t) => [t, y],
      (t) => [t, y],
      0,
      ancho,
      paso,
      contorno
    );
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
  cuadricula.position.y = 0.002;
  return cuadricula;
}

// Recorre una linea de `desde` a `hasta` y agrega los tramos cuyo punto medio
// esta dentro del contorno. Se usa para las dos direcciones de la cuadricula.
function agregarTramos(puntos, punto, _puntoFin, desde, hasta, paso, contorno) {
  let inicio = null;
  let anteriorDentro = false;

  for (let t = desde; t <= hasta + paso / 2; t += paso) {
    const [x, y] = punto(t);
    const dentro = puntoDentroContorno(x, y, contorno);
    if (dentro && !anteriorDentro) inicio = t;
    if (!dentro && anteriorDentro && inicio !== null) {
      agregarSegmento(puntos, punto(inicio), punto(t - paso));
      inicio = null;
    }
    anteriorDentro = dentro;
  }
  if (inicio !== null) agregarSegmento(puntos, punto(inicio), punto(hasta));
}

function agregarSegmento(puntos, [x1, y1], [x2, y2]) {
  puntos.push(anchoLocal - x1, 0, y1, anchoLocal - x2, 0, y2);
}

// Ray casting clasico: cuenta cuantos lados del poligono cruza la semirrecta
// horizontal que sale del punto.
function puntoDentroContorno(x, y, contorno) {
  let dentro = false;
  for (let i = 0, j = contorno.length - 1; i < contorno.length; j = i++) {
    const [xi, yi] = contorno[i];
    const [xj, yj] = contorno[j];
    const cruza =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (cruza) dentro = !dentro;
  }
  return dentro;
}

function crearCuadriculaRectangular(ancho, largo) {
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
  cuadricula.position.y = 0.002;
  return cuadricula;
}
