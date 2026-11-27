import type { AuditEntry } from '@core/types';

export interface AuditDiffProps {
  readonly entries: ReadonlyArray<AuditEntry>;
}

export function AuditDiff({ entries }: AuditDiffProps): JSX.Element {
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No changes logged yet.</p>;
  }

  return (
    <div className="max-h-96 overflow-y-auto rounded border">
      <table className="w-full text-xs">
        <thead className="sticky top-0 bg-muted">
          <tr>
            <th className="p-2 text-left font-medium">Step</th>
            <th className="p-2 text-left font-medium">Rule</th>
            <th className="p-2 text-left font-medium">Before</th>
            <th className="p-2 text-left font-medium">After</th>
            <th className="p-2 text-left font-medium">Reason</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id} className="border-t">
              <td className="p-2 font-mono">{e.step}</td>
              <td className="p-2 font-mono">{e.rule}</td>
              <td className="p-2 font-mono">{format(e.before)}</td>
              <td className="p-2 font-mono">{format(e.after)}</td>
              <td className="p-2 text-muted-foreground">{e.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function format(v: unknown): string {
  if (v === null || v === undefined) return '—';
  if (typeof v === 'string') return v.slice(0, 40);
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  try {
    return JSON.stringify(v).slice(0, 40);
  } catch {
    return '—';
  }
}