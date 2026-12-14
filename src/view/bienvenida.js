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
            Abre en <strong>modo simple</strong>: muestra una compra de ejemplo
            y la compara en el local actual y en la propuesta TO-BE B, la que
            mejor promedio obtiene con las ventas reales. Si quieres ver todas
            las métricas, cambia a modo técnico.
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
            Agrupar las categorías que se compran juntas y mantener las bebidas
            cerca de la entrada reduce un poco el recorrido. La propuesta
            <strong>TO-BE B</strong> lo hace sin comprar muebles nuevos: solo
            cambia qué hay en cada estante. Con las 219 ventas reales la mejora
            es pequeña (1,5%).
          </p>
        </article>
      </div>

      <div class="bienvenida-como">
        <h3>Cómo leer la simulación</h3>
        <ol>
          <li>En <strong>modo simple</strong>, elige una canasta de ejemplo y compara la misma compra en AS-IS y TO-BE B.</li>
          <li>Pulsa <strong>Reproducir</strong> para ver el recorrido. Los estantes que no participan se atenúan.</li>
          <li>Pasa a <strong>modo técnico</strong> para elegir réplica (día), compra, velocidad y ver todas las métricas.</li>
          <li>Pulsa <strong>Editar en el plano 3D</strong> para tocar un estante, elegir una categoría y moverla a otro estante.</li>
        </ol>
        <p class="bienvenida-nota">
          Los números del panel son promedios de 30 réplicas × 219 compras reales.
          La velocidad de la animación no cambia el modelo. El editor respeta
          los muebles de frío y el techo de plástico amarillo.
        </p>
      </div>

      <div class="bienvenida-acciones">
        <button type="button" class="bienvenida-boton secundario" data-accion="asis">
          Ver el local actual
        </button>
        <button type="button" class="bienvenida-boton primario" data-accion="tobb">
          Ver la propuesta TO-BE B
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
      if (accion === 'asis' || accion === 'toba' || accion === 'tobb') {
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
