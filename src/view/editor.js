import { nombreCategoria } from './nombres.js';
import { colorCategoriaCss, textoParaCategoria } from './colores.js';
import { hacerArrastrable } from './ventana.js';

// Editor de la distribucion: muestra los estantes con sus categorias y permite
// mover una categoria de un estante a otro. No mueve muebles: solo cambia que
// categorias tiene cada estante, que es la decision que se quiere evaluar.
//
// En escritorio se usa arrastrar y soltar. En movil, se toca la categoria y
// despues el estante de destino.
export function crearEditor({
  plano,
  alMover,
  alDeshacer,
  alRestablecer,
  alGuardar,
  alCerrar,
}) {
  const editor = document.createElement('div');
  editor.className = 'editor';
  editor.innerHTML = `
    <div class="editor-cabecera">
      <div>
        <div class="editor-eyebrow">Propuesta</div>
        <h2>Editar distribución</h2>
      </div>
      <button type="button" class="editor-cerrar" title="Cerrar">×</button>
    </div>
    <p class="editor-ayuda">
      Arrastra una categoría a otro estante. En móvil, toca la categoría y luego
      el estante de destino.
    </p>
    <div class="editor-aviso" role="status"></div>
    <div class="editor-lista"></div>
    <div class="editor-pie">
      <button type="button" class="secundario deshacer">Deshacer</button>
      <button type="button" class="secundario restablecer">Volver al AS-IS</button>
      <button type="button" class="primario guardar">Guardar propuesta</button>
    </div>
  `;

  const lista = editor.querySelector('.editor-lista');
  const cajaAviso = editor.querySelector('.editor-aviso');
  const botonCerrar = editor.querySelector('.editor-cerrar');
  const botonDeshacer = editor.querySelector('.deshacer');
  const botonRestablecer = editor.querySelector('.restablecer');
  const botonGuardar = editor.querySelector('.guardar');

  let distribucion = null;
  let seleccion = null; // { categoria, desde }
  let abierto = false;

  function mostrarAviso(texto) {
    cajaAviso.textContent = texto ?? '';
    cajaAviso.classList.toggle('visible', Boolean(texto));
  }

  function limpiarSeleccion() {
    seleccion = null;
    for (const fila of lista.querySelectorAll('.editor-fila')) {
      fila.classList.remove('origen', 'seleccionable');
    }
    for (const chip of lista.querySelectorAll('.chip')) {
      chip.classList.remove('seleccionada');
    }
  }

  function marcarSeleccion() {
    for (const chip of lista.querySelectorAll('.chip')) {
      const esLaSeleccionada =
        seleccion !== null &&
        chip.dataset.categoria === seleccion.categoria &&
        chip.dataset.desde === seleccion.desde;
      chip.classList.toggle('seleccionada', esLaSeleccionada);
    }
    for (const fila of lista.querySelectorAll('.editor-fila')) {
      const esOrigen = seleccion !== null && fila.dataset.estante === seleccion.desde;
      fila.classList.toggle('origen', esOrigen);
      fila.classList.toggle(
        'seleccionable',
        seleccion !== null && !esOrigen
      );
    }
  }

  function mover(desde, hasta, categoria) {
    if (!desde || !hasta || !categoria) return;
    if (desde === hasta) {
      mostrarAviso('Ese ya es el estante de origen.');
      return;
    }

    const resultado = alMover({ desde, hasta, categoria });
    if (resultado && resultado.ok === false) {
      mostrarAviso(resultado.mensaje ?? 'No se pudo mover la categoría.');
      return;
    }

    mostrarAviso('');
    limpiarSeleccion();
  }

  function leerArrastre(evento) {
    const tipos = ['application/json', 'text/plain'];
    for (const tipo of tipos) {
      const texto = evento.dataTransfer.getData(tipo);
      if (!texto) continue;
      try {
        return JSON.parse(texto);
      } catch {
        // Sigue con el otro formato.
      }
    }
    return null;
  }

  function crearFila(estante) {
    const categorias = distribucion.estantes[estante.id] ?? [];
    const fila = document.createElement('div');
    fila.className = 'editor-fila';
    if (categorias.length === 0) fila.classList.add('libre');
    fila.dataset.estante = estante.id;

    const cabecera = document.createElement('div');
    cabecera.className = 'editor-fila-cabecera';

    const id = document.createElement('span');
    id.className = 'editor-estante';
    id.textContent = estante.id;

    const estado = document.createElement('span');
    estado.className = 'editor-estado';
    estado.textContent =
      categorias.length === 0
        ? 'libre'
        : `${categorias.length} ${categorias.length === 1 ? 'categoría' : 'categorías'}`;

    cabecera.append(id, estado);

    const chips = document.createElement('div');
    chips.className = 'editor-chips';

    for (const categoria of categorias) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.draggable = true;
      chip.dataset.categoria = categoria;
      chip.dataset.desde = estante.id;
      chip.style.setProperty('--chip-color', colorCategoriaCss(categoria));
      chip.style.setProperty('--chip-texto', textoParaCategoria(categoria));
      chip.textContent = nombreCategoria(categoria);
      chip.title = `Mover ${nombreCategoria(categoria)} a otro estante`;

      chip.addEventListener('dragstart', (evento) => {
        const datos = JSON.stringify({ categoria, desde: estante.id });
        evento.dataTransfer.setData('application/json', datos);
        evento.dataTransfer.setData('text/plain', datos);
        evento.dataTransfer.effectAllowed = 'move';
        chip.classList.add('arrastrando');
        seleccion = { categoria, desde: estante.id };
        marcarSeleccion();
      });

      chip.addEventListener('dragend', () => {
        chip.classList.remove('arrastrando');
        for (const f of lista.querySelectorAll('.editor-fila')) {
          f.classList.remove('drop-activo', 'drop-invalido');
        }
      });

      chip.addEventListener('click', (evento) => {
        evento.stopPropagation();
        if (
          seleccion !== null &&
          seleccion.categoria === categoria &&
          seleccion.desde === estante.id
        ) {
          limpiarSeleccion();
          return;
        }
        seleccion = { categoria, desde: estante.id };
        mostrarAviso('');
        marcarSeleccion();
      });

      chips.appendChild(chip);
    }

    if (categorias.length === 0) {
      const vacio = document.createElement('span');
      vacio.className = 'editor-vacio';
      vacio.textContent = 'Sin categorías';
      chips.appendChild(vacio);
    }

    fila.append(cabecera, chips);

    fila.addEventListener('dragover', (evento) => {
      evento.preventDefault();
      evento.dataTransfer.dropEffect = 'move';
      fila.classList.add('drop-activo');
    });

    fila.addEventListener('dragleave', (evento) => {
      if (!fila.contains(evento.relatedTarget)) {
        fila.classList.remove('drop-activo');
      }
    });

    fila.addEventListener('drop', (evento) => {
      evento.preventDefault();
      fila.classList.remove('drop-activo');
      const datos = leerArrastre(evento);
      if (!datos) {
        mostrarAviso('No se pudo leer la categoría arrastrada.');
        return;
      }
      mover(datos.desde, estante.id, datos.categoria);
    });

    fila.addEventListener('click', () => {
      if (seleccion === null) return;
      mover(seleccion.desde, estante.id, seleccion.categoria);
    });

    return fila;
  }

  function render() {
    if (!distribucion) return;
    lista.replaceChildren();
    for (const estante of plano.estantes) {
      lista.appendChild(crearFila(estante));
    }
    marcarSeleccion();
  }

  botonCerrar.addEventListener('click', () => {
    editor.classList.remove('abierto');
    abierto = false;
    limpiarSeleccion();
    mostrarAviso('');
    if (typeof alCerrar === 'function') alCerrar();
  });

  botonDeshacer.addEventListener('click', () => {
    const resultado = alDeshacer();
    if (resultado && resultado.ok === false) {
      mostrarAviso(resultado.mensaje ?? 'No hay cambios para deshacer.');
    } else {
      mostrarAviso('');
      limpiarSeleccion();
    }
  });

  botonRestablecer.addEventListener('click', () => {
    const resultado = alRestablecer();
    if (resultado && resultado.ok === false) {
      mostrarAviso(resultado.mensaje ?? 'No se pudo volver al AS-IS.');
    } else {
      mostrarAviso('');
      limpiarSeleccion();
    }
  });

  botonGuardar.addEventListener('click', () => {
    alGuardar();
    mostrarAviso('Propuesta guardada como archivo JSON.');
  });

  document.body.appendChild(editor);

  const arrastre = hacerArrastrable(editor, {
    handle: editor.querySelector('.editor-cabecera'),
    clave: 'pulperia.editor.pos',
  });

  return {
    abrir(nuevaDistribucion) {
      distribucion = nuevaDistribucion;
      abierto = true;
      editor.classList.add('abierto');
      mostrarAviso('');
      render();
      arrastre.aplicarGuardada();
    },

    actualizar(nuevaDistribucion) {
      distribucion = nuevaDistribucion;
      if (abierto) render();
    },

    cerrar() {
      abierto = false;
      editor.classList.remove('abierto');
      limpiarSeleccion();
    },

    estaAbierto() {
      return abierto;
    },

    mostrarAviso,
  };
}
