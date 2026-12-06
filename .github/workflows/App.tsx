import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { TopBar } from './components/TopBar';
import { PageSwitcherRibbon } from './components/PageSwitcherRibbon';
import { HeroSection } from './components/HeroSection';
import { ChapterSection } from './components/ChapterSection';
import { SvanetiTerrain3D } from './components/SvanetiTerrain3D';
import { PhotoLightbox } from './components/PhotoLightbox';
import { ResilientImage } from './components/ResilientImage';
import { ATLAS_PAGES, PageId, SVANETI_CHAPTERS } from './data/svanetiContent';

function getInitialPageFromHash(): PageId {
  const hash = window.location.hash.replace('#', '') as PageId;
  if (ATLAS_PAGES.some((p) => p.id === hash)) {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPageFromHash);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    alt: string;
    caption: string;
  } | null>(null);

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', `#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPageFromHash());
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxImage) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const idx = ATLAS_PAGES.findIndex((p) => p.id === activePage);
      if (e.key === 'ArrowRight' && idx < ATLAS_PAGES.length - 1) {
        navigateTo(ATLAS_PAGES[idx + 1].id);
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        navigateTo(ATLAS_PAGES[idx - 1].id);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activePage, lightboxImage]);

  const currentMeta = ATLAS_PAGES.find((p) => p.id === activePage) ?? ATLAS_PAGES[0];
  const currentChapter = SVANETI_CHAPTERS.find((c) => c.id === activePage);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] flex flex-col bg-[#070b11] text-[#f2efe9] relative isolate">
        {/* Global Full-Viewport Page-Specific Heavily Blurred Background Photo Layer */}
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-20 overflow-hidden pointer-events-none bg-[#070b11]"
        >
          <AnimatePresence mode="sync">
            <motion.div
              key={currentMeta.bgImage}
              initial={{ opacity: 0, scale: 1.14 }}
              animate={{ opacity: 0.48, scale: 1.09 }}
              exit={{ opacity: 0, scale: 1.12 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <ResilientImage
                src={currentMeta.bgImage}
                alt=""
                className="w-full h-full object-cover blur-[38px] saturate-130"
              />
            </motion.div>
          </AnimatePresence>

          {/* Atmospheric Multi-Stop Contrast Scrim */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#070b11]/74 via-[#070b11]/52 to-[#070b11]/88" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,155,84,0.12),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(59,130,150,0.14),transparent_52%)]" />
        </div>

        <TopBar activePage={activePage} onNavigate={navigateTo} />

        <main className="flex-1 flex flex-col">
          <PageSwitcherRibbon activePage={activePage} onNavigate={navigateTo} />

          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1"
            >
              {activePage === 'home' && (
                <HeroSection
                  onNavigate={navigateTo}
                  onExpandImage={(src, alt, caption) => setLightboxImage({ src, alt, caption })}
                />
              )}

              {currentChapter && (
                <ChapterSection
                  chapter={currentChapter}
                  onNavigate={navigateTo}
                  onExpandImage={(src, alt, caption) => setLightboxImage({ src, alt, caption })}
                />
              )}

              {activePage === 'terrain-3d' && <SvanetiTerrain3D onNavigate={navigateTo} />}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="border-t border-white/10 bg-[#070a0f]/75 backdrop-blur-xl py-7 px-4 sm:px-8 mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-[#8a98a8]">
            <div>
              <span className="font-display text-base text-[#f4f1ea] mr-3">სვანეთი</span>
              <span>გეოგრაფიული პროექტი · კავკასიონის მაღალმთიანი მიმოხილვა</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="hover:text-[#d49b54] transition-colors whitespace-nowrap cursor-pointer"
              >
                მთავარი გვერდი
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => navigateTo('terrain-3d')}
                className="hover:text-[#d49b54] transition-colors whitespace-nowrap cursor-pointer"
              >
                3D რელიეფი
              </button>
            </div>
          </div>
        </footer>

        <PhotoLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
      </div>
    </MotionConfig>
  );
}
