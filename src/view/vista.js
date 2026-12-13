// Controles flotantes para la vista 3D: acercar, alejar, volver a la vista
// general y mostrar u ocultar nodos y etiquetas. Se usan con mouse o touch.

import * as THREE from 'three';

export function crearControlesVista({
  camara,
  controles,
  vistaGeneral,
  alAlternarNodos = () => {},
  alAlternarEtiquetas = () => {},
}) {
  const caja = document.createElement('div');
  caja.className = 'vista-controles';
  caja.innerHTML = `
    <button type="button" data-accion="acercar" title="Acercar">＋</button>
    <button type="button" data-accion="alejar" title="Alejar">−</button>
    <button type="button" data-accion="general" title="Volver a la vista general">⟲</button>
    <button type="button" data-accion="nodos" class="activo" title="Mostrar u ocultar nodos">Nodos</button>
    <button type="button" data-accion="etiquetas" class="activo" title="Mostrar u ocultar etiquetas">Etiquetas</button>
  `;
  document.body.appendChild(caja);

  function mover(factor) {
    const direccion = new THREE.Vector3().subVectors(
      camara.position,
      controles.target
    );
    direccion.multiplyScalar(factor);
    camara.position.copy(controles.target).add(direccion);
    controles.update();
  }

  caja.querySelector('[data-accion="acercar"]').addEventListener('click', () => {
    mover(0.8);
  });

  caja.querySelector('[data-accion="alejar"]').addEventListener('click', () => {
    mover(1.25);
  });

  caja.querySelector('[data-accion="general"]').addEventListener('click', () => {
    camara.position.copy(vistaGeneral.posicion);
    controles.target.copy(vistaGeneral.objetivo);
    if (vistaGeneral.zoom) {
      camara.zoom = vistaGeneral.zoom;
      camara.updateProjectionMatrix();
    }
    controles.update();
  });

  const botonNodos = caja.querySelector('[data-accion="nodos"]');
  botonNodos.addEventListener('click', () => {
    const visible = !botonNodos.classList.contains('activo');
    botonNodos.classList.toggle('activo', visible);
    alAlternarNodos(visible);
  });

  const botonEtiquetas = caja.querySelector('[data-accion="etiquetas"]');
  botonEtiquetas.addEventListener('click', () => {
    const visible = !botonEtiquetas.classList.contains('activo');
    botonEtiquetas.classList.toggle('activo', visible);
    alAlternarEtiquetas(visible);
  });

  return caja;
}
