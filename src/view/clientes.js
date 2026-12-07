import * as THREE from 'three';
import { aPosicion3D } from './local.js';
import { VELOCIDAD_CAMINATA } from '../sim/config.js';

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

// Convierte la ruta de la simulacion (ids de nodo) en puntos {x, y}.
// El cliente camina de nodo en nodo, por los pasillos del plano.
export function construirCamino(nodos, plano) {
  return nodos.map((id) => {
    const posicion = plano.nodos[id];
    if (!posicion) throw new Error(`El plano no tiene el nodo "${id}"`);
    return { x: posicion[0], y: posicion[1] };
  });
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
// corta en cada parada de estante (opciones.pausas: posiciones dentro de
// `puntos`). La pausa es solo visual: el tiempo que se informa en las metricas
// lo calcula la simulacion, no la animacion.
export function crearAnimador(cliente, puntos, opciones = {}) {
  const velocidad = opciones.velocidad ?? VELOCIDAD_CAMINATA;
  const pausa = opciones.pausa ?? 0.4;
  const pausas = new Set(opciones.pausas ?? []);
  const alTerminar = opciones.alTerminar ?? (() => {});

  const tramos = [];
  let tiempo = 0;

  for (let i = 1; i < puntos.length; i++) {
    const desde = puntos[i - 1];
    const hasta = puntos[i];
    const duracion =
      Math.hypot(hasta.x - desde.x, hasta.y - desde.y) / velocidad;

    tramos.push({ desde, hasta, inicio: tiempo, fin: tiempo + duracion });
    tiempo += duracion;

    // Pausa al llegar a la parada de un estante.
    if (pausas.has(i)) tiempo += pausa;
  }

  const duracionTotal = tiempo;
  let transcurrido = 0;
  let terminado = false;

  // Posicion inicial: la entrada.
  cliente.position.copy(aPosicion3D(puntos[0], 0));

  if (tramos.length === 0) {
    terminado = true;
    alTerminar();
    return () => {};
  }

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

    // Orienta el cuerpo hacia donde camina. El eje X del modelo se invierte
    // al pasarlo a 3D (aPosicion3D), por eso la componente X cambia de signo.
    cliente.rotation.y = Math.atan2(
      -(tramo.hasta.x - tramo.desde.x),
      tramo.hasta.y - tramo.desde.y
    );
  };
}
