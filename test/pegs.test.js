const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../pegs.js');

test('peg cross rates', () => {
  assert.equal(P.convert(1, 'OMR', 'USD').value, 2.6);
  assert.equal(P.convert(1, 'OMR', 'AED').value, 9.55);
  assert.equal(P.convert(100, 'AED', 'OMR').value, 10.47);
  assert.equal(P.convert(100, 'SAR', 'AED').value, 97.93);
  assert.equal(P.convert(1, 'BHD', 'OMR').value, 1.023);
  assert.ok(Math.abs(P.convert(1, 'OMR', 'AED').rate - 3.6725 / 0.3845) < 1e-12);
});

test('floating currencies need a rate', () => {
  assert.throws(() => P.convert(1, 'OMR', 'INR'), /rate for INR/);
  assert.equal(P.convert(1, 'OMR', 'INR', { INR: 86 }).value, 223.67);
  assert.equal(P.convert(1000, 'INR', 'AED', { INR: 86 }).value, 42.70);
});

test('fee and decimals', () => {
  assert.equal(P.convert(100, 'USD', 'AED', {}, 1).value, 363.58);
  assert.equal(P.decimals('KWD'), 3);
});
