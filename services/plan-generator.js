'use strict';

const LEVEL_FACTOR = { beginner: 1.4, intermediate: 1.0, advanced: 0.75 };
const PRODUCTIVE_DAYS_PER_WEEK = 5.5;
const MILESTONE_HOURS = 3;
const DAY_MS = 86400000;

const toDay = (iso) => {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const addDays = (iso, n) => new Date(toDay(iso) + n * DAY_MS).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((toDay(b) - toDay(a)) / DAY_MS);
const round1 = (n) => Math.round(n * 10) / 10;

function orderTopics(topics, level) {
  const rank = { easy: 0, medium: 1, hard: 2 };
  return [...topics].sort((a, b) => {
    if (level === 'beginner') {
      return (rank[a.difficulty] ?? 1) - (rank[b.difficulty] ?? 1) || a.orderIndex - b.orderIndex;
    }
    return Number(b.isHighWeightage) - Number(a.isHighWeightage) || a.orderIndex - b.orderIndex;
  });
}

/**
 * Turns a curriculum tree plus three inputs into an ordered, week-by-week plan.
 * Pure function: no DB, no HTTP. Everything it needs is in the arguments.
 *
 * @param {object} input
 * @param {Array}  input.curriculum [{ subjectId, subjectName, weightage, topics:[{id,name,difficulty,estHours,isHighWeightage,orderIndex}] }]
 * @param {'beginner'|'intermediate'|'advanced'} input.level
 * @param {number} input.dailyHours 1..12
 * @param {string} input.startDate  yyyy-mm-dd
 * @param {string} input.targetDate yyyy-mm-dd
 */
function generatePlan({ curriculum, level = 'beginner', dailyHours = 3, startDate, targetDate }) {
  if (!Array.isArray(curriculum) || curriculum.length === 0) {
    throw new Error('generatePlan: curriculum is empty');
  }
  if (!startDate || !targetDate) {
    throw new Error('generatePlan: startDate and targetDate are required');
  }

  const factor = LEVEL_FACTOR[level] ?? 1;
  const daily = Math.min(12, Math.max(1, Number(dailyHours) || 3));
  const weeklyCapacity = daily * PRODUCTIVE_DAYS_PER_WEEK;
  const horizonDays = Math.max(14, daysBetween(startDate, targetDate));
  const availableHours = round1((horizonDays / 7) * weeklyCapacity);

  const subjects = [...curriculum].sort(
    (a, b) => b.weightage - a.weightage || String(a.subjectName).localeCompare(String(b.subjectName))
  );

  // 1. Flat, ordered work list: subject header -> its topics -> a milestone.
  const work = [];
  for (const subject of subjects) {
    work.push({
      kind: 'subject',
      subjectId: subject.subjectId,
      title: subject.subjectName,
      hours: 0,
      weightage: subject.weightage
    });

    for (const topic of orderTopics(subject.topics || [], level)) {
      work.push({
        kind: 'topic',
        subjectId: subject.subjectId,
        topicId: topic.id,
        title: topic.name,
        hours: round1((Number(topic.estHours) || 4) * factor),
        weightage: subject.weightage,
        orderIndex: topic.orderIndex
      });
    }

    work.push({
      kind: 'milestone',
      subjectId: subject.subjectId,
      title: `Mock test + revision: ${subject.subjectName}`,
      hours: MILESTONE_HOURS,
      weightage: subject.weightage
    });
  }

  const requiredHours = round1(work.reduce((sum, item) => sum + item.hours, 0));

  // 2. Compress: defer the lowest-weightage, latest topics until the horizon fits.
  const deferred = new Set();
  if (requiredHours > availableHours) {
    const candidates = work
      .filter((item) => item.kind === 'topic')
      .sort((a, b) => a.weightage - b.weightage || (b.orderIndex || 0) - (a.orderIndex || 0));

    let remaining = requiredHours;
    for (const candidate of candidates) {
      if (remaining <= availableHours) break;
      deferred.add(candidate);
      remaining = round1(remaining - candidate.hours);
    }
  }

  // 3. Assign sequence, week number and planned date.
  const live = work.filter((item) => !deferred.has(item));
  const plannedHours = round1(live.reduce((sum, item) => sum + item.hours, 0));

  let cumulative = 0;
  const nodes = live.map((item, index) => {
    const weekNo = Math.floor(cumulative / weeklyCapacity) + 1;
    const node = {
      nodeType: item.kind,
      topicId: item.kind === 'topic' ? item.topicId : null,
      subjectId: item.subjectId,
      title: item.title,
      sequenceNo: index + 1,
      weekNo,
      plannedDate: addDays(startDate, (weekNo - 1) * 7),
      estimatedHours: item.hours,
      status: 'pending'
    };
    cumulative = round1(cumulative + item.hours);
    return node;
  });

  const totalWeeks = Math.max(1, Math.ceil(cumulative / weeklyCapacity));

  return {
    nodes,
    stats: {
      totalTopics: live.filter((item) => item.kind === 'topic').length,
      deferredTopics: deferred.size,
      totalHours: plannedHours,
      requiredHours,
      availableHours,
      totalWeeks,
      endDate: addDays(startDate, (totalWeeks - 1) * 7),
      feasibility: Math.min(1, Math.round((availableHours / Math.max(requiredHours, 1)) * 100) / 100),
      isCompressed: deferred.size > 0
    }
  };
}

module.exports = {
  generatePlan,
  LEVEL_FACTOR,
  PRODUCTIVE_DAYS_PER_WEEK,
  addDays,
  daysBetween
};
