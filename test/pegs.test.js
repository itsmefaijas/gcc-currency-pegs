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
  assert.throws(() => P.convert(1, 'OMR', 'EUR'), /rate for EUR/); assert.equal(P.FLOATING.INR, undefined); assert.equal(P.label('OMR'), 'RO'); assert.equal(P.label('AED'), 'AED');
  assert.equal(P.convert(1, 'OMR', 'EUR', { EUR: 0.92 }).value, 2.39);
  assert.equal(P.convert(1000, 'EUR', 'AED', { EUR: 0.92 }).value, 3991.85);
});

test('fee and decimals', () => {
  assert.equal(P.convert(100, 'USD', 'AED', {}, 1).value, 363.58);
  assert.equal(P.decimals('KWD'), 3);
});

test('reverse: how much to send so a target arrives', () => {
  const r = P.reverse(1000, 'OMR', 'AED', {}, 0, 0);
  assert.ok(P.convert(r.send, 'OMR', 'AED').value >= 1000);
  assert.equal(r.decimals, 3);
  const withFee = P.reverse(1000, 'OMR', 'AED', {}, 1, 1.5);
  assert.ok(withFee.send > r.send + 1.5);
  assert.throws(() => P.reverse(1, 'OMR', 'AED', {}, 100));
});

test('compare exchange house offers', () => {
  const rows = P.compareOffers(100, [{ name: 'A', rate: 223, fee: 1 }, { name: 'B', rate: 222, fee: 0 }, { name: 'bad', rate: 0 }], 2);
  assert.deepEqual(rows.map(r => r.name), ['B', 'A']);
  assert.equal(rows[0].gets, 22200); assert.equal(rows[1].gets, 22077); assert.equal(rows[1].less, 123);
});

test('reckoner and typed sums', () => {
  const t = P.reckoner('OMR', 'AED', {}, [1, 10]);
  assert.deepEqual(t, [{ from: 1, to: 9.55 }, { from: 10, to: 95.51 }]);
  assert.equal(P.evalAmount('250 + 120.5 - 10'), 360.5);
  assert.equal(P.evalAmount('3*(10+5)/9'), 5);
  assert.equal(P.evalAmount('1,250'), 1250);
  assert.throws(() => P.evalAmount('alert(1)'));
  assert.throws(() => P.evalAmount('2+'));
});
