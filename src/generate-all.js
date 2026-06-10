const { loadConfig } = require('./config');
const { createBatchFiles } = require('./batch');
const { openFile } = require('./convert');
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

async function processSheet({
  sheetsClient,
  sheetName,
  config,
  formats,
  openPdf,
  medTech,
}) {
  const generated = [];
  const errors = [];
  const updateContexts = [];
  let scannedRows = 0;

  const { headers, rows } = await readSheetRows(sheetsClient, sheetName, config);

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
        medTech,
      });

      generated.push({
        sheetName,
        rowNumber: row.__rowNumber,
        patientName: result.patientName,
        medTech: result.medTech,
        files: result.files,
        primaryFile: result.primaryFile,
      });

      updateContexts.push({
        sheetName,
        headers,
        rowNumber: row.__rowNumber,
        result,
      });
    } catch (error) {
      errors.push({
        sheetName,
        rowNumber: row.__rowNumber,
        patientName: row.Name || '',
        error: error.message || 'Unknown error',
      });
    }
  }

  return { generated, errors, scannedRows, updateContexts };
}

function getBatchPrimaryFile(batchFiles) {
  return batchFiles.pdf || batchFiles.docx || null;
}

async function applyAllSheetUpdates({ sheetsClient, config, updateContexts, batchFiles }) {
  const updatesBySheet = new Map();
  const batchPrimaryFile = getBatchPrimaryFile(batchFiles);

  for (const context of updateContexts) {
    const result = batchPrimaryFile
      ? { ...context.result, primaryFile: batchPrimaryFile }
      : context.result;
    const updates = buildPostGenerateUpdates(
      context.headers,
      context.rowNumber,
      result,
      config
    );

    if (!updatesBySheet.has(context.sheetName)) {
      updatesBySheet.set(context.sheetName, []);
    }

    updatesBySheet.get(context.sheetName).push(...updates);
  }

  for (const [targetSheetName, updates] of updatesBySheet) {
    await applySheetUpdates(sheetsClient, targetSheetName, updates);
  }
}

async function generateAllIncluded({
  formats,
  openPdf,
  sheetName,
  sheetNames,
  medTech,
  batchPrinting = false,
}) {
  const config = loadConfig();
  const sheetsClient = await getSheetsClient();
  const targets = resolveTargetSheets(sheetName, sheetNames);

  const generated = [];
  const errors = [];
  const updateContexts = [];
  let scannedRows = 0;
  let reportsOutputDir = null;

  for (const targetSheet of targets) {
    const result = await processSheet({
      sheetsClient,
      sheetName: targetSheet,
      config,
      formats,
      openPdf: batchPrinting ? false : openPdf,
      medTech,
    });

    generated.push(...result.generated);
    errors.push(...result.errors);
    updateContexts.push(...result.updateContexts);
    scannedRows += result.scannedRows;

    reportsOutputDir = reportsOutputDir || result.updateContexts[0]?.result.reportsOutputDir;
  }

  const batchFiles =
    batchPrinting && reportsOutputDir
      ? await createBatchFiles({
          generated,
          formats,
          reportsOutputDir,
          scopeLabel: targets.length === 1 ? targets[0] : 'ALL',
          openPdf,
        })
      : { pdf: null, docx: null };

  if (batchPrinting && generated.length === 1 && openPdf && generated[0].files?.pdf) {
    openFile(generated[0].files.pdf);
  }

  await applyAllSheetUpdates({
    sheetsClient,
    config,
    updateContexts,
    batchFiles,
  });

  return {
    generatedCount: generated.length,
    errorCount: errors.length,
    scannedRows,
    sheetNames: targets,
    batchPrinting,
    batchFiles,
    generated,
    errors,
  };
}

module.exports = {
  generateAllIncluded,
  resolveTargetSheets,
};
