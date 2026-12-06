import * as THREE from 'three';
import { aPosicion3D } from './local.js';
import { VELOCIDAD_CAMINATA } from '../sim/config.js';
import { distanciaManhattan } from '../sim/distancia.js';

// Cliente 3D simple: un cuerpo tipo capsula y una cabeza.
// Se dibuja de pie sobre el piso (y = 0).
export function crearCliente(color = 0x2f6fb5) {
  const cliente = new THREE.Group();

  const cuerpo = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.2, 0.9, 8, 16),
    new THREE.MeshStandardMaterial({ color })
  );
  cuerpo.position.y = 0.65;
  cliente.add(cuerpo);

  const cabeza = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xf0c8a0 })
  );
  cabeza.position.y = 1.45;
  cliente.add(cabeza);

  return cliente;
}

// Convierte la lista de puntos de un recorrido en el camino que realmente se
// camina: tramos en L (primero en x, despues en y), porque la distancia es
// Manhattan y el cliente no cruza en diagonal.
export function construirCamino(puntos) {
  const camino = [puntos[0]];

  for (let i = 1; i < puntos.length; i++) {
    const desde = puntos[i - 1];
    const hasta = puntos[i];

    if (desde.x !== hasta.x) camino.push({ x: hasta.x, y: desde.y });
    if (desde.y !== hasta.y) camino.push({ x: hasta.x, y: hasta.y });
  }

  return camino;
}

// Dibuja la ruta como una linea sobre el piso.
// Devuelve la linea para poder borrarla cuando se cambia de compra.
export function dibujarRuta(escena, camino) {
  const puntos3D = camino.map((p) => aPosicion3D(p, 0.03));
  const geometria = new THREE.BufferGeometry().setFromPoints(puntos3D);

  const linea = new THREE.Line(
    geometria,
    new THREE.LineBasicMaterial({ color: 0xffc107 })
  );
  escena.add(linea);
  return linea;
}

// Crea el animador del cliente. Devuelve una funcion que hay que llamar en
// cada cuadro con el tiempo transcurrido (en segundos).
//
// El cliente avanza a la velocidad de caminata del modelo y hace una pausa
// corta en cada parada. La pausa es solo visual: el tiempo que se informa en
// las metricas lo calcula la simulacion, no la animacion.
//
// Al llegar a la salida llama a opciones.alTerminar() una sola vez, para que
// el programa pueda empezar la siguiente compra.
export function crearAnimador(cliente, puntos, opciones = {}) {
  const velocidad = opciones.velocidad ?? VELOCIDAD_CAMINATA;
  const pausa = opciones.pausa ?? 0.4;
  const alTerminar = opciones.alTerminar ?? (() => {});

  const camino = construirCamino(puntos);
  const tramos = [];
  let tiempo = 0;

  for (let i = 1; i < camino.length; i++) {
    const desde = camino[i - 1];
    const hasta = camino[i];
    const duracion = distanciaManhattan(desde, hasta) / velocidad;
    tramos.push({ desde, hasta, inicio: tiempo, fin: tiempo + duracion });
    tiempo += duracion;

    // Pausa al llegar a una parada (no en las esquinas del camino).
    if (esParada(puntos, hasta)) tiempo += pausa;
  }

  const duracionTotal = tiempo;
  let transcurrido = 0;
  let terminado = false;

  // Posicion inicial: la entrada.
  cliente.position.copy(aPosicion3D(puntos[0], 0));

  return function actualizar(delta) {
    if (terminado) return;

    transcurrido += delta;

    if (transcurrido >= duracionTotal) {
      terminado = true;
      cliente.position.copy(aPosicion3D(puntos[puntos.length - 1], 0));
      alTerminar();
      return;
    }

    const tramo = tramos.find(
      (t) => transcurrido >= t.inicio && transcurrido <= t.fin
    );
    if (!tramo) return; // esta en una pausa: se queda quieto

    const avance = (transcurrido - tramo.inicio) / (tramo.fin - tramo.inicio);
    cliente.position.copy(
      aPosicion3D(
        {
          x: tramo.desde.x + (tramo.hasta.x - tramo.desde.x) * avance,
          y: tramo.desde.y + (tramo.hasta.y - tramo.desde.y) * avance,
        },
        0
      )
    );

    // Orienta el cuerpo hacia donde camina.
    cliente.rotation.y = Math.atan2(
      tramo.hasta.x - tramo.desde.x,
      tramo.hasta.y - tramo.desde.y
    );
  };
}

// Indica si un punto es una parada del recorrido (no una esquina del camino).
function esParada(puntos, punto) {
  return puntos.some((p) => p.x === punto.x && p.y === punto.y);
}
