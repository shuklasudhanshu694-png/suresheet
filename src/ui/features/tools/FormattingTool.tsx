import { useEffect, useState } from 'react';

import type { FormattingRule } from '@core/types';
import { autoFormattingConfig } from '@core/tools/formatting/rules';
import { useSessionStore } from '@store/sessionStore';
import { FormattingRuleEditor } from '@ui/components/domain/FormattingRuleEditor';
import { Button } from '@ui/components/primitives/Button';

export function FormattingTool(): JSX.Element {
  const contract = useSessionStore((s) => s.contract);
  const profiles = useSessionStore((s) => s.columnProfiles);
  const toolConfigs = useSessionStore((s) => s.toolConfigs);
  const setToolConfigs = useSessionStore((s) => s.setToolConfigs);
  const [rules, setRules] = useState<ReadonlyArray<FormattingRule>>(
    toolConfigs.formatting?.rules ?? [],
  );

  useEffect(() => {
    if (rules.length === 0 && contract) {
      const auto = autoFormattingConfig(
        {
          headers: profiles.map((p) => p.header),
          sourceColumnIds: profiles.map((p) => p.columnId),
          rows: [],
          rowNumbers: [],
          columnTypes: profiles.map((p) => p.inferredType),
        },
        contract.roles,
      );
      setRules(auto);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const apply = (next: ReadonlyArray<FormattingRule>): void => {
    setRules(next);
    setToolConfigs({ ...toolConfigs, formatting: { rules: next } });
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Rules color cells in the Cleaned Data sheet. Every rule is per-column — no universal thresholds.
      </p>
      <FormattingRuleEditor rules={rules} profiles={profiles} onChange={apply} />
      {rules.length > 0 ? (
        <Button
          size="sm"
          variant="outline"
          onClick={() => apply([])}
        >
          Clear all rules
        </Button>
      ) : null}
    </div>
  );
}