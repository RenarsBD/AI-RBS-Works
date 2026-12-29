import { ReactNode, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowUpRight } from 'lucide-react';
import { DecisionExample, RungDefinition } from '@/src/lib/delegation';
import { RungIcon } from './RungIcon';

interface RungTooltipProps {
  rung: RungDefinition;
  children: ReactNode;
  placement?: 'top' | 'bottom' | 'right' | 'left';
  sampleDecision?: DecisionExample;
  onSelectDecision?: (decision: DecisionExample) => void;
  className?: string;
}

export function RungTooltip({
  rung,
  children,
  placement = 'top',
  sampleDecision,
  onSelectDecision,
  className = '',
}: RungTooltipProps) {
  const tooltipId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; actualPlacement: string }>({
    top: 0,
    left: 0,
    actualPlacement: placement,
  });

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    if (isPinned) return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 120);
  }, [clearCloseTimer, isPinned]);

  const openTooltip = useCallback(() => {
    clearCloseTimer();
    setIsOpen(true);
  }, [clearCloseTimer]);

  const computePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const popoverEl = popoverRef.current;
    if (!triggerEl || !popoverEl) return;

    const triggerRect = triggerEl.getBoundingClientRect();
    const popRect = popoverEl.getBoundingClientRect();
    const margin = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let chosen = placement;
    if (placement === 'top' && triggerRect.top - popRect.height - margin < 8) {
      chosen = 'bottom';
    } else if (placement === 'bottom' && triggerRect.bottom + popRect.height + margin > vh - 8) {
      chosen = 'top';
    } else if (placement === 'right' && triggerRect.right + popRect.width + margin > vw - 8) {
      chosen = vw > 640 ? 'left' : 'bottom';
    } else if (placement === 'left' && triggerRect.left - popRect.width - margin < 8) {
      chosen = vw > 640 ? 'right' : 'bottom';
    }

    let top = 0;
    let left = 0;

    if (chosen === 'top') {
      top = triggerRect.top - popRect.height - margin;
      left = triggerRect.left + triggerRect.width / 2 - popRect.width / 2;
    } else if (chosen === 'bottom') {
      top = triggerRect.bottom + margin;
      left = triggerRect.left + triggerRect.width / 2 - popRect.width / 2;
    } else if (chosen === 'right') {
      top = triggerRect.top + triggerRect.height / 2 - popRect.height / 2;
      left = triggerRect.right + margin;
    } else {
      top = triggerRect.top + triggerRect.height / 2 - popRect.height / 2;
      left = triggerRect.left - popRect.width - margin;
    }

    left = Math.max(12, Math.min(vw - popRect.width - 12, left));
    top = Math.max(12, Math.min(vh - popRect.height - 12, top));

    setCoords({ top, left, actualPlacement: chosen });
  }, [placement]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    computePosition();
    const handleScrollOrResize = () => computePosition();
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, computePosition]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPinned(false);
        setIsOpen(false);
      }
    };
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        isPinned &&
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        popoverRef.current &&
        !popoverRef.current.contains(target)
      ) {
        setIsPinned(false);
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen, isPinned]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  const handleClick = () => {
    clearCloseTimer();
    if (isPinned) {
      setIsPinned(false);
      setIsOpen(false);
    } else {
      setIsPinned(true);
      setIsOpen(true);
    }
  };

  return (
    <>
      <div
        ref={triggerRef}
        className={`inline-flex ${className}`}
        onMouseEnter={openTooltip}
        onMouseLeave={scheduleClose}
        onFocus={openTooltip}
        onBlur={(e) => {
          if (popoverRef.current && popoverRef.current.contains(e.relatedTarget as Node)) {
            return;
          }
          scheduleClose();
        }}
        onClick={handleClick}
        aria-describedby={isOpen ? tooltipId : undefined}
        aria-expanded={isOpen}
      >
        {children}
      </div>

      {isOpen &&
        createPortal(
          <div
            ref={popoverRef}
            id={tooltipId}
            role="tooltip"
            style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
            onMouseEnter={openTooltip}
            onMouseLeave={scheduleClose}
            className="fixed z-50 w-[min(340px,calc(100vw-24px))] rounded-xl border border-[#2C3E44] bg-[#0F171A] text-[#EFF4F5] shadow-2xl shadow-black/70 overflow-hidden transition-opacity duration-150"
          >
            {/* Header bar in the exact rung color */}
            <div
              className="flex items-center justify-between gap-3 px-4 py-3"
              style={{ backgroundColor: rung.bgHex, color: rung.textHex }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <RungIcon rungId={rung.id} className="w-4 h-4 shrink-0" />
                <span className="font-display font-bold text-sm tracking-tight truncate">
                  {rung.label}
                </span>
                <span
                  className="text-xs font-mono tabular-nums opacity-80 shrink-0"
                  style={{ color: rung.textHex }}
                >
                  Rung {rung.order}/4
                </span>
              </div>
              {isPinned && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPinned(false);
                    setIsOpen(false);
                  }}
                  aria-label="Close tooltip"
                  className="p-1 rounded-md opacity-80 hover:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Body content */}
            <div className="p-4 space-y-3 text-[13px] leading-relaxed">
              <p className="text-[#EFF4F5] font-medium">{rung.description}</p>

              <div className="grid grid-cols-1 gap-2.5 pt-2.5 border-t border-[#202E33]">
                <div>
                  <span className="block text-xs text-[#82979C] mb-0.5">Human accountability</span>
                  <p className="text-[#C1CFD2]">{rung.humanRole}</p>
                </div>
                <div>
                  <span className="block text-xs text-[#82979C] mb-0.5">AI boundary</span>
                  <p className="text-[#C1CFD2]">{rung.aiRole}</p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#202E33]">
                <span className="block text-xs text-[#82979C] mb-1.5">Key safeguards</span>
                <ul className="space-y-1 text-[#C1CFD2]">
                  {rung.safeguards.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#1FCAC2] mt-1.5 h-1 w-1 rounded-full shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2.5 border-t border-[#202E33]">
                <span className="block text-xs text-[#82979C] mb-0.5">Failure mode prevented</span>
                <p className="text-[#C1CFD2]">{rung.failurePrevented}</p>
              </div>

              {sampleDecision && onSelectDecision && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDecision(sampleDecision);
                    setIsPinned(false);
                    setIsOpen(false);
                  }}
                  className="mt-1 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#162125] hover:bg-[#1C2A2F] border border-[#26363C] text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FCAC2]"
                >
                  <div className="min-w-0">
                    <span className="block text-xs text-[#82979C]">Try example on levers</span>
                    <span className="block text-xs font-medium text-[#EFF4F5] truncate">
                      {sampleDecision.title}
                    </span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#1FCAC2] shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
