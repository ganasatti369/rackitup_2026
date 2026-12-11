(function () {
  'use strict';

  // Accordion behaviour: only one lesson player open at a time keeps a long
  // subject list readable on a phone.
  var all = document.querySelectorAll('.lesson-item details.lesson-details');
  Array.prototype.forEach.call(all, function (details) {
    details.addEventListener('toggle', function () {
      if (!details.open) return;
      Array.prototype.forEach.call(all, function (other) {
        if (other !== details) other.open = false;
      });
    });
  });

  // Open the first lesson that has not been watched yet, so "continue" is one tap away.
  var next = document.querySelector('.lesson-item:not(.is-done) details.lesson-details');
  if (next && window.matchMedia('(min-width: 768px)').matches) {
    next.open = true;
  }
})();
