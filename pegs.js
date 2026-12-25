/* Pegged-currency conversion through USD. Browser: window.Pegs. Node: require('./pegs.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Pegs = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // units of currency per 1 USD at the official peg
  var PEGGED = {
    USD: { perUsd: 1, decimals: 2, name: 'US Dollar' },
    AED: { perUsd: 3.6725, decimals: 2, name: 'UAE Dirham' },
    SAR: { perUsd: 3.75, decimals: 2, name: 'Saudi Riyal' },
    QAR: { perUsd: 3.64, decimals: 2, name: 'Qatari Riyal' },
    OMR: { perUsd: 0.3845, decimals: 3, name: 'Omani Rial' },
    BHD: { perUsd: 0.376, decimals: 3, name: 'Bahraini Dinar' },
    JOD: { perUsd: 0.709, decimals: 3, name: 'Jordanian Dinar' }
  };
  // not pegged to USD: the user types today's rate (units per 1 USD)
  var FLOATING = { KWD: { decimals: 3, name: 'Kuwaiti Dinar (basket)' }, INR: { decimals: 2, name: 'Indian Rupee' }, PKR: { decimals: 2, name: 'Pakistani Rupee' }, PHP: { decimals: 2, name: 'Philippine Peso' }, EGP: { decimals: 2, name: 'Egyptian Pound' }, EUR: { decimals: 2, name: 'Euro' }, GBP: { decimals: 2, name: 'Pound Sterling' } };
  function rateOf(code, custom) {
    if (PEGGED[code]) return PEGGED[code].perUsd;
    var r = custom && Number(custom[code]);
    if (!(r > 0)) throw new Error('Enter today\'s rate for ' + code);
    return r;
  }
  function decimals(code) { return (PEGGED[code] || FLOATING[code] || { decimals: 2 }).decimals; }
  /** amount of `from` -> `to`, optional fee % taken by the exchange */
  function convert(amount, from, to, custom, feePct) {
    var usd = Number(amount) / rateOf(from, custom), out = usd * rateOf(to, custom);
    if (feePct) out *= 1 - Number(feePct) / 100;
    var d = decimals(to), f = Math.pow(10, d);
    return { value: Math.round(out * f) / f, rate: rateOf(to, custom) / rateOf(from, custom), decimals: d };
  }
  return { PEGGED: PEGGED, FLOATING: FLOATING, convert: convert, rateOf: rateOf, decimals: decimals };
});
