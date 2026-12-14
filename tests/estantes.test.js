import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  tipoEstante,
  categoriaNecesitaFrio,
  describirTipoEstante,
  buscarEstante,
  validarMovimiento,
  destinosCompatibles,
} from '../src/sim/estantes.js';

const plano = JSON.parse(
  readFileSync(new URL('../data/plano_asis.json', import.meta.url), 'utf8')
);

const distribucion = {
  estantes: {
    L1: ['abarrotes'],
    L2: ['bebidas'],
    R1: ['abarrotes'],
    CARNES: ['congelados'],
    HELADOS: [],
    T2: ['lacteos'],
    I4: ['bebidas'],
    I5A: [],
    PAN: ['pan'],
  },
};

test('los muebles especiales tienen el tipo esperado', () => {
  assert.equal(tipoEstante(buscarEstante(plano, 'CARNES')), 'refrigerado');
  assert.equal(tipoEstante(buscarEstante(plano, 'HELADOS')), 'congelador');
  assert.equal(tipoEstante(buscarEstante(plano, 'T2')), 'refrigerado');
  assert.equal(tipoEstante(buscarEstante(plano, 'L1')), 'normal');
  assert.equal(describirTipoEstante(buscarEstante(plano, 'I4')), 'Techo de plástico: no admite frío');
});

test('congelados y lacteos exigen frio; el pan no', () => {
  assert.equal(categoriaNecesitaFrio('congelados'), true);
  assert.equal(categoriaNecesitaFrio('lacteos'), true);
  assert.equal(categoriaNecesitaFrio('pan'), false);
});

test('congelados no se pueden mover a una gondola normal', () => {
  const r = validarMovimiento(plano, distribucion, {
    desde: 'CARNES',
    hasta: 'L1',
    categoria: 'congelados',
  });
  assert.equal(r.ok, false);
  assert.equal(r.codigo, 'frio');
});

test('congelados se pueden mover entre muebles de frio', () => {
  for (const hasta of ['HELADOS', 'T2']) {
    const r = validarMovimiento(plano, distribucion, {
      desde: 'CARNES',
      hasta,
      categoria: 'congelados',
    });
    assert.equal(r.ok, true, `deberia permitir CARNES -> ${hasta}`);
  }
});

test('congelados no se pueden mover bajo el techo de plastico', () => {
  for (const hasta of ['I4', 'I5A']) {
    const r = validarMovimiento(plano, distribucion, {
      desde: 'CARNES',
      hasta,
      categoria: 'congelados',
    });
    assert.equal(r.ok, false);
    assert.equal(r.codigo, 'techo');
  }
});

test('un mueble exclusivo de frio no acepta productos normales', () => {
  const r = validarMovimiento(plano, distribucion, {
    desde: 'L1',
    hasta: 'CARNES',
    categoria: 'abarrotes',
  });
  assert.equal(r.ok, false);
  assert.equal(r.codigo, 'solo_frio');
});

test('T2 es un refri solo de frio y no acepta productos normales', () => {
  const r = validarMovimiento(plano, distribucion, {
    desde: 'L1',
    hasta: 'T2',
    categoria: 'abarrotes',
  });
  assert.equal(r.ok, false);
  assert.equal(r.codigo, 'solo_frio');
});

test('los lacteos se pueden mover entre muebles de frio', () => {
  for (const hasta of ['CARNES', 'HELADOS']) {
    const r = validarMovimiento(plano, distribucion, {
      desde: 'T2',
      hasta,
      categoria: 'lacteos',
    });
    assert.equal(r.ok, true, `deberia permitir T2 -> ${hasta}`);
  }
  const r = validarMovimiento(plano, distribucion, {
    desde: 'T2',
    hasta: 'L1',
    categoria: 'lacteos',
  });
  assert.equal(r.ok, false);
  assert.equal(r.codigo, 'frio');
});

test('productos normales se mueven entre gondolas normales, incluso bajo el techo', () => {
  for (const hasta of ['L2', 'I4', 'I5A']) {
    const r = validarMovimiento(plano, distribucion, {
      desde: 'L1',
      hasta,
      categoria: 'abarrotes',
    });
    assert.equal(r.ok, true, `deberia permitir L1 -> ${hasta}`);
  }
});

test('rechaza mismo estante, categoria ausente y duplicados', () => {
  assert.equal(
    validarMovimiento(plano, distribucion, {
      desde: 'L1',
      hasta: 'L1',
      categoria: 'abarrotes',
    }).codigo,
    'mismo'
  );
  assert.equal(
    validarMovimiento(plano, distribucion, {
      desde: 'L1',
      hasta: 'L2',
      categoria: 'snacks',
    }).codigo,
    'origen'
  );
  assert.equal(
    validarMovimiento(plano, distribucion, {
      desde: 'L1',
      hasta: 'R1',
      categoria: 'abarrotes',
    }).codigo,
    'duplicado'
  );
});

test('destinosCompatibles separa validos e invalidos', () => {
  const { validos, invalidos } = destinosCompatibles(plano, distribucion, {
    desde: 'CARNES',
    categoria: 'congelados',
  });
  assert.ok(validos.includes('HELADOS'));
  assert.ok(validos.includes('T2'));
  assert.ok(!validos.includes('L1'));
  assert.ok(invalidos.some((item) => item.id === 'L1'));
  assert.ok(invalidos.some((item) => item.id === 'I4'));
});
