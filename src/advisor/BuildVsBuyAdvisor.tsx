import { useEffect, useMemo, useState } from 'react';
import { DecisionMatrix } from './components/DecisionMatrix';
import { DiagnosticToggles } from './components/DiagnosticToggles';
import { FirstTimeGuide } from './components/FirstTimeGuide';
import { Header } from './components/Header';
import { PortfolioSection } from './components/PortfolioSection';
import { SaveCapabilityModal } from './components/SaveCapabilityModal';
import { TipsDrawer } from './components/TipsDrawer';
import { VerdictPanel } from './components/VerdictPanel';
import {
  DEFAULT_POSITION,
  DEFAULT_THRESHOLDS,
  DIAGNOSTIC_TOGGLES,
  evaluateDecision,
} from './data/framework';
import type { ArchetypeScenario, SavedCapability, ThresholdConfig } from './types';

const STORAGE_KEYS = {
  guideDismissed: 'bbp_lens_guide_dismissed_v1',
  tipDismissed: 'bbp_lens_tip_dismissed_v1',
  capabilities: 'bbp_lens_saved_capabilities_v1',
  thresholds: 'bbp_lens_thresholds_v1',
};

const clampScore = (val: number) => Math.max(0, Math.min(100, Math.round(val)));

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readBoolean(key: string, fallback: boolean): boolean {
  const val = readStorage<unknown>(key, fallback);
  return typeof val === 'boolean' ? val : fallback;
}

function readThresholds(): ThresholdConfig {
  const val = readStorage<unknown>(STORAGE_KEYS.thresholds, DEFAULT_THRESHOLDS);
  if (!val || typeof val !== 'object') return DEFAULT_THRESHOLDS;
  const candidate = val as Record<string, unknown>;
  const diff = Number(candidate.differentiation);
  const ctrl = Number(candidate.control);
  return {
    differentiation: Number.isFinite(diff)
      ? Math.max(25, Math.min(80, Math.round(diff)))
      : DEFAULT_THRESHOLDS.differentiation,
    control: Number.isFinite(ctrl)
      ? Math.max(20, Math.min(80, Math.round(ctrl)))
      : DEFAULT_THRESHOLDS.control,
  };
}

function readCapabilities(): SavedCapability[] {
  const val = readStorage<unknown>(STORAGE_KEYS.capabilities, []);
  if (!Array.isArray(val)) return [];
  const validDecisions = new Set(['build', 'buy', 'partner']);
  return val
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => {
      const name = typeof item.name === 'string' ? item.name.trim() : '';
      const diff = Number(item.differentiation);
      const ctrl = Number(item.control);
      if (!name || !Number.isFinite(diff) || !Number.isFinite(ctrl)) return null;
      const safeDiff = clampScore(diff);
      const safeCtrl = clampScore(ctrl);
      const decision =
        typeof item.decision === 'string' && validDecisions.has(item.decision)
          ? (item.decision as SavedCapability['decision'])
          : evaluateDecision(safeDiff, safeCtrl, DEFAULT_THRESHOLDS);
      return {
        id: typeof item.id === 'string' && item.id ? item.id : `${Date.now()}-${Math.random()}`,
        name,
        owner: typeof item.owner === 'string' ? item.owner : '',
        note: typeof item.note === 'string' ? item.note : '',
        differentiation: safeDiff,
        control: safeCtrl,
        decision,
        updatedAt:
          typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
      };
    })
    .filter((item): item is SavedCapability => item !== null);
}

interface BuildVsBuyAdvisorProps {
  onBack: () => void;
}

export function BuildVsBuyAdvisor({ onBack }: BuildVsBuyAdvisorProps) {
  const [differentiation, setDifferentiation] = useState(DEFAULT_POSITION.differentiation);
  const [control, setControl] = useState(DEFAULT_POSITION.control);
  const [thresholds, setThresholds] = useState<ThresholdConfig>(readThresholds);

  const [guideDismissed, setGuideDismissed] = useState<boolean>(() =>
    readBoolean(STORAGE_KEYS.guideDismissed, false),
  );
  const [tipDismissed, setTipDismissed] = useState<boolean>(() =>
    readBoolean(STORAGE_KEYS.tipDismissed, false),
  );

  const [showReferences, setShowReferences] = useState(true);
  const [adjustBoundaries, setAdjustBoundaries] = useState(false);

  const [activeToggles, setActiveToggles] = useState<Record<string, boolean>>({});
  const [activeMeta, setActiveMeta] = useState<{
    id?: string;
    name: string;
    owner: string;
    note: string;
  }>({ name: '', owner: '', note: '' });

  const [savedCapabilities, setSavedCapabilities] =
    useState<SavedCapability[]>(readCapabilities);

  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [tipsDrawerOpen, setTipsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.guideDismissed, JSON.stringify(guideDismissed));
    } catch {
      // Ignore storage errors
    }
  }, [guideDismissed]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tipDismissed, JSON.stringify(tipDismissed));
    } catch {
      // Ignore storage errors
    }
  }, [tipDismissed]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.capabilities, JSON.stringify(savedCapabilities));
    } catch {
      // Ignore storage errors
    }
  }, [savedCapabilities]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.thresholds, JSON.stringify(thresholds));
    } catch {
      // Ignore storage errors
    }
  }, [thresholds]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeDecision = useMemo(
    () => evaluateDecision(differentiation, control, thresholds),
    [differentiation, control, thresholds],
  );

  const handlePositionChange = (nextDiff: number, nextCtrl: number) => {
    setDifferentiation(clampScore(nextDiff));
    setControl(clampScore(nextCtrl));
  };

  const handleToggleFactor = (id: string) => {
    const factor = DIAGNOSTIC_TOGGLES.find((item) => item.id === id);
    if (!factor) return;
    const wasOn = Boolean(activeToggles[id]);
    const multiplier = wasOn ? -1 : 1;

    setActiveToggles((prev) => ({ ...prev, [id]: !wasOn }));
    if (factor.axis === 'differentiation') {
      setDifferentiation((prev) => clampScore(prev + factor.delta * multiplier));
    } else {
      setControl((prev) => clampScore(prev + factor.delta * multiplier));
    }
  };

  const handleClearToggles = () => {
    let nextDiff = differentiation;
    let nextCtrl = control;
    for (const item of DIAGNOSTIC_TOGGLES) {
      if (activeToggles[item.id]) {
        if (item.axis === 'differentiation') nextDiff -= item.delta;
        else nextCtrl -= item.delta;
      }
    }
    setActiveToggles({});
    setDifferentiation(clampScore(nextDiff));
    setControl(clampScore(nextCtrl));
  };

  const handleLoadReference = (scenario: ArchetypeScenario) => {
    setDifferentiation(scenario.differentiation);
    setControl(scenario.control);
    setActiveToggles({});
    setActiveMeta({
      name: scenario.name,
      owner: scenario.owner,
      note: scenario.note,
    });
    document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setToastMessage(`Loaded example: ${scenario.name}`);
  };

  const handleLoadSaved = (entry: SavedCapability) => {
    setDifferentiation(entry.differentiation);
    setControl(entry.control);
    setActiveToggles({});
    setActiveMeta({
      id: entry.id,
      name: entry.name,
      owner: entry.owner,
      note: entry.note,
    });
    document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setToastMessage(`Loaded saved call: ${entry.name}`);
  };

  const handleTryBorderlineExample = () => {
    setDifferentiation(thresholds.differentiation - 3);
    setControl(thresholds.control + 4);
    setActiveToggles({});
    setActiveMeta({
      name: 'Customer support drafting copilot',
      owner: 'VP of Customer Support',
      note: 'Near both boundary lines—depends on whether tone and brand voice are truly differentiating.',
    });
    setToastMessage('Loaded a borderline capability near the decision lines');
  };

  const handleSaveCapability = ({
    name,
    owner,
    note,
  }: {
    name: string;
    owner: string;
    note: string;
  }) => {
    const now = new Date().toISOString();
    const record: SavedCapability = {
      id: activeMeta.id || `${Date.now()}`,
      name,
      owner,
      note,
      differentiation,
      control,
      decision: activeDecision,
      updatedAt: now,
    };

    setSavedCapabilities((prev) => {
      const existingIdx = prev.findIndex((item) => item.id === record.id);
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = record;
        return copy;
      }
      return [record, ...prev];
    });
    setActiveMeta({ id: record.id, name, owner, note });
    setSaveModalOpen(false);
    setToastMessage(`Saved "${name}" locally`);
  };

  const handleDeleteCapability = (id: string) => {
    setSavedCapabilities((prev) => prev.filter((item) => item.id !== id));
    if (activeMeta.id === id) {
      setActiveMeta({ name: '', owner: '', note: '' });
    }
    setToastMessage('Removed capability from local portfolio');
  };

  const handleResetAll = () => {
    setDifferentiation(DEFAULT_POSITION.differentiation);
    setControl(DEFAULT_POSITION.control);
    setThresholds(DEFAULT_THRESHOLDS);
    setActiveToggles({});
    setActiveMeta({ name: '', owner: '', note: '' });
    setAdjustBoundaries(false);
    setToastMessage('Reset dials and boundaries to defaults');
  };

  const handleRestoreGuides = () => {
    setGuideDismissed(false);
    setTipDismissed(false);
  };

  return (
    <div className="page-gradient relative isolate flex min-h-screen flex-col overflow-x-clip">
      <img
        src="/water-web.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full select-none object-cover object-top"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          onBack={onBack}
          onOpenSave={() => setSaveModalOpen(true)}
          onOpenGuide={() => setTipsDrawerOpen(true)}
          savedCount={savedCapabilities.length}
        />

        <main className="mx-auto w-full max-w-[1160px] flex-1 px-6 pt-8 pb-14 sm:px-8 sm:pt-10">
          <section id="explorer" className="scroll-mt-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="water-text-shadow max-w-[680px]">
                <p className="text-[14px] font-semibold text-accent">
                  Should we build or buy?
                </p>
                <h1 className="mt-1 font-display text-[32px] sm:text-[40px] font-bold leading-[1.12] tracking-[-0.02em] text-white [text-wrap:balance]">
                  Explore: how the lens <span className="text-accent">shifts the call</span>
                </h1>
                <p className="mt-3 text-[16px] leading-[1.58] text-white/95">
                  No right answer here — just the same two questions the module asks, made
                  adjustable. Drag the dials for a fourth, generic capability and watch where it
                  lands.
                </p>
              </div>

              {guideDismissed && (
                <button
                  type="button"
                  onClick={handleRestoreGuides}
                  className="water-text-shadow text-[13px] font-semibold text-accent hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Show first-time guide
                </button>
              )}
            </div>

            {!guideDismissed && (
              <div className="mt-6">
                <FirstTimeGuide
                  onDismiss={() => setGuideDismissed(true)}
                  onTryExample={handleTryBorderlineExample}
                  onOpenFullGuide={() => setTipsDrawerOpen(true)}
                />
              </div>
            )}

            <div className="glass-panel mt-7 rounded-[22px] p-5 sm:p-7 lg:p-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(290px,0.85fr)] lg:items-center">
                <DecisionMatrix
                  differentiation={differentiation}
                  control={control}
                  activeDecision={activeDecision}
                  thresholds={thresholds}
                  showReferences={showReferences}
                  adjustBoundaries={adjustBoundaries}
                  savedCapabilities={savedCapabilities}
                  activeLabel={activeMeta.name || 'Generic capability'}
                  onChangePosition={handlePositionChange}
                  onChangeThresholds={setThresholds}
                  onToggleReferences={() => setShowReferences((v) => !v)}
                  onToggleBoundaries={() => setAdjustBoundaries((v) => !v)}
                  onReset={handleResetAll}
                  onLoadReference={handleLoadReference}
                  onLoadSaved={handleLoadSaved}
                />

                <VerdictPanel
                  decision={activeDecision}
                  differentiation={differentiation}
                  control={control}
                  thresholds={thresholds}
                  activeCapabilityName={activeMeta.name}
                  showTip={!tipDismissed}
                  onDismissTip={() => setTipDismissed(true)}
                  onOpenSave={() => setSaveModalOpen(true)}
                />
              </div>
            </div>
          </section>

          <DiagnosticToggles
            activeToggles={activeToggles}
            onToggleFactor={handleToggleFactor}
            onClearToggles={handleClearToggles}
            onSelectScenario={handleLoadReference}
            thresholds={thresholds}
          />

          <PortfolioSection
            entries={savedCapabilities}
            thresholds={thresholds}
            onLoadEntry={handleLoadSaved}
            onDeleteEntry={handleDeleteCapability}
            onOpenSave={() => setSaveModalOpen(true)}
          />
        </main>

        <footer className="water-text-shadow border-t border-white/20 bg-[#014C56]/25">
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-8 text-[14px] text-white/90">
            <p>
              Close this tab whenever you&apos;re ready — there&apos;s nothing to submit and
              nothing tracked.
            </p>
            <div className="flex items-center gap-5 text-[13px] font-semibold">
              <button
                type="button"
                onClick={() => setTipsDrawerOpen(true)}
                className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
              >
                Guide &amp; tips
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
              >
                Reset lens
              </button>
            </div>
          </div>
        </footer>
      </div>

      <SaveCapabilityModal
        isOpen={saveModalOpen}
        differentiation={differentiation}
        control={control}
        decision={activeDecision}
        initialName={activeMeta.name}
        initialOwner={activeMeta.owner}
        initialNote={activeMeta.note}
        onClose={() => setSaveModalOpen(false)}
        onSave={handleSaveCapability}
      />

      <TipsDrawer
        isOpen={tipsDrawerOpen}
        onClose={() => setTipsDrawerOpen(false)}
        onRestoreGuides={handleRestoreGuides}
        guidesHidden={guideDismissed || tipDismissed}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 rounded-xl border border-[#A5DDD7] bg-[#F4FCFB] px-4 py-2.5 text-[13px] font-semibold text-ink shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
