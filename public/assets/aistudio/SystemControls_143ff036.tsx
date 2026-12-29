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
    <div className="mt-6 pt-5 border-t border-[#e5edf0] flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 flex-1 max-w-[560px]">
        {/* Secondary slider 1: Hub governance weight */}
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
            <label
              htmlFor="hub-weight-slider"
              className="font-medium text-[#2c404b]"
            >
              Hub guardrail weight
            </label>
            <span className="font-mono text-[11.5px] text-[#5c707a] tabular-nums whitespace-nowrap">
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
          <p className="text-[11px] text-[#6d808a] leading-snug">
            Heavier hub constants tighten the bottleneck zone.
          </p>
        </div>

        {/* Secondary slider 2: Number of spokes */}
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
            <label
              htmlFor="spoke-count-slider"
              className="font-medium text-[#2c404b]"
            >
              Connected units (spokes)
            </label>
            <span className="font-mono text-[11.5px] text-[#5c707a] tabular-nums whitespace-nowrap">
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
          <p className="text-[11px] text-[#6d808a] leading-snug">
            More spokes amplify queue pressure or duplication.
          </p>
        </div>
      </div>

      {/* Playback and Reset controls */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleAnimation}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium rounded-lg border border-[#cfdbe0] bg-white text-[#1f343e] hover:bg-[#f4f8f9] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0b5b63]"
        >
          {isAnimating ? (
            <>
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              Pause motion
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              Play motion
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={isDefault}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium rounded-lg border border-transparent bg-[#edf2f4] text-[#283c47] hover:bg-[#e1eaee] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0b5b63]"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
