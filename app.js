(function () {
  'use strict';
  var P = window.Pegs, $ = function (id) { return document.getElementById(id); };
  var KEY = 'gcc-pegs-rates';
  var custom = {};
  try { custom = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { custom = {}; }
  var codes = Object.keys(P.PEGGED).concat(Object.keys(P.FLOATING));
  var L = P.label;
  function nameOf(c) { return (P.PEGGED[c] || P.FLOATING[c]).name; }
  function fmt(v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  ['from', 'to'].forEach(function (id) {
    var s = $(id);
    codes.forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = L(c) + ' — ' + nameOf(c); s.appendChild(o); });
  });
  $('from').value = 'OMR'; $('to').value = 'AED';
  Object.keys(P.FLOATING).forEach(function (c) {
    var l = document.createElement('label'); l.className = 'field'; l.textContent = L(c) + ' per 1 USD';
    var i = document.createElement('input'); i.type = 'number'; i.step = 'any'; i.min = '0'; i.id = 'r-' + c; i.value = custom[c] || '';
    i.addEventListener('input', function () { custom[c] = i.value; try { localStorage.setItem(KEY, JSON.stringify(custom)); } catch (e) {} render(); });
    l.appendChild(i); $('custom').appendChild(l);
  });
  function render() {
    var amt, from = $('from').value, to = $('to').value, fee = Number($('fee').value) || 0;
    $('err').hidden = true;
    try { amt = Math.max(0, P.evalAmount($('amount').value)); } catch (e) { $('err').textContent = e.message; $('err').hidden = false; amt = 0; }
    try {
      var r = P.convert(amt, from, to, custom, fee);
      $('result').textContent = fmt(amt, P.decimals(from)) + ' ' + L(from) + ' = ' + fmt(r.value, r.decimals) + ' ' + L(to);
      $('rate').textContent = '1 ' + L(from) + ' = ' + r.rate.toFixed(6) + ' ' + L(to) + (fee ? ' (before ' + fee + '% fee)' : '');
    } catch (e) { $('result').textContent = ''; $('rate').textContent = ''; $('err').textContent = e.message; $('err').hidden = false; }
    var tb = $('all'); tb.textContent = '';
    codes.forEach(function (c) {
      var tr = document.createElement('tr'), v;
      try { v = fmt(P.convert(amt, from, c, custom).value, P.decimals(c)); } catch (e) { v = 'rate needed'; }
      [nameOf(c), L(c), v].forEach(function (t, k) { var td = document.createElement('td'); td.textContent = t; if (k === 2) td.className = 'num'; tr.appendChild(td); });
      tb.appendChild(tr);
    });
    $('rkFrom').textContent = L(from); $('rkTo').textContent = L(to);
    var rk = $('rk'); rk.textContent = '';
    try {
      P.reckoner(from, to, custom).forEach(function (r) {
        var tr = document.createElement('tr');
        [fmt(r.from, P.decimals(from)), fmt(r.to, P.decimals(to))].forEach(function (t) { var td = document.createElement('td'); td.className = 'num'; td.textContent = t; tr.appendChild(td); });
        rk.appendChild(tr);
      });
    } catch (e) { /* a rate is needed */ }
    try {
      var rv = P.reverse(Number($('target').value) || 0, from, to, custom, fee, Number($('fixed').value) || 0);
      $('sendOut').textContent = 'Pay ' + fmt(rv.send, rv.decimals) + ' ' + L(from) + ' so ' + fmt(Number($('target').value) || 0, P.decimals(to)) + ' ' + L(to) + ' arrives';
    } catch (e) { $('sendOut').textContent = e.message; }
    var offers = [];
    $('offers').querySelectorAll('tr').forEach(function (tr) { var i = tr.querySelectorAll('input'); offers.push({ name: i[0].value.trim(), rate: i[1].value, fee: i[2].value }); });
    try { localStorage.setItem('gcc-pegs-offers', JSON.stringify(offers)); } catch (e) {}
    var ol = $('offerOut'); ol.textContent = '';
    P.compareOffers(amt, offers, P.decimals(to)).forEach(function (r, k) {
      var li = document.createElement('li');
      li.textContent = r.name + ': ' + fmt(r.gets, P.decimals(to)) + ' ' + L(to) + (k ? ' (' + fmt(r.less, P.decimals(to)) + ' less)' : ' · best');
      ol.appendChild(li);
    });
  }
  var savedOffers = [];
  try { savedOffers = JSON.parse(localStorage.getItem('gcc-pegs-offers') || '[]'); } catch (e) { savedOffers = []; }
  for (var k = 0; k < 3; k++) {
    var tr = document.createElement('tr'), so = savedOffers[k] || {};
    [['text', so.name || '', 'Exchange ' + (k + 1)], ['number', so.rate || '', 'Rate'], ['number', so.fee || '', 'Fee']].forEach(function (f) {
      var td = document.createElement('td'), i = document.createElement('input'); i.type = f[0]; i.value = f[1]; i.placeholder = f[2]; i.setAttribute('aria-label', f[2] + ' ' + (k + 1));
      if (f[0] === 'number') { i.step = 'any'; i.min = '0'; }
      i.addEventListener('input', function () { render(); }); td.appendChild(i); tr.appendChild(td);
    });
    $('offers').appendChild(tr);
  }
  $('printRk').addEventListener('click', function () { document.body.classList.add('print-rk'); window.print(); setTimeout(function () { document.body.classList.remove('print-rk'); }, 500); });
  ['amount', 'from', 'to', 'fee', 'target', 'fixed'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  $('swap').addEventListener('click', function () { var f = $('from').value; $('from').value = $('to').value; $('to').value = f; render(); });
  render();
})();
