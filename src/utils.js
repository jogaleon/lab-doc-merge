const path = require('path');

function sanitizeFilename(value) {
  return String(value ?? 'unknown')
    .trim()
    .replace(/[^\w.-]+/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 80);
}

function todayFolderName(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function timestampLabel(date = new Date()) {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, '');
}

function projectPath(...parts) {
  return path.join(__dirname, '..', ...parts);
}

function isTruthyMergeFlag(value) {
  if (value === true || value === 1) return true;
  const normalized = String(value ?? '').trim().toLowerCase();
  return normalized === 'true' || normalized === 'yes' || normalized === '1';
}

function normalizeRow(row) {
  const normalized = {};

  for (const [key, value] of Object.entries(row)) {
    if (value === null || value === undefined) {
      normalized[key] = '';
      continue;
    }

    if (value instanceof Date) {
      normalized[key] = value.toLocaleDateString('en-US');
      continue;
    }

    normalized[key] = String(value);
  }

  return normalized;
}

function parseFormats(value, fallback = ['pdf']) {
  if (Array.isArray(value) && value.length > 0) {
    return value.map((item) => String(item).trim().toLowerCase()).filter(Boolean);
  }

  if (typeof value === 'string' && value.trim()) {
    return value
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
  }

  return fallback;
}

module.exports = {
  sanitizeFilename,
  todayFolderName,
  timestampLabel,
  projectPath,
  isTruthyMergeFlag,
  normalizeRow,
  parseFormats,
};
