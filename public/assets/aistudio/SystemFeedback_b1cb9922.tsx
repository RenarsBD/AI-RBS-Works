import { AlertCircle, CheckCircle2, Unlink2 } from 'lucide-react';
import {
  BalanceZone,
  Thresholds,
  ZONE_CONTENT,
  getQualitativeSignals,
} from '../types/balance';

interface SystemFeedbackProps {
  ownership: number;
  thresholds: Thresholds;
  zone: BalanceZone;
}

export function SystemFeedback({
  ownership,
  thresholds,
  zone,
}: SystemFeedbackProps) {
  const info = ZONE_CONTENT[zone];
  const signals = getQualitativeSignals(ownership, thresholds, zone);

  const StateIcon =
    zone === 'bottleneck'
      ? AlertCircle
      : zone === 'stable'
        ? CheckCircle2
        : Unlink2;

  return (
    <div
      className="flex flex-col justify-center h-full min-h-[270px]"
      aria-live="polite"
      aria-atomic="false"
    >
      {/* Dual-coded state heading (icon + color + text label) */}
      <div className="flex items-center gap-2.5 mb-3">
        <StateIcon
          className="w-5 h-5 shrink-0 transition-colors duration-200"
          style={{ color: info.accentHex }}
          aria-hidden="true"
        />
        <h2
          key={zone}
          className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[#172830] leading-tight"
        >
          {info.title}
        </h2>
      </div>

      {/* Exact regime summary */}
      <p className="text-[15.5px] leading-[1.6] text-[#334853] max-w-[44ch] mb-4">
        {info.summary}
      </p>

      {/* Three concrete system effects */}
      <ul className="space-y-2.5 text-[14.5px] leading-[1.55] text-[#283c47] max-w-[44ch] mb-6">
        {info.bullets.map((bullet) => (
          <li key={bullet} className="flex items-start gap-2.5">
            <span
              className="mt-[9px] h-[5px] w-[5px] rounded-full shrink-0 transition-colors duration-200"
              style={{ backgroundColor: info.accentHex }}
              aria-hidden="true"
            />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>

      {/* Qualitative direction-of-change indicators (illustrative only, no numeric scores) */}
      <div className="pt-4 border-t border-[#e5edf0] grid grid-cols-2 gap-x-5 gap-y-3 max-w-[420px]">
        {signals.map((signal) => (
          <div key={signal.label} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2 text-[12px]">
              <span className="text-[#4f646f] font-medium truncate">
                {signal.label}
              </span>
              <span
                className="font-mono text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200"
                style={{ color: info.accentHex }}
              >
                {signal.text}
              </span>
            </div>
            <div
              className="h-[5px] w-full rounded-full bg-[#e6edf0] overflow-hidden"
              role="presentation"
            >
              <div
                className="h-full rounded-full transition-all duration-200 ease-out"
                style={{
                  width: `${Math.round(signal.value)}%`,
                  backgroundColor: info.accentHex,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
