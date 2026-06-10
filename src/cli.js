const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const { loadConfig } = require('./config');
const { generateOneReport } = require('./generate');
const { isTruthyMergeFlag, parseFormats, projectPath } = require('./utils');

async function runCli({ formats, openPdf }) {
  const config = loadConfig();
  let generatedCount = 0;

  for (const [sheetName, sheetConfig] of Object.entries(config.sheets)) {
    const csvPath = projectPath(sheetConfig.csv);

    if (!fs.existsSync(csvPath)) {
      console.log(`Skipping ${sheetName}: CSV not found (${csvPath})`);
      continue;
    }

    const csvText = fs.readFileSync(csvPath, 'utf8');
    const rows = parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    for (const row of rows) {
      if (!isTruthyMergeFlag(row[config.mergeColumn])) {
        continue;
      }

      const result = await generateOneReport({
        sheetName,
        row,
        formats,
        openPdf,
      });

      generatedCount += 1;
      console.log(`Generated: ${result.primaryFile}`);
    }
  }

  if (generatedCount === 0) {
    console.log('No rows with Include_Merge=TRUE were found in available CSV files.');
  } else {
    console.log(`Done. Generated ${generatedCount} report(s).`);
  }
}

module.exports = {
  runCli,
};
