import { Sparkles } from 'lucide-react';

import { COLUMN_ROLE_VALUES, type ColumnProfile, type ColumnRole } from '@core/types';
import { ROLE_METADATA } from '@core/roles/roleVocabulary';
import { Badge } from '@ui/components/primitives/Badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@ui/components/primitives/Select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@ui/components/primitives/Table';
import { truncate } from '@lib/format';

export interface ColumnMapperProps {
  readonly profiles: ReadonlyArray<ColumnProfile>;
  readonly assignments: Readonly<Record<string, ColumnRole>>;
  readonly onChange: (columnId: string, role: ColumnRole) => void;
}

function confidenceOf(profile: ColumnProfile, role: ColumnRole): number {
  const found = profile.candidateRoles.find((c) => c.role === role);
  return found?.confidence ?? 0;
}

export function ColumnMapper({
  profiles,
  assignments,
  onChange,
}: ColumnMapperProps): JSX.Element {
  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[18%]">Column</TableHead>
            <TableHead className="w-[30%]">Sample values</TableHead>
            <TableHead className="w-[22%]">Proposed role</TableHead>
            <TableHead className="w-[12%]">Type</TableHead>
            <TableHead className="w-[10%]">Confidence</TableHead>
            <TableHead className="w-[8%]">PII</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {profiles.map((profile) => {
            const selected = assignments[profile.columnId] ?? 'unknown';
            const top = profile.candidateRoles[0];
            const confidence = confidenceOf(profile, selected);
            const confidencePct = Math.round(confidence * 100);
            const isSuggestion =
              top && top.role === selected && top.confidence >= 0.85;

            return (
              <TableRow key={profile.columnId}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="truncate font-medium">{profile.header}</span>
                    <span className="text-2xs text-muted-foreground">
                      {profile.nonNullCount} filled • {profile.nullCount} empty
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {profile.sampleValues.slice(0, 3).map((s, i) => (
                      <span
                        key={i}
                        className="rounded bg-muted px-1.5 py-0.5 font-mono text-2xs"
                      >
                        {truncate(String(s), 18)}
                      </span>
                    ))}
                    {profile.sampleValues.length > 3 ? (
                      <span className="text-2xs text-muted-foreground">
                        +{profile.sampleValues.length - 3}
                      </span>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>
                  <Select
                    value={selected}
                    onValueChange={(v) => onChange(profile.columnId, v as ColumnRole)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLUMN_ROLE_VALUES.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role} — {ROLE_METADATA[role]?.description ?? ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <span className="text-sm capitalize">{profile.inferredType}</span>
                </TableCell>
                <TableCell>
                  {isSuggestion ? (
                    <Badge variant="success" className="gap-1">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {confidencePct}%
                    </Badge>
                  ) : (
                    <Badge variant={confidencePct >= 50 ? 'warning' : 'secondary'}>
                      {confidencePct}%
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  {profile.piiFlags.length > 0 ? (
                    <Badge variant="warning" className="text-2xs">
                      {profile.piiFlags.join(', ')}
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}