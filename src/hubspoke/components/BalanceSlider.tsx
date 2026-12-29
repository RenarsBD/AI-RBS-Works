import type React from 'react';
import { type BalanceZone, type Thresholds, ZONE_CONTENT } from '../types/balance';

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
      ? '#B95035'
      : zone === 'stable'
        ? '#077A7F'
        : '#526570';

  const presetOrder: BalanceZone[] = ['bottleneck', 'stable', 'fragmentation'];

  return (
    <div className="w-full pt-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <label
            htmlFor="ownership-lever"
            className="text-[15px] font-semibold text-ink"
          >
            Where does ownership sit?
          </label>
          <span
            className="font-mono text-[12px] font-semibold tabular-nums"
            style={{ color: activeColor }}
          >
            {ownership} / 100
          </span>
        </div>

        <div
          className="inline-flex items-center gap-0.5 rounded-xl border border-[#A5DDD7] bg-white/65 p-0.5"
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
                className={`rounded-lg px-2.5 py-1 text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#077A7F] text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative flex h-[44px] items-center">
        <div
          className="pointer-events-none absolute inset-x-0 flex h-[10px] overflow-hidden rounded-full border border-[#7CCFC8]/70"
          aria-hidden="true"
        >
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${bottleneckEnd}%`,
              backgroundColor: 'rgba(185, 80, 53, 0.24)',
            }}
          />
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${fragmentStart - bottleneckEnd}%`,
              backgroundColor: 'rgba(7, 122, 127, 0.22)',
            }}
          />
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${100 - fragmentStart}%`,
              backgroundColor: 'rgba(82, 101, 112, 0.18)',
            }}
          />
        </div>

        <div
          className="pointer-events-none absolute left-0 h-[10px] rounded-l-full transition-colors duration-200"
          style={{
            width: `calc(12px + (100% - 24px) * ${ownership / 100})`,
            borderRadius: ownership >= 99 ? '9999px' : '9999px 0 0 9999px',
            backgroundColor: activeColor,
          }}
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute h-[16px] w-[1.5px] -translate-x-1/2 bg-[#B95035]/55 transition-all duration-200"
          style={{ left: `calc(12px + (100% - 24px) * ${bottleneckEnd / 100})` }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute h-[16px] w-[1.5px] -translate-x-1/2 bg-[#526570]/55 transition-all duration-200"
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
          style={{ '--thumb-color': activeColor } as React.CSSProperties}
          className="lever-input relative z-10"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={ownership}
          aria-valuetext={`${ZONE_CONTENT[zone].title}, position ${ownership} out of 100`}
        />
      </div>

      <div className="mt-1 flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.04em] text-ink-muted uppercase">
        <span className={zone === 'bottleneck' ? 'font-semibold text-[#9B3E26]' : ''}>
          All at the centre
        </span>
        <span className={zone === 'stable' ? 'font-semibold text-[#065E63]' : ''}>
          Hub &amp; Spoke
        </span>
        <span className={zone === 'fragmentation' ? 'font-semibold text-[#3B4C56]' : ''}>
          Every unit alone
        </span>
      </div>

      <p className="mt-2.5 font-mono text-[11.5px] text-[#3B6268]">
        Diagram is illustrative — it shows direction of change, not measured values.
      </p>
    </div>
  );
}
