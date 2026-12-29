import { AlertCircle, CheckCircle2, Unlink2 } from 'lucide-react';
import {
  type BalanceZone,
  type Thresholds,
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
      className="flex h-full min-h-[270px] flex-col justify-center"
      aria-live="polite"
      aria-atomic="false"
    >
      <div className="mb-3 flex items-center gap-2.5">
        <StateIcon
          className="h-5 w-5 shrink-0 transition-colors duration-200"
          style={{ color: info.accentHex }}
          aria-hidden="true"
        />
        <h2
          key={zone}
          className="font-display text-[22px] sm:text-[25px] font-bold leading-tight tracking-[-0.015em] text-ink"
        >
          {info.title}
        </h2>
      </div>

      <p className="mb-4 max-w-[44ch] text-[15.5px] leading-[1.6] text-ink">
        {info.summary}
      </p>

      <ul className="mb-6 max-w-[44ch] space-y-2.5 text-[14.5px] leading-[1.55] text-ink-muted">
        {info.bullets.map((bullet) => (
          <li key={bullet} className="flex items-start gap-2.5">
            <span
              className="mt-[9px] h-[5px] w-[5px] shrink-0 rounded-full transition-colors duration-200"
              style={{ backgroundColor: info.accentHex }}
              aria-hidden="true"
            />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>

      <div className="grid max-w-[420px] grid-cols-2 gap-x-5 gap-y-3 border-t border-[#06343C]/12 pt-4">
        {signals.map((signal) => (
          <div key={signal.label} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2 text-[12px]">
              <span className="truncate font-semibold text-ink">
                {signal.label}
              </span>
              <span
                className="font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-200"
                style={{ color: info.accentHex }}
              >
                {signal.text}
              </span>
            </div>
            <div
              className="h-[5px] w-full overflow-hidden rounded-full bg-[#06343C]/12"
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
