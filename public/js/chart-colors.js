(function (global) {
  'use strict';

  var palette = {
    low: { background: '#DC2626', border: '#B91C1C' },
    middle: { background: '#F59E0B', border: '#D97706' },
    high: { background: '#10B981', border: '#059669' }
  };

  function getRangeColor(value, min, max) {
    var number = Number(value);
    var lower = Number(min);
    var upper = Number(max);
    if (!Number.isFinite(number) || !Number.isFinite(lower) || !Number.isFinite(upper) || upper <= lower) {
      return palette.middle;
    }

    var percentage = Math.max(0, Math.min(100, ((number - lower) / (upper - lower)) * 100));
    if (percentage < 40) return palette.low;
    if (percentage < 75) return palette.middle;
    return palette.high;
  }

  function applyProgressColors() {
    document.querySelectorAll('[data-range-value]').forEach(function (element) {
      var color = getRangeColor(
        element.dataset.rangeValue,
        element.dataset.rangeMin === undefined ? 0 : element.dataset.rangeMin,
        element.dataset.rangeMax === undefined ? 100 : element.dataset.rangeMax
      );
      element.style.setProperty('--range-background', color.background);
      element.style.setProperty('--range-border', color.border);
    });
  }

  global.ExamPathChartColors = Object.freeze({ getRangeColor: getRangeColor, palette: palette });
  applyProgressColors();
})(window);
