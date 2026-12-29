import {
  BalanceZone,
  Thresholds,
  ZONE_CONTENT,
} from '../types/balance';

interface BalanceSliderProps {
  ownership: number;
  thresholds: Thresholds;
  zone: BalanceZone;
  onChange: (value: number) => void;
}

export function BalanceSlider({
  ownership,
  thresholds,
  zone,
  onChange,
}: BalanceSliderProps) {
  const { bottleneckEnd, fragmentStart } = thresholds;
  const activeColor =
    zone === 'bottleneck'
      ? '#b95035'
      : zone === 'stable'
        ? '#0b5b63'
        : '#5a6b76';

  const presetOrder: BalanceZone[] = ['bottleneck', 'stable', 'fragmentation'];

  return (
    <div className="w-full pt-5">
      {/* Top label row with current descriptive position & quick state jumps */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div className="flex items-baseline gap-2.5">
          <label
            htmlFor="ownership-lever"
            className="text-[15px] font-semibold text-[#172830]"
          >
            Where does ownership sit?
          </label>
          <span
            className="font-mono text-[12px] tabular-nums font-medium"
            style={{ color: activeColor }}
          >
            {ownership} / 100
          </span>
        </div>

        {/* Functional quick-jump segmented controls */}
        <div
          className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#edf2f4]"
          role="group"
          aria-label="Jump to balance state"
        >
          {presetOrder.map((id) => {
            const preset = ZONE_CONTENT[id];
            const isActive = zone === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChange(preset.presetValue)}
                className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0b5b63] ${
                  isActive
                    ? 'bg-white text-[#172830] shadow-[0_1px_2px_rgba(11,35,44,0.1)]'
                    : 'text-[#526772] hover:text-[#172830]'
                }`}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactile Lever Track Wrapper */}
      <div className="relative flex items-center h-[44px]">
        {/* Background zone band track */}
        <div
          className="absolute inset-x-0 h-[10px] rounded-full overflow-hidden border border-[#cbd7dc] flex pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${bottleneckEnd}%`,
              backgroundColor: '#f1dcd6',
            }}
          />
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${fragmentStart - bottleneckEnd}%`,
              backgroundColor: '#d7ebe2',
            }}
          />
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${100 - fragmentStart}%`,
              backgroundColor: '#e7ecef',
            }}
          />
        </div>

        {/* Active filled track from left up to lever thumb */}
        <div
          className="absolute left-0 h-[10px] rounded-l-full pointer-events-none transition-colors duration-200"
          style={{
            width: `calc(12px + (100% - 24px) * ${ownership / 100})`,
            borderRadius: ownership >= 99 ? '9999px' : '9999px 0 0 9999px',
            backgroundColor: '#0b5b63',
            opacity: zone === 'bottleneck' ? 0.92 : 1,
          }}
          aria-hidden="true"
        />

        {/* Subtle threshold tick marks */}
        <div
          className="absolute h-[16px] w-[1.5px] -translate-x-1/2 bg-[#b95035]/45 pointer-events-none transition-all duration-200"
          style={{ left: `calc(12px + (100% - 24px) * ${bottleneckEnd / 100})` }}
          aria-hidden="true"
        />
        <div
          className="absolute h-[16px] w-[1.5px] -translate-x-1/2 bg-[#6d7d88]/45 pointer-events-none transition-all duration-200"
          style={{ left: `calc(12px + (100% - 24px) * ${fragmentStart / 100})` }}
          aria-hidden="true"
        />

        <input
          id="ownership-lever"
          type="range"
          min={0}
          max={100}
          step={1}
          value={ownership}
          onChange={(e) => onChange(Number(e.target.value))}
          style={
            {
              '--thumb-color': activeColor,
            } as React.CSSProperties
          }
          className="lever-input relative z-10"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={ownership}
          aria-valuetext={`${ZONE_CONTENT[zone].title}, position ${ownership} out of 100`}
        />
      </div>

      {/* Axis labels matching the screenshots */}
      <div className="flex items-center justify-between gap-4 mt-1 font-mono text-[11px] tracking-[0.04em] text-[#5c707a] uppercase">
        <span className={zone === 'bottleneck' ? 'text-[#9b3e26] font-medium' : ''}>
          All at the centre
        </span>
        <span className={zone === 'stable' ? 'text-[#1f6e50] font-medium' : ''}>
          Hub &amp; Spoke
        </span>
        <span className={zone === 'fragmentation' ? 'text-[#42525c] font-medium' : ''}>
          Every unit alone
        </span>
      </div>

      <p className="mt-2.5 font-mono text-[11.5px] text-[#6d808a]">
        Diagram is illustrative — it shows direction of change, not measured values.
      </p>
    </div>
  );
}
