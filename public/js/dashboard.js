(function () {
  'use strict';

  var dataNode = document.getElementById('chart-data');
  if (!dataNode || typeof window.Chart === 'undefined') return;

  var data;
  try {
    data = JSON.parse(dataNode.textContent);
  } catch (err) {
    return;
  }

  var SLATE = '#CBD5E1';
  var rangeColors = window.ExamPathChartColors;
  if (!rangeColors) return;

  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  Chart.defaults.color = '#64748B';
  Chart.defaults.borderColor = '#E2E8F0';

  var subjectCanvas = document.getElementById('subjectChart');
  if (subjectCanvas && data.subjects.labels.length) {
    var subjectColors = data.subjects.completed.map(function (completed, index) {
      var total = completed + data.subjects.remaining[index];
      return rangeColors.getRangeColor(total ? (completed / total) * 100 : 0, 0, 100);
    });
    new Chart(subjectCanvas, {
      type: 'bar',
      data: {
        labels: data.subjects.labels,
        datasets: [
          {
            label: 'Completed',
            data: data.subjects.completed,
            backgroundColor: subjectColors.map(function (color) { return color.background; }),
            borderColor: subjectColors.map(function (color) { return color.border; }),
            borderWidth: 1,
            borderRadius: 3,
            barPercentage: 0.7
          },
          {
            label: 'Remaining',
            data: data.subjects.remaining,
            backgroundColor: subjectColors.map(function (color) { return color.background; }),
            borderColor: subjectColors.map(function (color) { return color.border; }),
            borderWidth: 1,
            borderRadius: 3,
            barPercentage: 0.7
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { stacked: true, beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#EEF2F7' } },
          y: { stacked: true, grid: { display: false }, ticks: { font: { size: 10 } } }
        },
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true } },
          tooltip: { callbacks: { label: function (ctx) { return ctx.dataset.label + ': ' + ctx.parsed.x + ' topics'; } } }
        }
      }
    });
  }

  var weekCanvas = document.getElementById('weekChart');
  if (weekCanvas && data.weeks.labels.length) {
    var weekColors = data.weeks.completed.map(function (completed, index) {
      var planned = data.weeks.planned[index];
      return rangeColors.getRangeColor(planned ? (completed / planned) * 100 : 0, 0, 100);
    });
    new Chart(weekCanvas, {
      type: 'bar',
      data: {
        labels: data.weeks.labels,
        datasets: [
          {
            label: 'Planned hours',
            data: data.weeks.planned,
            backgroundColor: weekColors.map(function (color) { return color.background; }),
            borderColor: weekColors.map(function (color) { return color.border; }),
            borderWidth: 1,
            borderRadius: 3
          },
          {
            label: 'Completed hours',
            data: data.weeks.completed,
            backgroundColor: weekColors.map(function (color) { return color.background; }),
            borderColor: weekColors.map(function (color) { return color.border; }),
            borderWidth: 1,
            borderRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, grid: { color: '#EEF2F7' }, title: { display: true, text: 'Hours' } }
        },
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true } },
          tooltip: { callbacks: { label: function (ctx) { return ctx.dataset.label + ': ' + ctx.parsed.y + ' h'; } } }
        }
      }
    });
  }
})();
