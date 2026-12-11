'use strict';

const DAY_MS = 86400000;

/** Parses yyyy-mm-dd into a UTC epoch day. Avoids local-timezone drift. */
function toDay(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function addDays(iso, days) {
  return new Date(toDay(iso) + days * DAY_MS).toISOString().slice(0, 10);
}

function daysBetween(fromIso, toIso) {
  return Math.round((toDay(toIso) - toDay(fromIso)) / DAY_MS);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** "2026-03-14" -> "14 Mar 2026" (rendered in UTC so it never shifts a day). */
function formatDate(iso) {
  if (!isValidIsoDate(iso)) return '-';
  return new Date(toDay(iso)).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
}

module.exports = { DAY_MS, toDay, addDays, daysBetween, todayIso, isValidIsoDate, formatDate };
