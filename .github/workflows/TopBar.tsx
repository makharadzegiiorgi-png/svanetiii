import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { ATLAS_PAGES, PageId } from '../data/svanetiContent';

interface TopBarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const DESKTOP_NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'მთავარი' },
  { id: 'introduction', label: 'შესავალი' },
  { id: 'location', label: 'მდებარეობა' },
  { id: 'rivers', label: 'მდინარეები' },
  { id: 'conclusion', label: 'დასკვნა' },
];

export function TopBar({ activePage, onNavigate }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (page: PageId) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-[#080c12]/72 backdrop-blur-2xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#f4f1ea] whitespace-nowrap shrink-0 hover:text-[#d49b54] transition-colors cursor-pointer"
        >
          სვანეთი
        </button>

        {/* Zone 2: Concise single-line page links (Desktop) */}
        <nav
          aria-label="მთავარი ნავიგაცია"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#b5c0cc]"
        >
          {DESKTOP_NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#f4f1ea]' : 'hover:text-[#f4f1ea]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="topNavUnderline"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#d49b54]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (+ responsive mobile menu toggle on <lg) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('terrain-3d')}
            className={`px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'terrain-3d'
                ? 'bg-[#f4f1ea] text-[#090d12]'
                : 'bg-[#d49b54] text-[#090d12] hover:bg-[#e1ac69]'
            }`}
          >
            3D რელიეფი
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'მენიუს დახურვა' : 'გვერდების მენიუ'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/8 border border-white/12 text-[#f4f1ea] hover:bg-white/14 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden border-t border-white/10 bg-[#080c12]/92 backdrop-blur-2xl px-4 py-3"
          >
            <nav aria-label="მობილური ნავიგაცია" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ATLAS_PAGES.map((p) => {
                const active = activePage === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelect(p.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer truncate ${
                      active
                        ? 'bg-[#d49b54] text-[#090d12]'
                        : 'bg-white/6 text-[#d7dfe7] hover:bg-white/12'
                    }`}
                  >
                    {p.shortLabel}
                  </button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
