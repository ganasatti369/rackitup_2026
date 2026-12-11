(function () {
  'use strict';

  var printButton = document.getElementById('print-formulas');
  if (printButton) printButton.addEventListener('click', function () { window.print(); });

  if (typeof renderMathInElement !== 'function') return;

  renderMathInElement(document.body, {
    delimiters: [
      { left: '\\[', right: '\\]', display: true },
      { left: '\\(', right: '\\)', display: false }
    ],
    throwOnError: false,
    errorColor: '#dc2626'
  });
})();
