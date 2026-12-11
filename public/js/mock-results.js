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

  var palette = {
    correct: '#059669',
    wrong: '#dc2626',
    unattempted: '#cbd5e1',
    navy: '#0F172A',
    grid: 'rgba(148, 163, 184, 0.25)'
  };

  Chart.defaults.font.family = '"Segoe UI", -apple-system, Roboto, sans-serif';
  Chart.defaults.color = '#475569';

  var subjectCanvas = document.getElementById('subjectChart');
  if (subjectCanvas) {
    new Chart(subjectCanvas, {
      type: 'bar',
      data: {
        labels: data.subjects.labels,
        datasets: [
          { label: 'Correct', data: data.subjects.correct, backgroundColor: palette.correct, borderRadius: 4 },
          { label: 'Wrong', data: data.subjects.wrong, backgroundColor: palette.wrong, borderRadius: 4 },
          { label: 'Unattempted', data: data.subjects.unattempted, backgroundColor: palette.unattempted, borderRadius: 4 }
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
    new Chart(difficultyCanvas, {
      type: 'doughnut',
      data: {
        labels: data.difficulties.labels,
        datasets: [
          {
            data: data.difficulties.correct,
            backgroundColor: [palette.correct, '#0d9488', '#4F46E5'],
            borderWidth: 0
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
