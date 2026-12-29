export type BalanceZone = 'bottleneck' | 'stable' | 'fragmentation';

export interface Thresholds {
  bottleneckEnd: number;
  fragmentStart: number;
}

export interface ZoneMeta {
  title: string;
  shortLabel: string;
  presetValue: number;
  accentHex: string;
  summary: string;
  bullets: string[];
}

export interface SpokeProfile {
  name: string;
  bottleneckNote: string;
  stableNote: string;
  fragmentationNote: string;
}

export interface QualitativeSignal {
  label: string;
  text: string;
  value: number;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export function lerpColor(hexA: string, hexB: string, t: number): string {
  const k = clamp(t, 0, 1);
  const parse = (hex: string) => {
    const clean = hex.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function computeThresholds(hubWeight: number, spokeCount: number): Thresholds {
  // Heavier hub constants expand the central bottleneck zone;
  // more connected spokes slightly narrow the comfortable stable middle.
  const weightShift = (hubWeight - 50) * 0.24;
  const spokeShift = (spokeCount - 5) * 2.0;

  const bottleneckEnd = Math.round(clamp(32 + weightShift + spokeShift * 0.65, 18, 52));
  const fragmentStart = Math.round(
    clamp(68 + weightShift * 0.35 - spokeShift * 0.75, bottleneckEnd + 16, 86),
  );

  return { bottleneckEnd, fragmentStart };
}

export function getBalanceZone(ownership: number, thresholds: Thresholds): BalanceZone {
  if (ownership < thresholds.bottleneckEnd) return 'bottleneck';
  if (ownership > thresholds.fragmentStart) return 'fragmentation';
  return 'stable';
}

export const ZONE_CONTENT: Record<BalanceZone, ZoneMeta> = {
  bottleneck: {
    title: 'Central bottleneck',
    shortLabel: 'Bottleneck',
    presetValue: 16,
    accentHex: '#B95035',
    summary:
      'Every request waits for the centre. Controls feel tight on paper, while teams quietly route around the queue with shadow tools.',
    bullets: [
      'Approval queues slow pilots down and stall momentum in business units.',
      'Domain teams start copying data into unapproved external tools.',
      'Central specialists spend time triaging minor tweaks instead of core standards.',
    ],
  },
  stable: {
    title: 'Hub & spoke balance',
    shortLabel: 'Balanced',
    presetValue: 50,
    accentHex: '#077A7F',
    summary:
      'The hub holds shared constants — safety, data rules, evaluation — while each spoke adapts workflows and tone to fit its unit.',
    bullets: [
      'Pilots travel cleanly across units without rebuilding guardrails each time.',
      'Teams ship local improvements fast inside clear, agreed boundaries.',
      'Central leaders spot winning patterns early and feed them back to the hub.',
    ],
  },
  fragmentation: {
    title: 'Fragmentation',
    shortLabel: 'Fragmented',
    presetValue: 86,
    accentHex: '#526570',
    summary:
      'Every unit builds and governs alone. Speed looks high at first, then duplicate vendors, uneven quality, and blind spots pile up.',
    bullets: [
      'Multiple units license overlapping tools with inconsistent risk reviews.',
      'Evaluation standards drift, making wins hard to compare or scale.',
      'Leadership loses a clear view of total spend, data exposure, and accountability.',
    ],
  },
};

export const SPOKE_PROFILES: SpokeProfile[] = [
  {
    name: 'Sales',
    bottleneckNote: 'Waits weeks for outreach template approvals and turns to personal AI accounts.',
    stableNote: 'Customizes messaging inside shared brand voice and CRM privacy rules.',
    fragmentationNote: 'Buys its own unvetted AI prospecting tools with duplicate data connectors.',
  },
  {
    name: 'Support',
    bottleneckNote: 'Ticket triage pilot freezes while central IT reviews every edge-case prompt.',
    stableNote: 'Tunes deflection scripts locally using hub-approved escalation guardrails.',
    fragmentationNote: 'Ships a custom chatbot whose policy answers drift from Legal guidance.',
  },
  {
    name: 'Operations',
    bottleneckNote: 'Scheduling automation stalls in a single backlog shared by every division.',
    stableNote: 'Adapts forecasting workflows while reporting KPIs to a common evaluation sheet.',
    fragmentationNote: 'Builds one-off scripts nobody else can maintain or audit.',
  },
  {
    name: 'Finance',
    bottleneckNote: 'Forecasting assistants stall waiting for universal accounting approval.',
    stableNote: 'Keeps audit trails anchored to hub policy while automating local variance notes.',
    fragmentationNote: 'Runs disconnected spreadsheet plugins with mismatched data definitions.',
  },
  {
    name: 'Marketing',
    bottleneckNote: 'Campaign cycles slow down as every draft passes through central sign-off.',
    stableNote: 'Iterates rapidly on creative angles inside shared IP and compliance boundaries.',
    fragmentationNote: 'Spins up shadow image and copy subscriptions with no brand consistency.',
  },
  {
    name: 'Legal',
    bottleneckNote: 'Becomes the sole bottleneck reviewing every low-risk experiment across units.',
    stableNote: 'Encodes clear green/amber/red rules in the hub so routine work self-serves.',
    fragmentationNote: 'Discovers unapproved vendor contracts only after launch.',
  },
  {
    name: 'HR',
    bottleneckNote: 'Hiring and onboarding ideas sit idle behind core product engineering priorities.',
    stableNote: 'Applies hub fairness checks while tailoring interview guides for each team.',
    fragmentationNote: 'Adopts inconsistent screening tools creating uneven candidate experiences.',
  },
  {
    name: 'R&D',
    bottleneckNote: 'Researchers bypass slow sandbox requests to keep experiments moving.',
    stableNote: 'Prototypes freely in isolated sandboxes with direct paths back into the hub.',
    fragmentationNote: 'Keeps breakthroughs trapped locally with no reuse across other teams.',
  },
];

export function getQualitativeSignals(
  ownership: number,
  thresholds: Thresholds,
  zone: BalanceZone,
): QualitativeSignal[] {
  const bFactor = clamp((thresholds.bottleneckEnd + 10 - ownership) / 38, 0, 1);
  const fFactor = clamp((ownership - (thresholds.fragmentStart - 10)) / 38, 0, 1);
  const sFactor = clamp(1 - Math.max(bFactor, fFactor), 0, 1);

  const labelLevel = (val: number) =>
    val >= 72 ? 'High' : val >= 42 ? 'Moderate' : 'Low';

  const queueVal = clamp(16 + bFactor * 78 + (zone === 'stable' ? 6 : 0), 10, 96);
  const speedVal = clamp(24 + sFactor * 66 + fFactor * 42 - bFactor * 18, 12, 94);
  const consistencyVal = clamp(18 + sFactor * 66 + bFactor * 52 - fFactor * 24, 14, 94);
  const shadowVal = clamp(14 + bFactor * 64 + fFactor * 76 - sFactor * 14, 10, 95);

  return [
    { label: 'Queue pressure', text: labelLevel(queueVal), value: queueVal },
    { label: 'Local agility', text: labelLevel(speedVal), value: speedVal },
    { label: 'Shared consistency', text: labelLevel(consistencyVal), value: consistencyVal },
    { label: 'Shadow / drift risk', text: labelLevel(shadowVal), value: shadowVal },
  ];
}
