import type { ComparisonChangeMetric, ComparisonMethod, ComparisonSegment, Government, IndicatorObservation } from '../models/study.models';

export type AvailableObservation = IndicatorObservation & { value: number };

export interface GovernmentComparison {
  government: Government;
  startYear: number;
  endYear: number;
  segmentLabel: string | null;
  count: number;
  expected: number;
  incomplete: boolean;
  transition: boolean;
  mean: number | null;
  first: AvailableObservation | undefined;
  last: AvailableObservation | undefined;
}

export function isTransitionYear(year: number, governments: Government[]): boolean {
  return governments.filter(government => year >= government.startYear && year <= government.endYear).length > 1;
}

export function buildGovernmentComparisons(
  governments: Government[],
  observations: AvailableObservation[],
  currentYear: number,
  method: ComparisonMethod,
  segments?: ComparisonSegment[]
): GovernmentComparison[] {
  const intervals = segments?.length ? segments : [{ startYear: Number.MIN_SAFE_INTEGER, label: '' }];
  const sortedObservations = observations.filter(observation => observation.status === 'verified')
    .slice().sort((a, b) => a.year - b.year);
  return governments.flatMap(government => intervals.flatMap((segment, index) => {
    const nextStart = intervals[index + 1]?.startYear ?? Number.MAX_SAFE_INTEGER;
    const startYear = Math.max(government.startYear, segment.startYear);
    const endYear = Math.min(government.endYear, nextStart - 1);
    if (startYear > endYear) return [];
    const years = Array.from({ length: endYear - startYear + 1 }, (_, offset) => startYear + offset);
    const eligibleYears = years.filter(year => year < currentYear && !isTransitionYear(year, governments));
    const values = sortedObservations.filter(observation => eligibleYears.includes(observation.year));
    const transition = years.some(year => isTransitionYear(year, governments));
    const split = startYear !== government.startYear || endYear !== government.endYear;
    return [{
      government, startYear, endYear, segmentLabel: segment.label || null,
      count: values.length, expected: eligibleYears.length, transition,
      incomplete: government.endYear >= currentYear || values.length < eligibleYears.length || transition || split,
      mean: method === 'mean' && values.length
        ? values.reduce((sum, observation) => sum + observation.value, 0) / values.length : null,
      first: values[0], last: values[values.length - 1]
    }];
  }));
}

export function comparisonChangeValue(row: GovernmentComparison, metric: ComparisonChangeMetric): number | null {
  if (!row.first || !row.last || row.first.year === row.last.year || metric === 'none') return null;
  const difference = row.last.value - row.first.value;
  if (metric === 'percent') return row.first.value > 0 ? difference / row.first.value * 100 : null;
  return difference;
}
