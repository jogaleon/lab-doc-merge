const { loadConfig } = require('./config');
const { generateOneReport } = require('./generate');
const {
  getSheetsClient,
  readSheetRows,
  applySheetUpdates,
  buildPostGenerateUpdates,
} = require('./sheets');
const { isTruthyMergeFlag, parseFormats } = require('./utils');

function resolveTargetSheets(sheetName, sheetNames) {
  const config = loadConfig();
  const available = Object.keys(config.sheets);

  if (sheetName) {
    if (!config.sheets[sheetName]) {
      throw new Error(`Unknown sheet "${sheetName}". Available sheets: ${available.join(', ')}`);
    }
    return [sheetName];
  }

  if (Array.isArray(sheetNames) && sheetNames.length > 0) {
    for (const name of sheetNames) {
      if (!config.sheets[name]) {
        throw new Error(`Unknown sheet "${name}". Available sheets: ${available.join(', ')}`);
      }
    }
    return sheetNames;
  }

  return available;
}

async function processSheet({ sheetsClient, sheetName, config, formats, openPdf }) {
  const generated = [];
  const errors = [];
  let scannedRows = 0;

  const { headers, rows } = await readSheetRows(sheetsClient, sheetName);
  const sheetUpdates = [];

  for (const row of rows) {
    scannedRows += 1;

    if (!isTruthyMergeFlag(row[config.mergeColumn])) {
      continue;
    }

    const rowData = { ...row };
    delete rowData.__rowNumber;

    try {
      const result = await generateOneReport({
        sheetName,
        row: rowData,
        formats,
        openPdf,
      });

      generated.push({
        sheetName,
        rowNumber: row.__rowNumber,
        patientName: result.patientName,
        medTech: result.medTech,
        primaryFile: result.primaryFile,
      });

      sheetUpdates.push(
        ...buildPostGenerateUpdates(headers, row.__rowNumber, result, config)
      );
    } catch (error) {
      errors.push({
        sheetName,
        rowNumber: row.__rowNumber,
        patientName: row.Name || '',
        error: error.message || 'Unknown error',
      });
    }
  }

  await applySheetUpdates(sheetsClient, sheetName, sheetUpdates);

  return { generated, errors, scannedRows };
}

async function generateAllIncluded({ formats, openPdf, sheetName, sheetNames }) {
  const config = loadConfig();
  const sheetsClient = await getSheetsClient();
  const targets = resolveTargetSheets(sheetName, sheetNames);

  const generated = [];
  const errors = [];
  let scannedRows = 0;

  for (const targetSheet of targets) {
    const result = await processSheet({
      sheetsClient,
      sheetName: targetSheet,
      config,
      formats,
      openPdf,
    });

    generated.push(...result.generated);
    errors.push(...result.errors);
    scannedRows += result.scannedRows;
  }

  return {
    generatedCount: generated.length,
    errorCount: errors.length,
    scannedRows,
    sheetNames: targets,
    generated,
    errors,
  };
}

module.exports = {
  generateAllIncluded,
  resolveTargetSheets,
};
