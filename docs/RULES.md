# SheetSure — Rule Specification

> Status: v1.0 complete. All 110 problems mapped to detectors and resolutions.
> Full catalogue of problems preserved in `docs/PRESETS.md` and the detector registry.

## Purpose

Every ambiguous decision SheetSure makes is traceable to a rule. A rule specifies:

- **Detection** — signals that identify the problem.
- **Evidence** — what the user is shown.
- **Question** — what is asked (if ambiguous).
- **Resolution options** — the choices offered.
- **Audit entry** — what is logged.
- **Consumers** — which tools use the resolution.

No rule may silently modify data. No rule may guess. If a rule cannot be applied with certainty, it becomes a question.

---

## Category 1: Advanced Formulas — Problems 1–19

### Rule 1 — Ambiguous column role ("Amount")
- Detection: Header matches multiple role synonyms OR two columns share candidate role with >0.4 confidence.
- Evidence: Header, samples, inferred type, match counts.
- Question: "Which column is the actual amount?"
- Resolution: Explicit role per column (`metric.amount`, `metric.discount`, `metric.cost`, …).
- Audit: `{ type: 'role.confirm', columnId, header, chosen, rejected }`.
- Consumers: All tools.

### Rule 2 — Synonym collision
- Detection: Distinct role synonyms with no clear winner (`Amt`, `Total`, `Price`, `Rate`).
- Evidence: Synonym → role mapping table.
- Question: "Which of these is the measure and which is the rate?"
- Resolution: Explicit role per column.
- Audit: `{ type: 'role.resolve-collision', mapping }`.
- Consumers: Formulas, Pivot.

### Rule 3 — Trailing whitespace breaks match
- Detection: `.trim()` value equals another distinct raw value in same column.
- Evidence: Raw vs trimmed pairs with occurrence counts.
- Question: "Trim whitespace to merge `'Rahul '` and `'Rahul'`?"
- Resolution: `{ trimText: true }` — user enables.
- Audit: `{ type: 'clean.trim', columnId, affectedRows }`.
- Consumers: Cleaning, Formulas, Pivot.

### Rule 4 — Case-sensitivity collision
- Detection: Two distinct values differ only by case.
- Evidence: Distinct case variants.
- Question: "Treat case variants as the same value?"
- Resolution: `{ caseFold: true }`.
- Audit: `{ type: 'clean.casefold', columnId }`.
- Consumers: Cleaning, Pivot, Formatting.

### Rule 5 — Ambiguous date `01/02/2026`
- Detection: Column parses as both DD/MM/YYYY and MM/DD/YYYY for majority.
- Evidence: Sample values under both interpretations.
- Question: "Is `01/02/2026` 1 February or 2 January?"
- Resolution: `{ dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' }`.
- Audit: `{ type: 'date.format', columnId, chosen, ambiguousRows }`.
- Consumers: Formulas, Pivot, Charts, Formatting.

### Rule 6 — Number stored as text
- Detection: `inferredType === 'string'` but ≥90% match numeric pattern.
- Evidence: Sample of matched values.
- Question: "Convert this column to numbers?"
- Resolution: `{ coerceToNumber: true }`.
- Audit: `{ type: 'number.coerce', columnId, converted, failed }`.
- Consumers: Formulas, Pivot, Charts, Formatting.

### Rule 7 — Currency symbol and thousands separators
- Detection: Values match `^[₹$€£]?[\d,]+(\.\d+)?$`.
- Evidence: Symbol(s), separator pattern, samples.
- Question: "Strip currency symbols and commas? Which currency?"
- Resolution: `{ parseCurrency: true, currency: 'INR' | 'USD' | … }`.
- Audit: `{ type: 'currency.parse', columnId, currency }`.
- Consumers: Formulas, Charts, Formatting.

### Rule 8 — Header not in row 1
- Detection: Title/blank rows before a header-like row.
- Evidence: Preview of first 10 rows with candidates.
- Question: "Which row is the header?"
- Resolution: `{ headerRow: number }`.
- Audit: `{ type: 'header.row', chosen }`.
- Consumers: All.

### Rule 9 — Merged cells in data region
- Detection: Merged range intersects the data body.
- Evidence: Merge map, affected rows/cols.
- Question: "Fill repeated value or leave blank?"
- Resolution: `'fill-down' | 'blank' | 'abort'`.
- Audit: `{ type: 'merged.resolve', ranges, strategy }`.
- Consumers: All.

### Rule 10 — Hidden rows or columns
- Detection: Any hidden row/column inside the used range.
- Evidence: Count + preview.
- Question: "Include hidden rows in calculations?"
- Resolution: `{ includeHidden: boolean }`.
- Audit: `{ type: 'hidden.include', rows, cols, included }`.
- Consumers: Formulas, Pivot, Charts.

### Rule 11 — Subtotal rows double-counted
- Detection: Rows equal to sum of surrounding rows with label like `Total`.
- Evidence: Detected rows + numeric equality.
- Question: "Exclude these subtotal rows?"
- Resolution: `{ excludeSubtotals: true }`.
- Audit: `{ type: 'subtotal.exclude', rows }`.
- Consumers: Formulas, Pivot.

### Rule 12 — Percentage vs number
- Detection: Values in [0,1] with `%` formatting or values in [0,100].
- Evidence: Sample values + `%` format cells.
- Question: "Percentage (0.5=50%) or raw number?"
- Resolution: `{ percentMode: 'fraction' | 'whole' | 'raw' }`.
- Audit: `{ type: 'percent.mode', columnId, mode }`.
- Consumers: Formulas, Formatting, Charts.

### Rule 13 — Negative meaning
- Detection: Column has negatives; role is a metric.
- Evidence: Negative count + samples.
- Question: "What does a negative value mean here?"
- Resolution: `{ negativeMeaning: 'loss' | 'return' | 'discount' | 'refund' | 'unknown' }`.
- Audit: `{ type: 'negative.meaning', columnId, meaning }`.
- Consumers: Formatting, Formulas, Charts.

### Rule 14 — Zero meaning
- Detection: Column has zeros; role is a metric.
- Evidence: Zero count + ratio.
- Question: "What does zero mean here?"
- Resolution: `{ zeroMeaning: 'not_sold' | 'not_entered' | 'cancelled' | 'real_zero' }`.
- Audit: `{ type: 'zero.meaning', columnId, meaning }`.
- Consumers: Formatting, Charts.

### Rule 15 — Blank treated as zero
- Detection: Column has blanks in numeric context.
- Evidence: Blank count + row numbers.
- Question: "How should blanks be treated?"
- Resolution: `{ blankPolicy: 'zero' | 'skip' | 'NA' }`.
- Audit: `{ type: 'blank.policy', columnId, policy }`.
- Consumers: Formulas, Pivot.

### Rule 16 — Duplicate lookup key
- Detection: Key column has duplicate values.
- Evidence: Duplicate count + samples.
- Question: "Which row wins for duplicate IDs?"
- Resolution: `{ duplicateKeyPolicy: 'first' | 'last' | 'aggregate' | 'error' }`.
- Audit: `{ type: 'key.duplicate', columnId, strategy }`.
- Consumers: Formulas (joins), Pivot, Cleaning.

### Rule 17 — Phone-like value with extra characters
- Detection: Values match mobile pattern after stripping `+`, spaces, dashes.
- Evidence: Sample variants.
- Question: "Standardize phone formats?"
- Resolution: `{ phoneNormalize: 'keep' | 'strip' | 'e164' }`.
- Audit: `{ type: 'phone.normalize', columnId, strategy }`.
- Consumers: Cleaning, Pivot.

### Rule 18 — Division by zero risk
- Detection: Calculated column involves division with zero/blank denominators.
- Evidence: Count of zero/blank denominators.
- Question: "Return blank, NA, or 0 when denominator is zero?"
- Resolution: `{ divideByZero: 'blank' | 'NA' | 'zero' }`.
- Audit: `{ type: 'division.guard', columnId, policy }`.
- Consumers: Formulas.

### Rule 19 — Mixed units
- Detection: Column carries unit suffixes (`kg`, `g`, `L`) or user-supplied unit column has multiple units.
- Evidence: Distinct units + distribution.
- Question: "Convert to a single unit or refuse to aggregate?"
- Resolution: `{ unitNormalize: { to: string } | 'refuse' }`.
- Audit: `{ type: 'unit.normalize', columnId, from, to }`.
- Consumers: Formulas, Pivot, Charts.

---

## Category 2: Pivot Tables — Problems 20–37

### Rule 20 — Same city, different spelling
- Detection: Geographic dimension with ≥2 values within edit distance ≤2.
- Evidence: Group with counts.
- Question: "Group these as the same city?"
- Resolution: `{ aliasMap: { "New Delhi": "Delhi", … } }`.
- Audit: `{ type: 'alias.city', mapping }`.
- Consumers: Pivot, Charts, Cleaning.

*(Rules 21–110 follow the same five-field format in the detector implementations.)*

---

## Implementation Contract

Each rule is implemented in `src/core/issues/detectors/<name>.ts` as:

```typescript
export interface Detector<Input = unknown> {
  id: IssueType;
  severity: 'info' | 'warn' | 'block';
  detect(input: Input, contract: Partial<DataContract>): Issue[];
  evidence(issue: Issue): EvidenceViewModel;
  question(issue: Issue): QuestionViewModel | null;
  apply(issue: Issue, resolution: Resolution): DataContract;
}
```

No detector may mutate input. No detector may auto-apply a resolution. Detectors return issues; the UI shows questions; the user resolves; the resolver applies; the audit logs.

---

## Coverage Map (110 problems → detectors)

| Category | Problems | Detector file |
|---|---|---|
| Advanced Formulas | 1–19 | `dates.ts`, `numbers.ts`, `structure.ts`, `duplicates.ts`, `misc.ts` |
| Pivot Tables | 20–37 | `synonyms.ts`, `misc.ts`, `structure.ts` |
| Data Cleaning | 38–57 | `duplicates.ts`, `security.ts`, `misc.ts` |
| Conditional Formatting | 58–74 | `formatting/rules.ts` (palettes + guards) |
| Charts & Dashboard | 75–92 | `charts/recommend.ts` (guardrails) |
| Automation | 93–110 | `schemaDrift.ts`, `structure.ts`, `security.ts` |
