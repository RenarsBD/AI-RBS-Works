import { Info } from 'lucide-react';
import { DecisionExample, RUNG_ORDER, RungId } from '@/src/lib/delegation';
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
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="text-2xl font-semibold text-[#EFF4F5] tracking-tight">
            The Four-Rung Delegation Ladder
          </h2>
          <p className="text-sm text-[#9DB0B4] mt-1 max-w-[68ch]">
            Hover or click any rung to inspect its authority boundary, required safeguards, and human accountability rules.
          </p>
        </div>
      </div>

      {/* Exact visual fidelity to the attached four-rung color progression */}
      <div className="rounded-xl border border-[#223035] bg-[#11191C] overflow-hidden divide-y divide-[#223035]">
        {RUNG_ORDER.map((rung) => {
          const isCurrent = rung.id === activeRungId;
          const sample = decisionsByRung[rung.id];

          return (
            <div
              key={rung.id}
              className={`grid grid-cols-1 sm:grid-cols-[200px_1fr] md:grid-cols-[220px_1fr] items-stretch transition-colors duration-150 ${
                isCurrent ? 'bg-[#162226]' : 'bg-[#11191C] hover:bg-[#141E22]'
              }`}
            >
              {/* Colored left rung label block */}
              <RungTooltip
                rung={rung}
                placement="right"
                sampleDecision={sample}
                onSelectDecision={onSelectDecision}
                className="w-full h-full"
              >
                <button
                  type="button"
                  style={{
                    backgroundColor: rung.bgHex,
                    color: rung.textHex,
                  }}
                  className="w-full h-full min-h-[76px] sm:min-h-[86px] px-5 py-4 flex items-center justify-between gap-3 text-left transition-opacity duration-150 hover:opacity-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EFF4F5]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <RungIcon rungId={rung.id} className="w-4 h-4 shrink-0 opacity-90" />
                    <span className="font-display font-bold text-lg leading-tight tracking-tight">
                      {rung.label}
                    </span>
                  </div>
                  <Info className="w-4 h-4 shrink-0 opacity-75" aria-hidden="true" />
                </button>
              </RungTooltip>

              {/* Verbatim description cell */}
              <div className="px-5 sm:px-7 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[15px] sm:text-base text-[#D7E2E4] leading-relaxed max-w-[70ch]">
                  {rung.description}
                </p>

                <div className="flex items-center gap-4 shrink-0 sm:pl-4">
                  {isCurrent && (
                    <span className="font-mono text-xs font-medium text-[#1FCAC2] whitespace-nowrap">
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
                      className="text-xs text-[#9DB0B4] hover:text-[#EFF4F5] underline underline-offset-4 decoration-[#2E4249] hover:decoration-[#1FCAC2] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2] rounded"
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
