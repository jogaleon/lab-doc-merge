# Med tech templates (primary vs relief)

## Why two template sets?

Each report footer shows:

- Med tech name (e.g. ELLA MAE VALETE, RMT)
- License number
- Signature image

Primary and relief med techs each need their own `.docx` files so the correct footer prints for whoever is on shift.

## Template files

| Sheet tab | Filename (in both folders) |
|-----------|----------------------------|
| CBC | `cbc.docx` |
| Blood Chem | `blood-chem.docx` |
| Lipid Profile | `lipid-profile.docx` |
| HGBA1C | `hgba1c.docx` |
| Thyroid | `thyroid.docx` |

Paths:

- `templates/primary/cbc.docx`
- `templates/relief/cbc.docx`
- (and so on)

## Option A — Sheet column (flexible)

Add a column **`Med_Tech`** to each sheet tab.

Use **Data validation** → dropdown list:

```text
primary
relief
```

Med tech selects themselves (or picks from dropdown) when entering results.  
Useful if primary and relief both work the same day.

Accepted values (case-insensitive): `primary`, `relief`, `1`, `2`, `p`, `r`

## Option B — `.env` for whole shift (simplest)

At the start of a shift, set in `.env`:

```env
ACTIVE_MED_TECH=primary
```

or

```env
ACTIVE_MED_TECH=relief
```

Then **restart the server** (`npm start`).

Everyone that day uses that med tech’s templates. No extra sheet column needed.

## Priority

```text
Med_Tech column on row  →  ACTIVE_MED_TECH in .env  →  defaultMedTech in config.json
```

## Customizing names in config

Edit `config.json` if you want different keys or labels:

```json
"medTechs": {
  "primary": {
    "label": "Primary Med Tech",
    "templateFolder": "templates/primary"
  },
  "relief": {
    "label": "Relief Med Tech",
    "templateFolder": "templates/relief"
  }
}
```

Folder names (`primary`, `relief`) must match the keys unless you update this config.
