(function () {
  'use strict';

  var regenerate = document.querySelector('form[action="/roadmap/regenerate"]');
  if (regenerate) {
    regenerate.addEventListener('submit', function (event) {
      var ok = window.confirm(
        'Rebuild the roadmap from your current level, daily hours and target date? Topics you have already completed are kept.'
      );
      if (!ok) event.preventDefault();
    });
  }
})();
