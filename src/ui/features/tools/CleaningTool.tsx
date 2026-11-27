import { useSessionStore } from '@store/sessionStore';

export function CleaningTool(): JSX.Element {
  const configs = useSessionStore((s) => s.toolConfigs);
  const setConfigs = useSessionStore((s) => s.setToolConfigs);
  const cfg = configs.cleaning ?? { trimText: [], caseFold: [], coerceNumbers: [], parseDates: {}, dedupe: [] };

  const enable = (field: 'trimText' | 'caseFold' | 'coerceNumbers'): void => {
    if (cfg[field].length > 0) {
      setConfigs({ ...configs, cleaning: { ...cfg, [field]: [] } });
    }
  };

  return (
    <div className="space-y-2 text-xs text-muted-foreground">
      <p>Automatic cleaning is applied based on the confirmed contract:</p>
      <ul className="list-disc pl-4">
        <li>Trim text on string columns</li>
        <li>Parse dates per the chosen format</li>
        <li>Convert text numbers to numbers</li>
        <li>Preserve leading zeros for IDs</li>
        <li>No duplicates are auto-removed unless you confirm</li>
      </ul>
      <button
        type="button"
        className="text-primary underline"
        onClick={() => {
          enable('trimText');
          enable('caseFold');
          enable('coerceNumbers');
        }}
      >
        Reset to auto
      </button>
    </div>
  );
}