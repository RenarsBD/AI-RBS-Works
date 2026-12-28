import { ArrowLeft } from 'lucide-react';

interface HeaderProps {
  onBack: () => void;
  onOpenSave: () => void;
  onOpenGuide: () => void;
  savedCount: number;
}

export function Header({ onBack, onOpenSave, onOpenGuide, savedCount }: HeaderProps) {
  return (
    <header className="water-text-shadow border-b border-white/20 bg-[#014C56]/25 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-4 sm:px-8">
        <div className="flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/45 bg-white/15 px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-white/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All apps
          </button>
          <a
            href="#explorer"
            className="font-display text-[20px] font-bold tracking-[-0.01em] text-white whitespace-nowrap shrink-0 no-underline hover:underline"
          >
            <span className="text-accent" aria-hidden="true">
              ◆
            </span>{' '}
            Build vs Buy Advisor
          </a>
        </div>

        <nav
          aria-label="Advisor navigation"
          className="hidden md:flex items-center gap-6 text-[14px] font-semibold text-white/90"
        >
          <a
            href="#explorer"
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Explorer
          </a>
          <a
            href="#diagnostic"
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Quick checks
          </a>
          <a
            href="#portfolio"
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Portfolio{savedCount > 0 ? ` (${savedCount})` : ''}
          </a>
          <button
            type="button"
            onClick={onOpenGuide}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Guide &amp; tips
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSave}
            className="rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink shadow-sm hover:bg-[#F0FFFD] active:scale-[0.98] transition-[background-color,transform] whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Save call
          </button>
        </div>
      </div>
    </header>
  );
}
