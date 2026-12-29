import { X } from 'lucide-react';

interface OnboardingGuideProps {
  onDismiss: () => void;
}

const TIPS = [
  {
    number: '01.',
    title: 'Drag both levers',
    body: 'Adjust Consequence and Reversibility—or click any label stop—to watch the recommended rung, reasoning, and safeguards update in real time.',
  },
  {
    number: '02.',
    title: 'Hover or click any rung',
    body: 'Every rung label and ladder row opens a detailed tooltip showing human accountability, AI boundaries, safeguards, and a clickable example.',
  },
  {
    number: '03.',
    title: 'Load real decision cards',
    body: 'Pick any card below to inspect how it scores on the two levers, then add your own custom decisions to save and export them.',
  },
  {
    number: '04.',
    title: 'Apply legitimacy overrides',
    body: 'Check the legitimacy option when moral, legal, or institutional fairness requires a human to answer for the outcome—regardless of reversibility.',
  },
];

export function OnboardingGuide({ onDismiss }: OnboardingGuideProps) {
  return (
    <aside
      aria-label="Getting started tips"
      className="glass-panel mb-6 rounded-[22px] p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display text-base font-bold tracking-tight text-ink">
            How to use this framework
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            Authority is assigned from two questions: how harmful a bad outcome is, and how easily it can be caught and undone.
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss getting started guide"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#06343C]/15 bg-white/80 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-white"
        >
          <span>Dismiss</span>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[#06343C]/12 pt-5 sm:grid-cols-2 lg:grid-cols-4">
        {TIPS.map((tip) => (
          <div key={tip.number} className="space-y-1.5">
            <h3 className="font-display text-sm font-bold leading-snug text-ink">
              <span className="mr-1.5 font-mono text-xs font-semibold tabular-nums text-[#077A7F]">
                {tip.number}
              </span>
              {tip.title}
            </h3>
            <p className="text-xs leading-relaxed text-ink-muted">{tip.body}</p>
          </div>
        ))}
      </div>
    </aside>
  );
}
