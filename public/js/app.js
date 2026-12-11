(function () {
  'use strict';

  var meta = document.querySelector('meta[name="csrf-token"]');
  window.csrfToken = meta ? meta.getAttribute('content') : '';

  // Guard against double submits without disabling the button, because a disabled
  // button is not submitted and step 5 relies on the button's name/value pair.
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.dataset.submitting === '1') {
      event.preventDefault();
      return;
    }
    form.dataset.submitting = '1';
  });

  // Restore forms when the browser serves a page from the back-forward cache.
  window.addEventListener('pageshow', function () {
    Array.prototype.forEach.call(document.querySelectorAll('form[data-submitting="1"]'), function (form) {
      delete form.dataset.submitting;
    });
  });
})();
