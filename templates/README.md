# Templates

Each med tech has their **own folder** with their name, license, and signature baked into every report.

## Folder layout

```text
templates/
  primary/          ← primary med tech on shift
    cbc.docx
    blood-chem.docx
    lipid-profile.docx
    hgba1c.docx
    thyroid.docx
  relief/           ← reliever med tech templates
    cbc.docx
    blood-chem.docx
    lipid-profile.docx
    hgba1c.docx
    thyroid.docx
  records/          ← compact templates for Record PNG output
    cbc.docx
    blood-chem.docx
    lipid-profile.docx
    hgba1c.docx
    thyroid.docx
```

You need **10 files total** (5 test types × 2 med techs).
Record PNG needs **5 additional compact templates** in `templates/records/`.

Med tech details (name, RMT license, signature image) live **inside each Word file** — not in the spreadsheet.

## How the app picks a template

Priority order:

1. **Dashboard Med tech dropdown** (`primary` or `reliever`)
2. **`Med_Tech` column** on the sheet row (`primary` or `reliever`)
3. **`ACTIVE_MED_TECH`** in `.env` (fallback)
4. **`defaultMedTech`** in `config.json` (fallback)

## Placeholder format

Patient and lab values still come from the sheet:

- `<<Name>>`
- `<<WBC>>`
- `<<Requesting_Doctor>>`

Pathologist block stays the same in both med tech template sets unless you intentionally differ them.

## How to migrate from Google Docs

1. Duplicate each Google Doc template once per med tech.
2. Edit footer: med tech name, license, signature for that person.
3. File → Download → Microsoft Word (.docx)
4. Save into `templates/primary/` or `templates/relief/` using the filenames above.

See `docs/med-techs.md` for shift workflow.
See `templates/records/README.md` for compact record PNG templates.
