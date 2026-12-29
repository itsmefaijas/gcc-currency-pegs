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
  var FLOATING = { KWD: { decimals: 3, name: 'Kuwaiti Dinar (basket)' }, PHP: { decimals: 2, name: 'Philippine Peso' }, EGP: { decimals: 2, name: 'Egyptian Pound' }, EUR: { decimals: 2, name: 'Euro' }, GBP: { decimals: 2, name: 'Pound Sterling' } };
  function rateOf(code, custom) {
    if (PEGGED[code]) return PEGGED[code].perUsd;
    var r = custom && Number(custom[code]);
    if (!(r > 0)) throw new Error('Enter today\'s rate for ' + code);
    return r;
  }
  /** code shown to people: RO for the Omani rial */
  function label(code) { return code === 'OMR' ? 'RO' : code; }
  function decimals(code) { return (PEGGED[code] || FLOATING[code] || { decimals: 2 }).decimals; }
  /** amount of `from` -> `to`, optional fee % taken by the exchange */
  function convert(amount, from, to, custom, feePct) {
    var usd = Number(amount) / rateOf(from, custom), out = usd * rateOf(to, custom);
    if (feePct) out *= 1 - Number(feePct) / 100;
    var d = decimals(to), f = Math.pow(10, d);
    return { value: Math.round(out * f) / f, rate: rateOf(to, custom) / rateOf(from, custom), decimals: d };
  }

  /** How much `from` to send so that `target` of `to` arrives, after a % fee and a fixed fee (in `from`). */
  function reverse(target, from, to, custom, feePct, fixedFee) {
    var rate = rateOf(to, custom) / rateOf(from, custom), keep = 1 - (Number(feePct) || 0) / 100;
    if (keep <= 0) throw new Error('Fee must be below 100%');
    var send = Number(target) / rate / keep + (Number(fixedFee) || 0), d = decimals(from), f = Math.pow(10, d);
    return { send: Math.ceil(send * f - 1e-9) / f, decimals: d };
  }

  /**
   * Compare quotes from exchange houses for one amount. offers: [{ name, rate (to per 1 from), fee (fixed, in from) }]
   * Returns them best first with what arrives and how much less than the best.
   */
  function compareOffers(amount, offers, toDecimals) {
    var d = toDecimals == null ? 2 : toDecimals, f = Math.pow(10, d);
    var rows = (offers || []).filter(function (o) { return Number(o.rate) > 0; }).map(function (o) {
      var net = Math.max(0, Number(amount) - (Number(o.fee) || 0)) * Number(o.rate);
      return { name: o.name || 'Offer', rate: Number(o.rate), fee: Number(o.fee) || 0, gets: Math.round(net * f) / f };
    }).sort(function (a, b) { return b.gets - a.gets; });
    rows.forEach(function (r) { r.less = Math.round((rows[0].gets - r.gets) * f) / f; });
    return rows;
  }

  /** Ready reckoner: the pair converted for a list of round amounts. */
  function reckoner(from, to, custom, amounts) {
    return (amounts || [1, 5, 10, 20, 50, 100, 500, 1000]).map(function (a) { return { from: a, to: convert(a, from, to, custom).value }; });
  }

  /** Read an amount typed as a sum, like "250 + 120.5 - 10" or "3*45". Only numbers and + - * / ( ) are allowed. */
  function evalAmount(str) {
    var s = String(str == null ? '' : str).replace(/,/g, '').replace(/\s+/g, ''), i = 0;
    if (!s) return 0;
    if (!/^[\d.+\-*/()]+$/.test(s)) throw new Error('Use numbers and + - * / only');
    function num() { var m = /^\d*\.?\d+/.exec(s.slice(i)); if (!m) throw new Error('Check the amount'); i += m[0].length; return parseFloat(m[0]); }
    function factor() {
      if (s[i] === '-') { i++; return -factor(); }
      if (s[i] === '(') { i++; var v = expr(); if (s[i] !== ')') throw new Error('Check the brackets'); i++; return v; }
      return num();
    }
    function term() { var v = factor(); while (s[i] === '*' || s[i] === '/') { var op = s[i++], r = factor(); v = op === '*' ? v * r : v / r; } return v; }
    function expr() { var v = term(); while (s[i] === '+' || s[i] === '-') { var op = s[i++], r = term(); v = op === '+' ? v + r : v - r; } return v; }
    var out = expr();
    if (i !== s.length || !isFinite(out)) throw new Error('Check the amount');
    return out;
  }

  return { label: label, PEGGED: PEGGED, FLOATING: FLOATING, convert: convert, rateOf: rateOf, decimals: decimals, reverse: reverse, compareOffers: compareOffers, reckoner: reckoner, evalAmount: evalAmount };
});
