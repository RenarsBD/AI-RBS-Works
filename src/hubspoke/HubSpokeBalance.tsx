import { useEffect, useMemo, useState } from 'react';
import { BalanceSlider } from './components/BalanceSlider';
import { HubSpokeDiagram } from './components/HubSpokeDiagram';
import { SystemControls } from './components/SystemControls';
import { SystemFeedback } from './components/SystemFeedback';
import { computeThresholds, getBalanceZone } from './types/balance';

const DEFAULT_OWNERSHIP = 50;
const DEFAULT_HUB_WEIGHT = 50;
const DEFAULT_SPOKE_COUNT = 5;

interface HubSpokeBalanceProps {
  onBack: () => void;
}

export function HubSpokeBalance({ onBack }: HubSpokeBalanceProps) {
  const [ownership, setOwnership] = useState(DEFAULT_OWNERSHIP);
  const [hubWeight, setHubWeight] = useState(DEFAULT_HUB_WEIGHT);
  const [spokeCount, setSpokeCount] = useState(DEFAULT_SPOKE_COUNT);
  const [isAnimating, setIsAnimating] = useState(true);
  const [selectedSpokeIndex, setSelectedSpokeIndex] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const thresholds = useMemo(
    () => computeThresholds(hubWeight, spokeCount),
    [hubWeight, spokeCount],
  );

  const zone = useMemo(
    () => getBalanceZone(ownership, thresholds),
    [ownership, thresholds],
  );

  const isDefault =
    ownership === DEFAULT_OWNERSHIP &&
    hubWeight === DEFAULT_HUB_WEIGHT &&
    spokeCount === DEFAULT_SPOKE_COUNT;

  const handleSpokeCountChange = (nextCount: number) => {
    setSpokeCount(nextCount);
    if (selectedSpokeIndex !== null && selectedSpokeIndex >= nextCount) {
      setSelectedSpokeIndex(null);
    }
  };

  const handleReset = () => {
    setOwnership(DEFAULT_OWNERSHIP);
    setHubWeight(DEFAULT_HUB_WEIGHT);
    setSpokeCount(DEFAULT_SPOKE_COUNT);
    setSelectedSpokeIndex(null);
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
        <header className="water-text-shadow sticky top-0 z-30 border-b border-white/20 bg-[#015B69]/55 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-6 py-3.5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3.5">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/45 bg-white/15 px-3.5 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/25"
              >
                <span aria-hidden="true">←</span> All apps
              </button>
              <span className="hidden h-5 w-px bg-white/30 sm:block" aria-hidden="true" />
              <div className="min-w-0 truncate font-display text-[17px] font-bold leading-none text-white">
                <span className="text-accent" aria-hidden="true">
                  ◆
                </span>{' '}
                Hub &amp; Spoke Balance
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center px-6 pt-8 pb-14 sm:px-8 sm:pt-10">
          <div className="water-text-shadow mb-7 max-w-[740px]">
            <p className="text-[14px] font-semibold text-accent">
              Where should ownership sit?
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="font-display text-[32px] font-bold leading-[1.12] tracking-[-0.02em] text-white [text-wrap:balance] sm:text-[40px]">
                Feel the balance <span className="text-accent">seize and fragment</span>
              </h1>
              <span
                className="whitespace-nowrap text-[13px] font-medium text-accent/95"
                aria-label="Guidance note"
              >
                · No right answer
              </span>
            </div>
            <p className="mt-3 text-[16px] leading-[1.58] text-white/95">
              Drawing the line is a balancing act. Move the lever and watch the same system
              react — pull everything to the centre and it chokes; push everything to the units
              and it scatters. The healthy zone is the hub-and-spoke balance.
            </p>
          </div>

          <section
            aria-label="Hub and spoke interactive balance simulator"
            className="glass-panel rounded-[22px] p-6 sm:p-9"
          >
            <div className="grid grid-cols-1 items-center gap-8 pb-2 lg:grid-cols-12 lg:gap-10">
              <div className="flex items-center justify-center lg:col-span-6">
                <HubSpokeDiagram
                  ownership={ownership}
                  hubWeight={hubWeight}
                  spokeCount={spokeCount}
                  thresholds={thresholds}
                  zone={zone}
                  isAnimating={isAnimating}
                  selectedSpokeIndex={selectedSpokeIndex}
                  onSelectSpoke={setSelectedSpokeIndex}
                />
              </div>

              <div className="lg:col-span-6">
                <SystemFeedback
                  ownership={ownership}
                  thresholds={thresholds}
                  zone={zone}
                />
              </div>
            </div>

            <BalanceSlider
              ownership={ownership}
              thresholds={thresholds}
              zone={zone}
              onChange={setOwnership}
            />

            <SystemControls
              hubWeight={hubWeight}
              spokeCount={spokeCount}
              isAnimating={isAnimating}
              isDefault={isDefault}
              onHubWeightChange={setHubWeight}
              onSpokeCountChange={handleSpokeCountChange}
              onToggleAnimation={() => setIsAnimating((prev) => !prev)}
              onReset={handleReset}
            />
          </section>
        </main>

        <footer className="water-text-shadow border-t border-white/20 bg-[#014C56]/25">
          <div className="mx-auto max-w-[1040px] px-6 py-5 text-[14px] leading-[1.6] text-white/90 sm:px-8">
            <p className="max-w-[78ch]">
              The one move you just practiced has a name:{' '}
              <strong className="font-semibold text-white">
                Extend the Hub, Adapt the Spoke.
              </strong>{' '}
              Hold the constants in the hub, let each spoke bend to fit, and the pilot travels
              without either seizing or scattering.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
