# SheetSure — Security

## Threat Model

Users upload untrusted files. Attackers may craft:
- Macro-enabled workbooks that execute code on open (elsewhere).
- Zip bombs that explode memory.
- Malformed XML that crashes parsers.
- Formula-injection payloads in cells that trigger when exported as CSV and reopened.
- PII embedded in files that could be accidentally exfiltrated.

## Controls

### Input

- Reject `.xlsm` (macro-enabled) with a clear message. Macros are never executed.
- Reject password-protected files with a clear message (no attempt to crack).
- Enforce file-size limit (50 MB hard stop) and decompressed-size guard.
- Treat every file as untrusted bytes; no shell, no path traversal, no eval.

### Processing

- All parsing runs in a Web Worker — main thread remains responsive.
- No dynamic `eval` or `new Function` anywhere (ESLint enforced).
- Row, column, and cell-length caps enforced before allocation.
- Cypress/Axe in CI; no third-party scripts at runtime.

### Output

- CSV export escapes values starting with `= + - @ TAB CR` (formula-injection guard).
- Sheet and column names sanitized: control characters stripped.
- PII warning required before export when PII detected.
- Exports always include the Change Log and README sheets.

### Transport

- Content-Security-Policy: `connect-src 'self'` — no external calls possible.
- `Cross-Origin-Embedder-Policy: require-corp`.
- `Cross-Origin-Opener-Policy: same-origin`.
- Strict `Referrer-Policy: no-referrer`.
- Strict `Permissions-Policy` — camera, mic, geolocation, USB all disabled.

### Supply Chain

- Pinned dependency versions.
- Dependabot enabled.
- No dependency is loaded from a CDN at runtime.
- Reproducible builds (Vite + npm lockfile committed).

## Disclosure

Report vulnerabilities to `security@sheetsure.example`. PGP key published at `/security.html`.