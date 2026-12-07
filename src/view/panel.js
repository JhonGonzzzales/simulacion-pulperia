// Panel de informacion en pantalla (HTML encima del dibujo 3D).
// Muestra los botones de escenario, las metricas de las replicas y la compra
// que se esta animando en ese momento. Se puede arrastrar y minimizar.

import { hacerArrastrable } from './ventana.js';

export function crearPanel(escenarios, alElegirEscenario, alEditar) {
  const panel = document.createElement('div');
  panel.className = 'panel';
  panel.innerHTML = `
    <div class="panel-cabecera">
      <h1>Simulación de recorridos</h1>
      <div class="panel-acciones">
        <button type="button" class="panel-minimizar" title="Minimizar">−</button>
        <button type="button" class="panel-cerrar" title="Cerrar">×</button>
      </div>
    </div>
    <div class="panel-cuerpo">
      <div class="botones"></div>
      <button type="button" class="boton-editar">Editar distribución</button>
      <div class="metricas"></div>
      <div class="compra"></div>
    </div>
  `;

  const contenedorBotones = panel.querySelector('.botones');
  const cajaMetricas = panel.querySelector('.metricas');
  const cajaCompra = panel.querySelector('.compra');
  const botonEditar = panel.querySelector('.boton-editar');
  const botonMinimizar = panel.querySelector('.panel-minimizar');
  const botonCerrar = panel.querySelector('.panel-cerrar');
  const cabecera = panel.querySelector('.panel-cabecera');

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

    // Metricas del escenario: promedios de las replicas.
    // mejoraPorcentaje es null para el AS-IS (es la base de comparacion).
    mostrarMetricas(resumen, nombreEscenario, mejoraPorcentaje) {
      const mejora =
        mejoraPorcentaje === null ? '—' : `${mejoraPorcentaje.toFixed(1)}%`;

      cajaMetricas.innerHTML = `
        <div class="fila"><span>Escenario</span><span class="valor">${nombreEscenario}</span></div>
        <div class="fila"><span>Distancia promedio</span><span class="valor">${resumen.distanciaPromedio.toFixed(2)} m</span></div>
        <div class="fila"><span>Desv. estándar</span><span class="valor">${resumen.distanciaDesviacion.toFixed(2)} m</span></div>
        <div class="fila"><span>Compra / salida</span><span class="valor">${resumen.compraPromedio.toFixed(2)} / ${resumen.salidaPromedio.toFixed(2)} m</span></div>
        <div class="fila"><span>Tiempo promedio</span><span class="valor">${resumen.tiempoPromedio.toFixed(2)} s</span></div>
        <div class="fila"><span>Desv. estándar</span><span class="valor">${resumen.tiempoDesviacion.toFixed(2)} s</span></div>
        <div class="fila"><span>Mejora vs AS-IS</span><span class="valor">${mejora}</span></div>
        <div class="nota">${resumen.totalCompras} compras simuladas</div>
      `;
    },

    // Datos de la compra que se esta animando.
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
    }) {
      cajaCompra.innerHTML = `
        <div class="titulo-compra">Compra ${numero} de ${total}</div>
        <div class="canasta">${nombres.join(', ')}</div>
        <div class="fila"><span>Estantes visitados</span><span class="valor">${paradas}</span></div>
        <div class="fila"><span>Categorías cubiertas</span><span class="valor">${categorias}</span></div>
        <div class="fila"><span>Compra</span><span class="valor">${compra.toFixed(2)} m</span></div>
        <div class="fila"><span>Salida</span><span class="valor">${salida.toFixed(2)} m</span></div>
        <div class="fila"><span>Total</span><span class="valor">${distancia.toFixed(2)} m</span></div>
        <div class="fila"><span>Tiempo</span><span class="valor">${tiempo.toFixed(2)} s</span></div>
        <div class="fila"><span>Paga en</span><span class="valor">${pago}</span></div>
      `;
    },
  };
}
