# Med Tech Laptop Setup Checklist

Use this checklist to set up the lab document merge tool on the med tech laptop.

## 1. Install Requirements

- Install Node.js LTS: https://nodejs.org/
- Install LibreOffice: https://www.libreoffice.org/
- Install Git if you will clone or update the project from GitHub.

Confirm Node.js is installed in PowerShell:

```powershell
node -v
npm -v
```

## 2. Copy Or Clone The Project

Clone the project:

```powershell
git clone https://github.com/jogaleon/lab-doc-merge.git
cd lab-doc-merge
git checkout cursor/lab-doc-merge-tool
```

Or copy the whole project folder manually to the med tech laptop.

## 3. Install App Dependencies

From the project folder:

```powershell
npm install
```

If PowerShell blocks `npm`, use:

```powershell
npm.cmd install
```

## 4. Add Google Credentials

Place the service account credentials file in the project folder:

```text
credentials.json
```

Make sure the Google Sheet is shared with the service account email as **Editor**.

## 5. Create `.env`

Copy this file:

```text
.env.example
```

Rename the copy to:

```text
.env
```

Then fill in:

```env
SPREADSHEET_ID=your_google_sheet_id_here
GOOGLE_CREDENTIALS_PATH=credentials.json
PDF_CONVERTER=libreoffice
AUTO_OPEN_PDF=true
ACTIVE_MED_TECH=primary
```

Use `ACTIVE_MED_TECH=primary` or `ACTIVE_MED_TECH=reliever` as the default.

## 6. Check Templates

Make sure these folders have the correct `.docx` templates:

```text
templates/primary/
templates/relief/
templates/records/
```

Required files in each folder:

```text
cbc.docx
blood-chem.docx
lipid-profile.docx
hgba1c.docx
thyroid.docx
```

## 7. Check Google Sheet Tabs

The Google Sheet tabs should be named exactly:

```text
CBC
Blood Chem
Lipid Profile
HGBA1C
Thyroid
```

Each tab should have an `Include_Merge` checkbox column.

## 8. Start The Local Server

From the project folder:

```powershell
npm start
```

Or:

```powershell
npm.cmd start
```

Then open this in the browser:

```text
http://localhost:3456
```

## 9. Generate Reports

On the dashboard:

- Pick **Primary** or **Reliever**.
- Select output formats: **PDF**, **DOCX**, **PNG**.
- Choose **Record PNG: Yes/No**.
- Choose **Batch Printing: Yes/No**.
- Click a sheet button or **Generate all included reports**.

Generated files go to:

```text
output/reports/
output/record-images/
```

## 10. Test Before Real Use

Run one test row first:

- Check one `Include_Merge` checkbox in Google Sheets.
- Generate from the dashboard.
- Confirm the PDF opens automatically.
- Confirm `Include_Merge` becomes unchecked.
- Confirm the `File` column updates.
- Confirm formatting, footer, signature, date, and patient details are correct.

Once that works, the med tech laptop is ready for daily use.
