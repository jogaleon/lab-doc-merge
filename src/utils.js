const path = require('path');

function sanitizeFilename(value) {
  return String(value ?? 'unknown')
    .trim()
    .replace(/[^\w.-]+/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 80);
}

function sanitizeRecordFilename(value) {
  return String(value ?? '')
    .toUpperCase()
    .replace(/[<>:"/\\|?*]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildRecordPngBaseName(row, sheetName) {
  const name = sanitizeRecordFilename(row.Name || row.name || 'UNKNOWN');
  const age = sanitizeRecordFilename(row.Age || row.age || '');
  const sex = sanitizeRecordFilename(row.Sex || row.sex || '').charAt(0);
  const testName = sanitizeRecordFilename(sheetName || 'TEST');
  const ageSex = `${age}${sex}`;

  return `${name} - ${ageSex} (${testName})`;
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
    const normalizedKey = String(key ?? '').trim();
    if (!normalizedKey) continue;

    if (value === null || value === undefined) {
      normalized[normalizedKey] = '';
      continue;
    }

    if (value instanceof Date) {
      normalized[normalizedKey] = value.toLocaleDateString('en-US');
      continue;
    }

    normalized[normalizedKey] = String(value);
  }

  for (const [key, value] of Object.entries({ ...normalized })) {
    const lowerKey = key.toLowerCase();
    const collapsedKey = key.replace(/\s+/g, '');
    const collapsedLowerKey = collapsedKey.toLowerCase();
    const underscoreKey = key.replace(/\s+/g, '_');

    if (!(lowerKey in normalized)) normalized[lowerKey] = value;
    if (!(collapsedKey in normalized)) normalized[collapsedKey] = value;
    if (!(collapsedLowerKey in normalized)) normalized[collapsedLowerKey] = value;
    if (!(underscoreKey in normalized)) normalized[underscoreKey] = value;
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
  sanitizeRecordFilename,
  buildRecordPngBaseName,
  todayFolderName,
  timestampLabel,
  projectPath,
  isTruthyMergeFlag,
  normalizeRow,
  parseFormats,
};
