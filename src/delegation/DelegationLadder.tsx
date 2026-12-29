import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  DecisionExample,
  DEFAULT_SANDBOX_STATE,
  evaluatePlacement,
  INITIAL_DECISIONS,
  RungId,
} from './lib/delegation';
import { exportDecisionsToPdf } from './lib/exportPdf';
import { DecisionExamplesSection } from './components/DecisionExamplesSection';
import { DecisionModal } from './components/DecisionModal';
import { DecisionRightsSection } from './components/DecisionRightsSection';
import { DelegationLadderTable } from './components/DelegationLadderTable';
import { LeversPanel } from './components/LeversPanel';
import { OnboardingGuide } from './components/OnboardingGuide';

const STORAGE_KEY = 'delegation_ladder_custom_decisions_v1';
const GUIDE_DISMISSED_KEY = 'delegation_ladder_guide_dismissed_v1';

const clampLever = (val: number) => Math.min(3, Math.max(0, val));

function loadCustomDecisions(): DecisionExample[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: DecisionExample[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        item.id.trim().length > 0 &&
        typeof item.title === 'string' &&
        item.title.trim().length > 0 &&
        typeof item.consequence === 'number' &&
        Number.isFinite(item.consequence) &&
        typeof item.reversibility === 'number' &&
        Number.isFinite(item.reversibility)
      ) {
        valid.push({
          id: item.id,
          title: item.title,
          domain: typeof item.domain === 'string' && item.domain.trim() ? item.domain : 'Operations',
          accountableOwner:
            typeof item.accountableOwner === 'string' && item.accountableOwner.trim()
              ? item.accountableOwner
              : 'Unassigned',
          summary: typeof item.summary === 'string' ? item.summary : '',
          consequence: clampLever(item.consequence),
          reversibility: clampLever(item.reversibility),
          legitimacyOverride: Boolean(item.legitimacyOverride),
          isCustom: true,
        });
      }
    }
    return valid;
  } catch {
    return [];
  }
}

interface DelegationLadderProps {
  onBack: () => void;
}

export function DelegationLadder({ onBack }: DelegationLadderProps) {
  const [consequence, setConsequence] = useState<number>(DEFAULT_SANDBOX_STATE.consequence);
  const [reversibility, setReversibility] = useState<number>(DEFAULT_SANDBOX_STATE.reversibility);
  const [legitimacyOverride, setLegitimacyOverride] = useState<boolean>(
    DEFAULT_SANDBOX_STATE.legitimacyOverride,
  );
  const [activeDecisionId, setActiveDecisionId] = useState<string | null>(null);
  const [customDecisions, setCustomDecisions] = useState<DecisionExample[]>(() =>
    typeof window !== 'undefined' ? loadCustomDecisions() : [],
  );
  const [filter, setFilter] = useState<'all' | RungId>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDecision, setEditingDecision] = useState<DecisionExample | null>(null);
  const [guideDismissed, setGuideDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(GUIDE_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(GUIDE_DISMISSED_KEY, String(guideDismissed));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [guideDismissed]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customDecisions));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [customDecisions]);

  const allDecisions = useMemo(
    () => [...customDecisions, ...INITIAL_DECISIONS],
    [customDecisions],
  );

  const activeDecision = useMemo(
    () => allDecisions.find((d) => d.id === activeDecisionId) ?? null,
    [allDecisions, activeDecisionId],
  );

  const placement = useMemo(
    () => evaluatePlacement(consequence, reversibility, legitimacyOverride),
    [consequence, reversibility, legitimacyOverride],
  );

  const decisionsByRung = useMemo(() => {
    const map: Record<RungId, DecisionExample | undefined> = {
      [RungId.Assist]: undefined,
      [RungId.Recommend]: undefined,
      [RungId.Execute]: undefined,
      [RungId.NeverDelegate]: undefined,
    };
    for (const d of allDecisions) {
      const rId = evaluatePlacement(d.consequence, d.reversibility, d.legitimacyOverride).rung.id;
      if (!map[rId]) {
        map[rId] = d;
      }
    }
    return map;
  }, [allDecisions]);

  const handleConsequenceChange = useCallback((val: number) => {
    setConsequence(val);
    setActiveDecisionId(null);
  }, []);

  const handleReversibilityChange = useCallback((val: number) => {
    setReversibility(val);
    setActiveDecisionId(null);
  }, []);

  const handleLegitimacyToggle = useCallback((val: boolean) => {
    setLegitimacyOverride(val);
    setActiveDecisionId(null);
  }, []);

  const handleReset = useCallback(() => {
    setConsequence(DEFAULT_SANDBOX_STATE.consequence);
    setReversibility(DEFAULT_SANDBOX_STATE.reversibility);
    setLegitimacyOverride(DEFAULT_SANDBOX_STATE.legitimacyOverride);
    setActiveDecisionId(null);
  }, []);

  const handleSelectDecision = useCallback((decision: DecisionExample) => {
    setConsequence(decision.consequence);
    setReversibility(decision.reversibility);
    setLegitimacyOverride(Boolean(decision.legitimacyOverride));
    setActiveDecisionId(decision.id);
    const sandboxEl = document.getElementById('sandbox');
    if (sandboxEl && window.scrollY > sandboxEl.offsetTop + 260) {
      sandboxEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleOpenAddModal = useCallback(() => {
    setEditingDecision(null);
    setModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((decision: DecisionExample) => {
    setEditingDecision(decision);
    setModalOpen(true);
  }, []);

  const handleSaveDecision = useCallback(
    (payload: Omit<DecisionExample, 'id' | 'isCustom'>, existingId?: string) => {
      if (existingId) {
        setCustomDecisions((prev) =>
          prev.map((item) =>
            item.id === existingId ? { ...item, ...payload, isCustom: true } : item,
          ),
        );
        if (activeDecisionId === existingId) {
          setConsequence(payload.consequence);
          setReversibility(payload.reversibility);
          setLegitimacyOverride(Boolean(payload.legitimacyOverride));
        }
      } else {
        const newItem: DecisionExample = {
          ...payload,
          id: `custom-${Date.now()}`,
          isCustom: true,
        };
        setCustomDecisions((prev) => [newItem, ...prev]);
        setConsequence(newItem.consequence);
        setReversibility(newItem.reversibility);
        setLegitimacyOverride(Boolean(newItem.legitimacyOverride));
        setActiveDecisionId(newItem.id);
      }
    },
    [activeDecisionId],
  );

  const handleDeleteDecision = useCallback(
    (id: string) => {
      setCustomDecisions((prev) => prev.filter((item) => item.id !== id));
      if (activeDecisionId === id) {
        setActiveDecisionId(null);
      }
    },
    [activeDecisionId],
  );

  const handleResetLibrary = useCallback(() => {
    setCustomDecisions([]);
    if (activeDecisionId?.startsWith('custom-')) {
      setActiveDecisionId(null);
    }
  }, [activeDecisionId]);

  const handleExportJson = useCallback(() => {
    const exported = allDecisions.map((d) => {
      const p = evaluatePlacement(d.consequence, d.reversibility, d.legitimacyOverride);
      return {
        title: d.title,
        domain: d.domain,
        accountableOwner: d.accountableOwner || 'Unassigned',
        summary: d.summary,
        consequence: p.consequenceLabel,
        reversibility: p.reversibilityLabel,
        legitimacyOverride: Boolean(d.legitimacyOverride),
        recommendedRung: p.rung.label,
        reasoning: p.reasoning,
      };
    });
    const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'delegation-ladder-decisions.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [allDecisions]);

  const handleExportPdf = useCallback(() => {
    exportDecisionsToPdf(allDecisions);
  }, [allDecisions]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="page-gradient relative isolate flex min-h-screen flex-col overflow-x-clip">
      <img
        src="/water-web.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover object-top"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Three-zone Top Bar matching Build vs Buy Advisor */}
        <header className="water-text-shadow border-b border-white/20">
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-4 sm:px-8">
            <div className="flex shrink-0 items-center gap-4">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/45 bg-white/15 px-3.5 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/25"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                All apps
              </button>
              <a
                href="#sandbox"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('sandbox');
                }}
                className="shrink-0 whitespace-nowrap font-display text-[20px] font-bold tracking-[-0.01em] text-white no-underline hover:underline"
              >
                <span className="text-accent" aria-hidden="true">
                  ◆
                </span>{' '}
                Delegation Ladder
              </a>
            </div>

            <nav
              aria-label="Delegation Ladder navigation"
              className="hidden items-center gap-6 text-[14px] font-semibold text-white/90 md:flex"
            >
              <a
                href="#sandbox"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('sandbox');
                }}
                className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Sandbox
              </a>
              <a
                href="#ladder"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('ladder');
                }}
                className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Four Rungs
              </a>
              <a
                href="#examples"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('examples');
                }}
                className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Decisions
              </a>
              <a
                href="#decision-rights"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('decision-rights');
                }}
                className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Decision Rights
              </a>
            </nav>

            <div className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink shadow-sm transition-[background-color,transform] hover:bg-[#F0FFFD] active:scale-[0.98]"
              >
                Add Decision
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1160px] flex-1 space-y-14 px-6 py-10 sm:px-8 sm:py-12">
          {/* Intro + Two-Lever Interactive Sandbox */}
          <section id="sandbox" className="scroll-mt-24">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="water-text-shadow max-w-3xl">
                <p className="text-[14px] font-semibold text-accent">
                  How much authority should AI get?
                </p>
                <h1
                  className="mt-1 font-display font-bold leading-[1.12] tracking-[-0.02em] text-white"
                  style={{
                    fontSize: 'clamp(1.9rem, 3.8vw, 2.75rem)',
                    textWrap: 'balance',
                  }}
                >
                  Set AI authority, <span className="text-accent">decision by decision</span>
                </h1>
                <p className="mt-3 max-w-[66ch] text-base leading-relaxed text-white/95">
                  Drag the consequence and reversibility levers to see which rung of the delegation ladder earns authority and why.
                </p>
              </div>

              {guideDismissed && (
                <button
                  type="button"
                  onClick={() => setGuideDismissed(false)}
                  className="water-text-shadow shrink-0 cursor-pointer self-start whitespace-nowrap pb-0.5 text-xs font-semibold text-white/90 underline decoration-white/50 underline-offset-4 transition-colors hover:text-white hover:decoration-white sm:self-end"
                >
                  Show tips
                </button>
              )}
            </div>

            {!guideDismissed && (
              <OnboardingGuide onDismiss={() => setGuideDismissed(true)} />
            )}

            <LeversPanel
              consequence={consequence}
              reversibility={reversibility}
              legitimacyOverride={legitimacyOverride}
              activeDecision={activeDecision}
              sampleDecision={decisionsByRung[placement.rung.id]}
              onConsequenceChange={handleConsequenceChange}
              onReversibilityChange={handleReversibilityChange}
              onLegitimacyToggle={handleLegitimacyToggle}
              onReset={handleReset}
              onSaveCurrent={handleOpenAddModal}
              onSelectDecision={handleSelectDecision}
            />
          </section>

          {/* Reference Four-Rung Ladder Table */}
          <DelegationLadderTable
            activeRungId={placement.rung.id}
            decisionsByRung={decisionsByRung}
            onSelectDecision={handleSelectDecision}
          />

          {/* Scored Decision Examples Library */}
          <DecisionExamplesSection
            decisions={allDecisions}
            activeDecisionId={activeDecisionId}
            filter={filter}
            hasCustomDecisions={customDecisions.length > 0}
            onFilterChange={setFilter}
            onSelectDecision={handleSelectDecision}
            onEditDecision={handleOpenEditModal}
            onDeleteDecision={handleDeleteDecision}
            onResetLibrary={handleResetLibrary}
            onExportJson={handleExportJson}
            onExportPdf={handleExportPdf}
          />

          {/* Quick Reference Decision Rights Frameworks */}
          <DecisionRightsSection />
        </main>

        <footer className="water-text-shadow mt-12 border-t border-white/20">
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-white/85 sm:px-8">
            <span>Delegation Ladder · Consequence × Reversibility Decision Framework</span>
            <span>Hover or click any rung label for governance details</span>
          </div>
        </footer>
      </div>

      <DecisionModal
        isOpen={modalOpen}
        editingDecision={editingDecision}
        initialConsequence={consequence}
        initialReversibility={reversibility}
        initialLegitimacyOverride={legitimacyOverride}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveDecision}
      />
    </div>
  );
}
