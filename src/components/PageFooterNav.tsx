import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ATLAS_PAGES, PageId } from '../data/svanetiContent';

interface PageFooterNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

export function PageFooterNav({ activePage, onNavigate }: PageFooterNavProps) {
  const currentIdx = ATLAS_PAGES.findIndex((p) => p.id === activePage);
  const prevPage = currentIdx > 0 ? ATLAS_PAGES[currentIdx - 1] : null;
  const nextPage = currentIdx >= 0 && currentIdx < ATLAS_PAGES.length - 1 ? ATLAS_PAGES[currentIdx + 1] : null;

  return (
    <div className="mt-10 sm:mt-12 pt-6 border-t border-white/12 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
      {prevPage ? (
        <button
          type="button"
          onClick={() => onNavigate(prevPage.id)}
          className="group flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-[#0c131d]/68 backdrop-blur-xl border border-white/12 hover:border-[#d49b54]/60 hover:bg-[#131d2b]/80 transition-all text-left cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#d49b54] shrink-0 transition-transform group-hover:-translate-x-1" />
          <div className="min-w-0">
            <p className="text-[11px] font-mono text-[#9caab8]">წინა გვერდი</p>
            <p className="text-sm font-semibold text-[#f4f1ea] truncate">{prevPage.shortLabel}</p>
          </div>
        </button>
      ) : (
        <div />
      )}

      {nextPage && (
        <button
          type="button"
          onClick={() => onNavigate(nextPage.id)}
          className="group flex items-center justify-between sm:justify-end gap-3 px-5 py-3.5 rounded-2xl bg-[#0c131d]/68 backdrop-blur-xl border border-white/12 hover:border-[#d49b54]/60 hover:bg-[#131d2b]/80 transition-all text-left sm:text-right cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-mono text-[#d49b54]">შემდეგი გვერდი</p>
            <p className="text-sm font-semibold text-[#f4f1ea] truncate">{nextPage.shortLabel}</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#d49b54] shrink-0 transition-transform group-hover:translate-x-1" />
        </button>
      )}
    </div>
  );
}
