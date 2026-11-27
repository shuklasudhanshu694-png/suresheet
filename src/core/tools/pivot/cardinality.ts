export const CARDINALITY_WARN = 200;
export const CARDINALITY_PIE_BLOCK = 20;

export function shouldWarn(distinct: number): boolean {
  return distinct > CARDINALITY_WARN;
}

export function isPieBlocked(distinct: number): boolean {
  return distinct > CARDINALITY_PIE_BLOCK;
}