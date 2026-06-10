/**
 * Google Apps Script — attach to your lab results spreadsheet.
 *
 * Setup:
 * 1. Extensions → Apps Script → paste this file
 * 2. Set LAB_PC_URL to your lab PC IP (example: http://192.168.1.50:3456/generate)
 * 3. Set API_KEY if you enabled it in .env
 * 4. Deploy → Test deployments is not required; use an installable onEdit trigger:
 *    Triggers → Add Trigger → onEdit → From spreadsheet → On edit
 *
 * Sheet column B must be Include_Merge (or change MERGE_COLUMN).
 */

const LAB_PC_URL = 'http://192.168.1.50:3456/generate';
const API_KEY = '';
const MERGE_COLUMN = 2; // B = Include_Merge
const HEADER_ROW = 1;

function onEdit(e) {
  if (!e || !e.range) return;

  const sheet = e.range.getSheet();
  const editedColumn = e.range.getColumn();
  const editedRow = e.range.getRow();

  if (editedRow === HEADER_ROW) return;
  if (editedColumn !== MERGE_COLUMN) return;
  if (e.value !== 'TRUE') return;

  const lastColumn = sheet.getLastColumn();
  const headers = sheet.getRange(HEADER_ROW, 1, 1, lastColumn).getValues()[0];
  const values = sheet.getRange(editedRow, 1, 1, lastColumn).getValues()[0];

  const row = {};
  headers.forEach(function (header, index) {
    if (!header) return;
    row[header] = values[index];
  });

  const payload = {
    sheetName: sheet.getName(),
    row: row,
    formats: ['pdf'],
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  };

  if (API_KEY) {
    options.headers = { 'x-api-key': API_KEY };
  }

  const response = UrlFetchApp.fetch(LAB_PC_URL, options);
  const status = response.getResponseCode();
  const body = response.getContentText();

  if (status < 200 || status >= 300) {
    throw new Error('Merge server error (' + status + '): ' + body);
  }

  const result = JSON.parse(body);
  const fileColumnIndex = headers.indexOf('File') + 1;

  if (fileColumnIndex > 0 && result.primaryFile) {
    sheet.getRange(editedRow, fileColumnIndex).setValue(result.primaryFile);
  }

  // Prevent accidental double-printing
  sheet.getRange(editedRow, MERGE_COLUMN).setValue(false);
}
