import { CSSProperties } from 'react';
import { Info, Plus, RotateCcw } from 'lucide-react';
import {
  CONSEQUENCE_DESCRIPTIONS,
  CONSEQUENCE_LABELS,
  DecisionExample,
  evaluatePlacement,
  REVERSIBILITY_DESCRIPTIONS,
  REVERSIBILITY_LABELS,
} from '../lib/delegation';
import { RungIcon } from './RungIcon';
import { RungTooltip } from './RungTooltip';

interface LeversPanelProps {
  consequence: number;
  reversibility: number;
  legitimacyOverride: boolean;
  activeDecision: DecisionExample | null;
  sampleDecision?: DecisionExample;
  onConsequenceChange: (val: number) => void;
  onReversibilityChange: (val: number) => void;
  onLegitimacyToggle: (val: boolean) => void;
  onReset: () => void;
  onSaveCurrent: () => void;
  onSelectDecision: (decision: DecisionExample) => void;
}

export function LeversPanel({
  consequence,
  reversibility,
  legitimacyOverride,
  activeDecision,
  sampleDecision,
  onConsequenceChange,
  onReversibilityChange,
  onLegitimacyToggle,
  onReset,
  onSaveCurrent,
  onSelectDecision,
}: LeversPanelProps) {
  const placement = evaluatePlacement(consequence, reversibility, legitimacyOverride);
  const { rung } = placement;

  const consPct = (consequence / 3) * 100;
  const revPct = (reversibility / 3) * 100;

  return (
    <div className="glass-panel flex flex-col justify-between rounded-[22px] p-6 sm:p-8">
      <div className="space-y-6">
        {/* Active decision indicator */}
        {activeDecision && (
          <div className="flex items-start justify-between gap-4 rounded-xl border border-amber-400/50 bg-amber-50/90 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-display text-base leading-snug sm:text-lg">
                <span className="mr-2 font-semibold text-amber-800">Inspecting:</span>
                <span className="font-bold text-amber-950">{activeDecision.title}</span>
              </p>
              <p className="mt-0.5 text-xs text-amber-900/80">
                Accountable owner:{' '}
                <span className="font-semibold text-amber-950">
                  {activeDecision.accountableOwner || 'Unassigned'}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="shrink-0 cursor-pointer whitespace-nowrap pt-1 text-xs font-semibold text-amber-900 transition-colors hover:text-amber-700 hover:underline"
            >
              Clear
            </button>
          </div>
        )}

        {/* Side-by-side levers */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
          {/* Lever 1: Consequence */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="lever-consequence"
                className="font-display text-base font-bold text-ink sm:text-lg"
              >
                Consequence if it goes wrong
              </label>
              <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#064E54]">
                {placement.consequenceLabel}
              </span>
            </div>
            <p className="text-sm leading-snug text-ink-muted">
              How much harm rides on a bad outcome — to a person, to money, to the enterprise?
            </p>

            <div className="pt-1">
              <input
                id="lever-consequence"
                type="range"
                min={0}
                max={3}
                step={0.05}
                value={consequence}
                onChange={(e) => onConsequenceChange(parseFloat(e.target.value))}
                aria-valuetext={`${placement.consequenceLabel} (${consequence.toFixed(1)} of 3)`}
                style={{ '--slider-percent': `${consPct}%` } as CSSProperties}
                className="lens-slider"
              />
              <div className="mt-0.5 grid grid-cols-4 gap-1">
                {CONSEQUENCE_LABELS.map((label, idx) => {
                  const active = placement.consequenceIndex === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => onConsequenceChange(idx)}
                      className={`cursor-pointer py-1 font-mono text-xs transition-colors hover:underline ${
                        idx === 0
                          ? 'text-left'
                          : idx === 3
                            ? 'text-right'
                            : 'text-center'
                      } ${active ? 'font-bold text-ink' : 'text-ink-muted/75 hover:text-ink'}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-ink-muted">
              {CONSEQUENCE_DESCRIPTIONS[placement.consequenceIndex]}
            </p>
          </div>

          {/* Lever 2: Reversibility */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="lever-reversibility"
                className="font-display text-base font-bold text-ink sm:text-lg"
              >
                Reversibility
              </label>
              <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#064E54]">
                {placement.reversibilityLabel}
              </span>
            </div>
            <p className="text-sm leading-snug text-ink-muted">
              If the AI gets it wrong, how easily can the outcome be caught and undone?
            </p>

            <div className="pt-1">
              <input
                id="lever-reversibility"
                type="range"
                min={0}
                max={3}
                step={0.05}
                value={reversibility}
                onChange={(e) => onReversibilityChange(parseFloat(e.target.value))}
                aria-valuetext={`${placement.reversibilityLabel} (${reversibility.toFixed(1)} of 3)`}
                style={{ '--slider-percent': `${revPct}%` } as CSSProperties}
                className="lens-slider"
              />
              <div className="mt-0.5 grid grid-cols-4 gap-1">
                {REVERSIBILITY_LABELS.map((label, idx) => {
                  const active = placement.reversibilityIndex === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => onReversibilityChange(idx)}
                      className={`cursor-pointer py-1 font-mono text-xs transition-colors hover:underline ${
                        idx === 0
                          ? 'text-left'
                          : idx === 3
                            ? 'text-right'
                            : 'text-center'
                      } ${active ? 'font-bold text-ink' : 'text-ink-muted/75 hover:text-ink'}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-ink-muted">
              {REVERSIBILITY_DESCRIPTIONS[placement.reversibilityIndex]}
            </p>
          </div>
        </div>

        {/* Optional human-legitimacy override */}
        <label className="group flex w-fit cursor-pointer select-none items-start gap-3 pt-1">
          <input
            type="checkbox"
            checked={legitimacyOverride}
            onChange={(e) => onLegitimacyToggle(e.target.checked)}
            className="mt-0.5 h-4 w-4 cursor-pointer rounded border-[#06343C]/30 bg-white accent-[#077A7F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#077A7F]"
          />
          <span className="text-xs leading-relaxed text-ink-muted transition-colors group-hover:text-ink">
            Outcome legitimacy requires a human to answer for it (overrides score to Never-delegate).
          </span>
        </label>
      </div>

      {/* Live Recommended Rung Block & Reasoning */}
      <div className="mt-8 space-y-4 border-t border-[#06343C]/12 pt-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          <RungTooltip
            rung={rung}
            placement="top"
            sampleDecision={sampleDecision}
            onSelectDecision={onSelectDecision}
            className="shrink-0"
          >
            <button
              type="button"
              style={{
                backgroundColor: rung.bgHex,
                color: rung.textHex,
                borderColor: rung.borderHex,
              }}
              className="group inline-flex cursor-pointer items-center gap-3 rounded-xl border px-5 py-3.5 text-left shadow-md transition-all duration-150 hover:brightness-105"
            >
              <RungIcon rungId={rung.id} className="h-5 w-5 shrink-0" />
              <div className="flex items-baseline gap-2.5">
                <span className="whitespace-nowrap font-mono text-[11px] font-medium tracking-wide opacity-85">
                  Recommended rung
                </span>
                <span className="whitespace-nowrap font-display text-2xl font-bold leading-none tracking-tight">
                  {rung.label}
                </span>
              </div>
              <Info
                className="h-4 w-4 shrink-0 opacity-80 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </button>
          </RungTooltip>

          <div className="min-w-0 space-y-1.5">
            <p className="max-w-[68ch] text-[15px] font-medium leading-relaxed text-ink sm:text-base">
              {placement.reasoning}
            </p>
            <p className="text-xs leading-relaxed text-ink-muted">
              <span className="font-semibold text-[#064E54]">Required safeguard: </span>
              {placement.safeguardNote}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="font-mono text-[11px] font-medium text-ink-muted">
            {placement.isOverride
              ? 'Legitimacy override active'
              : 'Same logic scores every decision card below'}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-muted transition-colors hover:text-ink hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset example</span>
            </button>
            <button
              type="button"
              onClick={onSaveCurrent}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#064E54] transition-colors hover:text-[#077A7F] hover:underline"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save decision</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
