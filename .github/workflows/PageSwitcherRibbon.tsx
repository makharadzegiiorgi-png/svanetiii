import { motion } from 'motion/react';
import { ATLAS_PAGES, PageId } from '../data/svanetiContent';

interface PageSwitcherRibbonProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

export function PageSwitcherRibbon({ activePage, onNavigate }: PageSwitcherRibbonProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-20 sm:pt-22 pb-2">
      <div
        role="tablist"
        aria-label="გვერდების გადამრთველი"
        className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#0b1119]/65 backdrop-blur-2xl border border-white/12 overflow-x-auto no-scrollbar shadow-lg"
      >
        {ATLAS_PAGES.map((page) => {
          const isActive = page.id === activePage;
          return (
            <button
              key={page.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onNavigate(page.id)}
              className={`relative px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-[#090d12]' : 'text-[#b8c4d0] hover:text-[#f4f1ea]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activePageTab"
                  transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[#d49b54] -z-10"
                />
              )}
              <span className="relative z-10">{page.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
