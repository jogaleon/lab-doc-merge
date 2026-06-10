const fs = require('fs');
const path = require('path');
const DocxMerger = require('docx-merger');
const { PDFDocument } = require('pdf-lib');
const { openFile } = require('./convert');
const { sanitizeFilename, timestampLabel } = require('./utils');

async function mergePdfFiles(inputPaths, outputPath) {
  if (inputPaths.length < 2) return null;

  const mergedPdf = await PDFDocument.create();

  for (const inputPath of inputPaths) {
    const sourcePdf = await PDFDocument.load(fs.readFileSync(inputPath));
    const pages = await mergedPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
    pages.forEach((page) => mergedPdf.addPage(page));
  }

  fs.writeFileSync(outputPath, await mergedPdf.save());
  return outputPath;
}

function mergeDocxFiles(inputPaths, outputPath) {
  if (inputPaths.length < 2) return Promise.resolve(null);

  const files = inputPaths.map((inputPath) => fs.readFileSync(inputPath, 'binary'));
  const merger = new DocxMerger({}, files);

  return new Promise((resolve) => {
    merger.save('nodebuffer', (data) => {
      fs.writeFileSync(outputPath, data);
      resolve(outputPath);
    });
  });
}

function uniqueExisting(paths) {
  return [...new Set(paths.filter((filePath) => filePath && fs.existsSync(filePath)))];
}

function removeFiles(paths) {
  for (const filePath of uniqueExisting(paths)) {
    fs.unlinkSync(filePath);
  }
}

async function createBatchFiles({ generated, formats, reportsOutputDir, scopeLabel, openPdf }) {
  if (generated.length < 2) {
    return { pdf: null, docx: null };
  }

  fs.mkdirSync(reportsOutputDir, { recursive: true });

  const safeScope = sanitizeFilename(scopeLabel || 'ALL');
  const batchBaseName = `BATCH_${safeScope}_${timestampLabel()}`;
  const batchFiles = { pdf: null, docx: null };

  const pdfInputs = uniqueExisting(generated.map((item) => item.files?.pdf));
  const docxInputs = uniqueExisting(generated.map((item) => item.files?.docx));

  if (formats.includes('pdf') && pdfInputs.length > 1) {
    batchFiles.pdf = await mergePdfFiles(
      pdfInputs,
      path.join(reportsOutputDir, `${batchBaseName}.pdf`)
    );
    removeFiles(pdfInputs);
  }

  if (formats.includes('docx') && docxInputs.length > 1) {
    batchFiles.docx = await mergeDocxFiles(
      docxInputs,
      path.join(reportsOutputDir, `${batchBaseName}.docx`)
    );
    removeFiles(docxInputs);
  }

  if (openPdf && batchFiles.pdf) {
    openFile(batchFiles.pdf);
  }

  return batchFiles;
}

module.exports = {
  createBatchFiles,
};
