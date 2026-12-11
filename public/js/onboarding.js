(function () {
  'use strict';

  // Step 2: keep the selected state and the branch dropdown in sync with the checkbox.
  Array.prototype.forEach.call(document.querySelectorAll('.exam-checkbox'), function (checkbox) {
    var option = checkbox.closest('.exam-option');
    if (!option) return;

    var branchSelect = option.querySelector('.branch-select');

    function sync() {
      option.classList.toggle('is-selected', checkbox.checked);
      if (branchSelect) branchSelect.disabled = !checkbox.checked;
    }

    checkbox.addEventListener('change', sync);
    sync();
  });
})();
