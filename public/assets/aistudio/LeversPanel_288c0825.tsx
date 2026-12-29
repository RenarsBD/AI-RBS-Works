import { Info, Plus, RotateCcw } from 'lucide-react';
import {
  CONSEQUENCE_DESCRIPTIONS,
  CONSEQUENCE_LABELS,
  DecisionExample,
  evaluatePlacement,
  REVERSIBILITY_DESCRIPTIONS,
  REVERSIBILITY_LABELS,
} from '@/src/lib/delegation';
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
    <div className="rounded-xl border border-[#223035] bg-[#11191C] p-6 sm:p-8 flex flex-col justify-between">
      <div className="space-y-6">
        {/* Active decision indicator */}
        {activeDecision && (
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#243237]">
            <div className="min-w-0">
              <p className="font-display text-base sm:text-lg leading-snug truncate">
                <span className="font-semibold text-[#FBBF24] mr-2">Inspecting:</span>
                <span className="font-bold text-[#FEF3C7]">{activeDecision.title}</span>
              </p>
              <p className="text-xs text-[#9DB0B4] mt-1">
                Accountable owner:{' '}
                <span className="text-[#EFF4F5] font-medium">
                  {activeDecision.accountableOwner || 'Unassigned'}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-medium text-[#9DB0B4] hover:text-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer pt-1 focus-visible:outline-none focus-visible:underline"
            >
              Clear
            </button>
          </div>
        )}

        {/* Side-by-side levers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {/* Lever 1: Consequence */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="lever-consequence"
                className="font-display font-semibold text-base sm:text-lg text-[#EFF4F5]"
              >
                Consequence if it goes wrong
              </label>
              <span className="font-mono text-xs font-medium text-[#1FCAC2] tabular-nums shrink-0">
                {placement.consequenceLabel}
              </span>
            </div>
            <p className="text-sm text-[#82979C] leading-snug">
              How much harm rides on a bad outcome — to a person, to money, to the enterprise?
            </p>

            <div className="pt-2">
              <div className="relative flex items-center">
                <div className="pointer-events-none absolute inset-x-0 h-2 rounded-full bg-[#243237] border border-[#2F4148] overflow-hidden">
                  <div
                    className="h-full bg-[#1FCAC2] transition-[width] duration-75"
                    style={{ width: `${consPct}%` }}
                  />
                </div>
                <input
                  id="lever-consequence"
                  type="range"
                  min={0}
                  max={3}
                  step={0.05}
                  value={consequence}
                  onChange={(e) => onConsequenceChange(parseFloat(e.target.value))}
                  aria-valuetext={`${placement.consequenceLabel} (${consequence.toFixed(1)} of 3)`}
                  className="lever-slider relative z-10"
                />
              </div>
              <div className="grid grid-cols-4 gap-1 mt-1.5">
                {CONSEQUENCE_LABELS.map((label, idx) => {
                  const active = placement.consequenceIndex === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => onConsequenceChange(idx)}
                      className={`font-mono text-xs py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline ${
                        idx === 0
                          ? 'text-left'
                          : idx === 3
                            ? 'text-right'
                            : 'text-center'
                      } ${active ? 'text-[#EFF4F5] font-medium' : 'text-[#82979C] hover:text-[#C1CFD2]'}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs text-[#9DB0B4] leading-relaxed">
              {CONSEQUENCE_DESCRIPTIONS[placement.consequenceIndex]}
            </p>
          </div>

          {/* Lever 2: Reversibility */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="lever-reversibility"
                className="font-display font-semibold text-base sm:text-lg text-[#EFF4F5]"
              >
                Reversibility
              </label>
              <span className="font-mono text-xs font-medium text-[#1FCAC2] tabular-nums shrink-0">
                {placement.reversibilityLabel}
              </span>
            </div>
            <p className="text-sm text-[#82979C] leading-snug">
              If the AI gets it wrong, how easily can the outcome be caught and undone?
            </p>

            <div className="pt-2">
              <div className="relative flex items-center">
                <div className="pointer-events-none absolute inset-x-0 h-2 rounded-full bg-[#243237] border border-[#2F4148] overflow-hidden">
                  <div
                    className="h-full bg-[#1FCAC2] transition-[width] duration-75"
                    style={{ width: `${revPct}%` }}
                  />
                </div>
                <input
                  id="lever-reversibility"
                  type="range"
                  min={0}
                  max={3}
                  step={0.05}
                  value={reversibility}
                  onChange={(e) => onReversibilityChange(parseFloat(e.target.value))}
                  aria-valuetext={`${placement.reversibilityLabel} (${reversibility.toFixed(1)} of 3)`}
                  className="lever-slider relative z-10"
                />
              </div>
              <div className="grid grid-cols-4 gap-1 mt-1.5">
                {REVERSIBILITY_LABELS.map((label, idx) => {
                  const active = placement.reversibilityIndex === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => onReversibilityChange(idx)}
                      className={`font-mono text-xs py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline ${
                        idx === 0
                          ? 'text-left'
                          : idx === 3
                            ? 'text-right'
                            : 'text-center'
                      } ${active ? 'text-[#EFF4F5] font-medium' : 'text-[#82979C] hover:text-[#C1CFD2]'}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs text-[#9DB0B4] leading-relaxed">
              {REVERSIBILITY_DESCRIPTIONS[placement.reversibilityIndex]}
            </p>
          </div>
        </div>

        {/* Optional human-legitimacy override */}
        <label className="flex items-start gap-3 pt-1 cursor-pointer select-none group w-fit">
          <input
            type="checkbox"
            checked={legitimacyOverride}
            onChange={(e) => onLegitimacyToggle(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#33484F] bg-[#0B1113] accent-[#1FCAC2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2]"
          />
          <span className="text-xs leading-relaxed text-[#9DB0B4] group-hover:text-[#C1CFD2] transition-colors">
            Outcome legitimacy requires a human to answer for it (overrides score to Never-delegate).
          </span>
        </label>
      </div>

      {/* Live Recommended Rung Block & Reasoning */}
      <div className="mt-8 pt-6 border-t border-[#223035] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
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
              className="group inline-flex items-center gap-3 rounded-lg border px-5 py-3.5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EFF4F5]"
            >
              <RungIcon rungId={rung.id} className="w-5 h-5 shrink-0" />
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-[11px] tracking-wide opacity-85 whitespace-nowrap">
                  Recommended rung
                </span>
                <span className="font-display font-bold text-2xl leading-none tracking-tight whitespace-nowrap">
                  {rung.label}
                </span>
              </div>
              <Info
                className="w-4 h-4 opacity-75 group-hover:opacity-100 transition-opacity shrink-0"
                aria-hidden="true"
              />
            </button>
          </RungTooltip>

          <div className="space-y-1.5 min-w-0">
            <p className="text-[15px] sm:text-base text-[#EFF4F5] leading-relaxed max-w-[68ch]">
              {placement.reasoning}
            </p>
            <p className="text-xs text-[#9DB0B4] leading-relaxed">
              <span className="text-[#C1CFD2] font-medium">Required safeguard: </span>
              {placement.safeguardNote}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="font-mono text-[11px] text-[#82979C]">
            {placement.isOverride
              ? 'Legitimacy override active'
              : 'Same logic scores every decision card below'}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-xs text-[#9DB0B4] hover:text-[#EFF4F5] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset example</span>
            </button>
            <button
              type="button"
              onClick={onSaveCurrent}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1FCAC2] hover:text-[#5CE4DD] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save decision</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
