# SheetSure — Architecture

> Status: v1.0 complete (Weeks 1–4).
> Full file-by-file specification in `docs/RULES.md` and `docs/PRESETS.md`.

## Purpose

SheetSure converts an Excel or CSV file into a finished, formatted, summarized, audited workbook — entirely inside the user's browser — using confirmed rules, never AI, never guesswork.

## Layers

```
UI (React)  ──►  Worker (Comlink)  ──►  Core (pure TS)  ──►  Storage (Dexie)
```

- UI never parses Excel.
- Worker never touches DOM.
- Core never imports React, DOM, or Worker code (ESLint-enforced).
- Storage holds only Recipes and Preferences — never file data.

## Core Concepts

| Concept | Meaning |
|---|---|
| Column Role | Domain-neutral meaning (`metric.amount`, `person.name`, `time.date`) |
| Data Contract | User-confirmed column → role mapping + semantics + aliases + exclusions + thresholds |
| Issue | Detected ambiguity with evidence + resolutions |
| Resolution | User's explicit choice; logged |
| Recipe | Saved Contract + tool configs + schema fingerprint |
| Audit Log | Every change: before, after, rule, reason, choice, timestamp |
| Preset | Domain pack: default roles + chart recommendations |

## Invariants

1. No tool runs before the Data Contract is confirmed.
2. No column role is auto-assigned when ambiguous.
3. Every transformation is logged.
4. Original bytes preserved until explicit export or clear.
5. No data leaves the browser.
6. Every export includes Change Log and README sheets.

## Six Tools

| # | Tool | Core file |
|---|---|---|
| 1 | Cleaning | `src/core/tools/cleaning/` |
| 2 | Formulas | `src/core/tools/formulas/` |
| 3 | Pivot | `src/core/tools/pivot/` |
| 4 | Formatting | `src/core/tools/formatting/` |
| 5 | Charts | `src/core/tools/charts/` |
| 6 | Automation | `src/core/tools/automation/` |

## Worker RPC Surface

| Method | Purpose |
|---|---|
| `ping` | Health check |
| `readWorkbook` | Parse .xlsx/.xls/.csv |
| `profileAndMatch` | Column profiles + role candidates |
| `detectIssues` | Run all detectors |
| `resolveIssues` | Apply resolutions to contract |
| `runTools` | Clean + formulas + pivot + format + chart specs |
| `buildWorkbook` | Assemble 6-sheet export |
| `buildFingerprint` | Schema fingerprint |
| `preflightRecipe` | Compare recipe vs new file |

## Output Workbook (6 sheets)

1. **Cleaned Data** — all rows after transformations, styled
2. **Summary** — pivot aggregation
3. **Dashboard** — rendered chart PNGs + source tables
4. **Issues** — all detected + chosen resolutions
5. **Change Log** — every audit entry
6. **README** — contract, fingerprint, safety notes

## Security

- CSP `connect-src 'self'` — no egress possible
- Macros rejected (`.xlsm`)
- Password-protected files rejected
- CSV formula injection neutralized
- PII warning before export
- Zero third-party scripts at runtime

## Performance

- Shell budget: ≤ 350 KB gzipped
- Heavy vendors lazy-loaded per tool (ExcelJS, ECharts, SheetJS)
- All parsing in Web Worker
- 100k-row file < 8s budget
- Per-chunk budgets enforced in CI
