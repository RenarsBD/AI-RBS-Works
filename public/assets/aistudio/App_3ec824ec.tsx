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

export default function App() {
  const [differentiation, setDifferentiation] = useState(DEFAULT_POSITION.differentiation);
  const [control, setControl] = useState(DEFAULT_POSITION.control);
  const [thresholds, setThresholds] = useState<ThresholdConfig>(() =>
    readStorage(STORAGE_KEYS.thresholds, DEFAULT_THRESHOLDS),
  );

  const [guideDismissed, setGuideDismissed] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.guideDismissed, false),
  );
  const [tipDismissed, setTipDismissed] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.tipDismissed, false),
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

  const [savedCapabilities, setSavedCapabilities] = useState<SavedCapability[]>(() =>
    readStorage(STORAGE_KEYS.capabilities, []),
  );

  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [tipsDrawerOpen, setTipsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
    <div className="min-h-screen flex flex-col">
      <Header
        onOpenSave={() => setSaveModalOpen(true)}
        onOpenGuide={() => setTipsDrawerOpen(true)}
        savedCount={savedCapabilities.length}
      />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-6 pt-8 pb-14 sm:px-8 sm:pt-10">
        {/* Hero heading matching the screenshot */}
        <section id="explorer" className="scroll-mt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[660px]">
              <h1 className="font-serif text-[32px] sm:text-[38px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F2F5F7] headline-balance">
                Explore: how the lens shifts the call
              </h1>
              <p className="mt-3 text-[16px] leading-[1.58] text-[#A2B1C0]">
                No right answer here — just the same two questions the module asks, made
                adjustable. Drag the dials for a fourth, generic capability and watch where it
                lands.
              </p>
            </div>

            {guideDismissed && (
              <button
                type="button"
                onClick={handleRestoreGuides}
                className="text-[13px] font-medium text-[#E8AA3A] hover:text-[#F4C65A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C65A] rounded"
              >
                Show first-time guide
              </button>
            )}
          </div>

          {/* Dismissible first-time user guide (inline, never a blocking modal) */}
          {!guideDismissed && (
            <div className="mt-6">
              <FirstTimeGuide
                onDismiss={() => setGuideDismissed(true)}
                onTryExample={handleTryBorderlineExample}
                onOpenFullGuide={() => setTipsDrawerOpen(true)}
              />
            </div>
          )}

          {/* Core interactive Explorer panel */}
          <div className="mt-7 rounded-lg border border-[#2C3742] bg-[#151C23]/88 p-5 sm:p-7 lg:p-8 shadow-[0_18px_48px_rgba(0,0,0,0.28)]">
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

        {/* Quick-check movable toggles + classic 3 reference scenarios */}
        <DiagnosticToggles
          activeToggles={activeToggles}
          onToggleFactor={handleToggleFactor}
          onClearToggles={handleClearToggles}
          onSelectScenario={handleLoadReference}
          thresholds={thresholds}
        />

        {/* Local portfolio log */}
        <PortfolioSection
          entries={savedCapabilities}
          thresholds={thresholds}
          onLoadEntry={handleLoadSaved}
          onDeleteEntry={handleDeleteCapability}
          onOpenSave={() => setSaveModalOpen(true)}
        />
      </main>

      <footer className="border-t border-[#29333D] bg-[#12181E]/85">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-8 text-[14px] text-[#95A6B6]">
          <p>
            Close this tab whenever you&apos;re ready — there&apos;s nothing to submit and
            nothing tracked.
          </p>
          <div className="flex items-center gap-5 text-[13px]">
            <button
              type="button"
              onClick={() => setTipsDrawerOpen(true)}
              className="hover:text-[#EEF2F5] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C65A] rounded"
            >
              Guide &amp; tips
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="hover:text-[#EEF2F5] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C65A] rounded"
            >
              Reset lens
            </button>
          </div>
        </div>
      </footer>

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
          className="fixed bottom-5 right-5 z-40 rounded-md border border-[#354250] bg-[#1A222B] px-4 py-2.5 text-[13px] font-medium text-[#EEF2F5] shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
