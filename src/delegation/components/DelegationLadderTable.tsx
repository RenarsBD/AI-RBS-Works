import { Info } from 'lucide-react';
import { DecisionExample, RUNG_ORDER, RungId } from '../lib/delegation';
import { RungIcon } from './RungIcon';
import { RungTooltip } from './RungTooltip';

interface DelegationLadderTableProps {
  activeRungId: RungId;
  decisionsByRung: Record<RungId, DecisionExample | undefined>;
  onSelectDecision: (decision: DecisionExample) => void;
}

export function DelegationLadderTable({
  activeRungId,
  decisionsByRung,
  onSelectDecision,
}: DelegationLadderTableProps) {
  return (
    <section id="ladder" className="scroll-mt-24">
      <div className="water-text-shadow mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
            The Four-Rung Delegation Ladder
          </h2>
          <p className="mt-1 max-w-[68ch] text-sm text-white/90">
            Hover or click any rung to inspect its authority boundary, required safeguards, and human accountability rules.
          </p>
        </div>
      </div>

      <div className="glass-panel divide-y divide-[#06343C]/12 overflow-hidden rounded-[22px]">
        {RUNG_ORDER.map((rung) => {
          const isCurrent = rung.id === activeRungId;
          const sample = decisionsByRung[rung.id];

          return (
            <div
              key={rung.id}
              className={`grid grid-cols-1 items-stretch transition-colors duration-150 sm:grid-cols-[200px_1fr] md:grid-cols-[220px_1fr] ${
                isCurrent ? 'bg-white/45' : 'hover:bg-white/25'
              }`}
            >
              {/* Colored left rung label block */}
              <RungTooltip
                rung={rung}
                placement="right"
                sampleDecision={sample}
                onSelectDecision={onSelectDecision}
                className="h-full w-full"
              >
                <button
                  type="button"
                  style={{
                    backgroundColor: rung.bgHex,
                    color: rung.textHex,
                  }}
                  className="flex h-full min-h-[76px] w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left transition-all duration-150 hover:brightness-105 sm:min-h-[86px]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <RungIcon rungId={rung.id} className="h-4 w-4 shrink-0 opacity-90" />
                    <span className="font-display text-lg font-bold leading-tight tracking-tight">
                      {rung.label}
                    </span>
                  </div>
                  <Info className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
                </button>
              </RungTooltip>

              {/* Verbatim description cell */}
              <div className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-7 sm:py-5">
                <p className="max-w-[70ch] text-[15px] leading-relaxed text-ink sm:text-base">
                  {rung.description}
                </p>

                <div className="flex shrink-0 items-center gap-4 sm:pl-4">
                  {isCurrent && (
                    <span className="whitespace-nowrap font-mono text-xs font-semibold text-[#064E54]">
                      Current rung
                    </span>
                  )}
                  <RungTooltip
                    rung={rung}
                    placement="left"
                    sampleDecision={sample}
                    onSelectDecision={onSelectDecision}
                  >
                    <button
                      type="button"
                      className="shrink-0 cursor-pointer whitespace-nowrap rounded text-xs font-semibold text-[#077A7F] underline decoration-[#077A7F]/40 underline-offset-4 transition-colors hover:text-[#064E54] hover:decoration-[#064E54]"
                    >
                      View details
                    </button>
                  </RungTooltip>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
