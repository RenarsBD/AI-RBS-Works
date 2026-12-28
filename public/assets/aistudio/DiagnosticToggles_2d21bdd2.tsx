import { ARCHETYPE_SCENARIOS, DIAGNOSTIC_TOGGLES, VERDICT_META, evaluateDecision } from '../data/framework';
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
      className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_0.9fr] lg:items-start"
    >
      {/* Movable toggle checklist that nudges the sliders */}
      <div className="rounded-lg border border-[#29333D] bg-[#151C23]/95 p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="diagnostic-heading"
              className="font-serif text-[22px] font-semibold text-[#EEF2F5]"
            >
              Quick-check toggles
            </h2>
            <p className="mt-1 text-[14px] text-[#9EB0C0]">
              Flip the signals that apply to your capability. Each switch shifts the dials
              above.
            </p>
          </div>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onClearToggles}
              className="text-[13px] font-medium text-[#E8AA3A] hover:text-[#F4C65A] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A] rounded"
            >
              Clear {activeCount} active
            </button>
          )}
        </div>

        <ul className="mt-5 divide-y divide-[#232D37]">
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
                  <p className="text-[14px] font-medium text-[#EEF2F5]">{item.question}</p>
                  <p className="mt-0.5 text-[12px] text-[#8E9FB0] tabular-nums">
                    {item.hint}{' '}
                    <span className="font-mono text-[#A8B8C7]">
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
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A] ${
                    isOn ? 'bg-[#E8AA3A]' : 'bg-[#2E3843] hover:bg-[#3A4654]'
                  }`}
                >
                  <span
                    className={`inline-block h-4.5 w-4.5 rounded-full bg-[#12181E] shadow transition-transform ${
                      isOn ? 'translate-x-[22px]' : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Classic 3 enterprise archetypes */}
      <div className="rounded-lg border border-[#29333D] bg-[#151C23]/95 p-5 sm:p-6">
        <h2 className="font-serif text-[22px] font-semibold text-[#EEF2F5]">
          Three reference calls
        </h2>
        <p className="mt-1 text-[14px] text-[#9EB0C0]">
          Load a classic enterprise example to compare against your capability.
        </p>

        <ul className="mt-5 divide-y divide-[#232D37]">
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
                  className="group w-full text-left cursor-pointer rounded-md p-2 -mx-2 hover:bg-[#1D2630] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[14px] font-semibold text-[#EEF2F5] group-hover:text-[#F4C65A] transition-colors">
                      {scenario.name}
                    </span>
                    <span
                      className="font-mono text-[12px] font-medium shrink-0"
                      style={{ color: meta.accentColor }}
                    >
                      {meta.shortLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#9EB0C0]">
                    {scenario.note}
                  </p>
                  <p className="mt-1.5 font-mono text-[12px] text-[#8596A7] tabular-nums">
                    {scenario.domain} · Diff {scenario.differentiation} · Control {scenario.control}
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
