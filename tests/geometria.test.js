import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Comprueba que el grafo de pasillos no cruce ningun mueble. Es la validation
// geometrica del plano corregido: si alguien mueve un nodo o agrega un estante,
// estos tests avisan cuando el cliente tendria que atravesar una gondola, una
// caja, el muro central o los casilleros.
//
// No se prueba el dibujo: se prueba la geometria que usa la simulacion.
const plano = JSON.parse(
  readFileSync(new URL('../data/plano_asis.json', import.meta.url), 'utf8')
);

const MARGEN = 0.01; // se achican los muebles 1 cm para no fallar por el borde
const HOLGURA_PARADA = 0.15; // la parada debe quedar al menos a 15 cm del mueble

function rectanguloDeEstante(estante) {
  const vertical = estante.orient === 'V';
  const anchoX = vertical ? estante.prof : estante.largo;
  const anchoY = vertical ? estante.largo : estante.prof;
  return {
    id: estante.id,
    tipo: 'estante',
    x_min: estante.cx - anchoX / 2 + MARGEN,
    x_max: estante.cx + anchoX / 2 - MARGEN,
    y_min: estante.cy - anchoY / 2 + MARGEN,
    y_max: estante.cy + anchoY / 2 - MARGEN,
  };
}

function rectanguloDeCaja(caja) {
  return {
    id: caja.id,
    tipo: 'caja',
    x_min: caja.cx - caja.ancho / 2 + MARGEN,
    x_max: caja.cx + caja.ancho / 2 - MARGEN,
    y_min: caja.cy - caja.prof / 2 + MARGEN,
    y_max: caja.cy + caja.prof / 2 - MARGEN,
  };
}

function rectanguloDelMuro(muro) {
  return {
    id: 'muro_central',
    tipo: 'muro',
    x_min: muro.x_min + MARGEN,
    x_max: muro.x_max - MARGEN,
    y_min: muro.y_min + MARGEN,
    y_max: muro.y_max - MARGEN,
  };
}

function rectanguloDeObstaculo(obstaculo) {
  return {
    id: obstaculo.id,
    tipo: 'obstaculo',
    x_min: obstaculo.cx - obstaculo.ancho / 2 + MARGEN,
    x_max: obstaculo.cx + obstaculo.ancho / 2 - MARGEN,
    y_min: obstaculo.cy - obstaculo.prof / 2 + MARGEN,
    y_max: obstaculo.cy + obstaculo.prof / 2 - MARGEN,
  };
}

const muebles = [
  ...plano.estantes.map(rectanguloDeEstante),
  ...(plano.cajas ?? []).map(rectanguloDeCaja),
  ...(plano.obstaculos ?? []).map(rectanguloDeObstaculo),
  ...(plano.muro_central ? [rectanguloDelMuro(plano.muro_central)] : []),
];

function dentro(rect, x, y) {
  return (
    x > rect.x_min &&
    x < rect.x_max &&
    y > rect.y_min &&
    y < rect.y_max
  );
}

function distanciaAlRectangulo(rect, x, y) {
  const dx = Math.max(rect.x_min - x, 0, x - rect.x_max);
  const dy = Math.max(rect.y_min - y, 0, y - rect.y_max);
  return Math.hypot(dx, dy);
}

function puntoDentroContorno(x, y, contorno) {
  let dentro = false;
  for (let i = 0, j = contorno.length - 1; i < contorno.length; j = i++) {
    const [xi, yi] = contorno[i];
    const [xj, yj] = contorno[j];
    const cruza =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (cruza) dentro = !dentro;
  }
  return dentro;
}

test('ningun tramo de pasillo cruza un estante, caja, muro u obstaculo', () => {
  const paso = 0.01; // 1 cm: mas fino que el margen de los muebles
  const choques = [];

  for (const camino of plano.caminos) {
    for (let i = 1; i < camino.length; i++) {
      const [x1, y1] = plano.nodos[camino[i - 1]];
      const [x2, y2] = plano.nodos[camino[i]];
      const largo = Math.hypot(x2 - x1, y2 - y1);
      const tramos = Math.max(1, Math.ceil(largo / paso));

      for (let k = 0; k <= tramos; k++) {
        const t = k / tramos;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;
        for (const mueble of muebles) {
          if (dentro(mueble, x, y)) {
            choques.push(
              `${camino[i - 1]}->${camino[i]} atraviesa ${mueble.tipo} ${mueble.id} en (${x.toFixed(2)}, ${y.toFixed(2)})`
            );
            k = tramos; // no repetir el mismo tramo
            break;
          }
        }
      }
    }
  }

  assert.deepEqual(choques, []);
});

test('cada parada queda fuera de los muebles y con holgura', () => {
  for (const estante of plano.estantes) {
    const [x, y] = plano.nodos[estante.nodo_parada];
    for (const mueble of muebles) {
      const distancia = distanciaAlRectangulo(mueble, x, y);
      assert.ok(
        distancia >= HOLGURA_PARADA,
        `la parada de ${estante.id} (${x}, ${y}) queda a ${distancia.toFixed(2)} m de ${mueble.tipo} ${mueble.id}`
      );
    }
  }
});

test('todos los nodos estan dentro del piso, salvo la entrada', () => {
  const contorno = plano.contorno_m;
  for (const [id, [x, y]] of Object.entries(plano.nodos)) {
    if (id === plano.entrada.nodo) continue; // la entrada esta en el borde y=0
    assert.ok(
      puntoDentroContorno(x, y, contorno),
      `el nodo ${id} (${x}, ${y}) queda fuera del contorno del local`
    );
  }
});

test('las cajas y los estantes no se superponen entre si', () => {
  const choques = [];
  for (let i = 0; i < muebles.length; i++) {
    for (let j = i + 1; j < muebles.length; j++) {
      const a = muebles[i];
      const b = muebles[j];
      const seCruzan =
        a.x_min < b.x_max &&
        a.x_max > b.x_min &&
        a.y_min < b.y_max &&
        a.y_max > b.y_min;
      if (seCruzan) {
        choques.push(`${a.tipo} ${a.id} se superpone con ${b.tipo} ${b.id}`);
      }
    }
  }
  assert.deepEqual(choques, []);
});
