import { useEffect, useRef, useState } from 'react';
import {
  BalanceZone,
  SPOKE_PROFILES,
  Thresholds,
  clamp,
  lerp,
  lerpColor,
} from '../types/balance';

interface HubSpokeDiagramProps {
  ownership: number;
  hubWeight: number;
  spokeCount: number;
  thresholds: Thresholds;
  zone: BalanceZone;
  isAnimating: boolean;
  selectedSpokeIndex: number | null;
  onSelectSpoke: (index: number | null) => void;
}

const CENTER_X = 200;
const CENTER_Y = 178;

// Subtle deterministic angular drift offsets so spokes feel organic when scattering
const DRIFT_ANGLES = [0.06, -0.09, 0.12, -0.07, 0.08, -0.11, 0.05, -0.08];
const DRIFT_RADII = [10, -4, 14, 6, 12, -2, 8, 10];
const SHADOW_OFFSETS = [
  { dx: -14, dy: 20 },
  { dx: 18, dy: 16 },
  { dx: 15, dy: 19 },
  { dx: -12, dy: 20 },
  { dx: -16, dy: 17 },
  { dx: 14, dy: -16 },
  { dx: -18, dy: -14 },
  { dx: 12, dy: 22 },
];

export function HubSpokeDiagram({
  ownership,
  hubWeight,
  spokeCount,
  thresholds,
  zone,
  isAnimating,
  selectedSpokeIndex,
  onSelectSpoke,
}: HubSpokeDiagramProps) {
  const [phase, setPhase] = useState(0);
  const lastFrameRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!isAnimating || prefersReduced) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = Math.min((now - lastFrameRef.current) / 1000, 0.08);
      lastFrameRef.current = now;
      setPhase((prev) => (prev + delta) % 1000);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      lastFrameRef.current = null;
    };
  }, [isAnimating]);

  // Continuous normalized severity factors (0 = calm, 1 = extreme)
  const bottleneckFactor = clamp(
    (thresholds.bottleneckEnd + 8 - ownership) /
      Math.max(12, thresholds.bottleneckEnd + 8),
    0,
    1
  );
  const fragmentFactor = clamp(
    (ownership - (thresholds.fragmentStart - 8)) /
      Math.max(12, 100 - (thresholds.fragmentStart - 8)),
    0,
    1
  );
  const stableFactor = clamp(1 - Math.max(bottleneckFactor, fragmentFactor), 0, 1);

  // Hub visual sizing driven gently by governance weight and bottleneck strain
  const baseHubRadius = lerp(34, 48, hubWeight / 100);
  const hubRadius =
    baseHubRadius +
    bottleneckFactor * 4 -
    fragmentFactor * 2 +
    (isAnimating ? Math.sin(phase * 2.2) * bottleneckFactor * 1.1 : 0);

  // Spoke radial distance smoothly expands left -> right
  const baseOrbit = lerp(92, 134, ownership / 100);
  const spokeRadius = clamp(lerp(24, 19, Math.max(0, spokeCount - 5) / 3), 18, 24);

  // Dynamic stroke & fill interpolation
  const linkColor =
    ownership <= 50
      ? lerpColor(
          '#b95035',
          '#1f6e50',
          clamp((ownership - (thresholds.bottleneckEnd - 12)) / 26, 0, 1)
        )
      : lerpColor(
          '#1f6e50',
          '#9aa8b2',
          clamp((ownership - (thresholds.fragmentStart - 16)) / 26, 0, 1)
        );

  const spokeFill =
    ownership <= 50
      ? lerpColor(
          '#f2f5f7',
          '#f8ecd6',
          clamp((ownership - (thresholds.bottleneckEnd - 10)) / 24, 0, 1)
        )
      : lerpColor(
          '#f8ecd6',
          '#f2f5f7',
          clamp((ownership - (thresholds.fragmentStart - 16)) / 24, 0, 1)
        );

  const spokeStroke =
    ownership <= 50
      ? lerpColor(
          '#83929d',
          '#9d6e26',
          clamp((ownership - (thresholds.bottleneckEnd - 10)) / 24, 0, 1)
        )
      : lerpColor(
          '#9d6e26',
          '#7f8e98',
          clamp((ownership - (thresholds.fragmentStart - 16)) / 24, 0, 1)
        );

  const linkStrokeWidth = lerp(4.2, 4.8, fragmentFactor);
  const dashOpacity = fragmentFactor;
  const ringRadius = hubRadius + 11 + bottleneckFactor * 2;

  const spokes = Array.from({ length: spokeCount }, (_, i) => {
    const baseAngle = -Math.PI / 2 + (i * 2 * Math.PI) / spokeCount;
    const angle = baseAngle + DRIFT_ANGLES[i % DRIFT_ANGLES.length] * fragmentFactor;
    const dist =
      baseOrbit +
      DRIFT_RADII[i % DRIFT_RADII.length] * fragmentFactor -
      bottleneckFactor * 4;
    const x = CENTER_X + Math.cos(angle) * dist;
    const y = CENTER_Y + Math.sin(angle) * dist;

    // Normalized point where line leaves hub and meets spoke edge
    const hx = CENTER_X + Math.cos(angle) * (hubRadius + 1);
    const hy = CENTER_Y + Math.sin(angle) * (hubRadius + 1);
    const sx = CENTER_X + Math.cos(angle) * (dist - spokeRadius - 1);
    const sy = CENTER_Y + Math.sin(angle) * (dist - spokeRadius - 1);

    // Ghost duplicate offset for fragmentation
    const ghostOffset = lerp(0, 18, fragmentFactor);
    const gx = x + Math.cos(angle + 0.85) * ghostOffset;
    const gy = y + Math.sin(angle + 0.85) * ghostOffset;

    // Shadow AI bypass nodes for bottleneck (show most prominently on lower spokes)
    const showShadowNode = Math.sin(baseAngle) > 0.35;
    const shadowOffset = SHADOW_OFFSETS[i % SHADOW_OFFSETS.length];
    const shx = x + shadowOffset.dx * clamp(bottleneckFactor * 1.1, 0, 1);
    const shy = y + shadowOffset.dy * clamp(bottleneckFactor * 1.1, 0, 1);

    // Subtle flow particle position along spoke
    const rawFlow = (phase * (zone === 'bottleneck' ? 0.38 : 0.62) + i * 0.21) % 1;
    // When choking, pulses pile up tightly against the hub ring
    const flowT =
      zone === 'bottleneck'
        ? lerp(0.88, 0.14, Math.min(1, rawFlow * 1.35))
        : zone === 'stable'
          ? lerp(0.08, 0.92, rawFlow)
          : lerp(0.45, 0.95, rawFlow);
    const px = lerp(hx, sx, flowT);
    const py = lerp(hy, sy, flowT);

    // Second trailing particle stalled right outside bottleneck ring
    const queueT = 0.08 + ((phase * 0.2 + i * 0.17) % 0.12);
    const qx = lerp(hx, sx, queueT);
    const qy = lerp(hy, sy, queueT);

    return {
      index: i,
      profile: SPOKE_PROFILES[i % SPOKE_PROFILES.length],
      angle,
      x,
      y,
      hx,
      hy,
      sx,
      sy,
      gx,
      gy,
      shx,
      shy,
      px,
      py,
      qx,
      qy,
      showShadowNode,
    };
  });

  const selectedSpoke =
    selectedSpokeIndex !== null && selectedSpokeIndex < spokeCount
      ? spokes[selectedSpokeIndex]
      : null;

  const zoneAriaSummary =
    zone === 'bottleneck'
      ? 'Hub-and-spoke diagram showing central bottleneck with tightly pulled spokes, a dashed red queue ring around the hub, and shadow bypass nodes.'
      : zone === 'stable'
        ? 'Hub-and-spoke diagram showing stable extension with balanced solid green links and warm golden spokes.'
        : 'Hub-and-spoke diagram showing fragmentation with scattered spokes, dashed grey links, and duplicated ghost circles.';

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      <svg
        viewBox="0 0 400 356"
        className="w-full max-w-[390px] h-auto select-none overflow-visible"
        role="img"
        aria-label={zoneAriaSummary}
      >
        <defs>
          <filter id="hub-soft-shadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="3"
              floodColor="#07454b"
              floodOpacity="0.16"
            />
          </filter>
        </defs>

        {/* Subtle healthy zone equilibrium guide circle */}
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={112}
          fill="none"
          stroke="#1f6e50"
          strokeWidth={1}
          strokeDasharray="3 5"
          opacity={stableFactor * 0.18}
        />

        {/* Subtle outward drift halo when fragmented */}
        <circle
          cx={CENTER_X}
          cy={CENTER_Y}
          r={136 + fragmentFactor * 10}
          fill="none"
          stroke="#9aa8b2"
          strokeWidth={1}
          strokeDasharray="4 6"
          opacity={fragmentFactor * 0.25}
        />

        {/* Bottleneck queue ring around Hub */}
        {bottleneckFactor > 0.02 && (
          <g opacity={bottleneckFactor}>
            <circle
              cx={CENTER_X}
              cy={CENTER_Y}
              r={ringRadius}
              fill="none"
              stroke="#b95035"
              strokeWidth={3.2}
              strokeDasharray="4 7"
              className={isAnimating ? 'animate-bottleneck-spin' : undefined}
              opacity={0.85}
            />
            <circle
              cx={CENTER_X}
              cy={CENTER_Y}
              r={ringRadius + 7}
              fill="none"
              stroke="#b95035"
              strokeWidth={1}
              opacity={0.18 * bottleneckFactor}
            />
          </g>
        )}

        {/* Spoke connecting links */}
        {spokes.map((s) => (
          <g key={`link-${s.index}`}>
            {/* Solid base link (transitions to dashed during fragmentation) */}
            <line
              x1={s.hx}
              y1={s.hy}
              x2={s.sx}
              y2={s.sy}
              stroke={linkColor}
              strokeWidth={linkStrokeWidth}
              strokeLinecap={dashOpacity > 0.12 ? 'butt' : 'round'}
              strokeDasharray={dashOpacity > 0.12 ? '5 6' : undefined}
              strokeDashoffset={
                dashOpacity > 0.12 && isAnimating ? -phase * 10 : undefined
              }
              opacity={1 - dashOpacity * 0.16}
            />

            {/* Animated signal pulse when in stable extension */}
            {stableFactor > 0.15 && (
              <circle
                cx={s.px}
                cy={s.py}
                r={3.2}
                fill="#1f6e50"
                opacity={stableFactor * 0.72}
              />
            )}

            {/* Queued stalled pulse stacking up at the hub ring during bottleneck */}
            {bottleneckFactor > 0.2 && (
              <>
                <circle
                  cx={s.px}
                  cy={s.py}
                  r={3.4}
                  fill="#b95035"
                  opacity={bottleneckFactor * 0.68}
                />
                <circle
                  cx={s.qx}
                  cy={s.qy}
                  r={2.8}
                  fill="#b95035"
                  opacity={bottleneckFactor * 0.45}
                />
              </>
            )}
          </g>
        ))}

        {/* Duplicate ghost circles (Fragmentation) */}
        {fragmentFactor > 0.04 &&
          spokes.map((s) => (
            <circle
              key={`ghost-${s.index}`}
              cx={s.gx}
              cy={s.gy}
              r={spokeRadius * 0.74}
              fill="none"
              stroke="#9aa8b2"
              strokeWidth={1.6}
              strokeDasharray="4 3"
              opacity={fragmentFactor * 0.78}
            />
          ))}

        {/* Shadow AI bypass circles (Central bottleneck) */}
        {bottleneckFactor > 0.14 &&
          spokes
            .filter((s) => s.showShadowNode)
            .map((s) => (
              <g
                key={`shadow-${s.index}`}
                opacity={clamp((bottleneckFactor - 0.14) / 0.72, 0, 0.92)}
              >
                <circle
                  cx={s.shx}
                  cy={s.shy}
                  r={12.5}
                  fill="#fdf5f3"
                  stroke="#b95035"
                  strokeWidth={1.4}
                  strokeDasharray="3 2.5"
                />
                <text
                  x={s.shx}
                  y={s.shy + 2.5}
                  textAnchor="middle"
                  fill="#9b3e26"
                  fontSize="6.8"
                  fontWeight="500"
                  fontFamily="var(--font-mono)"
                >
                  shadow
                </text>
              </g>
            ))}

        {/* Outer interactive spoke nodes */}
        {spokes.map((s) => {
          const isSelected = selectedSpokeIndex === s.index;
          return (
            <g
              key={`spoke-${s.index}`}
              transform={`translate(${s.x}, ${s.y})`}
              onClick={() =>
                onSelectSpoke(selectedSpokeIndex === s.index ? null : s.index)
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectSpoke(selectedSpokeIndex === s.index ? null : s.index);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${s.profile.name} spoke`}
              aria-pressed={isSelected}
              className="cursor-pointer focus:outline-none group"
            >
              {/* Selection ring */}
              {isSelected && (
                <circle
                  r={spokeRadius + 6}
                  fill="none"
                  stroke="#0b5b63"
                  strokeWidth={2}
                  opacity={0.75}
                />
              )}

              {/* Subtle hover ring */}
              <circle
                r={spokeRadius + 4}
                fill="none"
                stroke="#0b5b63"
                strokeWidth={1.5}
                className="opacity-0 group-hover:opacity-25 group-focus-visible:opacity-55 transition-opacity"
              />

              {/* Main spoke circle */}
              <circle
                r={spokeRadius}
                fill={spokeFill}
                stroke={spokeStroke}
                strokeWidth={2.2}
                className="transition-transform duration-150 group-hover:scale-[1.06]"
              />

              {/* Subtle unit initial only on hover/selected or small clean label */}
              <text
                y={3}
                textAnchor="middle"
                fill={zone === 'stable' ? '#6d4b18' : '#4b606b'}
                fontSize={spokeRadius < 21 ? '8.5' : '9.5'}
                fontWeight="600"
                className={`transition-opacity duration-150 pointer-events-none ${
                  isSelected
                    ? 'opacity-95'
                    : 'opacity-0 group-hover:opacity-90 group-focus-visible:opacity-90'
                }`}
              >
                {s.profile.name.slice(0, 3)}
              </text>
            </g>
          );
        })}

        {/* Central Hub */}
        <g
          transform={`translate(${CENTER_X}, ${CENTER_Y})`}
          filter="url(#hub-soft-shadow)"
        >
          <circle
            r={hubRadius}
            fill="#0b5b63"
            stroke="#07454b"
            strokeWidth={2.2}
          />
          <text
            y={-3}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="16"
            fontWeight="700"
            letterSpacing="-0.01em"
          >
            Hub
          </text>
          <text
            y={13}
            textAnchor="middle"
            fill="#cbe3e5"
            fontSize="9.8"
            fontFamily="var(--font-mono)"
            fontWeight="500"
          >
            constants
          </text>
        </g>
      </svg>

      {/* Quiet contextual spoke inspector when a user clicks any node */}
      <div className="min-h-[44px] w-full max-w-[380px] flex items-center justify-center text-center px-2">
        {selectedSpoke ? (
          <p className="text-[12.5px] leading-snug text-[#3a4f5a]">
            <span className="font-semibold text-[#172830]">
              {selectedSpoke.profile.name}:
            </span>{' '}
            {zone === 'bottleneck'
              ? selectedSpoke.profile.bottleneckNote
              : zone === 'stable'
                ? selectedSpoke.profile.stableNote
                : selectedSpoke.profile.fragmentationNote}
            <button
              type="button"
              onClick={() => onSelectSpoke(null)}
              className="ml-2 text-[#0b5b63] hover:underline font-medium whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0b5b63] rounded"
            >
              Clear
            </button>
          </p>
        ) : (
          <p className="text-[11.5px] font-mono text-[#6a7e88]">
            Click any spoke circle to see how a unit reacts
          </p>
        )}
      </div>
    </div>
  );
}
