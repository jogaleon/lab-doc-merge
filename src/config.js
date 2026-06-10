const fs = require('fs');
const path = require('path');
const { projectPath } = require('./utils');

let cachedConfig = null;

const MED_TECH_ALIASES = {
  primary: 'primary',
  '1': 'primary',
  p: 'primary',
  main: 'primary',
  relief: 'reliever',
  reliever: 'reliever',
  reliver: 'reliever',
  '2': 'reliever',
  r: 'reliever',
  backup: 'reliever',
};

function loadConfig() {
  if (cachedConfig) return cachedConfig;

  const configPath = projectPath('config.json');
  const raw = fs.readFileSync(configPath, 'utf8');
  cachedConfig = JSON.parse(raw);
  return cachedConfig;
}

function normalizeMedTechKey(value) {
  if (value === null || value === undefined) return null;

  const normalized = String(value).trim().toLowerCase();
  if (!normalized) return null;

  if (MED_TECH_ALIASES[normalized]) {
    return MED_TECH_ALIASES[normalized];
  }

  const config = loadConfig();
  const medTechKeys = Object.keys(config.medTechs || {});

  const exactMatch = medTechKeys.find((key) => key.toLowerCase() === normalized);
  if (exactMatch) return exactMatch;

  const labelMatch = medTechKeys.find(
    (key) => String(config.medTechs[key].label || '').trim().toLowerCase() === normalized
  );
  if (labelMatch) return labelMatch;

  return null;
}

function resolveMedTech(row = {}) {
  const config = loadConfig();
  const fromRow = normalizeMedTechKey(row[config.medTechColumn]);
  if (fromRow) return fromRow;

  const fromEnv = normalizeMedTechKey(process.env.ACTIVE_MED_TECH);
  if (fromEnv) return fromEnv;

  return config.defaultMedTech || 'primary';
}

function getMedTechOptions() {
  const config = loadConfig();

  return Object.entries(config.medTechs || {}).map(([key, value]) => ({
    key,
    label: value.label || key,
  }));
}

function getMedTechConfig(medTechKey) {
  const config = loadConfig();
  const medTechConfig = config.medTechs?.[medTechKey];

  if (!medTechConfig) {
    const available = Object.keys(config.medTechs || {}).join(', ');
    throw new Error(`Unknown med tech "${medTechKey}". Available: ${available}`);
  }

  return medTechConfig;
}

function getSheetConfig(sheetName) {
  const config = loadConfig();
  const sheetConfig = config.sheets[sheetName];

  if (!sheetConfig) {
    const available = Object.keys(config.sheets).join(', ');
    throw new Error(`Unknown sheet "${sheetName}". Available sheets: ${available}`);
  }

  return sheetConfig;
}

function resolveTemplatePath(sheetName, medTechKey) {
  const sheetConfig = getSheetConfig(sheetName);
  const medTechConfig = getMedTechConfig(medTechKey);
  const templateFile = sheetConfig.templateFile || sheetConfig.template;

  if (!templateFile) {
    throw new Error(`No templateFile configured for sheet "${sheetName}"`);
  }

  if (sheetConfig.template && !sheetConfig.templateFile) {
    return sheetConfig.template;
  }

  const relativePath = path.join(medTechConfig.templateFolder, path.basename(templateFile));
  const absolutePath = projectPath(relativePath);

  if (!fs.existsSync(absolutePath)) {
    throw new Error(
      `Template not found for ${medTechConfig.label} on sheet "${sheetName}": ${absolutePath}`
    );
  }

  return relativePath;
}

function resolveRecordPngTemplatePath(sheetName) {
  const config = loadConfig();
  const sheetConfig = getSheetConfig(sheetName);
  const templateFile = sheetConfig.recordPngTemplateFile || sheetConfig.templateFile;
  const templateFolder = config.recordPngTemplateFolder || 'templates/records';

  if (!templateFile) {
    throw new Error(`No compact template configured for sheet "${sheetName}"`);
  }

  const relativePath = path.join(templateFolder, path.basename(templateFile));
  const absolutePath = projectPath(relativePath);

  if (!fs.existsSync(absolutePath)) {
    throw new Error(
      `Compact record PNG template not found for sheet "${sheetName}": ${absolutePath}`
    );
  }

  return relativePath;
}

module.exports = {
  loadConfig,
  getSheetConfig,
  getMedTechConfig,
  getMedTechOptions,
  normalizeMedTechKey,
  resolveMedTech,
  resolveRecordPngTemplatePath,
  resolveTemplatePath,
};
