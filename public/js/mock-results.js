(function () {
  'use strict';

  var block = document.getElementById('mock-chart-data');
  if (!block || typeof Chart === 'undefined') return;

  var data;
  try {
    data = JSON.parse(block.textContent);
  } catch (err) {
    return;
  }

  var rangeColors = window.ExamPathChartColors;
  if (!rangeColors) return;

  var palette = {
    grid: 'rgba(148, 163, 184, 0.25)'
  };

  function accuracyColors(correct, wrong) {
    return correct.map(function (count, index) {
      var attempted = count + wrong[index];
      return rangeColors.getRangeColor(attempted ? (count / attempted) * 100 : 0, 0, 100);
    });
  }

  Chart.defaults.font.family = '"Segoe UI", -apple-system, Roboto, sans-serif';
  Chart.defaults.color = '#475569';

  var subjectCanvas = document.getElementById('subjectChart');
  if (subjectCanvas) {
    var subjectColors = accuracyColors(data.subjects.correct, data.subjects.wrong);
    new Chart(subjectCanvas, {
      type: 'bar',
      data: {
        labels: data.subjects.labels,
        datasets: [
          {
            label: 'Correct',
            data: data.subjects.correct,
            backgroundColor: subjectColors.map(function (color) { return color.background; }),
            borderColor: subjectColors.map(function (color) { return color.border; }),
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'Wrong',
            data: data.subjects.wrong,
            backgroundColor: subjectColors.map(function (color) { return color.background; }),
            borderColor: subjectColors.map(function (color) { return color.border; }),
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'Unattempted',
            data: data.subjects.unattempted,
            backgroundColor: subjectColors.map(function (color) { return color.background; }),
            borderColor: subjectColors.map(function (color) { return color.border; }),
            borderWidth: 1,
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: { stacked: true, beginAtZero: true, ticks: { precision: 0 }, grid: { color: palette.grid } }
        },
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } }
      }
    });
  }

  var difficultyCanvas = document.getElementById('difficultyChart');
  if (difficultyCanvas) {
    var difficultyColors = accuracyColors(data.difficulties.correct, data.difficulties.wrong);
    new Chart(difficultyCanvas, {
      type: 'doughnut',
      data: {
        labels: data.difficulties.labels,
        datasets: [
          {
            data: data.difficulties.correct,
            backgroundColor: difficultyColors.map(function (color) { return color.background; }),
            borderColor: difficultyColors.map(function (color) { return color.border; }),
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } },
          tooltip: {
            callbacks: {
              label: function (context) {
                var wrong = data.difficulties.wrong[context.dataIndex] || 0;
                var skipped = data.difficulties.unattempted[context.dataIndex] || 0;
                return context.label + ': ' + context.parsed + ' correct, ' + wrong + ' wrong, ' + skipped + ' skipped';
              }
            }
          }
        }
      }
    });
  }
})();
