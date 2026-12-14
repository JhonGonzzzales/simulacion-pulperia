// Editor de estantes dentro del plano 3D.
//
// La idea es que el usuario toque un estante en el dibujo, vea sus categorias y
// elija una para moverla a otro estante. No se mueven muebles: se cambia que
// categorias tiene cada uno, que es la decision que se evalua.
//
// El editor no decide si un movimiento es valido. Solo muestra el aviso que le
// devuelve main.js, que usa las reglas fisicas de src/sim/estantes.js.

import { nombreCategoria } from './nombres.js';
import { colorCategoriaCss, textoParaCategoria } from './colores.js';
import { tipoEstante, describirTipoEstante } from '../sim/estantes.js';

export function crearEditor3d({
  alSeleccionar = () => {},
  alDeshacer = () => {},
  alRestablecer = () => {},
  alGuardar = () => {},
  alSalir = () => {},
} = {}) {
  const editor = document.createElement('div');
  editor.className = 'editor3d';
  editor.innerHTML = `
    <div class="editor3d-cabecera">
      <div>
        <div class="editor3d-eyebrow">Modo juego</div>
        <h2>Editar en el plano</h2>
      </div>
      <button type="button" class="editor3d-cerrar" title="Salir del editor">×</button>
    </div>
    <p class="editor3d-ayuda">
      Toca un estante en el 3D. Después toca una categoría y el estante de
      destino. Los destinos en <b class="verde">verde</b> son válidos; los
      <b class="rojo">rojos</b>, no.
    </p>
    <div class="editor3d-estante">
      <div class="editor3d-titulo">
        <span>Estante <strong class="editor3d-id">—</strong></span>
        <span class="editor3d-tipo"></span>
      </div>
      <div class="editor3d-categorias"></div>
    </div>
    <div class="editor3d-destino" hidden></div>
    <div class="editor3d-aviso" role="status"></div>
    <div class="editor3d-pie">
      <button type="button" class="secundario deshacer">Deshacer</button>
      <button type="button" class="secundario restablecer">Volver al AS-IS</button>
      <button type="button" class="primario guardar">Guardar propuesta</button>
      <button type="button" class="salir">Salir</button>
    </div>
  `;

  const cajaEstante = editor.querySelector('.editor3d-estante');
  const idEstante = editor.querySelector('.editor3d-id');
  const tipo = editor.querySelector('.editor3d-tipo');
  const cajaCategorias = editor.querySelector('.editor3d-categorias');
  const cajaDestino = editor.querySelector('.editor3d-destino');
  const cajaAviso = editor.querySelector('.editor3d-aviso');
  const botonCerrar = editor.querySelector('.editor3d-cerrar');
  const botonDeshacer = editor.querySelector('.deshacer');
  const botonRestablecer = editor.querySelector('.restablecer');
  const botonGuardar = editor.querySelector('.guardar');
  const botonSalir = editor.querySelector('.salir');

  let abierto = false;
  let distribucion = null;
  let estanteActual = null;
  let metaActual = null;
  let seleccion = null;

  function mostrarAviso(texto, tono = 'info') {
    cajaAviso.textContent = texto ?? '';
    cajaAviso.className = 'editor3d-aviso';
    if (texto) cajaAviso.classList.add('visible', tono);
  }

  function limpiarDestino() {
    seleccion = null;
    cajaDestino.hidden = true;
    cajaDestino.replaceChildren();
  }

  function mostrarEstante(id, categorias, estante) {
    if (!id) return;
    estanteActual = id;
    metaActual = estante ?? null;
    cajaEstante.hidden = false;
    idEstante.textContent = id;
    tipo.textContent = describirTipoEstante(estante);
    tipo.className = 'editor3d-tipo';
    if (estante?.techo_plastico) tipo.classList.add('techo');
    else if (tipoEstante(estante) !== 'normal') tipo.classList.add('frio');

    cajaCategorias.replaceChildren();
    if (!categorias || categorias.length === 0) {
      const vacio = document.createElement('span');
      vacio.className = 'editor3d-vacio';
      vacio.textContent = 'Sin categorías. Toca otro estante.';
      cajaCategorias.appendChild(vacio);
    } else {
      for (const categoria of categorias) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip3d';
        chip.style.setProperty('--chip-color', colorCategoriaCss(categoria));
        chip.style.setProperty('--chip-texto', textoParaCategoria(categoria));
        chip.textContent = nombreCategoria(categoria);
        chip.title = `Mover ${nombreCategoria(categoria)} a otro estante`;
        chip.addEventListener('click', () => {
          alSeleccionar({ desde: id, categoria });
        });
        cajaCategorias.appendChild(chip);
      }
    }
  }

  function pedirDestino({ desde, categoria, validos = 0 }) {
    seleccion = { desde, categoria };
    cajaDestino.hidden = false;
    cajaDestino.innerHTML = `
      <span>Elige el estante de destino para <strong>${nombreCategoria(categoria)}</strong>.</span>
      <span class="editor3d-conteo">${validos} ${validos === 1 ? 'destino válido' : 'destinos válidos'}</span>
      <button type="button" class="cancelar">Cancelar</button>
    `;
    cajaDestino.querySelector('.cancelar').addEventListener('click', () => {
      limpiarDestino();
      if (estanteActual) mostrarEstante(estanteActual, distribucion?.estantes?.[estanteActual] ?? [], metaActual);
      alSeleccionar(null);
    });
  }

  function cancelarSeleccion() {
    if (!seleccion) return;
    limpiarDestino();
    if (estanteActual) {
      mostrarEstante(
        estanteActual,
        distribucion?.estantes?.[estanteActual] ?? [],
        metaActual
      );
    }
    alSeleccionar(null);
  }

  botonCerrar.addEventListener('click', () => alSalir());
  botonSalir.addEventListener('click', () => alSalir());
  botonDeshacer.addEventListener('click', () => alDeshacer());
  botonRestablecer.addEventListener('click', () => alRestablecer());
  botonGuardar.addEventListener('click', () => alGuardar());

  document.body.appendChild(editor);

  return {
    abrir() {
      abierto = true;
      editor.classList.add('abierto');
      mostrarAviso('');
    },

    cerrar() {
      abierto = false;
      editor.classList.remove('abierto');
      limpiarDestino();
      mostrarAviso('');
    },

    estaAbierto() {
      return abierto;
    },

    actualizar(nuevaDistribucion, { conservarEstante = false } = {}) {
      distribucion = nuevaDistribucion;
      if (!abierto) return;

      if (estanteActual && (conservarEstante || nuevaDistribucion?.estantes?.[estanteActual])) {
        mostrarEstante(
          estanteActual,
          nuevaDistribucion?.estantes?.[estanteActual] ?? [],
          metaActual
        );
      }
    },

    mostrarEstante,
    pedirDestino,
    limpiarDestino,
    cancelarSeleccion,
    mostrarAviso,

    mostrarGuardado() {
      mostrarAviso('Propuesta guardada como archivo JSON.', 'ok');
    },
  };
}
