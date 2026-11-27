import type { DataContract, Issue, Resolution, Semantics, AliasMaps, Exclusions } from '@core/types';

export interface ResolveInput {
  readonly issue: Issue;
  readonly resolution: Resolution;
  readonly contract: DataContract;
}

export function applyResolution(input: ResolveInput): DataContract {
  const { issue, resolution, contract } = input;

  switch (issue.type) {
    case 'ambiguous_date': {
      const semantics: Semantics = { ...contract.semantics, dateFormat: resolution.value as Semantics['dateFormat'] };
      return { ...contract, semantics };
    }
    case 'negative_meaning': {
      const semantics: Semantics = { ...contract.semantics, negativeMeaning: resolution.value as Semantics['negativeMeaning'] };
      return { ...contract, semantics };
    }
    case 'zero_meaning': {
      const semantics: Semantics = { ...contract.semantics, zeroMeaning: resolution.value as Semantics['zeroMeaning'] };
      return { ...contract, semantics };
    }
    case 'blank_policy': {
      const semantics: Semantics = { ...contract.semantics, blankPolicy: resolution.value as Semantics['blankPolicy'] };
      return { ...contract, semantics };
    }
    case 'percent_vs_number': {
      const semantics: Semantics = { ...contract.semantics, percentMode: resolution.value as Semantics['percentMode'] };
      return { ...contract, semantics };
    }
    case 'status_synonyms': {
      if (resolution.value === 'keep') return contract;
      const aliasMaps: AliasMaps = { ...contract.aliasMaps };
      return { ...contract, aliasMaps };
    }
    case 'cancelled_orders': {
      const exclusions: Exclusions = { ...contract.exclusions, cancelStatuses: ['cancelled', 'canceled', 'void'] };
      return { ...contract, exclusions };
    }
    case 'subtotal_rows': {
      const exclude = resolution.value === 'exclude';
      const exclusions: Exclusions = { ...contract.exclusions, excludeSubtotalRows: exclude };
      return { ...contract, exclusions };
    }
    case 'hidden_rows': {
      const exclude = resolution.value === 'exclude';
      const exclusions: Exclusions = { ...contract.exclusions, excludeHiddenRows: exclude };
      return { ...contract, exclusions };
    }
    default:
      return contract;
  }
}
