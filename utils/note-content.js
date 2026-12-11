'use strict';

function cleanLegacyText(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseNoteSections(body, summary) {
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      if (parsed && typeof parsed.overview === 'string') {
        const keyPoints = Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [];
        const normaliseExample = (example) => ({
          prompt: example && typeof example.prompt === 'string' ? example.prompt : '',
          steps: Array.isArray(example && example.steps)
            ? example.steps.filter((step) => step && typeof step === 'object').map((step) => ({
                label: typeof step.label === 'string' ? step.label : '',
                text: typeof step.text === 'string' ? step.text : ''
              }))
            : []
        });
        return {
          overview: parsed.overview,
          coreConcepts: Array.isArray(parsed.coreConcepts)
            ? parsed.coreConcepts.filter((concept) => typeof concept === 'string')
            : [],
          keyPoints: keyPoints.filter((point) => point && typeof point === 'object').map((point) => ({
            lead: typeof point.lead === 'string' ? point.lead : '',
            text: typeof point.text === 'string' ? point.text : ''
          })),
          essentialFormulas: Array.isArray(parsed.essentialFormulas)
            ? parsed.essentialFormulas.filter((formula) => formula && typeof formula === 'object').map((formula) => ({
                title: typeof formula.title === 'string' ? formula.title : '',
                latex: typeof formula.latex === 'string' ? formula.latex : '',
                note: typeof formula.note === 'string' ? formula.note : ''
              }))
            : [],
          solvedExamples: Array.isArray(parsed.solvedExamples)
            ? parsed.solvedExamples.map(normaliseExample)
            : [normaliseExample(parsed.workedExample)],
          workedExample: normaliseExample(parsed.workedExample),
          examTraps: Array.isArray(parsed.examTraps)
            ? parsed.examTraps.filter((trap) => typeof trap === 'string')
            : Array.isArray(parsed.commonMistakes)
              ? parsed.commonMistakes.filter((trap) => typeof trap === 'string')
              : [],
          commonMistakes: Array.isArray(parsed.commonMistakes)
            ? parsed.commonMistakes.filter((mistake) => typeof mistake === 'string')
            : [],
          revisionChecklist: Array.isArray(parsed.revisionChecklist)
            ? parsed.revisionChecklist.filter((item) => typeof item === 'string')
            : [],
          quickSummary: typeof parsed.quickSummary === 'string' ? parsed.quickSummary : ''
        };
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
  }

  return {
    overview: cleanLegacyText(summary) || cleanLegacyText(body),
    coreConcepts: [],
    keyPoints: [],
    essentialFormulas: [],
    solvedExamples: [],
    workedExample: { prompt: '', steps: [] },
    examTraps: [],
    commonMistakes: [],
    revisionChecklist: [],
    quickSummary: ''
  };
}

function notePlainText(body, summary) {
  const sections = parseNoteSections(body, summary);
  const parts = [sections.overview];
  sections.coreConcepts.forEach((concept) => parts.push(concept));
  sections.keyPoints.forEach((point) => parts.push(`${point.lead || ''} ${point.text || ''}`));
  sections.essentialFormulas.forEach((formula) => {
    parts.push(`${formula.title || ''} ${formula.latex || ''} ${formula.note || ''}`);
  });
  sections.solvedExamples.forEach((example) => {
    parts.push(example.prompt);
    example.steps.forEach((step) => parts.push(`${step.label || ''} ${step.text || ''}`));
  });
  sections.examTraps.forEach((trap) => parts.push(trap));
  sections.revisionChecklist.forEach((item) => parts.push(item));
  if (sections.quickSummary) parts.push(sections.quickSummary);
  return parts.filter(Boolean).join('\n');
}

module.exports = { parseNoteSections, notePlainText };
