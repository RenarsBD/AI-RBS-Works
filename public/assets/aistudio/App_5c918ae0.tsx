/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { BalanceSlider } from './components/BalanceSlider';
import { HubSpokeDiagram } from './components/HubSpokeDiagram';
import { SystemControls } from './components/SystemControls';
import { SystemFeedback } from './components/SystemFeedback';
import { computeThresholds, getBalanceZone } from './types/balance';

const DEFAULT_OWNERSHIP = 50;
const DEFAULT_HUB_WEIGHT = 50;
const DEFAULT_SPOKE_COUNT = 5;

export default function App() {
  const [ownership, setOwnership] = useState(DEFAULT_OWNERSHIP);
  const [hubWeight, setHubWeight] = useState(DEFAULT_HUB_WEIGHT);
  const [spokeCount, setSpokeCount] = useState(DEFAULT_SPOKE_COUNT);
  const [isAnimating, setIsAnimating] = useState(true);
  const [selectedSpokeIndex, setSelectedSpokeIndex] = useState<number | null>(
    null
  );

  const thresholds = useMemo(
    () => computeThresholds(hubWeight, spokeCount),
    [hubWeight, spokeCount]
  );

  const zone = useMemo(
    () => getBalanceZone(ownership, thresholds),
    [ownership, thresholds]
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
    <div className="min-h-screen bg-[#eef3f5] text-[#172830] flex flex-col">
      <main className="w-full max-w-[1040px] mx-auto px-5 sm:px-8 py-10 sm:py-14 flex-1 flex flex-col justify-center">
        {/* Editorial Header */}
        <header className="mb-7 max-w-[740px]">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-2.5">
            <h1 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-bold tracking-[-0.025em] text-[#172830] leading-[1.2] text-balance">
              Feel the balance seize and fragment
            </h1>
            <span
              className="text-[12px] font-medium text-[#7e6433] whitespace-nowrap"
              aria-label="Guidance note"
            >
              · No right answer
            </span>
          </div>
          <p className="text-[15.5px] sm:text-[16px] leading-[1.62] text-[#3d525d]">
            Drawing the line is a balancing act. Move the lever and watch the
            same system react — pull everything to the centre and it chokes; push
            everything to the units and it scatters. The healthy zone is the
            hub-and-spoke balance.
          </p>
        </header>

        {/* Main Single-Elevation Interactive Stage Card */}
        <section
          aria-label="Hub and spoke interactive balance simulator"
          className="bg-white border border-[#d4dfe4] rounded-2xl shadow-[0_2px_12px_rgba(11,55,66,0.04)] p-6 sm:p-9"
        >
          {/* Upper 2-Column Split: Diagram + Real-Time Concept Feedback */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pb-2">
            <div className="lg:col-span-6 flex items-center justify-center">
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

          {/* Primary Ownership Lever */}
          <BalanceSlider
            ownership={ownership}
            thresholds={thresholds}
            zone={zone}
            onChange={setOwnership}
          />

          {/* Secondary Interactive Sliders & Controls */}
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

        {/* Closing Takeaway Footer */}
        <footer className="mt-7 pt-5 border-t border-[#d8e3e8]">
          <p className="text-[14.5px] leading-[1.65] text-[#3a4f5a] max-w-[78ch]">
            The one move you just practiced has a name:{' '}
            <strong className="font-semibold text-[#172830]">
              Extend the Hub, Adapt the Spoke.
            </strong>{' '}
            Hold the constants in the hub, let each spoke bend to fit, and the
            pilot travels without either seizing or scattering.
          </p>
        </footer>
      </main>
    </div>
  );
}
