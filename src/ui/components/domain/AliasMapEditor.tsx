import { useState } from 'react';

import { Button } from '@ui/components/primitives/Button';
import { Input } from '@ui/components/primitives/Input';

export interface AliasMapEditorProps {
  readonly aliases: Readonly<Record<string, string>>;
  readonly onChange: (next: Record<string, string>) => void;
}

export function AliasMapEditor({ aliases, onChange }: AliasMapEditorProps): JSX.Element {
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');

  const add = (): void => {
    if (!key.trim() || !value.trim()) return;
    onChange({ ...aliases, [key.trim()]: value.trim() });
    setKey('');
    setValue('');
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          placeholder="Alias (e.g. DELHI)"
          value={key}
          onChange={(e) => setKey(e.currentTarget.value)}
          className="h-8 text-xs"
        />
        <Input
          placeholder="Canonical (e.g. Delhi)"
          value={value}
          onChange={(e) => setValue(e.currentTarget.value)}
          className="h-8 text-xs"
        />
        <Button size="sm" onClick={add}>Add</Button>
      </div>
      <div className="flex flex-wrap gap-1">
        {Object.entries(aliases).map(([k, v]) => (
          <span
            key={k}
            className="inline-flex items-center gap-1 rounded border bg-muted px-2 py-0.5 text-xs"
          >
            {k} → {v}
            <button
              type="button"
              aria-label={`Remove ${k}`}
              className="text-muted-foreground hover:text-destructive"
              onClick={() => {
                const next = { ...aliases };
                delete next[k];
                onChange(next);
              }}
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}