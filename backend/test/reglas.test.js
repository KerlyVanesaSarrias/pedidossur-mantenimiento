// HU-05: pruebas de las reglas de negocio con el ejecutor nativo de Node.js (node --test).
// Se prueban los archivos compilados en dist/, por eso "npm test" compila primero.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { digitoVerificacion, esNitValido, esCedulaValida, esDocumentoValido } = require('../dist/common/documento');
const { TRANSICIONES } = require('../dist/pedidos/pedidos.service');

describe('Dígito de verificación del NIT (HU-02)', () => {
  it('calcula el dígito igual que la DIAN', () => {
    assert.equal(digitoVerificacion('900123456'), 8);
    assert.equal(digitoVerificacion('900311222'), 8);
    assert.equal(digitoVerificacion('901000777'), 2);
    assert.equal(digitoVerificacion('900456123'), 1);
  });

  it('acepta un NIT con el dígito correcto', () => {
    assert.ok(esNitValido('900123456-8'));
    assert.ok(esNitValido('901222333-9'));
  });

  it('rechaza un NIT con el dígito errado', () => {
    assert.equal(esNitValido('900123456-7'), false);
    assert.equal(esNitValido('900311222-5'), false);
  });

  it('rechaza NIT sin guion o con otra cantidad de dígitos', () => {
    assert.equal(esNitValido('9001234568'), false);
    assert.equal(esNitValido('90012345-8'), false);
  });
});

describe('Cédulas y documentos en general', () => {
  it('acepta cédulas de 5 a 10 dígitos', () => {
    assert.ok(esCedulaValida('12345'));
    assert.ok(esCedulaValida('1075234567'));
  });

  it('rechaza cédulas muy cortas, muy largas o con puntos', () => {
    assert.equal(esCedulaValida('1234'), false);
    assert.equal(esCedulaValida('12345678901'), false);
    assert.equal(esCedulaValida('1.075.234.567'), false);
  });

  it('esDocumentoValido solo acepta texto con cédula o NIT válidos', () => {
    assert.ok(esDocumentoValido('12134567'));
    assert.ok(esDocumentoValido('900123456-8'));
    assert.equal(esDocumentoValido('ABC-123'), false);
    assert.equal(esDocumentoValido(''), false);
    assert.equal(esDocumentoValido(12134567), false);
  });
});

describe('Cambios de estado de los pedidos', () => {
  it('un pedido PENDIENTE no puede saltar a ENTREGADO', () => {
    assert.equal(TRANSICIONES.PENDIENTE.includes('ENTREGADO'), false);
  });

  it('sigue el orden PENDIENTE → ALISTADO → DESPACHADO → ENTREGADO', () => {
    assert.ok(TRANSICIONES.PENDIENTE.includes('ALISTADO'));
    assert.ok(TRANSICIONES.ALISTADO.includes('DESPACHADO'));
    assert.ok(TRANSICIONES.DESPACHADO.includes('ENTREGADO'));
  });

  it('un pedido despachado ya no se puede cancelar', () => {
    assert.equal(TRANSICIONES.DESPACHADO.includes('CANCELADO'), false);
  });

  it('ENTREGADO y CANCELADO son estados finales', () => {
    assert.deepEqual(TRANSICIONES.ENTREGADO, []);
    assert.deepEqual(TRANSICIONES.CANCELADO, []);
  });
});
