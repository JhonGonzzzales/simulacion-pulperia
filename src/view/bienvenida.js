// Pantalla de bienvenida y guía rápida.
//
// El objetivo es que alguien que abre la aplicación por primera vez entienda,
// sin leer el informe, tres cosas: cuál es el problema, con qué criterio se
// mide y qué propone la solución. La guía se puede volver a abrir desde el
// botón "Guía" del panel.

import logoUrl from '../../img/logo.png';

const CLAVE_VISTA = 'pulperia.bienvenida.vista';

export function crearBienvenida({ alElegirEscenario = () => {} } = {}) {
  const capa = document.createElement('div');
  capa.className = 'bienvenida';
  capa.innerHTML = `
    <div class="bienvenida-tarjeta" role="dialog" aria-modal="true"
         aria-labelledby="bienvenida-titulo">
      <button type="button" class="bienvenida-cerrar" title="Cerrar la guía">×</button>

      <div class="bienvenida-marca">
        <img src="${logoUrl}" alt="Pulpería FDTEULP" class="bienvenida-logo" />
        <div>
          <div class="bienvenida-eyebrow">Pulpería FDTEULP · Modelado y Simulación</div>
          <h2 id="bienvenida-titulo">¿Qué hace este simulador?</h2>
          <p class="bienvenida-intro">
            Compara la distribución actual del local con dos propuestas para
            reducir la distancia y el tiempo que camina un cliente por compra.
          </p>
        </div>
      </div>

      <div class="bienvenida-pasos">
        <article class="bienvenida-paso problema">
          <span class="bienvenida-numero">1</span>
          <h3>El problema</h3>
          <p>
            Las categorías que más se venden no siempre están cerca de la
            entrada o de la caja. Abarrotes, por ejemplo, está repartido hacia
            el fondo del local.
          </p>
        </article>
        <article class="bienvenida-paso criterio">
          <span class="bienvenida-numero">2</span>
          <h3>El criterio</h3>
          <p>
            El cliente camina <strong>solo por los pasillos</strong> y va al
            estante más cercano que tenga lo que le falta. La distancia se mide
            con el camino más corto del grafo, no en línea recta.
          </p>
        </article>
        <article class="bienvenida-paso solucion">
          <span class="bienvenida-numero">3</span>
          <h3>La solución</h3>
          <p>
            Mover las categorías de mayor rotación cerca de la entrada reduce
            el recorrido. La propuesta <strong>TO-BE A</strong> lo hace sin
            comprar muebles nuevos: solo cambia qué hay en cada estante.
          </p>
        </article>
      </div>

      <div class="bienvenida-como">
        <h3>Cómo leer la simulación</h3>
        <ol>
          <li>Elige un escenario: <strong>AS-IS</strong> es el local actual; <strong>TO-BE A</strong> y <strong>B</strong> son propuestas.</li>
          <li>Elige una <strong>réplica</strong> (un día simulado) y una <strong>compra</strong> en la línea de tiempo.</li>
          <li>Pulsa <strong>Reproducir</strong>. La línea amarilla es el recorrido y el panel muestra por qué estantes pasó.</li>
        </ol>
        <p class="bienvenida-nota">
          Los números del panel son promedios de 30 réplicas × 45 compras.
          La velocidad de la animación no cambia el modelo.
        </p>
      </div>

      <div class="bienvenida-acciones">
        <button type="button" class="bienvenida-boton secundario" data-accion="asis">
          Ver el local actual
        </button>
        <button type="button" class="bienvenida-boton primario" data-accion="toba">
          Ver la propuesta TO-BE A
        </button>
        <button type="button" class="bienvenida-boton texto" data-accion="cerrar">
          Solo explorar
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(capa);

  function cerrar() {
    capa.classList.remove('visible');
    try {
      localStorage.setItem(CLAVE_VISTA, '1');
    } catch {
      // Si el navegador bloquea localStorage, la guía simplemente vuelve a salir.
    }
  }

  function abrir({ forzar = true } = {}) {
    if (!forzar) {
      try {
        if (localStorage.getItem(CLAVE_VISTA) === '1') return;
      } catch {
        // Sin localStorage se muestra igual.
      }
    }
    capa.classList.add('visible');
  }

  capa.querySelector('.bienvenida-cerrar').addEventListener('click', cerrar);

  capa.addEventListener('click', (evento) => {
    if (evento.target === capa) cerrar();
  });

  for (const boton of capa.querySelectorAll('[data-accion]')) {
    boton.addEventListener('click', () => {
      const accion = boton.dataset.accion;
      cerrar();
      if (accion === 'asis' || accion === 'toba') {
        alElegirEscenario(accion);
      }
    });
  }

  window.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && capa.classList.contains('visible')) {
      cerrar();
    }
  });

  return { abrir, cerrar };
}
