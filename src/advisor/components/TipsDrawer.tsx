import { useEffect } from 'react';
import { Lightbulb, X } from 'lucide-react';
import { GUIDE_TIPS } from '../data/framework';

interface TipsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRestoreGuides: () => void;
  guidesHidden: boolean;
}

export function TipsDrawer({
  isOpen,
  onClose,
  onRestoreGuides,
  guidesHidden,
}: TipsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tips-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#013840]/55 backdrop-blur-[3px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[410px] flex-col overflow-y-auto border-l border-[#A5DDD7] bg-[#F4FCFB] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold text-accent-deep">Reference guide</p>
            <h2
              id="tips-drawer-title"
              className="mt-1 font-display text-[24px] font-bold text-ink"
            >
              Guide &amp; tips
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide and tips"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-[#077A7F]/10 hover:text-ink transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-[#A5DDD7] bg-white p-4">
          <p className="text-[13px] font-semibold text-ink">The core rule</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
            Every AI capability needs one leader-owned call:{' '}
            <strong className="text-[#066B70]">buy</strong> a commodity function,{' '}
            <strong className="text-[#9E5A08]">build</strong> only where it is a genuine
            differentiator, and <strong className="text-[#4F468C]">partner or configure</strong>{' '}
            when you need control without building the whole stack.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <h3 className="text-[13px] font-semibold text-ink">Tips for using the lens</h3>
          <ul className="space-y-3">
            {GUIDE_TIPS.map((tip) => (
              <li
                key={tip.id}
                className="rounded-xl border border-[#A5DDD7]/80 bg-white/85 p-3.5"
              >
                <div className="flex items-start gap-2.5">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#077A7F]" />
                  <div>
                    <p className="text-[13px] font-semibold text-ink">{tip.title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">{tip.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 space-y-2 border-t border-[#06343C]/12 pt-5 text-[13px]">
          <h3 className="font-semibold text-ink">Three outcomes at a glance</h3>
          <div className="space-y-2 pt-1 text-ink-muted">
            <p>
              <span className="font-semibold text-[#9E5A08]">Build:</span> Reserve engineering
              talent for proprietary differentiation and defensible data loops.
            </p>
            <p>
              <span className="font-semibold text-[#066B70]">Buy:</span> Move fast with vetted SaaS
              tools when differentiation and control pressure are both low.
            </p>
            <p>
              <span className="font-semibold text-[#4F468C]">Partner / Configure:</span> Keep
              control of data, policy, and evaluation while leveraging a vendor platform.
            </p>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
          {guidesHidden && (
            <button
              type="button"
              onClick={() => {
                onRestoreGuides();
                onClose();
              }}
              className="rounded-lg border border-[#7CCFC8] bg-white px-4 py-2 text-[13px] font-semibold text-ink hover:bg-[#E8F8F6] transition-colors cursor-pointer min-h-[40px]"
            >
              Show inline guide &amp; tip again
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-lg bg-[#077A7F] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#08686E] transition-colors cursor-pointer min-h-[40px]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
