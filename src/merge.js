const fs = require('fs');
const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');
const { normalizeRow, projectPath } = require('./utils');

/**
 * Fills a .docx template using Autocrat-style tags: <<Name>>, <<WBC>>, etc.
 */
function mergeDocx(templateRelativePath, rowData) {
  const templatePath = projectPath(templateRelativePath);

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found: ${templatePath}`);
  }

  const content = fs.readFileSync(templatePath, 'binary');
  const zip = new PizZip(content);

  const doc = new Docxtemplater(zip, {
    delimiters: { start: '<<', end: '>>' },
    paragraphLoop: true,
    linebreaks: true,
    nullGetter: () => '',
  });

  doc.render(normalizeRow(rowData));

  return doc.getZip().generate({ type: 'nodebuffer' });
}

module.exports = {
  mergeDocx,
};
