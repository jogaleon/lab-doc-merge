# Setup checklist



## Done



- [x] Node.js installed (v24+)

- [x] `npm install` completed

- [x] `.env` created and configured

- [x] GitHub repo linked (`jogaleon/lab-doc-merge`)

- [x] CBC templates tested (CSV) — data, formatting, primary/reliever OK



## Your `.env` so far



```env

PORT=3456

OUTPUT_FORMATS=pdf

AUTO_OPEN_PDF=true

PDF_CONVERTER=libreoffice

ACTIVE_MED_TECH=primary

```



Add after Google setup:



```env

SPREADSHEET_ID=your-spreadsheet-id

GOOGLE_CREDENTIALS_PATH=credentials.json

```



---



## Next steps



### Step 1 — Finish remaining templates (when ready)



Add to both `templates/primary/` and `templates/relief/`:



- `blood-chem.docx`

- `lipid-profile.docx`

- `hgba1c.docx`

- `thyroid.docx`

For compact patient-record PNGs, also add simplified templates to `templates/records/`:

- `cbc.docx`
- `blood-chem.docx`
- `lipid-profile.docx`
- `hgba1c.docx`
- `thyroid.docx`



---



### Step 2 — Google Sheets API (one time)



Follow `docs/google-sheets-setup.md`:



1. Google Cloud project + enable Sheets API

2. Create service account → download `credentials.json`

3. Share spreadsheet with service account email (Editor)

4. Add `SPREADSHEET_ID` to `.env`



---



### Step 3 — Start server on med tech laptop



```powershell

cd "C:\Users\JJGaleon\Desktop\Jo\Programming\Projects\lab-doc-merge"

npm.cmd install

npm.cmd start

```



Leave this window open during lab hours.



---



### Step 4 — Use the Generate button



1. Open browser: **http://localhost:3456**

   - Or double-click `scripts\open-dashboard.bat` (server must be running)

2. In Google Sheets, check **`Include_Merge`** on ready rows

3. Choose **Primary Med Tech** or **Reliever Med Tech**

4. Choose output formats: **PDF**, **DOCX**, **PNG**, **Record PNG**

5. Choose **Batch Printing**: **Yes** to combine multiple PDF/DOCX reports, **No** for one file per report

6. Click **Generate CBC**, another test-specific button, or **Generate all included reports**

7. Normal outputs are saved in `output/reports/`

8. Record images are saved in `output/record-images/`

9. PDFs open on this laptop → print

10. `Include_Merge` unchecked and `File` column filled automatically



---



### Step 5 — Reliever shift



Edit `.env`:



```env

ACTIVE_MED_TECH=reliever

```



Restart server (`Ctrl+C`, then `npm.cmd start`).



---



### Step 6 — Push to GitHub



```powershell

git add .

git status

git commit -m "Add lab merge with generate-all button"

git push -u origin main

```



Never commit `.env`, `credentials.json`, or `output/`.



---



## Daily routine



1. `npm.cmd start`

2. Open `http://localhost:3456`

3. Enter results in Sheets, check `Include_Merge` as patients are ready

4. Click **Generate all included reports** when ready to print

5. End of shift: close server window



---



## Troubleshooting



| Problem | Fix |

|---------|-----|

| `npm` blocked in PowerShell | Use `npm.cmd` instead |

| Button says credentials error | Complete `docs/google-sheets-setup.md` |

| No rows found | Check `Include_Merge` is TRUE in Sheets |

| Wrong med tech footer | `ACTIVE_MED_TECH` in `.env` |

| PDF opens on wrong PC | Server must run on med tech laptop |

