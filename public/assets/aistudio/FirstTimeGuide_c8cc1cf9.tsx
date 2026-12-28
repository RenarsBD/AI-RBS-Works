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
      className="mb-8 rounded-lg border border-[#2C3742] bg-[#161D24]/95 p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-[12px] font-medium tracking-[0.02em] text-[#E8AA3A]">
            First-time guide
          </p>
          <h2 className="mt-1 font-serif text-[20px] font-semibold text-[#EEF2F5] headline-balance">
            How to make one clear, leader-owned AI call
          </h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#A1B0BE]">
            Buy a commodity function, build only where the capability is a genuine differentiator,
            and partner or configure when you need control without building the whole stack.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss first-time guide"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#94A5B5] hover:bg-[#222B35] hover:text-[#EEF2F5] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <ol className="mt-5 grid grid-cols-1 gap-4 border-t border-[#26303A] pt-5 sm:grid-cols-3 sm:gap-6">
        <li className="space-y-1">
          <p className="font-mono text-[12px] text-[#E8AA3A] tabular-nums">01</p>
          <p className="text-[14px] font-semibold text-[#EEF2F5]">Move the dials or dot</p>
          <p className="text-[13px] leading-relaxed text-[#95A6B6]">
            Drag either amber slider—or pull the ivory marker directly inside the matrix—to score
            differentiation and control need.
          </p>
        </li>
        <li className="space-y-1">
          <p className="font-mono text-[12px] text-[#3CA99E] tabular-nums">02</p>
          <p className="text-[14px] font-semibold text-[#EEF2F5]">Check borderline calls</p>
          <p className="text-[13px] leading-relaxed text-[#95A6B6]">
            Use the quick-check toggles below or unlock boundary lines to test whether a slight
            shift flips the decision.
          </p>
        </li>
        <li className="space-y-1">
          <p className="font-mono text-[12px] text-[#9D80CC] tabular-nums">03</p>
          <p className="text-[14px] font-semibold text-[#EEF2F5]">Assign one owner</p>
          <p className="text-[13px] leading-relaxed text-[#95A6B6]">
            Click “Save call” to log the capability with an accountable leader in your local
            browser portfolio—nothing is sent out.
          </p>
        </li>
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#26303A] pt-4">
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md bg-[#232D38] px-4 py-2 text-[13px] font-medium text-[#EEF2F5] hover:bg-[#2C3846] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
        >
          Got it, hide guide
        </button>
        <button
          type="button"
          onClick={onTryExample}
          className="rounded-md px-3 py-2 text-[13px] font-medium text-[#E8AA3A] hover:text-[#F4C65A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
        >
          Load a borderline example
        </button>
        <button
          type="button"
          onClick={onOpenFullGuide}
          className="rounded-md px-3 py-2 text-[13px] font-medium text-[#A1B0BE] hover:text-[#EEF2F5] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
        >
          View all tips
        </button>
      </div>
    </section>
  );
}
