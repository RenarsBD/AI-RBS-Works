import { Pause, Play, RotateCcw } from 'lucide-react';

interface SystemControlsProps {
  hubWeight: number;
  spokeCount: number;
  isAnimating: boolean;
  isDefault: boolean;
  onHubWeightChange: (value: number) => void;
  onSpokeCountChange: (value: number) => void;
  onToggleAnimation: () => void;
  onReset: () => void;
}

export function SystemControls({
  hubWeight,
  spokeCount,
  isAnimating,
  isDefault,
  onHubWeightChange,
  onSpokeCountChange,
  onToggleAnimation,
  onReset,
}: SystemControlsProps) {
  const weightDescriptor =
    hubWeight >= 70 ? 'Heavy' : hubWeight <= 30 ? 'Light' : 'Moderate';

  return (
    <div className="mt-6 flex flex-col justify-between gap-6 border-t border-[#06343C]/12 pt-5 md:flex-row md:items-center">
      <div className="grid max-w-[560px] flex-1 grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
            <label htmlFor="hub-weight-slider" className="font-semibold text-ink">
              Hub guardrail weight
            </label>
            <span className="font-mono text-[11.5px] font-medium text-accent-deep tabular-nums whitespace-nowrap">
              {weightDescriptor} ({hubWeight})
            </span>
          </div>
          <input
            id="hub-weight-slider"
            type="range"
            min={10}
            max={95}
            step={1}
            value={hubWeight}
            onChange={(e) => onHubWeightChange(Number(e.target.value))}
            className="sub-slider"
            aria-valuetext={`${weightDescriptor}, ${hubWeight} out of 95`}
          />
          <p className="text-[11px] leading-snug text-ink-muted">
            Heavier hub constants tighten the bottleneck zone.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
            <label htmlFor="spoke-count-slider" className="font-semibold text-ink">
              Connected units (spokes)
            </label>
            <span className="font-mono text-[11.5px] font-medium text-accent-deep tabular-nums whitespace-nowrap">
              {spokeCount} units
            </span>
          </div>
          <input
            id="spoke-count-slider"
            type="range"
            min={3}
            max={8}
            step={1}
            value={spokeCount}
            onChange={(e) => onSpokeCountChange(Number(e.target.value))}
            className="sub-slider"
            aria-valuetext={`${spokeCount} connected units`}
          />
          <p className="text-[11px] leading-snug text-ink-muted">
            More spokes amplify queue pressure or duplication.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleAnimation}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#7CCFC8] bg-white/85 px-3.5 py-2 text-[12.5px] font-semibold text-ink hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
        >
          {isAnimating ? (
            <>
              <Pause className="h-3.5 w-3.5 text-accent-deep" aria-hidden="true" />
              Pause motion
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-accent-deep" aria-hidden="true" />
              Play motion
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={isDefault}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#077A7F] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#08686E] disabled:cursor-not-allowed disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
