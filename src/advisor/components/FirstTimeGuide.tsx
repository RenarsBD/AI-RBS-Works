import { X } from 'lucide-react';

interface FirstTimeGuideProps {
  onDismiss: () => void;
  onTryExample: () => void;
  onOpenFullGuide: () => void;
}

export function FirstTimeGuide({
  onDismiss,
  onTryExample,
  onOpenFullGuide,
}: FirstTimeGuideProps) {
  return (
    <section
      aria-label="First-time user guide"
      className="glass-panel rounded-[22px] p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-[12px] font-semibold tracking-[0.02em] text-accent-deep">
            First-time guide
          </p>
          <h2 className="mt-1 font-display text-[20px] font-bold text-ink [text-wrap:balance]">
            How to make one clear, leader-owned AI call
          </h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
            Buy a commodity function, build only where the capability is a genuine differentiator,
            and partner or configure when you need control without building the whole stack.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss first-time guide"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-[#077A7F]/10 hover:text-ink transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <ol className="mt-5 grid grid-cols-1 gap-4 border-t border-[#06343C]/12 pt-5 sm:grid-cols-3 sm:gap-6">
        <li className="space-y-1">
          <p className="font-mono text-[12px] font-semibold text-[#9E5A08] tabular-nums">01</p>
          <p className="text-[14px] font-semibold text-ink">Move the dials or dot</p>
          <p className="text-[13px] leading-relaxed text-ink-muted">
            Drag either slider—or pull the marker directly inside the matrix—to score
            differentiation and control need.
          </p>
        </li>
        <li className="space-y-1">
          <p className="font-mono text-[12px] font-semibold text-[#066B70] tabular-nums">02</p>
          <p className="text-[14px] font-semibold text-ink">Check borderline calls</p>
          <p className="text-[13px] leading-relaxed text-ink-muted">
            Use the quick-check toggles below or unlock boundary lines to test whether a slight
            shift flips the decision.
          </p>
        </li>
        <li className="space-y-1">
          <p className="font-mono text-[12px] font-semibold text-[#4F468C] tabular-nums">03</p>
          <p className="text-[14px] font-semibold text-ink">Assign one owner</p>
          <p className="text-[13px] leading-relaxed text-ink-muted">
            Click “Save call” to log the capability with an accountable leader in your local
            browser portfolio—nothing is sent out.
          </p>
        </li>
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#06343C]/12 pt-4">
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-lg bg-[#077A7F] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#08686E] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          Got it, hide guide
        </button>
        <button
          type="button"
          onClick={onTryExample}
          className="rounded-lg px-3 py-2 text-[13px] font-semibold text-accent-deep hover:bg-[#077A7F]/10 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          Load a borderline example
        </button>
        <button
          type="button"
          onClick={onOpenFullGuide}
          className="rounded-lg px-3 py-2 text-[13px] font-semibold text-ink-muted hover:bg-[#077A7F]/10 hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          View all tips
        </button>
      </div>
    </section>
  );
}
