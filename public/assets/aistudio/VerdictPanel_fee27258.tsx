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
      className="flex flex-col justify-center lg:pl-8 lg:border-l lg:border-[#242E38]"
    >
      <div>
        {activeCapabilityName && (
          <p className="mb-1.5 text-[12px] font-medium text-[#95A6B6]">
            Evaluating: <span className="text-[#DCE4EC]">{activeCapabilityName}</span>
          </p>
        )}

        <h2
          className="font-serif text-[34px] sm:text-[38px] font-semibold leading-[1.12] tracking-[-0.015em]"
          style={{ color: verdict.accentColor }}
        >
          {verdict.title}
        </h2>

        <p className="mt-3 max-w-[40ch] text-[16px] leading-[1.55] text-[#DCE4EC]">
          {verdict.summary}
        </p>

        <p className="mt-4 font-mono text-[13px] text-[#95A6B6] tabular-nums">
          Differentiation {differentiation}/100
          <span aria-hidden="true" className="mx-2 text-[#5E7082]">
            ·
          </span>
          Control need {control}/100
        </p>
      </div>

      {/* Near-boundary sensitivity warning */}
      {proximity.isNear && proximity.alternative && (
        <div className="mt-5 rounded-md border border-[#5B4B2B] bg-[#221D14]/80 p-3.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E8AA3A]" />
            <div>
              <p className="text-[13px] font-semibold text-[#F4D99B]">
                Close to {VERDICT_META[proximity.alternative].shortLabel}
              </p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-[#D4C5A3]">
                {proximity.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Compact ownership & governance breakdown */}
      <dl className="mt-6 space-y-3 border-t border-[#26303A] pt-5 text-[13px]">
        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
          <dt className="text-[#8E9FB0]">What you own</dt>
          <dd className="text-[#DCE4EC] leading-relaxed">{verdict.whatYouOwn}</dd>
        </div>
        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
          <dt className="text-[#8E9FB0]">Typical owner</dt>
          <dd className="text-[#DCE4EC] leading-relaxed">{verdict.typicalOwner}</dd>
        </div>
        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
          <dt className="text-[#8E9FB0]">Primary risk</dt>
          <dd className="text-[#DCE4EC] leading-relaxed">{verdict.primaryRisk}</dd>
        </div>
        <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
          <dt className="text-[#8E9FB0]">Next step</dt>
          <dd className="text-[#DCE4EC] leading-relaxed">{verdict.nextStep}</dd>
        </div>
      </dl>

      {/* Contextual dismissible tip */}
      {showTip && (
        <div className="mt-5 rounded-md border border-[#2B3744] bg-[#182028] p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#E8AA3A]" />
              <p className="text-[13px] leading-relaxed text-[#B7C4D1]">
                <span className="font-semibold text-[#EEF2F5]">Tip:</span> {verdict.actionTip}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissTip}
              aria-label="Dismiss tip"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-[#8E9FB0] hover:bg-[#242F3A] hover:text-[#EEF2F5] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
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
          className="rounded-md border border-[#3B4856] bg-[#1E2730] px-4 py-2 text-[13px] font-medium text-[#EEF2F5] hover:border-[#E8AA3A]/70 hover:bg-[#25303B] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
        >
          Save this call with an owner
        </button>
      </div>
    </aside>
  );
}
