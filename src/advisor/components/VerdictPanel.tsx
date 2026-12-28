import { AlertTriangle, Lightbulb, X } from 'lucide-react';
import { VERDICT_META, getBoundaryProximity } from '../data/framework';
import type { DecisionCall, ThresholdConfig } from '../types';

interface VerdictPanelProps {
  decision: DecisionCall;
  differentiation: number;
  control: number;
  thresholds: ThresholdConfig;
  activeCapabilityName: string;
  showTip: boolean;
  onDismissTip: () => void;
  onOpenSave: () => void;
}

export function VerdictPanel({
  decision,
  differentiation,
  control,
  thresholds,
  activeCapabilityName,
  showTip,
  onDismissTip,
  onOpenSave,
}: VerdictPanelProps) {
  const verdict = VERDICT_META[decision];
  const proximity = getBoundaryProximity(differentiation, control, thresholds);

  return (
    <aside
      aria-live="polite"
      className="flex flex-col justify-center lg:pl-8 lg:border-l lg:border-[#06343C]/12"
    >
      <div>
        {activeCapabilityName && (
          <p className="mb-1.5 text-[12px] font-medium text-ink-muted">
            Evaluating: <span className="font-semibold text-ink">{activeCapabilityName}</span>
          </p>
        )}

        <h2
          className="font-display text-[34px] sm:text-[38px] font-bold leading-[1.12] tracking-[-0.015em]"
          style={{ color: verdict.accentColor }}
        >
          {verdict.title}
        </h2>

        <p className="mt-3 max-w-[40ch] text-[16px] leading-[1.55] text-ink">
          {verdict.summary}
        </p>

        <p className="mt-4 font-mono text-[13px] font-medium text-ink-muted tabular-nums">
          Differentiation {differentiation}/100
          <span aria-hidden="true" className="mx-2 text-[#06343C]/35">
            ·
          </span>
          Control need {control}/100
        </p>
      </div>

      {proximity.isNear && proximity.alternative && (
        <div className="mt-5 rounded-xl border border-[#C9963A]/50 bg-[#FFF8EA]/85 p-3.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9E5A08]" />
            <div>
              <p className="text-[13px] font-semibold text-[#6F3F06]">
                Close to {VERDICT_META[proximity.alternative].shortLabel}
              </p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-[#6E5327]">
                {proximity.message}
              </p>
            </div>
          </div>
        </div>
      )}

      <dl className="mt-6 space-y-3 border-t border-[#06343C]/12 pt-5 text-[13px]">
        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
          <dt className="font-semibold text-accent-deep">What you own</dt>
          <dd className="leading-relaxed text-ink">{verdict.whatYouOwn}</dd>
        </div>
        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
          <dt className="font-semibold text-accent-deep">Typical owner</dt>
          <dd className="leading-relaxed text-ink">{verdict.typicalOwner}</dd>
        </div>
        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
          <dt className="font-semibold text-accent-deep">Primary risk</dt>
          <dd className="leading-relaxed text-ink">{verdict.primaryRisk}</dd>
        </div>
        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
          <dt className="font-semibold text-accent-deep">Next step</dt>
          <dd className="leading-relaxed text-ink">{verdict.nextStep}</dd>
        </div>
      </dl>

      {showTip && (
        <div className="mt-5 rounded-xl border border-[#7CCFC8]/80 bg-white/75 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#077A7F]" />
              <p className="text-[13px] leading-relaxed text-ink-muted">
                <span className="font-semibold text-ink">Tip:</span> {verdict.actionTip}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissTip}
              aria-label="Dismiss tip"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-[#077A7F]/10 hover:text-ink transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onOpenSave}
          className="rounded-lg bg-[#077A7F] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#08686E] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          Save this call with an owner
        </button>
      </div>
    </aside>
  );
}
