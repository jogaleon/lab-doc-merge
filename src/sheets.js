const fs = require('fs');
const { google } = require('googleapis');
const { loadConfig } = require('./config');
const { projectPath } = require('./utils');

function getSpreadsheetId() {
  const spreadsheetId = process.env.SPREADSHEET_ID?.trim();
  if (!spreadsheetId) {
    throw new Error('SPREADSHEET_ID is not set in .env');
  }
  return spreadsheetId;
}

function getCredentialsPath() {
  const configured = process.env.GOOGLE_CREDENTIALS_PATH?.trim();
  const credentialsPath = configured ? projectPath(configured) : projectPath('credentials.json');

  if (!fs.existsSync(credentialsPath)) {
    throw new Error(
      `Google credentials not found at ${credentialsPath}. See docs/google-sheets-setup.md`
    );
  }

  return credentialsPath;
}

async function getSheetsClient() {
  const auth = new google.auth.GoogleAuth({
    keyFile: getCredentialsPath(),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return google.sheets({ version: 'v4', auth });
}

function quoteSheetName(sheetName) {
  return `'${String(sheetName).replace(/'/g, "''")}'`;
}

function columnIndexToLetter(index) {
  let columnNumber = index + 1;
  let letters = '';

  while (columnNumber > 0) {
    const remainder = (columnNumber - 1) % 26;
    letters = String.fromCharCode(65 + remainder) + letters;
    columnNumber = Math.floor((columnNumber - 1) / 26);
  }

  return letters;
}

function rowsToObjects(headers, valueRows) {
  const normalizedHeaders = headers.map((header) => String(header ?? '').trim());

  return valueRows.map((values, rowOffset) => {
    const row = { __rowNumber: rowOffset + 2 };

    normalizedHeaders.forEach((header, index) => {
      if (!header) return;
      row[header] = values[index] ?? '';
    });

    return row;
  });
}

async function readSheetRows(sheetsClient, sheetName, config = loadConfig()) {
  const lastColumn = config.lastColumnToRead || 'AZ';
  const maxRows = Number(config.maxRowsToRead || 500);
  const range = `${quoteSheetName(sheetName)}!A1:${lastColumn}${maxRows}`;
  const response = await sheetsClient.spreadsheets.values.get({
    spreadsheetId: getSpreadsheetId(),
    range,
  });

  const values = response.data.values || [];
  if (values.length === 0) {
    return { headers: [], rows: [] };
  }

  const [headers, ...valueRows] = values;
  const normalizedHeaders = headers.map((header) => String(header ?? '').trim());

  return {
    headers: normalizedHeaders,
    rows: rowsToObjects(normalizedHeaders, valueRows),
    range,
  };
}

async function applySheetUpdates(sheetsClient, sheetName, updates) {
  if (updates.length === 0) return;

  const data = updates.map((update) => ({
    range: `${quoteSheetName(sheetName)}!${update.a1}`,
    values: [[update.value]],
  }));

  await sheetsClient.spreadsheets.values.batchUpdate({
    spreadsheetId: getSpreadsheetId(),
    requestBody: {
      valueInputOption: 'RAW',
      data,
    },
  });
}

function buildPostGenerateUpdates(headers, rowNumber, result, config) {
  const updates = [];
  const fileColumnIndex = headers.indexOf(config.fileColumn);
  const mergeColumnIndex = headers.indexOf(config.mergeColumn);

  if (fileColumnIndex >= 0 && result.primaryFile) {
    updates.push({
      a1: `${columnIndexToLetter(fileColumnIndex)}${rowNumber}`,
      value: result.primaryFile,
    });
  }

  if (mergeColumnIndex >= 0) {
    updates.push({
      a1: `${columnIndexToLetter(mergeColumnIndex)}${rowNumber}`,
      value: false,
    });
  }

  return updates;
}

module.exports = {
  getSpreadsheetId,
  getSheetsClient,
  readSheetRows,
  applySheetUpdates,
  buildPostGenerateUpdates,
};
