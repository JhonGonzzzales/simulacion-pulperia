// Panel de informacion en pantalla (HTML encima del dibujo 3D).
// Muestra los botones de escenario, las metricas de las replicas y la compra
// que se esta animando en ese momento. Se puede arrastrar y minimizar.
//
// La simulacion arranca en pausa: el usuario elige una compra con la linea de
// tiempo, la reproduce, la avanza o la retrocede. Asi puede mirar los datos sin
// que la animacion salte sola a la siguiente compra.

import { hacerArrastrable } from './ventana.js';
import { colorCategoriaCss } from './colores.js';
import { nombreCategoria } from './nombres.js';
import logoUrl from '../../img/logo.png';

const formatearNumero = (valor, decimales = 2) =>
  valor.toFixed(decimales).replace('.', ',');

function formatearDuracion(segundos) {
  const total = Math.max(0, Math.round(segundos));
  if (total < 60) return `${total} s`;
  const minutos = Math.floor(total / 60);
  const resto = total % 60;
  return `${minutos} min ${resto} s`;
}

export function crearPanel(
  escenarios,
  alElegirEscenario,
  alEditar,
  controles = {}
) {
  const {
    alReproducir = () => {},
    alPausar = () => {},
    alAnterior = () => {},
    alSiguiente = () => {},
    alElegirCompra = () => {},
    alElegirReplica = () => {},
    alCambiarVelocidad = () => {},
    alAbrirGuia = () => {},
    alElegirEjemplo = () => {},
    alVerEjemplo = () => {},
    alCambiarModo = () => {},
    alEditarLista = () => {},
  } = controles;

  const panel = document.createElement('div');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="panel-cabecera">
      <div class="panel-marca">
        <img src="${logoUrl}" alt="Pulpería FDTEULP" class="panel-logo" />
        <div>
          <h1>Pulpería FDTEULP</h1>
          <span class="panel-subtitulo">Simulación de recorridos</span>
        </div>
      </div>
      <div class="panel-acciones">
        <button type="button" class="panel-modo" title="Cambiar entre modo simple y técnico">Modo simple</button>
        <button type="button" class="panel-guia" title="Abrir la guía: problema, criterio y solución">Guía</button>
        <button type="button" class="panel-minimizar" title="Minimizar">−</button>
        <button type="button" class="panel-cerrar" title="Cerrar">×</button>
      </div>
    </div>
    <div class="panel-cuerpo">
      <div class="botones"></div>
      <div class="comparador">
        <div class="comparador-cabecera">
          <span>La misma compra en dos distribuciones</span>
        </div>
        <label class="comparador-elegir">
          <span>Canasta de ejemplo</span>
          <select class="selector-ejemplo" aria-label="Elegir canasta de ejemplo"></select>
        </label>
        <div class="comparador-canasta"></div>
        <div class="comparador-filas"></div>
        <div class="comparador-ahorro"></div>
        <div class="comparador-acciones">
          <button type="button" data-accion="ver-asis">Ver en AS-IS</button>
          <button type="button" data-accion="ver-tobb" class="principal">Ver en TO-BE B</button>
        </div>
        <p class="comparador-nota">
          Misma canasta y mismas reglas de recorrido. Solo cambia dónde está
          cada categoría.
        </p>
      </div>
      <div class="explicacion"></div>
      <div class="reproductor">
        <div class="reproductor-cabecera">
          <span class="estado-reproductor">Pausado</span>
          <span class="indice-compra">Compra 1 / 1</span>
        </div>
        <div class="fila replica">
          <span>Réplica (día)</span>
          <select class="selector-replica" aria-label="Elegir réplica o día simulado"></select>
        </div>
        <div class="replica-resumen"></div>
        <div class="controles">
          <button type="button" data-accion="anterior" title="Compra anterior">⏮</button>
          <button type="button" data-accion="reproducir" class="principal" title="Reproducir">▶</button>
          <button type="button" data-accion="siguiente" title="Compra siguiente">⏭</button>
        </div>
        <input type="range" class="linea-tiempo" min="1" max="1" value="1" step="1"
               aria-label="Elegir compra" />
        <div class="ayuda-teclado">Espacio: pausa · ← →: compra</div>
        <div class="fila velocidad">
          <span>Velocidad</span>
          <select class="selector-velocidad" aria-label="Velocidad de la animación">
            <option value="1">1×</option>
            <option value="2" selected>2×</option>
            <option value="4">4×</option>
            <option value="8">8×</option>
          </select>
        </div>
      </div>
      <div class="metricas"></div>
      <div class="compra"></div>
      <details class="leyenda">
        <summary>Cómo leer el plano</summary>
        <ul class="leyenda-simbolos">
          <li><span class="muestra recorrido"></span> Línea amarilla: recorrido del cliente.</li>
          <li><span class="muestra nodo"></span> Pin gris: nodo de pasillo.</li>
          <li><span class="muestra pago"></span> Verde: nodo de pago.</li>
          <li><span class="muestra estante"></span> Color del estante: categoría.</li>
          <li><span class="muestra libre"></span> Gris: estante libre.</li>
        </ul>
        <div class="leyenda-categorias"></div>
      </details>
      <div class="edicion-acciones">
        <button type="button" class="boton-editar">Editar en el plano 3D</button>
        <button type="button" class="boton-lista" title="Abrir el editor en lista">Lista</button>
      </div>
    </div>
  `;

  let comprasPorReplica = 45;
  const contenedorBotones = panel.querySelector('.botones');
  const cajaMetricas = panel.querySelector('.metricas');
  const cajaCompra = panel.querySelector('.compra');
  const botonEditar = panel.querySelector('.boton-editar');
  const botonLista = panel.querySelector('.boton-lista');
  const botonMinimizar = panel.querySelector('.panel-minimizar');
  const botonCerrar = panel.querySelector('.panel-cerrar');
  const cabecera = panel.querySelector('.panel-cabecera');
  const botonModo = panel.querySelector('.panel-modo');
  const selectorEjemplo = panel.querySelector('.selector-ejemplo');
  const cajaComparadorCanasta = panel.querySelector('.comparador-canasta');
  const cajaComparadorFilas = panel.querySelector('.comparador-filas');
  const cajaComparadorAhorro = panel.querySelector('.comparador-ahorro');
  const botonVerAsis = panel.querySelector('[data-accion="ver-asis"]');
  const botonVerTobb = panel.querySelector('[data-accion="ver-tobb"]');

  const estadoReproductor = panel.querySelector('.estado-reproductor');
  const indiceCompra = panel.querySelector('.indice-compra');
  const botonAnterior = panel.querySelector('[data-accion="anterior"]');
  const botonReproducir = panel.querySelector('[data-accion="reproducir"]');
  const botonSiguiente = panel.querySelector('[data-accion="siguiente"]');
  const lineaTiempo = panel.querySelector('.linea-tiempo');
  const selectorVelocidad = panel.querySelector('.selector-velocidad');
  const selectorReplica = panel.querySelector('.selector-replica');
  const cajaResumenReplica = panel.querySelector('.replica-resumen');
  const cajaExplicacion = panel.querySelector('.explicacion');
  const cajaLeyendaCategorias = panel.querySelector('.leyenda-categorias');
  const botonGuia = panel.querySelector('.panel-guia');

  const reabrir = document.createElement('button');
  reabrir.type = 'button';
  reabrir.className = 'panel-reabrir';
  reabrir.textContent = 'Panel';
  reabrir.title = 'Mostrar el panel de métricas';

  // Un boton por escenario.
  const botones = new Map();
  for (const escenario of escenarios) {
    const boton = document.createElement('button');
    boton.textContent = escenario.nombre;
    boton.addEventListener('click', () => alElegirEscenario(escenario.id));
    contenedorBotones.appendChild(boton);
    botones.set(escenario.id, boton);
  }

  botonEditar.addEventListener('click', () => alEditar());
  botonLista.addEventListener('click', () => alEditarLista());
  botonGuia.addEventListener('click', () => alAbrirGuia());

  // Modo simple por defecto: menos numeros y una comparacion concreta. El modo
  // tecnico conserva todas las metricas y la linea de tiempo completa.
  let modo = 'simple';
  try {
    if (localStorage.getItem('pulperia.modo') === 'tecnico') modo = 'tecnico';
  } catch {
    // Sin localStorage se usa el modo simple.
  }

  function aplicarModo(nuevo, { avisar = false } = {}) {
    modo = nuevo === 'tecnico' ? 'tecnico' : 'simple';
    panel.classList.toggle('modo-simple', modo === 'simple');
    panel.classList.toggle('modo-tecnico', modo === 'tecnico');
    botonModo.textContent = modo === 'simple' ? 'Modo simple' : 'Modo técnico';
    botonModo.title =
      modo === 'simple'
        ? 'Estás en modo simple. Pulsa para ver todas las métricas.'
        : 'Estás en modo técnico. Pulsa para volver al modo simple.';
    try {
      localStorage.setItem('pulperia.modo', modo);
    } catch {
      // Sin localStorage el modo se mantiene solo en esta sesion.
    }
    if (avisar) alCambiarModo(modo);
  }

  aplicarModo(modo);
  botonModo.addEventListener('click', () => {
    aplicarModo(modo === 'simple' ? 'tecnico' : 'simple', { avisar: true });
  });

  selectorEjemplo.addEventListener('change', () => {
    alElegirEjemplo(Number(selectorEjemplo.value));
  });

  botonVerAsis.addEventListener('click', () => alVerEjemplo('asis'));
  botonVerTobb.addEventListener('click', () => alVerEjemplo('tobb'));

  botonAnterior.addEventListener('click', () => alAnterior());
  botonSiguiente.addEventListener('click', () => alSiguiente());
  botonReproducir.addEventListener('click', () => {
    if (estadoReproductor.dataset.reproduciendo === 'si') {
      alPausar();
    } else {
      alReproducir();
    }
  });

  lineaTiempo.addEventListener('input', () => {
    alElegirCompra(Number(lineaTiempo.value) - 1);
  });

  selectorVelocidad.addEventListener('change', () => {
    alCambiarVelocidad(Number(selectorVelocidad.value));
  });

  selectorReplica.addEventListener('change', () => {
    alElegirReplica(Number(selectorReplica.value));
  });

  botonMinimizar.addEventListener('click', () => {
    const minimizado = panel.classList.toggle('minimizado');
    botonMinimizar.textContent = minimizado ? '+' : '−';
    botonMinimizar.title = minimizado ? 'Restaurar' : 'Minimizar';
  });

  botonCerrar.addEventListener('click', () => {
    panel.style.display = 'none';
    reabrir.classList.add('visible');
  });

  reabrir.addEventListener('click', () => {
    panel.style.display = '';
    reabrir.classList.remove('visible');
  });

  document.body.appendChild(panel);
  document.body.appendChild(reabrir);

  const arrastre = hacerArrastrable(panel, {
    handle: cabecera,
    clave: 'pulperia.panel.pos',
  });
  arrastre.aplicarGuardada();

  return {
    marcarActivo(id) {
      for (const [clave, boton] of botones) {
        boton.classList.toggle('activo', id !== null && clave === id);
      }
    },

    marcarEditorActivo(activo) {
      botonEditar.classList.toggle('activo', activo);
      botonEditar.textContent = activo ? 'Salir del modo edición' : 'Editar en el plano 3D';
    },

    marcarListaActiva(activo) {
      botonLista.classList.toggle('activo', activo);
    },

    obtenerModo() {
      return modo;
    },

    marcarModo(nuevo) {
      aplicarModo(nuevo, { avisar: false });
    },

    // Comparacion de la MISMA canasta en AS-IS y TO-BE B. No depende del
    // escenario que se este mostrando: es una referencia fija para entender el
    // efecto de la ubicacion sin cambiar de compra.
    mostrarComparacion({ ejemplos = [], seleccionado = 0 } = {}) {
      if (ejemplos.length === 0) {
        cajaComparadorCanasta.textContent = '';
        cajaComparadorFilas.innerHTML = '';
        cajaComparadorAhorro.innerHTML = '';
        return;
      }

      const indice = Math.min(Math.max(0, seleccionado), ejemplos.length - 1);
      if (selectorEjemplo.options.length !== ejemplos.length) {
        selectorEjemplo.innerHTML = ejemplos
          .map(
            (ejemplo, i) =>
              `<option value="${i}">${ejemplo.nombre}</option>`
          )
          .join('');
      }
      selectorEjemplo.value = String(indice);

      const ejemplo = ejemplos[indice];
      const asis = ejemplo.asis;
      const tobb = ejemplo.tobb;
      const ahorroDistancia = asis.distanciaTotal - tobb.distanciaTotal;
      const ahorroTiempo = asis.tiempo - tobb.tiempo;

      cajaComparadorCanasta.innerHTML = ejemplo.categorias
        .map((categoria) => nombreCategoria(categoria))
        .join(' + ');

      cajaComparadorFilas.innerHTML = `
        <div class="comparador-fila">
          <span class="comparador-etiqueta">AS-IS</span>
          <span>${formatearNumero(asis.distanciaTotal)} m</span>
          <span>${formatearNumero(asis.tiempo)} s</span>
        </div>
        <div class="comparador-fila tobe">
          <span class="comparador-etiqueta">TO-BE B</span>
          <span>${formatearNumero(tobb.distanciaTotal)} m</span>
          <span>${formatearNumero(tobb.tiempo)} s</span>
        </div>
      `;

      cajaComparadorAhorro.innerHTML =
        ahorroDistancia >= 0
          ? `<strong>Ahorra ${formatearNumero(ahorroDistancia)} m y ${formatearNumero(ahorroTiempo)} s</strong> en esta compra.`
          : `<strong>Aumenta ${formatearNumero(Math.abs(ahorroDistancia))} m y ${formatearNumero(Math.abs(ahorroTiempo))} s</strong> en esta compra.`;
    },

    // Aviso corto para errores de la interfaz (por ejemplo, un ejemplo que no
    // se pudo calcular). No es una metrica ni cambia el modelo.
    mostrarAviso(texto) {
      let aviso = panel.querySelector('.panel-aviso');
      if (!aviso) {
        aviso = document.createElement('div');
        aviso.className = 'panel-aviso';
        panel.querySelector('.panel-cuerpo').prepend(aviso);
      }
      aviso.textContent = texto ?? '';
      aviso.classList.toggle('visible', Boolean(texto));
    },

    // En un recorrido de ejemplo no hay compras de replica: se ocultan la
    // linea de tiempo y el selector de dia para no confundir.
    marcarDemo(activo) {
      panel.classList.toggle('demo', Boolean(activo));
      lineaTiempo.disabled = Boolean(activo);
      selectorReplica.disabled = Boolean(activo);
      if (activo) {
        estadoReproductor.textContent =
          estadoReproductor.dataset.reproduciendo === 'si'
            ? 'Reproduciendo ejemplo'
            : 'Recorrido de ejemplo';
        indiceCompra.textContent = 'Una sola compra';
      }
    },

    // Carga el selector de replicas. La semilla de cada una es la misma que usa
    // el modelo, para que el dia elegido se pueda repetir.
    configurarReplicas(total, semillaBase = 1) {
      const opciones = [];
      for (let i = 0; i < total; i++) {
        opciones.push(
          `<option value="${i}">Réplica ${i + 1} · semilla ${semillaBase + i}</option>`
        );
      }
      selectorReplica.innerHTML = opciones.join('');
      selectorReplica.disabled = total <= 1;
    },

    // Prepara la linea de tiempo con el numero de compras de cada replica.
    configurarCompras(total) {
      comprasPorReplica = total;
      lineaTiempo.max = String(Math.max(1, total));
      lineaTiempo.value = '1';
      indiceCompra.textContent = `Compra 1 / ${total}`;
    },

    // Estado del reproductor: pausa, reproduccion o compra terminada.
    actualizarReproductor({
      indice,
      total,
      reproduciendo,
      terminada,
      replica,
      totalReplicas,
      semilla,
    }) {
      const numero = Math.min(total, Math.max(1, indice + 1));
      indiceCompra.textContent = `Compra ${numero} / ${total}`;
      lineaTiempo.max = String(Math.max(1, total));
      if (document.activeElement !== lineaTiempo) {
        lineaTiempo.value = String(numero);
      }

      if (Number.isInteger(replica)) {
        selectorReplica.value = String(replica);
        selectorReplica.title =
          semilla === undefined
            ? `Réplica ${replica + 1} de ${totalReplicas}`
            : `Réplica ${replica + 1} de ${totalReplicas} (semilla ${semilla})`;
      }

      estadoReproductor.dataset.reproduciendo = reproduciendo ? 'si' : 'no';
      estadoReproductor.classList.toggle('reproduciendo', reproduciendo);
      estadoReproductor.textContent = terminada
        ? 'Compra terminada'
        : reproduciendo
          ? 'Reproduciendo'
          : 'Pausado';

      botonReproducir.textContent = reproduciendo ? '⏸' : '▶';
      botonReproducir.title = reproduciendo ? 'Pausar' : 'Reproducir';
      botonReproducir.classList.toggle('activo', reproduciendo);
    },

    // Explicacion corta del escenario: que se esta viendo y por que importa.
    mostrarExplicacion({ titulo, texto, criterio }) {
      cajaExplicacion.innerHTML = `
        <div class="explicacion-titulo">${titulo}</div>
        <p>${texto}</p>
        ${criterio ? `<div class="explicacion-criterio"><strong>Criterio:</strong> ${criterio}</div>` : ''}
      `;
    },

    // Colores de las categorias, para que el 3D se pueda leer sin adivinar.
    mostrarLeyenda(categorias) {
      const chips = [...categorias]
        .sort((a, b) => nombreCategoria(a).localeCompare(nombreCategoria(b), 'es'))
        .map(
          (categoria) =>
            `<span class="leyenda-chip" style="background:${colorCategoriaCss(categoria)}">${nombreCategoria(categoria)}</span>`
        )
        .join('');
      cajaLeyendaCategorias.innerHTML = `
        <div class="leyenda-titulo">Colores de categorías</div>
        <div class="leyenda-chips">${chips}</div>
      `;
    },

    // Promedios del dia elegido, para compararlos con el promedio general.
    mostrarResumenReplica({ distanciaPromedio, tiempoPromedio, compras }) {
      cajaResumenReplica.innerHTML = `
        <span>Día: ${formatearNumero(distanciaPromedio)} m · ${formatearNumero(tiempoPromedio)} s</span>
        <span>${compras} compras</span>
      `;
    },

    // Metricas del escenario: promedios de las replicas.
    // base es el resumen AS-IS contra el que se mide el ahorro.
    mostrarMetricas(resumen, nombreEscenario, mejoraPorcentaje, base = null) {
      const mejora =
        mejoraPorcentaje === null ? '—' : `${formatearNumero(mejoraPorcentaje, 1)}%`;
      const distanciaBase = base?.distanciaPromedio ?? resumen.distanciaPromedio;
      const proporcion = Math.max(
        2,
        Math.min(100, (resumen.distanciaPromedio / distanciaBase) * 100)
      );
      const ahorroDistancia = base
        ? base.distanciaPromedio - resumen.distanciaPromedio
        : 0;
      const ahorroTiempo = base
        ? base.tiempoPromedio - resumen.tiempoPromedio
        : 0;
      const esBase = !base || Math.abs(ahorroDistancia) < 0.005;
      const verbo = ahorroDistancia >= 0 ? 'Ahorra' : 'Aumenta';

      const impacto = esBase
        ? '<strong>Punto de partida.</strong> Este es el local actual: la base contra la que se comparan las propuestas.'
        : `<strong>${verbo} ${formatearNumero(Math.abs(ahorroDistancia))} m y ${formatearNumero(Math.abs(ahorroTiempo))} s por compra.</strong> En una réplica de ${comprasPorReplica} compras son ${formatearNumero(Math.abs(ahorroDistancia) * comprasPorReplica, 1)} m y ${formatearDuracion(Math.abs(ahorroTiempo) * comprasPorReplica)}.`;

      cajaMetricas.innerHTML = `
        <div class="impacto ${esBase ? 'base' : 'mejora'}">
          <div class="impacto-cabecera">
            <span>${esBase ? 'AS-IS · base de comparación' : 'Ahorro frente al AS-IS'}</span>
            <span>${mejora}</span>
          </div>
          <div class="barra"><span style="width:${proporcion}%"></span></div>
          <p>${impacto}</p>
        </div>
        <div class="fila"><span>Escenario</span><span class="valor">${nombreEscenario}</span></div>
        <div class="fila"><span>Distancia promedio</span><span class="valor">${formatearNumero(resumen.distanciaPromedio)} m</span></div>
        <div class="fila"><span>Desv. estándar</span><span class="valor">${formatearNumero(resumen.distanciaDesviacion)} m</span></div>
        <div class="fila"><span>Compra / salida</span><span class="valor">${formatearNumero(resumen.compraPromedio)} / ${formatearNumero(resumen.salidaPromedio)} m</span></div>
        <div class="fila"><span>Tiempo promedio</span><span class="valor">${formatearNumero(resumen.tiempoPromedio)} s</span></div>
        <div class="fila"><span>Desv. estándar</span><span class="valor">${formatearNumero(resumen.tiempoDesviacion)} s</span></div>
        <div class="fila"><span>Mejora vs AS-IS</span><span class="valor">${mejora}</span></div>
        <div class="nota">${resumen.totalCompras} compras simuladas · 30 réplicas × ${comprasPorReplica} compras</div>
      `;
    },

    // Datos de la compra elegida y recorrido parada por parada.
    mostrarCompra({
      numero,
      total,
      nombres,
      distancia,
      compra,
      salida,
      pago,
      tiempo,
      paradas,
      categorias,
      recorrido,
      replica,
      totalReplicas,
      semilla,
      ejemplo = false,
    }) {
      const tramos = (recorrido ?? [])
        .map(
          (paso) => `
            <span class="nodo-ruta">
              ${paso.estante}
              <small>${paso.categorias.join(', ')}</small>
            </span>
            <span class="flecha">→</span>`
        )
        .join('');

      const dia =
        Number.isInteger(replica) && totalReplicas
          ? ` · réplica ${replica + 1}/${totalReplicas} (semilla ${semilla})`
          : '';

      cajaCompra.innerHTML = `
        <div class="titulo-compra">${ejemplo ? 'Recorrido de ejemplo' : `Compra ${numero} de ${total}${dia}`}</div>
        <div class="canasta">${nombres.join(', ')}</div>
        <div class="ruta">
          <span class="nodo-ruta">ENT<small>entrada</small></span>
          <span class="flecha">→</span>
          ${tramos}
          <span class="nodo-ruta pago">${pago}<small>pago</small></span>
        </div>
        <div class="fila"><span>Estantes visitados</span><span class="valor">${paradas}</span></div>
        <div class="fila"><span>Categorías cubiertas</span><span class="valor">${categorias}</span></div>
        <div class="fila"><span>Compra</span><span class="valor">${formatearNumero(compra)} m</span></div>
        <div class="fila"><span>Salida</span><span class="valor">${formatearNumero(salida)} m</span></div>
        <div class="fila"><span>Total</span><span class="valor">${formatearNumero(distancia)} m</span></div>
        <div class="fila"><span>Tiempo</span><span class="valor">${formatearNumero(tiempo)} s</span></div>
        <div class="fila"><span>Paga en</span><span class="valor">${pago}</span></div>
      `;
    },
  };
}
