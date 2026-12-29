export enum RungId {
  Assist = 'assist',
  Recommend = 'recommend',
  Execute = 'execute',
  NeverDelegate = 'never-delegate',
}

export type ConsequenceIndex = 0 | 1 | 2 | 3;
export type ReversibilityIndex = 0 | 1 | 2 | 3;

export interface RungDefinition {
  id: RungId;
  order: number;
  label: string;
  shortLabel: string;
  description: string;
  humanRole: string;
  aiRole: string;
  ruleSummary: string;
  safeguards: string[];
  failurePrevented: string;
  bgHex: string;
  hoverBgHex: string;
  borderHex: string;
  textHex: string;
  mutedTextHex: string;
  badgeTextHex: string;
  cellBgHex: string;
  cellActiveBgHex: string;
}

export interface DecisionExample {
  id: string;
  title: string;
  domain: string;
  accountableOwner?: string;
  summary: string;
  consequence: number;
  reversibility: number;
  legitimacyOverride?: boolean;
  isCustom?: boolean;
}

export interface PlacementResult {
  rung: RungDefinition;
  consequenceIndex: ConsequenceIndex;
  reversibilityIndex: ReversibilityIndex;
  consequenceLabel: string;
  reversibilityLabel: string;
  reasoning: string;
  safeguardNote: string;
  isOverride: boolean;
}

export const CONSEQUENCE_LABELS: readonly [string, string, string, string] = [
  'Minor',
  'Moderate',
  'Serious',
  'Severe',
];

export const REVERSIBILITY_LABELS: readonly [string, string, string, string] = [
  'Locked in',
  'Hard',
  'Fixable',
  'Easy',
];

export const CONSEQUENCE_DESCRIPTIONS: Record<ConsequenceIndex, string> = {
  0: 'Local friction or minor rework; negligible harm to people, finances, or trust.',
  1: 'Meaningful operational cost, customer frustration, or measurable rework if missed.',
  2: 'Major financial loss, legal exposure, safety impact, or lasting reputational damage.',
  3: 'Irreparable harm to human lives, rights, solvency, or institutional legitimacy.',
};

export const REVERSIBILITY_DESCRIPTIONS: Record<ReversibilityIndex, string> = {
  0: 'Permanent once triggered; cannot be recalled, refunded, or undone after the fact.',
  1: 'Requires manual intervention, formal escalation, or costly remediation to reverse.',
  2: 'Detectable through monitoring and reversible via undo, refund, or patch controls.',
  3: 'Trivial one-click rollback or automatic reset with zero lasting side effects.',
};

export const RUNGS: Record<RungId, RungDefinition> = {
  [RungId.Assist]: {
    id: RungId.Assist,
    order: 1,
    label: 'Assist',
    shortLabel: 'Assist',
    description:
      'AI helps a human think — surfaces information, drafts, summarizes. The human decides everything.',
    humanRole: 'Owns the framing, interpretation, judgment, and final action.',
    aiRole: 'Compresses research, drafts options, and highlights patterns without acting.',
    ruleSummary:
      'Used when consequence is high enough or reversibility low enough that even a suggested pick could bias a critical call.',
    safeguards: [
      'Cite underlying sources beside every summary or draft.',
      'Present multiple perspectives rather than a single ranked verdict.',
      'Keep execution disconnected from model output.',
    ],
    failurePrevented:
      'Anchoring bias and blind acceptance of plausible-sounding errors in high-stakes judgment.',
    bgHex: '#064E54',
    hoverBgHex: '#086068',
    borderHex: '#064E54',
    textHex: '#FFFFFF',
    mutedTextHex: '#CFECEB',
    badgeTextHex: '#FFFFFF',
    cellBgHex: 'rgba(6, 78, 84, 0.85)',
    cellActiveBgHex: '#064E54',
  },
  [RungId.Recommend]: {
    id: RungId.Recommend,
    order: 2,
    label: 'Recommend',
    shortLabel: 'Recommend',
    description:
      'AI suggests an answer; a human reviews it and stays accountable for the judgment.',
    humanRole: 'Reviews the proposed option, validates context, and explicitly approves or rejects.',
    aiRole: 'Scores alternatives, proposes one preferred action, and shows its rationale.',
    ruleSummary:
      'Used for moderate-to-serious calls that remain fixable, or low-stakes actions that are hard to undo.',
    safeguards: [
      'Require explicit human confirmation before state changes occur.',
      'Surface uncertainty cues and key assumptions alongside the proposal.',
      'Log overrides so recurring AI blind spots are corrected quickly.',
    ],
    failurePrevented:
      'Silent drift and unreviewed errors propagating when outcomes are costly or difficult to unwind.',
    bgHex: '#077A7F',
    hoverBgHex: '#098B91',
    borderHex: '#077A7F',
    textHex: '#FFFFFF',
    mutedTextHex: '#D8F4F2',
    badgeTextHex: '#FFFFFF',
    cellBgHex: 'rgba(7, 122, 127, 0.85)',
    cellActiveBgHex: '#077A7F',
  },
  [RungId.Execute]: {
    id: RungId.Execute,
    order: 3,
    label: 'Execute',
    shortLabel: 'Execute',
    description:
      'AI carries out a bounded action on its own — but only where consequences are low, reversible, and inside monitored controls with rollback.',
    humanRole:
      'Sets boundaries, monitors aggregate performance, and triggers rollback when thresholds trip.',
    aiRole: 'Completes narrowly scoped actions directly inside automated guardrails.',
    ruleSummary:
      'Reserved strictly for Minor or Moderate consequences paired with Fixable or Easy reversibility.',
    safeguards: [
      'Enforce strict rate limits, dollar caps, or scope boundaries.',
      'Maintain immutable audit logs and one-step rollback paths.',
      'Alert owners automatically when error or reversal rates spike.',
    ],
    failurePrevented:
      'Unbounded automation cascading beyond recoverable limits without anyone noticing.',
    bgHex: '#0E9F9E',
    hoverBgHex: '#12B2B1',
    borderHex: '#0C8786',
    textHex: '#FFFFFF',
    mutedTextHex: '#E4FAF8',
    badgeTextHex: '#FFFFFF',
    cellBgHex: 'rgba(14, 159, 158, 0.88)',
    cellActiveBgHex: '#0E9F9E',
  },
  [RungId.NeverDelegate]: {
    id: RungId.NeverDelegate,
    order: 4,
    label: 'Never-delegate',
    shortLabel: 'Never-delegate',
    description:
      'A human must own the final call. The consequence or legitimacy of the outcome requires a person to answer for it — no matter how capable the model is.',
    humanRole:
      'Bears full moral, legal, and institutional accountability for the decision and its defense.',
    aiRole: 'Excluded from making or finalizing the call; human judgment stays wholly authoritative.',
    ruleSummary:
      'Triggered by Severe consequences with Hard or Locked-in reversibility, Serious locked-in actions, or any legitimacy override.',
    safeguards: [
      'Prohibit automated write paths or approval shortcuts entirely.',
      'Document the accountable human decision-maker and rationale.',
      'Ensure affected people have a transparent appeal path to a person.',
    ],
    failurePrevented:
      'Abdication of moral, legal, or fiduciary responsibility to a system that cannot answer for harm.',
    bgHex: '#7DE3D8',
    hoverBgHex: '#92ECE2',
    borderHex: '#2EB7AA',
    textHex: '#06343C',
    mutedTextHex: '#114A52',
    badgeTextHex: '#06343C',
    cellBgHex: 'rgba(125, 227, 216, 0.92)',
    cellActiveBgHex: '#7DE3D8',
  },
};

export const RUNG_ORDER: readonly RungDefinition[] = [
  RUNGS[RungId.Assist],
  RUNGS[RungId.Recommend],
  RUNGS[RungId.Execute],
  RUNGS[RungId.NeverDelegate],
];

const MATRIX: Record<ConsequenceIndex, Record<ReversibilityIndex, RungId>> = {
  0: {
    0: RungId.Recommend,
    1: RungId.Recommend,
    2: RungId.Execute,
    3: RungId.Execute,
  },
  1: {
    0: RungId.Assist,
    1: RungId.Recommend,
    2: RungId.Execute,
    3: RungId.Execute,
  },
  2: {
    0: RungId.NeverDelegate,
    1: RungId.Assist,
    2: RungId.Recommend,
    3: RungId.Recommend,
  },
  3: {
    0: RungId.NeverDelegate,
    1: RungId.NeverDelegate,
    2: RungId.Assist,
    3: RungId.Assist,
  },
};

const CELL_REASONING: Record<ConsequenceIndex, Record<ReversibilityIndex, string>> = {
  0: {
    0: 'Consequences are minor, yet the outcome is locked in once executed. Have the AI suggest the action so a human catches awkward or permanent mistakes before they stick.',
    1: 'Potential harm is low, but undoing a wrong call takes real effort. A quick human check over the AI recommendation avoids unnecessary cleanup.',
    2: 'The action is low-consequence and fixable if wrong, so the AI can execute it inside bounded monitoring and rollback controls.',
    3: 'Harm is minor and reversal is effortless. Delegating execution removes friction while keeping total safety through instant undo.',
  },
  1: {
    0: 'A mistake carries moderate harm and cannot be undone once sent or committed. Keep the AI in an assistive role — drafting and surfacing context while a human decides.',
    1: 'Moderate stakes paired with difficult reversal mean the AI should propose a clear option, while a human reviews the context and remains accountable.',
    2: 'The action is low-consequence and easy to undo, so the AI can carry it out on its own inside monitoring and rollback controls.',
    3: 'Even if the AI misses, the moderate impact is caught quickly and reversed with ease. Bounded execution with logging is safe and efficient.',
  },
  2: {
    0: 'Serious harm combined with a locked-in outcome leaves no room for error or delegation. A named human must own the decision and answer for it.',
    1: 'Stakes are serious and unwinding a mistake is costly. Restrict the AI to helping a human think through evidence without biasing them toward an answer.',
    2: 'Serious risk demands human accountability, though fixable outcomes let the AI prepare a reviewed recommendation with assumptions exposed.',
    3: 'Although rollback is straightforward, the seriousness of getting it wrong requires human approval before any recommendation takes effect.',
  },
  3: {
    0: 'Severe harm with no way back is the clearest boundary of the ladder. No matter how accurate the model is, a human must own the final call.',
    1: 'Severe consequences that are hard to unwind demand direct human authority. Automation cannot carry moral or fiduciary accountability here.',
    2: 'Even with fixable mechanics, severe exposure means AI should only gather evidence and frame trade-offs while humans carry the full judgment.',
    3: 'Easy rollback lowers operational panic, yet the severe potential harm keeps authority firmly with people. Use AI strictly to inform thinking.',
  },
};

const CELL_SAFEGUARD: Record<ConsequenceIndex, Record<ReversibilityIndex, string>> = {
  0: {
    0: 'Confirm target, recipient, or destination before committing.',
    1: 'Provide a one-line preview and undo window before finalization.',
    2: 'Log every action and monitor reversal rates automatically.',
    3: 'Keep one-click undo active and spot-check samples weekly.',
  },
  1: {
    0: 'Separate draft generation from external publishing or payment tools.',
    1: 'Show confidence signals and require explicit human approval.',
    2: 'Enforce scope caps, audit logs, and automated rollback triggers.',
    3: 'Set hard dollar or volume bounds with instant rollback enabled.',
  },
  2: {
    0: 'Disable automated execution paths and require accountable sign-off.',
    1: 'Require independent human verification of sources before acting.',
    2: 'Pair every recommendation with rollback steps and owner review.',
    3: 'Mandate explicit sign-off and staged rollout before widening impact.',
  },
  3: {
    0: 'Record the accountable executive, policy basis, and appeal channel.',
    1: 'Require dual human review and formal governance documentation.',
    2: 'Keep AI read-only with cited sources and mandatory human synthesis.',
    3: 'Require senior human authorization and instant kill-switch readiness.',
  },
};

export function toConsequenceIndex(value: number): ConsequenceIndex {
  return Math.min(3, Math.max(0, Math.round(value))) as ConsequenceIndex;
}

export function toReversibilityIndex(value: number): ReversibilityIndex {
  return Math.min(3, Math.max(0, Math.round(value))) as ReversibilityIndex;
}

export function getCellRungId(
  consequence: ConsequenceIndex,
  reversibility: ReversibilityIndex,
): RungId {
  return MATRIX[consequence][reversibility];
}

export function evaluatePlacement(
  consequenceValue: number,
  reversibilityValue: number,
  legitimacyOverride = false,
): PlacementResult {
  const cIdx = toConsequenceIndex(consequenceValue);
  const rIdx = toReversibilityIndex(reversibilityValue);

  if (legitimacyOverride) {
    const neverRung = RUNGS[RungId.NeverDelegate];
    return {
      rung: neverRung,
      consequenceIndex: cIdx,
      reversibilityIndex: rIdx,
      consequenceLabel: CONSEQUENCE_LABELS[cIdx],
      reversibilityLabel: REVERSIBILITY_LABELS[rIdx],
      reasoning:
        'Flagged as a legitimacy-sensitive decision. Even where consequences appear manageable or reversible, institutional fairness and accountability require a human to own and answer for the outcome.',
      safeguardNote:
        'Disable automated approval paths, log the accountable human reviewer, and offer an explicit human appeal mechanism.',
      isOverride: true,
    };
  }

  const rungId = MATRIX[cIdx][rIdx];
  return {
    rung: RUNGS[rungId],
    consequenceIndex: cIdx,
    reversibilityIndex: rIdx,
    consequenceLabel: CONSEQUENCE_LABELS[cIdx],
    reversibilityLabel: REVERSIBILITY_LABELS[rIdx],
    reasoning: CELL_REASONING[cIdx][rIdx],
    safeguardNote: CELL_SAFEGUARD[cIdx][rIdx],
    isOverride: false,
  };
}

export const INITIAL_DECISIONS: DecisionExample[] = [
  {
    id: 'ex-tag-tickets',
    title: 'Tag incoming support tickets',
    domain: 'Customer Ops',
    accountableOwner: 'Support Operations Lead',
    summary: 'Categorize inbound requests by topic and urgency inside the help desk queue.',
    consequence: 0.25,
    reversibility: 2.85,
  },
  {
    id: 'ex-refund-under-50',
    title: 'Issue routine refunds under $50',
    domain: 'Commerce',
    accountableOwner: 'Head of Customer Experience',
    summary:
      'Process qualifying low-value returns automatically with daily cap monitoring and reversal logs.',
    consequence: 1.0,
    reversibility: 2.0,
  },
  {
    id: 'ex-draft-release-notes',
    title: 'Draft internal meeting summaries',
    domain: 'Product',
    accountableOwner: 'Product Manager',
    summary: 'Condense transcripts into action items and open questions before human circulation.',
    consequence: 0.15,
    reversibility: 2.25,
  },
  {
    id: 'ex-send-press-release',
    title: 'Publish external press release',
    domain: 'Communications',
    accountableOwner: 'VP Communications',
    summary:
      'Minor wording slips look small until syndicated everywhere and archived by third parties.',
    consequence: 0.4,
    reversibility: 0.2,
  },
  {
    id: 'ex-flag-fraud',
    title: 'Pause suspected fraudulent orders',
    domain: 'Risk & Finance',
    accountableOwner: 'Fraud & Risk Manager',
    summary: 'Place a temporary hold on anomalous payments while an analyst reviews the signal.',
    consequence: 1.85,
    reversibility: 2.1,
  },
  {
    id: 'ex-expense-approval',
    title: 'Approve out-of-policy expenses',
    domain: 'Finance',
    accountableOwner: 'Financial Controller',
    summary: 'Exceptions above standard thresholds require manager inspection before payout clears.',
    consequence: 1.15,
    reversibility: 1.05,
  },
  {
    id: 'ex-pricing-change',
    title: 'Adjust enterprise contract pricing',
    domain: 'Revenue',
    accountableOwner: 'VP Sales & Deal Desk',
    summary:
      'Altering committed quotes impacts margin and trust and is painful to renegotiate once sent.',
    consequence: 2.1,
    reversibility: 1.0,
  },
  {
    id: 'ex-clinical-prep',
    title: 'Synthesize patient chart before rounds',
    domain: 'Healthcare',
    accountableOwner: 'Attending Physician',
    summary:
      'Surface labs, history, and guidelines so clinicians weigh options without automated verdicts.',
    consequence: 2.9,
    reversibility: 2.2,
  },
  {
    id: 'ex-db-migration',
    title: 'Run live database schema migration',
    domain: 'Engineering',
    accountableOwner: 'Staff Platform Engineer',
    summary:
      'High blast radius across production data where mistakes can be complex to unwind.',
    consequence: 2.8,
    reversibility: 1.85,
  },
  {
    id: 'ex-outreach-email',
    title: 'Send unreviewed mass customer email',
    domain: 'Marketing',
    accountableOwner: 'Director of Lifecycle Marketing',
    summary:
      'Sent messages cannot be recalled from inboxes and can create lasting reputational friction.',
    consequence: 1.25,
    reversibility: 0.15,
  },
  {
    id: 'ex-termination',
    title: 'Employee termination decision',
    domain: 'People Ops',
    accountableOwner: 'VP People & Legal Counsel',
    summary:
      'Affects a person’s livelihood and legal standing; requires accountable human ownership.',
    consequence: 2.95,
    reversibility: 0.1,
    legitimacyOverride: true,
  },
  {
    id: 'ex-credit-denial',
    title: 'Final loan denial or legal settlement',
    domain: 'Governance',
    accountableOwner: 'Chief Risk Officer',
    summary:
      'Severe, binding impact where law and legitimacy require a human decision-maker to answer.',
    consequence: 2.4,
    reversibility: 0.15,
    legitimacyOverride: true,
  },
];

export const DEFAULT_SANDBOX_STATE = {
  consequence: 1.0,
  reversibility: 2.0,
  legitimacyOverride: false,
};
