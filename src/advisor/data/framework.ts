import type {
  ArchetypeScenario,
  BoundaryProximity,
  DecisionCall,
  DiagnosticToggle,
  GuideTip,
  ThresholdConfig,
  VerdictMeta,
} from '../types';

export const DEFAULT_POSITION = {
  differentiation: 46,
  control: 42,
};

export const DEFAULT_THRESHOLDS: ThresholdConfig = {
  differentiation: 60,
  control: 50,
};

export const VERDICT_META: Record<DecisionCall, VerdictMeta> = {
  build: {
    title: 'Build',
    shortLabel: 'Build',
    accentColor: '#9E5A08',
    summary:
      'This capability creates durable competitive differentiation. Own the core logic, evaluation harness, and data feedback loop in-house.',
    whatYouOwn: 'Model workflows, proprietary training/RAG data, evaluation benchmarks, and roadmap.',
    typicalOwner: 'VP of Product & Head of AI Engineering',
    primaryRisk: 'Over-investing engineering capacity on undifferentiated plumbing.',
    nextStep: 'Scope a narrow pilot around proprietary data with measurable business lift.',
    actionTip:
      'Only build the differentiating layer—still buy commodity infrastructure, observability, and foundation models underneath.',
  },
  buy: {
    title: 'Buy',
    shortLabel: 'Buy',
    accentColor: '#066B70',
    summary:
      'Low differentiation and low control pressure make off-the-shelf SaaS the fastest, lowest-risk path to value.',
    whatYouOwn: 'Vendor selection, adoption metrics, usage policy, and renewal criteria.',
    typicalOwner: 'Functional Business Owner & Procurement',
    primaryRisk: 'Tool sprawl, low workflow adoption, or paying for unused seats.',
    nextStep: 'Run a 30-day pilot with 2 vetted vendors against concrete workflow KPIs.',
    actionTip:
      'Ask every vendor for a clear data-retention statement and an exit path before signing a multi-year contract.',
  },
  partner: {
    title: 'Partner / Configure',
    shortLabel: 'Partner',
    accentColor: '#4F468C',
    summary:
      'The function itself is not a unique market moat, yet regulatory, brand, or data constraints require tight enterprise control.',
    whatYouOwn: 'Data boundaries, policy guardrails, human review rules, and quality thresholds.',
    typicalOwner: 'Business Unit Lead with Legal / Security & IT',
    primaryRisk: 'Unclear shared accountability when a vendor update shifts model output.',
    nextStep: 'Define non-negotiable security, audit, and tuning controls in a joint SLA.',
    actionTip:
      'Separate policy from platform: keep prompts, evaluation sets, and escalation rules portable so you can switch partners.',
  },
};

export const ARCHETYPE_SCENARIOS: ArchetypeScenario[] = [
  {
    id: 'underwriting-engine',
    name: 'Proprietary risk scoring model',
    domain: 'Core product',
    differentiation: 84,
    control: 78,
    owner: 'Chief Risk Officer',
    note: 'Built on decade-long proprietary claims history that directly drives margin advantage.',
  },
  {
    id: 'meeting-notes',
    name: 'Internal meeting summarizer',
    domain: 'Operations',
    differentiation: 18,
    control: 28,
    owner: 'Head of Workplace Ops',
    note: 'Standard productivity gain across teams where buying delivers value in days.',
  },
  {
    id: 'regulated-faq',
    name: 'Regulated client advisory assistant',
    domain: 'Client service',
    differentiation: 42,
    control: 76,
    owner: 'VP of Compliance',
    note: 'Common Q&A capability that still requires strict audit logs, approved sources, and policy control.',
  },
];

export const DIAGNOSTIC_TOGGLES: DiagnosticToggle[] = [
  {
    id: 'proprietary-data',
    question: 'Does it compound using unique internal data?',
    hint: 'Competitors cannot easily buy the same data.',
    axis: 'differentiation',
    delta: 16,
  },
  {
    id: 'customer-visible',
    question: 'Would customers pick you because of this capability?',
    hint: 'Directly shapes pricing power or retention.',
    axis: 'differentiation',
    delta: 14,
  },
  {
    id: 'commodity-parity',
    question: 'Do strong turnkey tools already exist?',
    hint: 'Good-enough parity is widely sold.',
    axis: 'differentiation',
    delta: -15,
  },
  {
    id: 'regulated-output',
    question: 'Are outputs subject to strict audit or regulation?',
    hint: 'Requires explainability, logs, and approval gates.',
    axis: 'control',
    delta: 18,
  },
  {
    id: 'sensitive-data',
    question: 'Does it touch sensitive customer or IP records?',
    hint: 'Zero-retention and access boundaries matter.',
    axis: 'control',
    delta: 15,
  },
  {
    id: 'low-blast-radius',
    question: 'Can staff easily verify or undo mistakes?',
    hint: 'Low downside if the model gets one wrong.',
    axis: 'control',
    delta: -14,
  },
];

export const GUIDE_TIPS: GuideTip[] = [
  {
    id: 'separate-layers',
    title: 'Score one layer at a time',
    body: 'Avoid rating an entire platform as one dot. Separate the foundation model, workflow layer, and proprietary data asset—often you buy the first and build the last.',
  },
  {
    id: 'watch-borders',
    title: 'Treat borderline scores as strategic bets',
    body: 'When a capability sits within 10 points of a line, document the one assumption that would flip the call and review it in 90 days.',
  },
  {
    id: 'name-one-owner',
    title: 'Assign a single accountable leader',
    body: 'Shared committees drift. Pair every saved capability with the leader who owns its business outcome, risk boundary, and adoption target.',
  },
  {
    id: 'revisit-boundaries',
    title: 'Stress-test your thresholds',
    body: 'Toggle “Adjust boundaries” to see how a stricter risk posture or leaner engineering team shifts your whole portfolio without redoing scores.',
  },
];

export function evaluateDecision(
  differentiation: number,
  control: number,
  thresholds: ThresholdConfig = DEFAULT_THRESHOLDS,
): DecisionCall {
  if (differentiation >= thresholds.differentiation) {
    return 'build';
  }
  if (control >= thresholds.control) {
    return 'partner';
  }
  return 'buy';
}

export function getBoundaryProximity(
  differentiation: number,
  control: number,
  thresholds: ThresholdConfig = DEFAULT_THRESHOLDS,
): BoundaryProximity {
  const diffGap = Math.abs(differentiation - thresholds.differentiation);
  const ctrlGap = Math.abs(control - thresholds.control);
  const current = evaluateDecision(differentiation, control, thresholds);
  const nearLimit = 10;

  if (diffGap <= nearLimit) {
    const alternative: DecisionCall =
      current === 'build' ? (control >= thresholds.control ? 'partner' : 'buy') : 'build';
    return {
      isNear: true,
      alternative,
      message: `Within ${diffGap} pts of the Build cutoff (${thresholds.differentiation}). A small shift in differentiation flips this call.`,
    };
  }

  if (current !== 'build' && ctrlGap <= nearLimit) {
    const alternative: DecisionCall = current === 'partner' ? 'buy' : 'partner';
    return {
      isNear: true,
      alternative,
      message: `Within ${ctrlGap} pts of the Partner/Buy line (${thresholds.control}). Double-check compliance and data control needs.`,
    };
  }

  return {
    isNear: false,
    alternative: null,
    message: '',
  };
}
