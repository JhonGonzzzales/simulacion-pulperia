// Hace que una ventana flotante se pueda arrastrar con mouse o touch y que no
// se salga de la pantalla. La posicion se guarda en localStorage.
//
// Se usa en el panel de metricas y en el editor de distribucion.

const MARGEN = 8;

function leerPosicion(clave) {
  try {
    const texto = localStorage.getItem(clave);
    if (!texto) return null;
    const datos = JSON.parse(texto);
    if (typeof datos.left !== "number" || typeof datos.top !== "number") {
      return null;
    }
    return datos;
  } catch {
    return null;
  }
}

function esMovil() {
  return window.matchMedia("(max-width: 720px)").matches;
}

export function hacerArrastrable(elemento, { handle, clave, alMover } = {}) {
  if (!elemento || !handle) {
    throw new Error("hacerArrastrable necesita el elemento y su cabecera");
  }
  if (!clave) {
    throw new Error("hacerArrastrable necesita una clave de localStorage");
  }

  let arrastrando = false;
  let inicio = null;
  let posicionGuardada = leerPosicion(clave);

  function limitar(left, top) {
    const ancho = elemento.offsetWidth;
    const alto = elemento.offsetHeight;
    const maxLeft = Math.max(MARGEN, window.innerWidth - ancho - MARGEN);
    const maxTop = Math.max(MARGEN, window.innerHeight - alto - MARGEN);
    return {
      left: Math.min(Math.max(MARGEN, left), maxLeft),
      top: Math.min(Math.max(MARGEN, top), maxTop),
    };
  }

  function aplicar(left, top) {
    const posicion = limitar(left, top);
    elemento.style.left = `${posicion.left}px`;
    elemento.style.top = `${posicion.top}px`;
    elemento.style.right = "auto";
    elemento.style.bottom = "auto";
    return posicion;
  }

  function aplicarGuardada() {
    if (esMovil() || !posicionGuardada) return;
    // Se espera un cuadro para que el navegador ya haya medido la ventana.
    requestAnimationFrame(() => {
      posicionGuardada = aplicar(posicionGuardada.left, posicionGuardada.top);
    });
  }

  function alPresionar(evento) {
    if (evento.button !== undefined && evento.button !== 0) return;
    if (evento.target.closest("button, input, select, textarea, a")) return;

    const rect = elemento.getBoundingClientRect();
    arrastrando = true;
    inicio = {
      pointerId: evento.pointerId,
      x: evento.clientX,
      y: evento.clientY,
      left: rect.left,
      top: rect.top,
    };
    elemento.classList.add("arrastrando");
    handle.setPointerCapture?.(evento.pointerId);
    evento.preventDefault();
    evento.stopPropagation();
  }

  function alMoverVentana(evento) {
    if (!arrastrando || evento.pointerId !== inicio.pointerId) return;
    const dx = evento.clientX - inicio.x;
    const dy = evento.clientY - inicio.y;
    const posicion = aplicar(inicio.left + dx, inicio.top + dy);
    if (typeof alMover === "function") alMover(posicion);
    evento.preventDefault();
  }

  function alSoltar(evento) {
    if (!arrastrando || evento.pointerId !== inicio.pointerId) return;
    arrastrando = false;
    elemento.classList.remove("arrastrando");
    handle.releasePointerCapture?.(evento.pointerId);

    const rect = elemento.getBoundingClientRect();
    posicionGuardada = limitar(rect.left, rect.top);
    if (!esMovil()) {
      try {
        localStorage.setItem(clave, JSON.stringify(posicionGuardada));
      } catch {
        // Si el navegador bloquea localStorage, la ventana sigue funcionando.
      }
    }
  }

  handle.addEventListener("pointerdown", alPresionar);
  handle.addEventListener("pointermove", alMoverVentana);
  handle.addEventListener("pointerup", alSoltar);
  handle.addEventListener("pointercancel", alSoltar);

  window.addEventListener("resize", () => {
    if (elemento.offsetWidth === 0 && elemento.offsetHeight === 0) return;

    if (esMovil()) {
      elemento.style.left = "";
      elemento.style.top = "";
      elemento.style.right = "";
      elemento.style.bottom = "";
      posicionGuardada = leerPosicion(clave);
      return;
    }

    const rect = elemento.getBoundingClientRect();
    posicionGuardada = aplicar(rect.left, rect.top);
  });

  return { aplicarGuardada, limitar };
}
