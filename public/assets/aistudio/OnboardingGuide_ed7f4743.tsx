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
      className="rounded-xl border border-[#283B42] bg-[#101A1D] p-5 sm:p-6 mb-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display font-semibold text-base text-[#EFF4F5] tracking-tight">
            How to use this framework
          </h2>
          <p className="text-sm text-[#9DB0B4] mt-1 leading-relaxed">
            Authority is assigned from two questions: how harmful a bad outcome is, and how easily it can be caught and undone.
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss getting started guide"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#C1CFD2] hover:text-[#EFF4F5] bg-[#172428] hover:bg-[#1E2E33] border border-[#2A3D44] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2]"
        >
          <span>Dismiss</span>
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-5 pt-5 border-t border-[#1F2F34]">
        {TIPS.map((tip) => (
          <div key={tip.number} className="space-y-1.5">
            <h3 className="font-display text-sm font-semibold text-[#EFF4F5] leading-snug">
              <span className="font-mono text-xs text-[#1FCAC2] font-medium tabular-nums mr-1.5">
                {tip.number}
              </span>
              {tip.title}
            </h3>
            <p className="text-xs text-[#9DB0B4] leading-relaxed">
              {tip.body}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}
