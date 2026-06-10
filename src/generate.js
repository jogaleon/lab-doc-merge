const fs = require('fs');
const path = require('path');
const { mergeDocx } = require('./merge');
const { docxToPdf, pdfToPng, openFile } = require('./convert');
const { resolveMedTech, resolveTemplatePath, getMedTechConfig } = require('./config');
const { sanitizeFilename, timestampLabel, todayFolderName, projectPath } = require('./utils');

async function generateOneReport({ sheetName, row, formats, openPdf = false }) {
  const medTechKey = resolveMedTech(row);
  const medTechConfig = getMedTechConfig(medTechKey);
  const templatePath = resolveTemplatePath(sheetName, medTechKey);
  const patientName = sanitizeFilename(row.Name || row.name || 'unknown');
  const safeSheetName = sanitizeFilename(sheetName);
  const dateLabel = todayFolderName();
  const runLabel = timestampLabel();
  const baseName = `${patientName}_${safeSheetName}_${medTechKey}_${runLabel}`;

  const outputDir = projectPath('output', dateLabel);
  fs.mkdirSync(outputDir, { recursive: true });

  const docxPath = path.join(outputDir, `${baseName}.docx`);
  const pdfPath = path.join(outputDir, `${baseName}.pdf`);
  const pngPath = path.join(outputDir, `${baseName}.png`);

  const wantsDocx = formats.includes('docx');
  const wantsPdf = formats.includes('pdf');
  const wantsPng = formats.includes('png');

  const created = { docx: null, pdf: null, png: null };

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
    }

    if (openPdf && created.pdf) {
      openFile(created.pdf);
    }
  } finally {
    if (!wantsDocx && fs.existsSync(docxPath)) {
      fs.unlinkSync(docxPath);
    }
  }

  const primaryFile = created.pdf || created.docx || created.png;

  return {
    sheetName,
    medTech: medTechKey,
    medTechLabel: medTechConfig.label,
    templatePath,
    patientName: row.Name || row.name || '',
    baseName,
    outputDir,
    files: created,
    primaryFile,
  };
}

module.exports = {
  generateOneReport,
};
