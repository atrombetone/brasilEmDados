export type DataStatus = 'verified' | 'preliminary' | 'illustrative' | 'pending';
export type Trend = 'positive' | 'attention' | 'neutral';

export interface Government {
  id: string;
  name: string;
  president: string;
  startYear: number;
  endYear: number;
  party: string;
}

export interface SourceReference {
  id: string;
  name: string;
  institution: string;
  url: string;
  accessedAt?: string;
}

export interface IndicatorObservation {
  year: number;
  value: number | null;
  status: DataStatus;
  sourceIds: string[];
  seriesBreakBefore?: boolean;
  note?: string;
  provenance?: {
    url: string;
    accessedAt: string;
    description: string;
  };
}

export type IndicatorCategory = 'Economia' | 'Inflação' | 'Mercado de trabalho' | 'Contas públicas' | 'Investimentos';
export type ComparisonMethod = 'mean' | 'endpoints' | 'unavailable';
export type ComparisonChangeMetric = 'percentage-points' | 'percent' | 'absolute' | 'none';
export interface ComparisonSegment {
  startYear: number;
  label: string;
}

export interface Indicator {
  id: string;
  name: string;
  category: IndicatorCategory;
  unit: string;
  periodicity: string;
  annualMeasure: string;
  description: string;
  interpretation: string;
  methodology: string;
  limitations: string;
  methodologicalChanges: string;
  methodologicalReferences?: Array<{ title: string; url: string }>;
  referenceSourceIds: string[];
  comparison: {
    method: ComparisonMethod;
    changeMetric: ComparisonChangeMetric;
    homogeneous: boolean;
    segments?: ComparisonSegment[];
    explanation: string;
  };
  updatedAt?: string;
  observations: IndicatorObservation[];
  trend: Trend;
  status: DataStatus;
}

export interface Evidence {
  id: string;
  title: string;
  summary: string;
  type: 'favorable' | 'attention' | 'context';
  indicatorId: string;
  sourceIds: string[];
  status: DataStatus;
}

export interface StudyPhase {
  id: string;
  title: string;
  description: string;
  status: 'current' | 'upcoming' | 'completed';
}