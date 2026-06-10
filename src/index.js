require('dotenv').config();

const { createServer } = require('./server');
const { runCli } = require('./cli');
const { parseFormats } = require('./utils');

const isCliMode = process.argv.includes('--cli');

async function main() {
  const defaultFormats = parseFormats(process.env.OUTPUT_FORMATS, ['pdf']);
  const autoOpenPdf = String(process.env.AUTO_OPEN_PDF ?? 'true').toLowerCase() !== 'false';

  if (isCliMode) {
    await runCli({ formats: defaultFormats, openPdf: autoOpenPdf });
    return;
  }

  const port = Number(process.env.PORT || 3456);
  const apiKey = process.env.API_KEY || '';

  await createServer({
    port,
    apiKey,
    defaultFormats,
    autoOpenPdf,
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
