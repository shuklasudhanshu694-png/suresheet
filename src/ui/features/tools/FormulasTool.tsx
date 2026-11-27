export function FormulasTool(): JSX.Element {
  return (
    <div className="space-y-2 text-xs text-muted-foreground">
      <p>Calculated columns are added to your output:</p>
      <ul className="list-disc pl-4">
        <li>Totals across quantity × rate</li>
        <li>Ratios with divide-by-zero guard</li>
        <li>Differences (profit = sales − cost)</li>
        <li>Date differences (due − today)</li>
      </ul>
      <p className="text-2xs">
        Formulas are computed as values — no Excel formula syntax dependency.
        Every computed cell is logged in the change log.
      </p>
    </div>
  );
}