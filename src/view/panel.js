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
  } = controles;

  const panel = document.createElement('div');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="panel-cabecera">
      <div class="panel-marca">
        <img src="${logoUrl}" alt="Pulpería FDTEULP" class="panel-logo" />
        <div>
          <h1>Simulación de recorridos</h1>
          <span class="panel-subtitulo">Pulpería FDTEULP</span>
        </div>
      </div>
      <div class="panel-acciones">
        <button type="button" class="panel-guia" title="Abrir la guía: problema, criterio y solución">Guía</button>
        <button type="button" class="panel-minimizar" title="Minimizar">−</button>
        <button type="button" class="panel-cerrar" title="Cerrar">×</button>
      </div>
    </div>
    <div class="panel-cuerpo">
      <div class="botones"></div>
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
      <button type="button" class="boton-editar">Editar distribución</button>
    </div>
  `;

  const contenedorBotones = panel.querySelector('.botones');
  const cajaMetricas = panel.querySelector('.metricas');
  const cajaCompra = panel.querySelector('.compra');
  const botonEditar = panel.querySelector('.boton-editar');
  const botonMinimizar = panel.querySelector('.panel-minimizar');
  const botonCerrar = panel.querySelector('.panel-cerrar');
  const cabecera = panel.querySelector('.panel-cabecera');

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
  botonGuia.addEventListener('click', () => alAbrirGuia());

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
      botonEditar.textContent = activo ? 'Cerrar editor' : 'Editar distribución';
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
        : `<strong>${verbo} ${formatearNumero(Math.abs(ahorroDistancia))} m y ${formatearNumero(Math.abs(ahorroTiempo))} s por compra.</strong> En una réplica de 45 compras son ${formatearNumero(Math.abs(ahorroDistancia) * 45, 1)} m y ${formatearDuracion(Math.abs(ahorroTiempo) * 45)}.`;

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
        <div class="nota">${resumen.totalCompras} compras simuladas · 30 réplicas × 45 compras</div>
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
        <div class="titulo-compra">Compra ${numero} de ${total}${dia}</div>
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
