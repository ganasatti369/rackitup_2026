'use strict';
/**
 * Reports whether .env.example contains real secret values or genuine placeholders.
 * Prints key names and a classification only - never the values themselves.
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

function parse(file) {
  const out = new Map();
  if (!fs.existsSync(file)) return out;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    out.set(trimmed.slice(0, eq).trim(), trimmed.slice(eq + 1).trim());
  }
  return out;
}

const example = parse(path.join(root, '.env.example'));
const actual = parse(path.join(root, '.env'));

const SECRET_KEYS = /SECRET|KEY|PASSWORD|TOKEN/i;
const PLACEHOLDER = /^<.*>$|^$|^changeme$/i;

let problems = 0;

for (const [key, value] of example) {
  const looksPlaceholder = PLACEHOLDER.test(value);
  const matchesReal = actual.has(key) && actual.get(key) === value && value.length > 0;
  const longRandom = value.length >= 24 && /^[A-Za-z0-9+/=_-]+$/.test(value);
  const suspicious = SECRET_KEYS.test(key) && !looksPlaceholder && (matchesReal || longRandom);

  let verdict = 'placeholder';
  if (suspicious) {
    verdict = matchesReal ? 'REAL VALUE (identical to .env)' : 'LOOKS LIKE A REAL SECRET';
    problems += 1;
  } else if (!looksPlaceholder && SECRET_KEYS.test(key)) {
    verdict = 'literal but not secret-shaped';
  } else if (!looksPlaceholder) {
    verdict = 'plain value';
  }

  console.log(`${key.padEnd(24)} ${verdict}${value ? `  (len ${value.length})` : ''}`);
}

console.log(
  problems === 0
    ? '\n.env.example is safe to commit: no real secrets detected'
    : `\n${problems} secret-shaped value(s) in .env.example - fix before committing`
);

process.exit(problems === 0 ? 0 : 1);
