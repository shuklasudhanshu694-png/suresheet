export function PivotTool(): JSX.Element {
  return (
    <div className="space-y-2 text-xs text-muted-foreground">
      <p>A summary sheet is generated using the confirmed roles:</p>
      <ul className="list-disc pl-4">
        <li>Group by the primary dimension (date, branch, category, or name)</li>
        <li>Sum the primary metric (amount, salary, marks)</li>
        <li>Grand total and per-group totals</li>
        <li>Top-N truncation when there are too many groups</li>
      </ul>
    </div>
  );
}