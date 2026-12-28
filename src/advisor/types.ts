export type DecisionCall = 'build' | 'buy' | 'partner';

export interface ThresholdConfig {
  differentiation: number;
  control: number;
}

export interface ArchetypeScenario {
  id: string;
  name: string;
  domain: string;
  differentiation: number;
  control: number;
  owner: string;
  note: string;
}

export interface SavedCapability {
  id: string;
  name: string;
  owner: string;
  note: string;
  differentiation: number;
  control: number;
  decision: DecisionCall;
  updatedAt: string;
}

export interface DiagnosticToggle {
  id: string;
  question: string;
  hint: string;
  axis: 'differentiation' | 'control';
  delta: number;
}

export interface VerdictMeta {
  title: string;
  shortLabel: string;
  accentColor: string;
  summary: string;
  whatYouOwn: string;
  typicalOwner: string;
  primaryRisk: string;
  nextStep: string;
  actionTip: string;
}

export interface GuideTip {
  id: string;
  title: string;
  body: string;
}

export interface BoundaryProximity {
  isNear: boolean;
  alternative: DecisionCall | null;
  message: string;
}
