(function () {
  'use strict';
  var P = window.Pegs, $ = function (id) { return document.getElementById(id); };
  var KEY = 'gcc-pegs-rates';
  var custom = {};
  try { custom = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { custom = {}; }
  var codes = Object.keys(P.PEGGED).concat(Object.keys(P.FLOATING));
  function nameOf(c) { return (P.PEGGED[c] || P.FLOATING[c]).name; }
  function fmt(v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  ['from', 'to'].forEach(function (id) {
    var s = $(id);
    codes.forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c + ' — ' + nameOf(c); s.appendChild(o); });
  });
  $('from').value = 'OMR'; $('to').value = 'AED';
  Object.keys(P.FLOATING).forEach(function (c) {
    var l = document.createElement('label'); l.className = 'field'; l.textContent = c + ' per 1 USD';
    var i = document.createElement('input'); i.type = 'number'; i.step = 'any'; i.min = '0'; i.id = 'r-' + c; i.value = custom[c] || '';
    i.addEventListener('input', function () { custom[c] = i.value; try { localStorage.setItem(KEY, JSON.stringify(custom)); } catch (e) {} render(); });
    l.appendChild(i); $('custom').appendChild(l);
  });
  function render() {
    var amt = Number($('amount').value) || 0, from = $('from').value, to = $('to').value, fee = Number($('fee').value) || 0;
    $('err').hidden = true;
    try {
      var r = P.convert(amt, from, to, custom, fee);
      $('result').textContent = fmt(amt, P.decimals(from)) + ' ' + from + ' = ' + fmt(r.value, r.decimals) + ' ' + to;
      $('rate').textContent = '1 ' + from + ' = ' + r.rate.toFixed(6) + ' ' + to + (fee ? ' (before ' + fee + '% fee)' : '');
    } catch (e) { $('result').textContent = ''; $('rate').textContent = ''; $('err').textContent = e.message; $('err').hidden = false; }
    var tb = $('all'); tb.textContent = '';
    codes.forEach(function (c) {
      var tr = document.createElement('tr'), v;
      try { v = fmt(P.convert(amt, from, c, custom).value, P.decimals(c)); } catch (e) { v = 'rate needed'; }
      [nameOf(c), c, v].forEach(function (t, k) { var td = document.createElement('td'); td.textContent = t; if (k === 2) td.className = 'num'; tr.appendChild(td); });
      tb.appendChild(tr);
    });
  }
  ['amount', 'from', 'to', 'fee'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  $('swap').addEventListener('click', function () { var f = $('from').value; $('from').value = $('to').value; $('to').value = f; render(); });
  render();
})();
