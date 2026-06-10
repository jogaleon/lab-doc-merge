const fs = require('fs');
const express = require('express');
const { getMedTechOptions, loadConfig } = require('./config');
const { generateOneReport } = require('./generate');
const { generateAllIncluded } = require('./generate-all');
const { parseFormats, projectPath } = require('./utils');

function checkApiKey(req, res, apiKey) {
  if (!apiKey) return true;

  const provided = req.header('x-api-key');
  if (provided !== apiKey) {
    res.status(401).json({ ok: false, error: 'Invalid API key' });
    return false;
  }

  return true;
}

function createServer({ port, apiKey, defaultFormats, autoOpenPdf }) {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(express.static(projectPath('public')));
  app.use('/assets', express.static(projectPath('assets')));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'lab-doc-merge' });
  });

  app.get('/api/sheets', (_req, res) => {
    const config = loadConfig();
    res.json({
      ok: true,
      sheets: Object.keys(config.sheets),
      medTechs: getMedTechOptions(),
    });
  });

  app.get('/api/logo', (_req, res) => {
    const assetsDir = projectPath('assets');

    if (!fs.existsSync(assetsDir)) {
      return res.json({ ok: true, logoUrl: null });
    }

    const logoFile = fs
      .readdirSync(assetsDir)
      .find((file) => file.toLowerCase().endsWith('.png'));

    return res.json({
      ok: true,
      logoUrl: logoFile ? `/assets/${encodeURIComponent(logoFile)}` : null,
    });
  });

  app.post('/generate-all', async (req, res) => {
    try {
      if (!checkApiKey(req, res, apiKey)) return;

      const result = await generateAllIncluded({
        formats: parseFormats(req.body?.formats, defaultFormats),
        openPdf: autoOpenPdf,
        sheetName: req.body?.sheetName,
        sheetNames: req.body?.sheetNames,
        medTech: req.body?.medTech,
        batchPrinting: req.body?.batchPrinting === true,
      });

      return res.json({
        ok: true,
        ...result,
      });
    } catch (error) {
      console.error('Generate all failed:', error);
      return res.status(500).json({
        ok: false,
        error: error.message || 'Unknown error',
      });
    }
  });

  app.post('/generate', async (req, res) => {
    try {
      if (!checkApiKey(req, res, apiKey)) return;

      const { sheetName, row, formats } = req.body || {};

      if (!sheetName || !row || typeof row !== 'object') {
        return res.status(400).json({
          ok: false,
          error: 'Request body must include sheetName and row',
        });
      }

      const result = await generateOneReport({
        sheetName,
        row,
        formats: parseFormats(formats, defaultFormats),
        openPdf: autoOpenPdf,
        medTech: req.body?.medTech,
      });

      return res.json({
        ok: true,
        primaryFile: result.primaryFile,
        files: result.files,
        medTech: result.medTech,
        medTechLabel: result.medTechLabel,
      });
    } catch (error) {
      console.error('Generate failed:', error);
      return res.status(500).json({
        ok: false,
        error: error.message || 'Unknown error',
      });
    }
  });

  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`Lab doc merge server listening on http://localhost:${port}`);
      console.log(`Open http://localhost:${port} to generate included reports`);
      resolve(server);
    });
  });
}

module.exports = {
  createServer,
};
