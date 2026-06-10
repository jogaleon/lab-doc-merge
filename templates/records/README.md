# Record PNG Templates

These compact `.docx` templates are used only when the dashboard option
**Record PNG** is checked.

They are meant for PNG images manually attached to patient records. They do not
affect the normal PDF, DOCX, or PNG outputs.

Generated files are saved separately from normal reports:

```text
output/record-images/
```

Normal PDF, DOCX, and regular PNG files go here:

```text
output/reports/
```

## Required files

Use the same filenames as the normal templates:

```text
templates/records/
  cbc.docx
  blood-chem.docx
  lipid-profile.docx
  hgba1c.docx
  thyroid.docx
```

## Filename format

Generated record PNGs use this all-caps filename:

```text
<NAME> - <AGE><GENDER M/F> (<TEST NAME>).png
```

Example:

```text
DELA CRUZ, JUAN - 45M (CBC).png
```

If the same record image already exists, the app does **not** overwrite it.
It creates the next amended filename instead:

```text
DELA CRUZ, JUAN - 45M (CBC)_amended1.png
DELA CRUZ, JUAN - 45M (CBC)_amended2.png
```

The filename comes from the sheet columns:

- `Name`
- `Age`
- `Sex`
- Sheet tab name, e.g. `CBC`

Windows-invalid filename characters are removed.

## Placeholders

Use the same placeholder style as the normal templates:

```text
<<Name>>
<<Age>>
<<Sex>>
<<WBC>>
<<Remarks>>
```

See `docs/columns.md` for all available columns per sheet.
