(function () {
  'use strict';

  var timerEl = document.getElementById('testTimer');
  var valueEl = document.getElementById('testTimerValue');
  var form = document.getElementById('mockForm');
  var autoInput = document.getElementById('autoSubmitted');
  var submitBtn = document.getElementById('submitTest');

  if (!timerEl || !valueEl || !form) return;

  var remaining = parseInt(timerEl.getAttribute('data-remaining'), 10);
  if (isNaN(remaining)) remaining = 0;

  var finished = false;

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function render() {
    var minutes = Math.floor(remaining / 60);
    var seconds = remaining % 60;
    valueEl.textContent = pad(minutes) + ':' + pad(seconds);

    if (remaining <= 60) {
      timerEl.classList.add('is-urgent');
    }
    if (remaining <= 300) {
      timerEl.classList.add('is-low');
    }
  }

  function autoSubmit() {
    if (finished) return;
    finished = true;
    if (autoInput) autoInput.value = '1';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Time up - submitting...';
    }
    form.submit();
  }

  render();
  if (remaining <= 0) {
    autoSubmit();
    return;
  }

  var interval = window.setInterval(function () {
    remaining -= 1;
    if (remaining <= 0) {
      remaining = 0;
      render();
      window.clearInterval(interval);
      autoSubmit();
      return;
    }
    render();
  }, 1000);

  // A user submit should never be re-marked as an automatic one.
  form.addEventListener('submit', function () {
    finished = true;
    window.clearInterval(interval);
  });

  window.addEventListener('beforeunload', function () {
    window.clearInterval(interval);
  });
})();
