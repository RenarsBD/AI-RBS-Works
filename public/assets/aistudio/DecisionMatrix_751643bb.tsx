import React, { useCallback, useRef, useState } from 'react';
import { Move, RotateCcw } from 'lucide-react';
import {
  ARCHETYPE_SCENARIOS,
  VERDICT_META,
  evaluateDecision,
} from '../data/framework';
import type {
  ArchetypeScenario,
  DecisionCall,
  SavedCapability,
  ThresholdConfig,
} from '../types';

interface DecisionMatrixProps {
  differentiation: number;
  control: number;
  activeDecision: DecisionCall;
  thresholds: ThresholdConfig;
  showReferences: boolean;
  adjustBoundaries: boolean;
  savedCapabilities: SavedCapability[];
  activeLabel: string;
  onChangePosition: (differentiation: number, control: number) => void;
  onChangeThresholds: (next: ThresholdConfig) => void;
  onToggleReferences: () => void;
  onToggleBoundaries: () => void;
  onReset: () => void;
  onLoadReference: (scenario: ArchetypeScenario) => void;
  onLoadSaved: (entry: SavedCapability) => void;
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.round(value)));

export function DecisionMatrix({
  differentiation,
  control,
  activeDecision,
  thresholds,
  showReferences,
  adjustBoundaries,
  savedCapabilities,
  activeLabel,
  onChangePosition,
  onChangeThresholds,
  onToggleReferences,
  onToggleBoundaries,
  onReset,
  onLoadReference,
  onLoadSaved,
}: DecisionMatrixProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [dragMode, setDragMode] = useState<'none' | 'dot' | 'diffLine' | 'ctrlLine'>('none');
  const [hoveredPin, setHoveredPin] = useState<{
    id: string;
    name: string;
    diff: number;
    ctrl: number;
    decision: DecisionCall;
    source: string;
  } | null>(null);

  const getCoordsFromPointer = useCallback((clientX: number, clientY: number) => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / rect.width) * 100;
    const yPct = ((rect.bottom - clientY) / rect.height) * 100;
    return {
      diff: clamp(xPct, 0, 100),
      ctrl: clamp(yPct, 0, 100),
    };
  }, []);

  const handleBoardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-pin-button="true"]')) return;
    if ((e.target as HTMLElement).closest('[data-threshold-handle="true"]')) return;
    const coords = getCoordsFromPointer(e.clientX, e.clientY);
    if (!coords) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragMode('dot');
    onChangePosition(coords.diff, coords.ctrl);
  };

  const handleThresholdPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    mode: 'diffLine' | 'ctrlLine',
  ) => {
    e.stopPropagation();
    boardRef.current?.setPointerCapture(e.pointerId);
    setDragMode(mode);
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragMode === 'none') return;
    const coords = getCoordsFromPointer(e.clientX, e.clientY);
    if (!coords) return;

    if (dragMode === 'dot') {
      onChangePosition(coords.diff, coords.ctrl);
    } else if (dragMode === 'diffLine') {
      onChangeThresholds({
        ...thresholds,
        differentiation: clamp(coords.diff, 25, 80),
      });
    } else if (dragMode === 'ctrlLine') {
      onChangeThresholds({
        ...thresholds,
        control: clamp(coords.ctrl, 20, 80),
      });
    }
  };

  const handleBoardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragMode !== 'none') {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
      setDragMode('none');
    }
  };

  const handleMarkerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 5 : 1;
    let nextDiff = differentiation;
    let nextCtrl = control;
    if (e.key === 'ArrowRight') nextDiff = clamp(differentiation + step, 0, 100);
    else if (e.key === 'ArrowLeft') nextDiff = clamp(differentiation - step, 0, 100);
    else if (e.key === 'ArrowUp') nextCtrl = clamp(control + step, 0, 100);
    else if (e.key === 'ArrowDown') nextCtrl = clamp(control - step, 0, 100);
    else if (e.key === 'Home') nextDiff = 0;
    else if (e.key === 'End') nextDiff = 100;
    else return;
    e.preventDefault();
    onChangePosition(nextDiff, nextCtrl);
  };

  const diffCut = thresholds.differentiation;
  const ctrlCut = thresholds.control;
  const markerLeftPct = differentiation;
  const markerBottomPct = control;

  return (
    <div className="min-w-0">
      {/* Top movable slider dials matching the screenshot layout */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="diff-slider"
              className="text-[14px] font-medium text-[#EEF2F5] sm:text-[15px]"
            >
              Is it a commodity or a differentiator?
            </label>
            <span className="font-mono text-[12px] text-[#E8AA3A] tabular-nums shrink-0">
              {differentiation}/100
            </span>
          </div>
          <input
            id="diff-slider"
            type="range"
            min={0}
            max={100}
            value={differentiation}
            onChange={(e) => onChangePosition(Number(e.target.value), control)}
            style={{ '--slider-percent': `${differentiation}%` } as React.CSSProperties}
            className="lens-slider mt-1"
            aria-valuetext={`${differentiation} out of 100 differentiation`}
          />
          <div className="flex items-center justify-between font-mono text-[12px] text-[#8E9FB0]">
            <span>Commodity</span>
            <span>Unique advantage</span>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="ctrl-slider"
              className="text-[14px] font-medium text-[#EEF2F5] sm:text-[15px]"
            >
              How much control does the enterprise need?
            </label>
            <span className="font-mono text-[12px] text-[#E8AA3A] tabular-nums shrink-0">
              {control}/100
            </span>
          </div>
          <input
            id="ctrl-slider"
            type="range"
            min={0}
            max={100}
            value={control}
            onChange={(e) => onChangePosition(differentiation, Number(e.target.value))}
            style={{ '--slider-percent': `${control}%` } as React.CSSProperties}
            className="lens-slider mt-1"
            aria-valuetext={`${control} out of 100 control need`}
          />
          <div className="flex items-center justify-between font-mono text-[12px] text-[#8E9FB0]">
            <span>Low</span>
            <span>High</span>
          </div>
        </div>
      </div>

      {/* Interactive 2D matrix canvas */}
      <div className="mt-6">
        <div
          ref={boardRef}
          onPointerDown={handleBoardPointerDown}
          onPointerMove={handleBoardPointerMove}
          onPointerUp={handleBoardPointerUp}
          onPointerCancel={handleBoardPointerUp}
          className={`relative aspect-[1.06/1] w-full max-w-[460px] select-none overflow-visible rounded-[3px] touch-none ${
            dragMode === 'dot' ? 'cursor-grabbing' : 'cursor-crosshair'
          }`}
        >
          {/* Clipped quadrant fills & grid */}
          <div className="absolute inset-0 overflow-hidden rounded-[3px] border border-[#2B3540] bg-[#141B22]">
            {/* PARTNER / CONFIGURE (top-left) */}
            <div
              style={{
                left: 0,
                top: 0,
                width: `${diffCut}%`,
                height: `${100 - ctrlCut}%`,
                backgroundColor:
                  activeDecision === 'partner'
                    ? 'rgba(116, 94, 154, 0.48)'
                    : 'rgba(92, 74, 124, 0.34)',
              }}
              className="absolute transition-[background-color] duration-150"
            >
              <span
                className={`absolute top-2.5 left-3 font-sans text-[12px] font-medium tracking-[0.06em] ${
                  activeDecision === 'partner' ? 'text-[#EAE2F6]' : 'text-[#C2B6D6]'
                }`}
              >
                PARTNER
              </span>
            </div>

            {/* BUY (bottom-left) */}
            <div
              style={{
                left: 0,
                bottom: 0,
                width: `${diffCut}%`,
                height: `${ctrlCut}%`,
                backgroundColor:
                  activeDecision === 'buy'
                    ? 'rgba(46, 124, 120, 0.46)'
                    : 'rgba(38, 98, 95, 0.33)',
              }}
              className="absolute transition-[background-color] duration-150"
            >
              <span
                className={`absolute bottom-2.5 left-3 font-sans text-[12px] font-medium tracking-[0.06em] ${
                  activeDecision === 'buy' ? 'text-[#D6F1EE]' : 'text-[#A6CFCB]'
                }`}
              >
                BUY
              </span>
            </div>

            {/* BUILD (right full height) */}
            <div
              style={{
                right: 0,
                top: 0,
                width: `${100 - diffCut}%`,
                height: '100%',
                backgroundColor:
                  activeDecision === 'build'
                    ? 'rgba(179, 126, 40, 0.42)'
                    : 'rgba(148, 102, 32, 0.30)',
              }}
              className="absolute transition-[background-color] duration-150"
            >
              <span
                className={`absolute top-2.5 left-3 font-sans text-[12px] font-medium tracking-[0.06em] ${
                  activeDecision === 'build' ? 'text-[#F8E7C8]' : 'text-[#D6C3A0]'
                }`}
              >
                BUILD
              </span>
            </div>

            {/* Architectural faint sub-grid overlay (10 x 10 lines) */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((pos) => (
                <g key={pos}>
                  <line
                    x1={pos}
                    y1={0}
                    x2={pos}
                    y2={100}
                    stroke="rgba(226, 232, 240, 0.085)"
                    strokeWidth={0.25}
                  />
                  <line
                    x1={0}
                    y1={pos}
                    x2={100}
                    y2={pos}
                    stroke="rgba(226, 232, 240, 0.085)"
                    strokeWidth={0.25}
                  />
                </g>
              ))}
              {/* crisp region dividers */}
              <line
                x1={diffCut}
                y1={0}
                x2={diffCut}
                y2={100}
                stroke={adjustBoundaries ? 'rgba(244, 198, 90, 0.72)' : 'rgba(226, 232, 240, 0.22)'}
                strokeWidth={adjustBoundaries ? 0.5 : 0.35}
                strokeDasharray={adjustBoundaries ? '2 1.5' : undefined}
              />
              <line
                x1={0}
                y1={100 - ctrlCut}
                x2={diffCut}
                y2={100 - ctrlCut}
                stroke={adjustBoundaries ? 'rgba(244, 198, 90, 0.72)' : 'rgba(226, 232, 240, 0.22)'}
                strokeWidth={adjustBoundaries ? 0.5 : 0.35}
                strokeDasharray={adjustBoundaries ? '2 1.5' : undefined}
              />
            </svg>

            {/* Crosshair guides when dragging the main dot */}
            {dragMode === 'dot' && (
              <>
                <div
                  style={{ left: `${markerLeftPct}%` }}
                  className="pointer-events-none absolute inset-y-0 w-px bg-[#F4F0E6]/25"
                />
                <div
                  style={{ bottom: `${markerBottomPct}%` }}
                  className="pointer-events-none absolute inset-x-0 h-px bg-[#F4F0E6]/25"
                />
              </>
            )}
          </div>

          {/* Draggable threshold handles (only when toggled on) */}
          {adjustBoundaries && (
            <>
              <button
                type="button"
                data-threshold-handle="true"
                onPointerDown={(e) => handleThresholdPointerDown(e, 'diffLine')}
                style={{ left: `${diffCut}%` }}
                title={`Drag Build boundary (${diffCut}/100)`}
                aria-label={`Drag Build boundary line, currently ${diffCut} out of 100`}
                className="absolute top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-full border border-[#F4C65A] bg-[#161D24] px-1.5 py-1 font-mono text-[10px] text-[#F4C65A] shadow-md hover:bg-[#232D38] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
              >
                {diffCut}
              </button>
              <button
                type="button"
                data-threshold-handle="true"
                onPointerDown={(e) => handleThresholdPointerDown(e, 'ctrlLine')}
                style={{ left: `${diffCut / 2}%`, bottom: `${ctrlCut}%` }}
                title={`Drag Partner/Buy boundary (${ctrlCut}/100)`}
                aria-label={`Drag Partner versus Buy boundary line, currently ${ctrlCut} out of 100`}
                className="absolute z-20 -translate-x-1/2 translate-y-1/2 cursor-ns-resize rounded-full border border-[#F4C65A] bg-[#161D24] px-1.5 py-1 font-mono text-[10px] text-[#F4C65A] shadow-md hover:bg-[#232D38] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
              >
                {ctrlCut}
              </button>
            </>
          )}

          {/* Optional reference archetype pins */}
          {showReferences &&
            ARCHETYPE_SCENARIOS.map((scenario) => {
              const call = evaluateDecision(
                scenario.differentiation,
                scenario.control,
                thresholds,
              );
              return (
                <button
                  key={scenario.id}
                  type="button"
                  data-pin-button="true"
                  onClick={() => onLoadReference(scenario)}
                  onMouseEnter={() =>
                    setHoveredPin({
                      id: scenario.id,
                      name: scenario.name,
                      diff: scenario.differentiation,
                      ctrl: scenario.control,
                      decision: call,
                      source: 'Example',
                    })
                  }
                  onMouseLeave={() => setHoveredPin(null)}
                  onFocus={() =>
                    setHoveredPin({
                      id: scenario.id,
                      name: scenario.name,
                      diff: scenario.differentiation,
                      ctrl: scenario.control,
                      decision: call,
                      source: 'Example',
                    })
                  }
                  onBlur={() => setHoveredPin(null)}
                  style={{
                    left: `${scenario.differentiation}%`,
                    bottom: `${scenario.control}%`,
                  }}
                  aria-label={`Load example: ${scenario.name} (${VERDICT_META[call].shortLabel})`}
                  className="absolute z-10 h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-[1.5px] border-[#EEF2F5]/80 bg-[#12181E]/75 transition-transform duration-150 hover:scale-125 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
                />
              );
            })}

          {/* Saved user capability pins */}
          {savedCapabilities.map((entry) => {
            const call = evaluateDecision(entry.differentiation, entry.control, thresholds);
            return (
              <button
                key={entry.id}
                type="button"
                data-pin-button="true"
                onClick={() => onLoadSaved(entry)}
                onMouseEnter={() =>
                  setHoveredPin({
                    id: entry.id,
                    name: entry.name,
                    diff: entry.differentiation,
                    ctrl: entry.control,
                    decision: call,
                    source: entry.owner || 'Saved',
                  })
                }
                onMouseLeave={() => setHoveredPin(null)}
                onFocus={() =>
                  setHoveredPin({
                    id: entry.id,
                    name: entry.name,
                    diff: entry.differentiation,
                    ctrl: entry.control,
                    decision: call,
                    source: entry.owner || 'Saved',
                  })
                }
                onBlur={() => setHoveredPin(null)}
                style={{
                  left: `${entry.differentiation}%`,
                  bottom: `${entry.control}%`,
                  borderColor: VERDICT_META[call].accentColor,
                }}
                aria-label={`Load saved capability: ${entry.name} (${VERDICT_META[call].shortLabel})`}
                className="absolute z-10 h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-sm border-2 bg-[#161D24] transition-transform duration-150 hover:scale-125 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
              />
            );
          })}

          {/* Hover tooltip for reference & saved pins */}
          {hoveredPin && (
            <div
              role="tooltip"
              style={{
                left: `${Math.min(Math.max(hoveredPin.diff, 18), 82)}%`,
                bottom: `${Math.min(hoveredPin.ctrl + 6, 92)}%`,
              }}
              className="pointer-events-none absolute z-30 w-max max-w-[220px] -translate-x-1/2 rounded-md border border-[#34414E] bg-[#12181E]/95 px-2.5 py-1.5 shadow-lg"
            >
              <p className="text-[12px] font-semibold text-[#EEF2F5] leading-snug">
                {hoveredPin.name}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#A1B0BE] tabular-nums">
                {VERDICT_META[hoveredPin.decision].shortLabel} · {hoveredPin.diff}/{hoveredPin.ctrl} ·{' '}
                {hoveredPin.source}
              </p>
            </div>
          )}

          {/* Primary draggable ivory marker dot */}
          <div
            role="slider"
            tabIndex={0}
            aria-label={`${activeLabel} matrix position. Use arrow keys to move horizontally for differentiation and vertically for control need.`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={differentiation}
            aria-valuetext={`${VERDICT_META[activeDecision].title}. Differentiation ${differentiation} out of 100, control need ${control} out of 100`}
            onKeyDown={handleMarkerKeyDown}
            style={{
              left: `${markerLeftPct}%`,
              bottom: `${markerBottomPct}%`,
            }}
            className={`absolute z-20 flex h-7 w-7 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A] ${
              dragMode === 'dot' ? 'scale-110 cursor-grabbing' : 'cursor-grab hover:scale-105'
            }`}
          >
            <span
              className="block h-[22px] w-[22px] rounded-full border-[2.5px] border-[#12181E] bg-[#F5F1E8] shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
              style={{
                boxShadow:
                  dragMode === 'dot'
                    ? `0 0 0 6px ${VERDICT_META[activeDecision].accentColor}38, 0 2px 12px rgba(0,0,0,0.75)`
                    : '0 2px 10px rgba(0,0,0,0.65)',
              }}
            />
          </div>
        </div>

        {/* Matrix legend matching the screenshot */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#B7C4D1]">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 shrink-0 rounded-[2px] bg-[#E59F33]"
            />
            <span>Build — genuine differentiator</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 shrink-0 rounded-[2px] bg-[#3CA99E]"
            />
            <span>Buy — commodity, low control need</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 shrink-0 rounded-[2px] bg-[#9D80CC]"
            />
            <span>Partner/Configure — commodity, high control need</span>
          </div>
        </div>

        {/* Compact movable toggles toolbar directly below the legend */}
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#26303A] pt-4">
          <button
            type="button"
            role="switch"
            aria-checked={showReferences}
            onClick={onToggleReferences}
            className="inline-flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] text-[#B7C4D1] hover:bg-[#1E2730] hover:text-[#EEF2F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
          >
            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                showReferences ? 'bg-[#E8AA3A]' : 'bg-[#313C47]'
              }`}
            >
              <span
                className={`mt-0.5 inline-block h-4 w-4 rounded-full bg-[#12181E] transition-transform ${
                  showReferences ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            <span>Example pins</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={adjustBoundaries}
            onClick={onToggleBoundaries}
            className="inline-flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] text-[#B7C4D1] hover:bg-[#1E2730] hover:text-[#EEF2F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
          >
            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                adjustBoundaries ? 'bg-[#E8AA3A]' : 'bg-[#313C47]'
              }`}
            >
              <span
                className={`mt-0.5 inline-block h-4 w-4 rounded-full bg-[#12181E] transition-transform ${
                  adjustBoundaries ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Move className="h-3.5 w-3.5 text-[#8E9FB0]" />
              Adjust boundaries
            </span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="ml-auto inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] text-[#9EB0C0] hover:bg-[#1E2730] hover:text-[#EEF2F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {adjustBoundaries && (
          <p className="mt-2 font-mono text-[12px] text-[#C8B27E] tabular-nums">
            Boundary lines unlocked — drag {diffCut} (Build cutoff) or {ctrlCut} (Partner/Buy
            cutoff) directly on the grid.
          </p>
        )}
      </div>
    </div>
  );
}
