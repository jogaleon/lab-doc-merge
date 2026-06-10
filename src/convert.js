const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const DEFAULT_LIBREOFFICE_PATHS = [
  'C:\\Program Files\\LibreOffice\\program\\soffice.exe',
  'C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe',
];

function getPdfConverter() {
  return String(process.env.PDF_CONVERTER || 'word').trim().toLowerCase();
}

function findLibreOfficePath() {
  if (process.env.LIBREOFFICE_PATH && fs.existsSync(process.env.LIBREOFFICE_PATH)) {
    return process.env.LIBREOFFICE_PATH;
  }

  for (const candidate of DEFAULT_LIBREOFFICE_PATHS) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

function docxToPdfWithWord(docxPath, pdfPath) {
  if (process.platform !== 'win32') {
    throw new Error('Word PDF conversion is only supported on Windows.');
  }

  const script = `
$ErrorActionPreference = "Stop"
$word = New-Object -ComObject Word.Application
$word.Visible = $false
try {
  $doc = $word.Documents.Open("${docxPath.replace(/\\/g, '\\\\')}")
  $doc.SaveAs([ref]"${pdfPath.replace(/\\/g, '\\\\')}", [ref]17)
  $doc.Close()
} finally {
  $word.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
}
`;

  execFileSync(
    'powershell',
    ['-NoProfile', '-NonInteractive', '-Command', script],
    { stdio: 'pipe' }
  );
}

function docxToPdfWithLibreOffice(docxPath, pdfPath) {
  const sofficePath = findLibreOfficePath();

  if (!sofficePath) {
    throw new Error(
      'LibreOffice not found. Install LibreOffice or set LIBREOFFICE_PATH in .env'
    );
  }

  const outputDir = path.dirname(pdfPath);
  fs.mkdirSync(outputDir, { recursive: true });

  execFileSync(
    sofficePath,
    [
      '--headless',
      '--nologo',
      '--nofirststartwizard',
      '--convert-to',
      'pdf',
      '--outdir',
      outputDir,
      docxPath,
    ],
    { stdio: 'pipe' }
  );

  const generatedPdfPath = path.join(
    outputDir,
    `${path.basename(docxPath, path.extname(docxPath))}.pdf`
  );

  if (!fs.existsSync(generatedPdfPath)) {
    throw new Error(`PDF was not created: ${generatedPdfPath}`);
  }

  if (path.resolve(generatedPdfPath) !== path.resolve(pdfPath)) {
    fs.renameSync(generatedPdfPath, pdfPath);
  }
}

function docxToPdf(docxPath, pdfPath) {
  const converter = getPdfConverter();

  if (converter === 'libreoffice') {
    docxToPdfWithLibreOffice(docxPath, pdfPath);
  } else if (converter === 'word') {
    docxToPdfWithWord(docxPath, pdfPath);
  } else {
    throw new Error(`Unknown PDF_CONVERTER "${converter}". Use "word" or "libreoffice".`);
  }

  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDF was not created: ${pdfPath}`);
  }
}

async function pdfToPng(pdfPath, pngPath) {
  const { pdf } = await import('pdf-to-img');
  const document = await pdf(pdfPath, { scale: 2 });
  let pageNumber = 1;

  for await (const image of document) {
    if (pageNumber === 1) {
      fs.writeFileSync(pngPath, image);
      return;
    }
    pageNumber += 1;
  }

  throw new Error(`Could not render PNG from PDF: ${pdfPath}`);
}

function openFile(filePath) {
  if (process.platform === 'win32') {
    execFileSync('cmd', ['/c', 'start', '', filePath], { stdio: 'ignore' });
    return;
  }

  if (process.platform === 'darwin') {
    execFileSync('open', [filePath], { stdio: 'ignore' });
    return;
  }

  execFileSync('xdg-open', [filePath], { stdio: 'ignore' });
}

module.exports = {
  docxToPdf,
  pdfToPng,
  openFile,
  getPdfConverter,
  findLibreOfficePath,
};
