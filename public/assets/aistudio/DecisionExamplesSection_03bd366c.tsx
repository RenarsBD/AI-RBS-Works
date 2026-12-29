import { ArrowUpRight, Download, FileText, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import {
  DecisionExample,
  evaluatePlacement,
  RUNG_ORDER,
  RungId,
} from '@/src/lib/delegation';
import { RungIcon } from './RungIcon';
import { RungTooltip } from './RungTooltip';

interface DecisionExamplesSectionProps {
  decisions: DecisionExample[];
  activeDecisionId: string | null;
  filter: 'all' | RungId;
  hasCustomDecisions: boolean;
  onFilterChange: (filter: 'all' | RungId) => void;
  onSelectDecision: (decision: DecisionExample) => void;
  onEditDecision: (decision: DecisionExample) => void;
  onDeleteDecision: (id: string) => void;
  onResetLibrary: () => void;
  onExportJson: () => void;
  onExportPdf: () => void;
}

export function DecisionExamplesSection({
  decisions,
  activeDecisionId,
  filter,
  hasCustomDecisions,
  onFilterChange,
  onSelectDecision,
  onEditDecision,
  onDeleteDecision,
  onResetLibrary,
  onExportJson,
  onExportPdf,
}: DecisionExamplesSectionProps) {
  const scored = decisions.map((decision) => ({
    decision,
    placement: evaluatePlacement(
      decision.consequence,
      decision.reversibility,
      decision.legitimacyOverride
    ),
  }));

  const counts: Record<'all' | RungId, number> = {
    all: scored.length,
    [RungId.Assist]: scored.filter((s) => s.placement.rung.id === RungId.Assist).length,
    [RungId.Recommend]: scored.filter((s) => s.placement.rung.id === RungId.Recommend).length,
    [RungId.Execute]: scored.filter((s) => s.placement.rung.id === RungId.Execute).length,
    [RungId.NeverDelegate]: scored.filter((s) => s.placement.rung.id === RungId.NeverDelegate).length,
  };

  const visible =
    filter === 'all' ? scored : scored.filter((s) => s.placement.rung.id === filter);

  return (
    <section id="examples" className="scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="text-2xl font-semibold text-[#EFF4F5] tracking-tight">
            Decisions Scored by the Same Logic
          </h2>
          <p className="text-sm text-[#9DB0B4] mt-1 max-w-[68ch]">
            Select any decision card to load its consequence and reversibility levers into the sandbox above.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {hasCustomDecisions && (
            <button
              type="button"
              onClick={onResetLibrary}
              className="inline-flex items-center gap-1.5 text-xs text-[#9DB0B4] hover:text-[#EFF4F5] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset defaults</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#C1CFD2] hover:text-[#EFF4F5] bg-[#11191C] hover:bg-[#172125] border border-[#223035] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#C1CFD2] hover:text-[#EFF4F5] bg-[#11191C] hover:bg-[#172125] border border-[#223035] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2]"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Interactive segmented filter control */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#11191C] border border-[#223035] rounded-lg w-fit max-w-full mb-6">
        <button
          type="button"
          onClick={() => onFilterChange('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2] ${
            filter === 'all'
              ? 'bg-[#1F2E33] text-[#EFF4F5]'
              : 'text-[#82979C] hover:text-[#EFF4F5]'
          }`}
        >
          <span>All</span>
          <span className="ml-1.5 font-mono tabular-nums opacity-75">{counts.all}</span>
        </button>

        {RUNG_ORDER.map((rung) => {
          const isActive = filter === rung.id;
          return (
            <button
              key={rung.id}
              type="button"
              onClick={() => onFilterChange(rung.id)}
              style={
                isActive
                  ? {
                      backgroundColor: rung.bgHex,
                      color: rung.textHex,
                    }
                  : undefined
              }
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2] ${
                isActive ? '' : 'text-[#82979C] hover:text-[#EFF4F5]'
              }`}
            >
              <span>{rung.shortLabel}</span>
              <span className="ml-1.5 font-mono tabular-nums opacity-80">
                {counts[rung.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Decision cards grid (zero-pill metadata discipline) */}
      {visible.length === 0 ? (
        <div className="rounded-xl border border-[#223035] bg-[#11191C] p-10 text-center">
          <p className="text-sm text-[#9DB0B4]">
            No decisions currently land on this rung. Adjust filters or add a new decision.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map(({ decision, placement }) => {
            const isSelected = decision.id === activeDecisionId;
            const { rung } = placement;

            return (
              <article
                key={decision.id}
                className={`group rounded-xl border bg-[#11191C] p-5 flex flex-col justify-between transition-colors duration-150 ${
                  isSelected
                    ? 'border-[#1FCAC2] bg-[#152024]'
                    : 'border-[#223035] hover:border-[#2F444B] hover:bg-[#141D21]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectDecision(decision)}
                      className="text-left flex-1 cursor-pointer focus-visible:outline-none focus-visible:underline"
                    >
                      <h3 className="font-display font-semibold text-base text-[#EFF4F5] leading-snug group-hover:text-[#1FCAC2] transition-colors">
                        {decision.title}
                      </h3>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectDecision(decision)}
                      aria-label={`Load ${decision.title} into levers`}
                      className="p-1 text-[#82979C] group-hover:text-[#1FCAC2] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2] rounded"
                    >
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Clean unboxed metadata with typographic separators */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-xs text-[#82979C]">
                    <span>{decision.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{placement.consequenceLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{placement.reversibilityLabel}</span>
                    {decision.legitimacyOverride && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#1FCAC2]">Legitimacy override</span>
                      </>
                    )}
                    {decision.isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Saved</span>
                      </>
                    )}
                  </div>

                  <p className="text-sm text-[#B4C4C7] leading-relaxed mt-3">
                    {decision.summary}
                  </p>

                  <p className="text-xs text-[#82979C] mt-3">
                    Accountable owner:{' '}
                    <span className="text-[#C1CFD2] font-medium">
                      {decision.accountableOwner || 'Unassigned'}
                    </span>
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-[#1D2A2F] flex items-center justify-between gap-3">
                  <RungTooltip
                    rung={rung}
                    placement="top"
                    sampleDecision={decision}
                    onSelectDecision={onSelectDecision}
                  >
                    <button
                      type="button"
                      style={{
                        backgroundColor: rung.bgHex,
                        color: rung.textHex,
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EFF4F5] whitespace-nowrap shrink-0"
                    >
                      <RungIcon rungId={rung.id} className="w-3.5 h-3.5 shrink-0" />
                      <span>{rung.label}</span>
                    </button>
                  </RungTooltip>

                  <div className="flex items-center gap-1">
                    {decision.isCustom && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditDecision(decision)}
                          aria-label={`Edit ${decision.title}`}
                          className="p-1.5 text-[#82979C] hover:text-[#EFF4F5] transition-colors rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2]"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDecision(decision.id)}
                          aria-label={`Delete ${decision.title}`}
                          className="p-1.5 text-[#82979C] hover:text-[#F87171] transition-colors rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectDecision(decision)}
                      className="px-2 py-1 text-xs text-[#9DB0B4] hover:text-[#EFF4F5] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
                    >
                      Load levers
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
