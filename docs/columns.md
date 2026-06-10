# Sheet columns reference

Keys in `config.json` must match your **Google Sheets tab names exactly**.

Template placeholders use the same spelling as column headers: `<<Name>>`, `<<WBC>>`, `<<HBA1c_A (%)>>`.

## Shared columns (all sheets)

| Column | Placeholder |
|--------|-------------|
| Date | `<<Date>>` |
| Include_Merge | (trigger only — not in template) |
| Med_Tech | (optional — `primary` or `relief`; picks template folder) |
| # | `<<#>>` |
| Time In | `<<Time In>>` |
| Time Out | `<<Time Out>>` |
| Name | `<<Name>>` |
| Age | `<<Age>>` |
| Sex | `<<Sex>>` |
| Address | `<<Address>>` |
| Requesting_Doctor | `<<Requesting_Doctor>>` |
| Remarks | `<<Remarks>>` |
| File | (output only — optional column) |

---

## CBC

| Column | Placeholder |
|--------|-------------|
| WBC | `<<WBC>>` |
| Lym% | `<<Lym%>>` |
| Gran% | `<<Gran%>>` |
| Mid% | `<<Mid%>>` |
| Lym# | `<<Lym#>>` |
| Gran# | `<<Gran#>>` |
| Mid# | `<<Mid#>>` |
| RBC | `<<RBC>>` |
| HGB | `<<HGB>>` |
| HCT | `<<HCT>>` |
| MCV | `<<MCV>>` |
| MCH | `<<MCH>>` |
| MCHC | `<<MCHC>>` |
| RDW-CV | `<<RDW-CV>>` |
| RDW-SD | `<<RDW-SD>>` |
| PLT | `<<PLT>>` |
| MPV | `<<MPV>>` |
| PDW | `<<PDW>>` |
| PCT | `<<PCT>>` |
| P-LCR | `<<P-LCR>>` |
| P-LCC | `<<P-LCC>>` |

---

## 2) Blood Chem

| Column | Placeholder |
|--------|-------------|
| RBS | `<<RBS>>` |
| FBS | `<<FBS>>` |
| SGPT | `<<SGPT>>` |
| SGOT | `<<SGOT>>` |
| BUA | `<<BUA>>` |
| BUN | `<<BUN>>` |
| Crea | `<<Crea>>` |

---

## Lipid Profile

| Column | Placeholder |
|--------|-------------|
| Trigly | `<<Trigly>>` |
| Chole | `<<Chole>>` |
| HDL | `<<HDL>>` |
| LDL | `<<LDL>>` |
| VLDL | `<<VLDL>>` |
| TC/HDL | `<<TC/HDL>>` |
| NHDL | `<<NHDL>>` |

---

## HGBA1C

| Column | Placeholder |
|--------|-------------|
| HBA1c_A (%) | `<<HBA1c_A (%)>>` |
| HBA1c_B (mmol/mol) | `<<HBA1c_B (mmol/mol)>>` |
| eAG_A (mg/dl) | `<<eAG_A (mg/dl)>>` |
| eAG_B (mmol/L) | `<<eAG_B (mmol/L)>>` |

---

## Thyroid

| Column | Placeholder |
|--------|-------------|
| TSH | `<<TSH>>` |
| FT4 | `<<FT4>>` |
