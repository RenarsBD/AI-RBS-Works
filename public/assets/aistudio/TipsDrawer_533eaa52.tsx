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
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[400px] flex-col border-l border-[#2E3A46] bg-[#151C23] p-6 shadow-2xl overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] font-medium text-[#E8AA3A]">Reference guide</p>
            <h2
              id="tips-drawer-title"
              className="mt-1 font-serif text-[24px] font-semibold text-[#EEF2F5]"
            >
              Guide &amp; tips
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide and tips"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#95A6B6] hover:bg-[#232E39] hover:text-[#EEF2F5] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 rounded-md border border-[#29333D] bg-[#12181E] p-4">
          <p className="text-[13px] font-semibold text-[#EEF2F5]">The core rule</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#B2C0CD]">
            Every AI capability needs one leader-owned call: <strong className="text-[#3CA99E]">buy</strong> a
            commodity function, <strong className="text-[#E59F33]">build</strong> only where it is
            a genuine differentiator, and <strong className="text-[#9D80CC]">partner or configure</strong>{' '}
            when you need control without building the whole stack.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <h3 className="text-[13px] font-semibold text-[#EEF2F5]">Tips for using the lens</h3>
          <ul className="space-y-3">
            {GUIDE_TIPS.map((tip) => (
              <li
                key={tip.id}
                className="rounded-md border border-[#26303A] bg-[#182028] p-3.5"
              >
                <div className="flex items-start gap-2.5">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#E8AA3A]" />
                  <div>
                    <p className="text-[13px] font-semibold text-[#EEF2F5]">{tip.title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#9EB0C0]">{tip.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 space-y-2 border-t border-[#26303A] pt-5 text-[13px]">
          <h3 className="font-semibold text-[#EEF2F5]">Three outcomes at a glance</h3>
          <div className="space-y-2 pt-1 text-[#A8B7C5]">
            <p>
              <span className="font-medium text-[#E59F33]">Build:</span> Reserve engineering talent
              for proprietary differentiation and defensible data loops.
            </p>
            <p>
              <span className="font-medium text-[#3CA99E]">Buy:</span> Move fast with vetted SaaS
              tools when differentiation and control pressure are both low.
            </p>
            <p>
              <span className="font-medium text-[#9D80CC]">Partner / Configure:</span> Keep control
              of data, policy, and evaluation while leveraging a vendor platform.
            </p>
          </div>
        </div>

        <div className="mt-auto pt-6 flex flex-wrap items-center gap-3">
          {guidesHidden && (
            <button
              type="button"
              onClick={() => {
                onRestoreGuides();
                onClose();
              }}
              className="rounded-md bg-[#232D38] px-4 py-2 text-[13px] font-medium text-[#EEF2F5] hover:bg-[#2E3A48] transition-colors cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
            >
              Show inline guide &amp; tip again
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-md bg-[#E8AA3A] px-4 py-2 text-[13px] font-semibold text-[#12181E] hover:bg-[#F4C65A] transition-colors cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
