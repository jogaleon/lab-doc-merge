# lab-doc-merge

Generate lab result documents from Google Sheets — a faster, simpler replacement for Autocrat.

## What it does

1. Med tech enters results in Google Sheets (5 tabs, fixed columns).
2. Check `Include_Merge` on rows that are ready to print.
3. Click **Generate all included reports** on the local server page.
4. PDFs are saved locally and open on the med tech laptop for printing.

## Project layout

```text
lab-doc-merge/
  config.json          # maps each sheet tab → template file
  src/
    index.js           # starts the server (default)
    server.js          # web UI + generate-all API
    generate-all.js    # batch from Google Sheets
    sheets.js          # Google Sheets API read/write
    generate.js        # builds one patient report
    merge.js           # fills <<placeholders>> in .docx
    convert.js         # DOCX → PDF → PNG (Windows + Word)
  templates/           # put your .docx templates here
  output/              # generated files (`reports/`, `record-images/`)
  public/              # browser button UI
```

## Setup

**Step-by-step checklist (with your current progress):** `docs/setup-checklist.md`

### 1. Install dependencies

```bash
cd lab-doc-merge
npm install
copy .env.example .env
```

Requirements:

- **Node.js 18+** — install current **LTS 24.16.0** (see below)
- **LibreOffice** (recommended, free) **or** Microsoft Word for PDF conversion

### Node.js (Windows)

**Option A — Installer (simplest)**

1. Go to [https://nodejs.org](https://nodejs.org)
2. Download the **LTS** installer — currently **24.16.0**
3. Run the installer (keep “Add to PATH” checked)
4. Close and reopen PowerShell / Cursor terminal
5. Verify:

```bash
node -v
npm -v
```

You should see `v24.16.0` (or another 24.x LTS build). Anything **18+** works with this project.

**Option B — nvm-windows (if you need multiple Node versions)**

1. Install [nvm-windows](https://github.com/coreybutler/nvm-windows/releases)
2. In a new terminal:

```bash
nvm install 24
nvm use 24
node -v
```

Then reinstall project dependencies:

```bash
cd lab-doc-merge
npm install
```

### PowerShell: `npm` blocked by execution policy

If you see *"running scripts is disabled on this system"* when running `npm install`, use **one** of these:

**Quick fix (this terminal only):**

```powershell
npm.cmd install
```

**Permanent fix (recommended, current user only):**

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then close and reopen PowerShell. After that, plain `npm install` works.

**Alternative:** use **Command Prompt** (`cmd`) instead of PowerShell — `npm install` works there without policy changes.

### PDF conversion: LibreOffice vs Word

Set in `.env`:

```env
PDF_CONVERTER=libreoffice
```

**LibreOffice (recommended)**

1. Install from [https://www.libreoffice.org/download](https://www.libreoffice.org/download)
2. Default path is usually fine: `C:\Program Files\LibreOffice\program\soffice.exe`
3. If installed elsewhere, set `LIBREOFFICE_PATH` in `.env`

**Microsoft Word**

```env
PDF_CONVERTER=word
```

Requires Word installed on the lab PC. Layout usually matches your `.docx` templates very closely.

**Note:** LibreOffice may shift spacing slightly vs Word. After switching, print one CBC test report and compare to your current Autocrat output.

### 2. Add templates (primary + reliever med techs)

Each med tech needs their own templates (name, license, signature in the footer):

```text
templates/primary/   ← 5 .docx files (one per sheet tab)
templates/relief/    ← 5 .docx files for the reliever (same names, different footer)
```

See `templates/README.md` and `docs/med-techs.md`.

**Who is on shift?** Either:

- choose **Primary Med Tech** or **Reliever Med Tech** from the dashboard dropdown, or
- add a `Med_Tech` column on the sheet (`primary` / `reliever`)

Configured sheet tabs (must match Google Sheets exactly):

`CBC`, `Blood Chem`, `Lipid Profile`, `HGBA1C`, `Thyroid`

Column reference: `docs/columns.md`

### 3. Start the local server

```bash
npm start
```

Or double-click `scripts/start-server.bat`.

Server runs at `http://localhost:3456`.

### 4. Connect Google Sheets (one-time API setup)

Follow `docs/google-sheets-setup.md` to add `credentials.json` and `SPREADSHEET_ID` to `.env`.

### 5. Daily workflow (button on server)

1. Run the server on the **med tech laptop**: `npm start`
2. Open **http://localhost:3456** (or `scripts/open-dashboard.bat`)
3. Check `Include_Merge` on ready rows in Google Sheets
4. Choose med tech and output formats (`PDF`, `DOCX`, `PNG`, `Record PNG`)
5. Choose **Batch Printing** (`Yes` / `No`)
6. Click **Generate CBC**, **Generate Blood Chem**, etc. — or **Generate all**
7. PDFs open on the laptop → print

The server unchecks `Include_Merge` and fills the `File` column after each successful report.

## Output formats

For daily use, select one or more dashboard checkboxes:

- PDF
- DOCX
- PNG
- Record PNG (compact template, patient-record filename)

The `.env` value is only the fallback default:

```env
OUTPUT_FORMATS=pdf
```

Options: `pdf`, `docx`, `png`, `record_png` (comma-separated for multiple).

## Batch printing

When **Batch Printing = Yes** and multiple reports are generated:

- selected PDF outputs are combined into one batch PDF
- selected DOCX outputs are combined into one batch DOCX
- regular PNG and Record PNG outputs stay one file per report

Batch PDF/DOCX files are saved in `output/reports/`. The temporary individual
PDF/DOCX files used for the merge are removed after the batch file is created.

**Record PNG** uses compact templates from `templates/records/` and saves PNGs
with this all-caps filename format:

```text
<NAME> - <AGE><GENDER M/F> (<TEST NAME>).png
```

If a record image already exists, the regenerated file is saved as
`_amended1`, `_amended2`, etc. instead of overwriting the old image.

Outputs are separated by type:

```text
output/reports/        # normal PDF, DOCX, regular PNG
output/record-images/  # compact patient-record PNGs
```

You can also pass `formats` in the POST body:

```json
{
  "sheetName": "CBC",
  "row": { "Name": "Juan Dela Cruz", "WBC": "4.13" },
  "formats": ["pdf", "png", "record_png"]
}
```

## Manual test (no Google Sheets)

1. Export a sheet tab as CSV into `input/` (e.g. `input/cbc.csv`)
2. Set `Include_Merge` to `TRUE` for a test row
3. Run:

```bash
npm run generate
```

## API


| Endpoint    | Method | Purpose                 |
| ----------- | ------ | ----------------------- |
| `/health`   | GET    | Check server is running |
| `/generate` | POST   | Generate one report     |


If `API_KEY` is set in `.env`, send header `x-api-key`.

## Security notes

- The server is intended for your **local clinic network** only.
- Set `API_KEY` in `.env` if multiple devices share the network.
- Do not expose port 3456 to the public internet.

## GitHub

Remote: `https://github.com/jogaleon/lab-doc-merge.git`

```bash
git add .
git commit -m "Scaffold lab document merge tool"
git push -u origin main
```

