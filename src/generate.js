const fs = require('fs');
const path = require('path');
const { mergeDocx } = require('./merge');
const { docxToPdf, pdfToPng, openFile } = require('./convert');
const {
  getMedTechConfig,
  normalizeMedTechKey,
  resolveMedTech,
  resolveRecordPngTemplatePath,
  resolveTemplatePath,
} = require('./config');
const {
  buildRecordPngBaseName,
  sanitizeFilename,
  timestampLabel,
  projectPath,
} = require('./utils');

function getAvailableRecordPngPath(recordOutputDir, recordBaseName) {
  const firstPath = path.join(recordOutputDir, `${recordBaseName}.png`);

  if (!fs.existsSync(firstPath)) {
    return firstPath;
  }

  let amendmentNumber = 1;
  while (true) {
    const amendedPath = path.join(
      recordOutputDir,
      `${recordBaseName}_amended${amendmentNumber}.png`
    );

    if (!fs.existsSync(amendedPath)) {
      return amendedPath;
    }

    amendmentNumber += 1;
  }
}

async function generateRecordPng({ sheetName, row, recordOutputDir, runLabel }) {
  const templatePath = resolveRecordPngTemplatePath(sheetName);
  const recordBaseName = buildRecordPngBaseName(row, sheetName);
  const tempBaseName = `${sanitizeFilename(recordBaseName)}_record_${runLabel}`;

  fs.mkdirSync(recordOutputDir, { recursive: true });

  const tempDocxPath = path.join(recordOutputDir, `${tempBaseName}.docx`);
  const tempPdfPath = path.join(recordOutputDir, `${tempBaseName}.pdf`);
  const pngPath = getAvailableRecordPngPath(recordOutputDir, recordBaseName);

  try {
    const docxBuffer = mergeDocx(templatePath, row);
    fs.writeFileSync(tempDocxPath, docxBuffer);
    docxToPdf(tempDocxPath, tempPdfPath);
    await pdfToPng(tempPdfPath, pngPath);

    return pngPath;
  } finally {
    if (fs.existsSync(tempDocxPath)) {
      fs.unlinkSync(tempDocxPath);
    }

    if (fs.existsSync(tempPdfPath)) {
      fs.unlinkSync(tempPdfPath);
    }
  }
}

async function generateOneReport({ sheetName, row, formats, openPdf = false, medTech }) {
  const medTechKey = normalizeMedTechKey(medTech) || resolveMedTech(row);
  const medTechConfig = getMedTechConfig(medTechKey);
  const templatePath = resolveTemplatePath(sheetName, medTechKey);
  const patientName = sanitizeFilename(row.Name || row.name || 'unknown');
  const safeSheetName = sanitizeFilename(sheetName);
  const runLabel = timestampLabel();
  const baseName = `${patientName}_${safeSheetName}_${runLabel}`;

  const outputDir = projectPath('output');
  const reportsOutputDir = path.join(outputDir, 'reports');
  const recordOutputDir = path.join(outputDir, 'record-images');
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(reportsOutputDir, { recursive: true });

  const docxPath = path.join(reportsOutputDir, `${baseName}.docx`);
  const pdfPath = path.join(reportsOutputDir, `${baseName}.pdf`);
  const pngPath = path.join(reportsOutputDir, `${baseName}.png`);

  const wantsDocx = formats.includes('docx');
  const wantsPdf = formats.includes('pdf');
  const wantsPng = formats.includes('png');
  const wantsRecordPng = formats.includes('record_png');
  const wantsStandardOutput = wantsDocx || wantsPdf || wantsPng;

  const created = { docx: null, pdf: null, png: null, recordPng: null };

  if (wantsStandardOutput) {
    try {
      const docxBuffer = mergeDocx(templatePath, row);
      fs.writeFileSync(docxPath, docxBuffer);

      if (wantsDocx) {
        created.docx = docxPath;
      }

      if (wantsPdf || wantsPng) {
        docxToPdf(docxPath, pdfPath);
        created.pdf = pdfPath;
      }

      if (wantsPng) {
        await pdfToPng(pdfPath, pngPath);
        created.png = pngPath;
      }

      if (!wantsPdf && fs.existsSync(pdfPath)) {
        fs.unlinkSync(pdfPath);
        created.pdf = null;
      }

      if (openPdf && created.pdf) {
        openFile(created.pdf);
      }
    } finally {
      if (!wantsDocx && fs.existsSync(docxPath)) {
        fs.unlinkSync(docxPath);
      }
    }
  }

  if (wantsRecordPng) {
    created.recordPng = await generateRecordPng({
      sheetName,
      row,
      recordOutputDir,
      runLabel,
    });
  }

  const primaryFile = created.pdf || created.docx || created.png || created.recordPng;

  return {
    sheetName,
    medTech: medTechKey,
    medTechLabel: medTechConfig.label,
    templatePath,
    patientName: row.Name || row.name || '',
    baseName,
    outputDir,
    reportsOutputDir,
    recordOutputDir,
    files: created,
    primaryFile,
  };
}

module.exports = {
  generateOneReport,
};
