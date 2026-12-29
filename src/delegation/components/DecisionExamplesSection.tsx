import { ArrowUpRight, Download, FileText, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import {
  DecisionExample,
  evaluatePlacement,
  RUNG_ORDER,
  RungId,
} from '../lib/delegation';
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
      decision.legitimacyOverride,
    ),
  }));

  const counts: Record<'all' | RungId, number> = {
    all: scored.length,
    [RungId.Assist]: scored.filter((s) => s.placement.rung.id === RungId.Assist).length,
    [RungId.Recommend]: scored.filter((s) => s.placement.rung.id === RungId.Recommend).length,
    [RungId.Execute]: scored.filter((s) => s.placement.rung.id === RungId.Execute).length,
    [RungId.NeverDelegate]: scored.filter((s) => s.placement.rung.id === RungId.NeverDelegate)
      .length,
  };

  const visible =
    filter === 'all' ? scored : scored.filter((s) => s.placement.rung.id === filter);

  return (
    <section id="examples" className="scroll-mt-24">
      <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="water-text-shadow">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
            Decisions Scored by the Same Logic
          </h2>
          <p className="mt-1 max-w-[68ch] text-sm text-white/90">
            Select any decision card to load its consequence and reversibility levers into the sandbox above.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {hasCustomDecisions && (
            <button
              type="button"
              onClick={onResetLibrary}
              className="water-text-shadow inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-2 py-1.5 text-xs font-semibold text-white/90 transition-colors hover:text-white hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset defaults</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/45 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/45 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Interactive segmented filter control */}
      <div className="glass-panel mb-6 flex w-fit max-w-full flex-wrap items-center gap-1 rounded-2xl p-1.5">
        <button
          type="button"
          onClick={() => onFilterChange('all')}
          className={`shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            filter === 'all'
              ? 'bg-[#064E54] text-white'
              : 'text-ink-muted hover:bg-white/60 hover:text-ink'
          }`}
        >
          <span>All</span>
          <span className="ml-1.5 font-mono tabular-nums opacity-80">{counts.all}</span>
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
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isActive ? '' : 'text-ink-muted hover:bg-white/60 hover:text-ink'
              }`}
            >
              <span>{rung.shortLabel}</span>
              <span className="ml-1.5 font-mono tabular-nums opacity-85">
                {counts[rung.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Decision cards grid */}
      {visible.length === 0 ? (
        <div className="glass-panel rounded-[22px] p-10 text-center">
          <p className="text-sm font-medium text-ink-muted">
            No decisions currently land on this rung. Adjust filters or add a new decision.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ decision, placement }) => {
            const isSelected = decision.id === activeDecisionId;
            const { rung } = placement;

            return (
              <article
                key={decision.id}
                className={`app-card group flex flex-col justify-between rounded-[22px] p-5 ${
                  isSelected
                    ? 'bg-white/88 ring-2 ring-[#077A7F]'
                    : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectDecision(decision)}
                      className="flex-1 cursor-pointer text-left focus-visible:outline-none focus-visible:underline"
                    >
                      <h3 className="font-display text-base font-bold leading-snug text-ink transition-colors group-hover:text-[#077A7F]">
                        {decision.title}
                      </h3>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectDecision(decision)}
                      aria-label={`Load ${decision.title} into levers`}
                      className="shrink-0 cursor-pointer rounded p-1 text-ink-muted transition-colors group-hover:text-[#077A7F]"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Clean unboxed metadata with typographic separators */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                    <span className="font-medium">{decision.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{placement.consequenceLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{placement.reversibilityLabel}</span>
                    {decision.legitimacyOverride && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#064E54]">Legitimacy override</span>
                      </>
                    )}
                    {decision.isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#077A7F]">Saved</span>
                      </>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {decision.summary}
                  </p>

                  <p className="mt-3 text-xs text-ink-muted">
                    Accountable owner:{' '}
                    <span className="font-semibold text-ink">
                      {decision.accountableOwner || 'Unassigned'}
                    </span>
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#06343C]/12 pt-3.5">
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
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition-all hover:brightness-105"
                    >
                      <RungIcon rungId={rung.id} className="h-3.5 w-3.5 shrink-0" />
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
                          className="cursor-pointer rounded-md p-1.5 text-ink-muted transition-colors hover:bg-white/70 hover:text-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDecision(decision.id)}
                          aria-label={`Delete ${decision.title}`}
                          className="cursor-pointer rounded-md p-1.5 text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectDecision(decision)}
                      className="shrink-0 cursor-pointer whitespace-nowrap px-2 py-1 text-xs font-semibold text-[#064E54] transition-colors hover:text-[#077A7F] hover:underline"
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
