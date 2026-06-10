# Google Sheets API setup (one time)

Required for the **Generate all** button to read your spreadsheet directly.

## 1. Create a Google Cloud project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project (e.g. `lab-doc-merge`)

## 2. Enable Google Sheets API

1. **APIs & Services → Library**
2. Search **Google Sheets API**
3. Click **Enable**

## 3. Create a service account

1. **APIs & Services → Credentials**
2. **Create credentials → Service account**
3. Name it (e.g. `lab-merge-reader`)
4. Finish create
5. Open the service account → **Keys → Add key → Create new key → JSON**
6. Save the downloaded file as:

```text
lab-doc-merge/credentials.json
```

## 4. Share your spreadsheet

1. Open the JSON file and copy the `client_email` (looks like `something@project.iam.gserviceaccount.com`)
2. Open your lab Google Sheet
3. **Share** → paste that email → **Editor** access → Send

The service account must be able to read rows and update `File` / `Include_Merge`.

## 5. Get the spreadsheet ID

From your sheet URL:

```text
https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_HERE/edit
```

Copy the long ID between `/d/` and `/edit`.

## 6. Update `.env`

```env
SPREADSHEET_ID=paste-your-spreadsheet-id-here
GOOGLE_CREDENTIALS_PATH=credentials.json
```

## 7. Test

1. `npm.cmd start`
2. Open `http://localhost:3456`
3. Check `Include_Merge` on one test row
4. Click **Generate all included reports**

## Sheet read range

By default the app reads only this range on each tab:

```text
A1:AZ500
```

This avoids slow reads when checkbox/data validation is applied far down the
sheet. If your data goes beyond row 500 or column AZ, update `config.json`:

```json
{
  "lastColumnToRead": "AZ",
  "maxRowsToRead": 500
}
```

## Security

- `credentials.json` is in `.gitignore` — **never commit it**
- Only share the lab sheet with the service account, not publicly

