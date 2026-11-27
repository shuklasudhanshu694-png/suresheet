# SheetSure — Privacy

## Promise

Your files never leave your device.

## How

- Parsing, profiling, cleaning, formulas, pivots, charts, and export all run in the browser.
- No network calls after the initial page load (enforced by CSP `connect-src 'self'`).
- No analytics, no telemetry, no error reporting to any server.
- No third-party CDNs at runtime.

## What is Stored

| Data | Where | Retention |
|---|---|---|
| Uploaded file | Browser memory (worker) | Cleared on session end or explicit "Clear session" |
| Column profiles | Browser memory | Same as above |
| Recipes | IndexedDB | Until user deletes |
| Preferences (theme, language) | localStorage | Until user deletes |

Recipes contain only column names, roles, thresholds, alias maps, and a schema fingerprint — **never the values in your file**.

## User Controls

- **Clear session** — drops the loaded file and all in-memory work.
- **Disable persistence** — turns off Recipe saving.
- **Export recipes** — download them as JSON.
- **Delete all** — wipes IndexedDB and localStorage.

## PII Handling

- Input scan: phone, email, Aadhaar, PAN, bank account, pincode.
- Pre-export warning if any PII is present.
- Optional redaction before export.

## Contact

`privacy@sheetsure.example` (placeholder until domain is live).