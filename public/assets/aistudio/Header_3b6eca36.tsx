interface HeaderProps {
  onOpenSave: () => void;
  onOpenGuide: () => void;
  savedCount: number;
}

export function Header({ onOpenSave, onOpenGuide, savedCount }: HeaderProps) {
  return (
    <header className="border-b border-[#26303A] bg-[#12181E]/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-8 px-6 py-4 sm:px-8">
        <a
          href="#explorer"
          className="font-serif text-[20px] font-semibold tracking-[-0.01em] text-[#EEF2F5] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C65A] rounded"
        >
          AI Decision Lens
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-[14px] font-medium text-[#A1B0BE]"
        >
          <a
            href="#explorer"
            className="hover:text-[#EEF2F5] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C65A] rounded"
          >
            Explorer
          </a>
          <a
            href="#diagnostic"
            className="hover:text-[#EEF2F5] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C65A] rounded"
          >
            Quick checks
          </a>
          <a
            href="#portfolio"
            className="hover:text-[#EEF2F5] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C65A] rounded tabular-nums"
          >
            Portfolio{savedCount > 0 ? ` (${savedCount})` : ''}
          </a>
          <button
            type="button"
            onClick={onOpenGuide}
            className="hover:text-[#EEF2F5] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4C65A] rounded"
          >
            Guide &amp; tips
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSave}
            className="rounded-md bg-[#E8AA3A] px-4 py-2 text-[13px] font-semibold text-[#12181E] hover:bg-[#F4C65A] active:scale-[0.98] transition-[background-color,transform] whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C65A]"
          >
            Save call
          </button>
        </div>
      </div>
    </header>
  );
}
