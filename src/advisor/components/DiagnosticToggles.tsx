import {
  ARCHETYPE_SCENARIOS,
  DIAGNOSTIC_TOGGLES,
  VERDICT_META,
  evaluateDecision,
} from '../data/framework';
import type { ArchetypeScenario, ThresholdConfig } from '../types';

interface DiagnosticTogglesProps {
  activeToggles: Record<string, boolean>;
  onToggleFactor: (id: string) => void;
  onClearToggles: () => void;
  onSelectScenario: (scenario: ArchetypeScenario) => void;
  thresholds: ThresholdConfig;
}

export function DiagnosticToggles({
  activeToggles,
  onToggleFactor,
  onClearToggles,
  onSelectScenario,
  thresholds,
}: DiagnosticTogglesProps) {
  const activeCount = Object.values(activeToggles).filter(Boolean).length;

  return (
    <section
      id="diagnostic"
      aria-labelledby="diagnostic-heading"
      className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.9fr] lg:items-start"
    >
      <div className="glass-panel rounded-[22px] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="diagnostic-heading"
              className="font-display text-[22px] font-bold text-ink"
            >
              Quick-check toggles
            </h2>
            <p className="mt-1 text-[14px] text-ink-muted">
              Flip the signals that apply to your capability. Each switch shifts the dials above.
            </p>
          </div>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onClearToggles}
              className="text-[13px] font-semibold text-accent-deep hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear {activeCount} active
            </button>
          )}
        </div>

        <ul className="mt-5 divide-y divide-[#06343C]/10">
          {DIAGNOSTIC_TOGGLES.map((item) => {
            const isOn = Boolean(activeToggles[item.id]);
            const axisLabel =
              item.axis === 'differentiation' ? 'Differentiation' : 'Control need';
            const sign = item.delta > 0 ? `+${item.delta}` : `${item.delta}`;
            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-ink">{item.question}</p>
                  <p className="mt-0.5 text-[12px] text-ink-muted tabular-nums">
                    {item.hint}{' '}
                    <span className="font-mono text-accent-deep">
                      ({axisLabel} {sign})
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isOn}
                  aria-label={item.question}
                  onClick={() => onToggleFactor(item.id)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    isOn ? 'bg-[#077A7F]' : 'bg-[#06343C]/22 hover:bg-[#06343C]/32'
                  }`}
                >
                  <span
                    className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
                      isOn ? 'translate-x-[22px]' : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="glass-panel rounded-[22px] p-5 sm:p-6">
        <h2 className="font-display text-[22px] font-bold text-ink">
          Three reference calls
        </h2>
        <p className="mt-1 text-[14px] text-ink-muted">
          Load a classic enterprise example to compare against your capability.
        </p>

        <ul className="mt-5 divide-y divide-[#06343C]/10">
          {ARCHETYPE_SCENARIOS.map((scenario) => {
            const call = evaluateDecision(
              scenario.differentiation,
              scenario.control,
              thresholds,
            );
            const meta = VERDICT_META[call];
            return (
              <li key={scenario.id} className="py-3.5 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => onSelectScenario(scenario)}
                  className="group w-full rounded-xl p-2.5 -mx-2.5 text-left cursor-pointer hover:bg-white/65 transition-colors"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[14px] font-semibold text-ink group-hover:text-[#077A7F] transition-colors">
                      {scenario.name}
                    </span>
                    <span
                      className="font-mono text-[12px] font-semibold shrink-0"
                      style={{ color: meta.accentColor }}
                    >
                      {meta.shortLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                    {scenario.note}
                  </p>
                  <p className="mt-1.5 font-mono text-[12px] text-[#3B6268] tabular-nums">
                    {scenario.domain} · Diff {scenario.differentiation} · Control{' '}
                    {scenario.control}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
