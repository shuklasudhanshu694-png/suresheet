import type { CellValue, ColumnRole, InferredType, RoleCandidate } from '@core/types';

import { HEADER_SYNONYMS_EN } from './roleDictionary.en';
import { HEADER_SYNONYMS_HI } from './roleDictionary.hi';
import { isTypeCompatible } from './roleVocabulary';

export interface MatchInput {
  readonly header: string;
  readonly inferredType: InferredType;
  readonly samples: ReadonlyArray<{ value: CellValue }>;
  readonly cardinality: number;
}

interface Accumulator {
  confidence: number;
  reasons: string[];
}

/**
 * Given a column profile input, compute role candidates.
 * Never returns empty — 'unknown' with confidence 0 is always last.
 */
export function matchRoles(input: MatchInput): ReadonlyArray<RoleCandidate> {
  const { header, inferredType, samples } = input;
  const acc = new Map<ColumnRole, Accumulator>();

  // 1) Header lookup
  const normalized = normalizeHeader(header);
  const headerMatchesEn = HEADER_SYNONYMS_EN[normalized] ?? [];
  const headerMatchesHi = HEADER_SYNONYMS_HI[normalized] ?? [];
  for (const m of headerMatchesEn) {
    addCandidate(acc, m.role, m.weight * 0.7, `Header matches English "${normalized}"`);
  }
  for (const m of headerMatchesHi) {
    addCandidate(acc, m.role, m.weight * 0.7, `Header matches Hindi "${normalized}"`);
  }

  // 2) Value pattern signals
  for (const signal of valueSignals(samples)) {
    addCandidate(acc, signal.role, signal.confidence * 0.8, signal.reason);
  }

  // 3) Filter by type compatibility
  const filtered: RoleCandidate[] = [];
  for (const [role, data] of acc) {
    if (!isTypeCompatible(role, inferredType)) continue;
    filtered.push({
      role,
      confidence: Math.min(1, data.confidence),
      reasons: data.reasons,
    });
  }

  if (filtered.length === 0) {
    return [{ role: 'unknown', confidence: 0, reasons: ['No matching role found'] }];
  }

  filtered.sort((a, b) => b.confidence - a.confidence);
  return filtered.slice(0, 5);
}

function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[._\-/]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function addCandidate(
  acc: Map<ColumnRole, Accumulator>,
  role: ColumnRole,
  confidence: number,
  reason: string,
): void {
  const existing = acc.get(role);
  if (existing) {
    existing.confidence = Math.min(1, existing.confidence + confidence);
    if (!existing.reasons.includes(reason)) existing.reasons.push(reason);
  } else {
    acc.set(role, { confidence: Math.min(1, confidence), reasons: [reason] });
  }
}

interface ValueSignal {
  readonly role: ColumnRole;
  readonly confidence: number;
  readonly reason: string;
}

function valueSignals(samples: ReadonlyArray<{ value: CellValue }>): ReadonlyArray<ValueSignal> {
  if (samples.length === 0) return [];

  const strings = samples.map((s) => s.value).filter((v): v is string => typeof v === 'string');

  const signals: ValueSignal[] = [];

  if (strings.length > 0) {
    const emailCount = strings.filter((v) => /^[\w.+-]+@[\w-]+\.[\w.-]{2,}$/.test(v.trim())).length;
    if (emailCount / strings.length >= 0.8) {
      signals.push({ role: 'person.email', confidence: 0.95, reason: 'Most values are emails' });
    }

    const phoneCount = strings.filter((v) => /^\+?\d[\d\s-]{8,}\d$/.test(v.trim())).length;
    if (phoneCount / strings.length >= 0.8) {
      signals.push({
        role: 'person.phone',
        confidence: 0.9,
        reason: 'Most values look like phone numbers',
      });
    }

    const pincodeCount = strings.filter((v) => /^\d{6}$/.test(v.trim())).length;
    if (pincodeCount / strings.length >= 0.8) {
      signals.push({
        role: 'person.pincode',
        confidence: 0.75,
        reason: 'Values look like 6-digit pincodes',
      });
    }

    const dateCount = strings.filter((v) => /^\d{1,4}[/-]\d{1,2}[/-]\d{1,4}/.test(v.trim())).length;
    if (dateCount / strings.length >= 0.8) {
      signals.push({ role: 'time.date', confidence: 0.9, reason: 'Values look like dates' });
    }
  }

  const numbers = samples.map((s) => s.value).filter((v): v is number => typeof v === 'number');
  if (numbers.length > 0 && numbers.length === samples.length) {
    signals.push({ role: 'metric.amount', confidence: 0.4, reason: 'All numeric values' });
  }

  return signals;
}
