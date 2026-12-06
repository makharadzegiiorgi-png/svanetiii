import { motion } from 'motion/react';
import { PageId, SvanetiChapter } from '../data/svanetiContent';
import { TiltPhotoCard } from './TiltPhotoCard';
import { ElevationProfileStrip } from './ElevationProfileStrip';
import { PageFooterNav } from './PageFooterNav';

interface ChapterSectionProps {
  chapter: SvanetiChapter;
  onNavigate: (page: PageId) => void;
  onExpandImage: (src: string, alt: string, caption: string) => void;
}

export function ChapterSection({ chapter, onNavigate, onExpandImage }: ChapterSectionProps) {
  const isWide = chapter.layout === 'wide';
  const photoFirst = chapter.layout === 'left';

  return (
    <section className="relative pt-4 pb-16 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {isWide ? (
          <div className="space-y-8 sm:space-y-10">
            {/* Wide Frosted Glass Reading Panel */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl bg-[#0b1119]/62 backdrop-blur-2xl border border-white/14 p-6 sm:p-9 lg:p-10 shadow-2xl"
            >
              <div className="max-w-3xl">
                <p className="text-xs font-mono tracking-wider text-[#d49b54] mb-2">
                  {chapter.indexLabel} <span aria-hidden="true">·</span> {chapter.metaLine}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#f4f1ea] text-balance mb-3">
                  {chapter.title}
                </h1>
                <p className="text-sm sm:text-base lg:text-lg text-[#9caab8] font-medium mb-7">
                  {chapter.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 space-y-5 max-w-prose">
                  {chapter.paragraphs.map((paragraph, pIdx) => (
                    <motion.p
                      key={pIdx}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.08 * pIdx, ease: [0.16, 1, 0.3, 1] }}
                      className={`text-[15px] sm:text-base text-[#e2e8f0] leading-[1.86] ${
                        pIdx === 0
                          ? 'first-letter:text-5xl first-letter:font-display first-letter:font-semibold first-letter:text-[#d49b54] first-letter:float-left first-letter:mr-3.5 first-letter:mt-1 first-letter:leading-none'
                          : ''
                      }`}
                    >
                      {paragraph}
                    </motion.p>
                  ))}

                  {chapter.highlightQuote && (
                    <blockquote className="py-5 my-6 border-y border-white/14 font-display italic text-base sm:text-xl text-[#f4f1ea] leading-relaxed">
                      „{chapter.highlightQuote}“
                    </blockquote>
                  )}
                </div>

                {/* Hairline Metrics Column */}
                <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/12 pt-6 lg:pt-0 lg:pl-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-5">
                  {chapter.metrics.map((metric, mIdx) => (
                    <motion.div
                      key={metric.label}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.45, delay: 0.08 * mIdx, ease: [0.16, 1, 0.3, 1] }}
                      className="pb-4 lg:border-b border-white/10 last:border-b-0 last:pb-0"
                    >
                      <p className="text-xs text-[#9caab8] mb-1">{metric.label}</p>
                      <p className="font-mono text-lg sm:text-xl font-medium text-[#f4f1ea] tabular-nums">
                        {metric.value}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Wide 16:9 Tilt Photograph */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <TiltPhotoCard
                src={chapter.image}
                alt={chapter.imageAlt}
                caption={chapter.imageCaption}
                aspectClass="aspect-[16/10] sm:aspect-[16/9] max-h-[540px]"
                onExpand={onExpandImage}
              />
            </motion.div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Editorial Text Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className={`lg:col-span-7 ${photoFirst ? 'lg:order-2' : 'lg:order-1'}`}
            >
              <div className="rounded-2xl bg-[#0b1119]/62 backdrop-blur-2xl border border-white/14 p-6 sm:p-9 lg:p-10 shadow-2xl">
                <p className="text-xs font-mono tracking-wider text-[#d49b54] mb-2.5">
                  {chapter.indexLabel} <span aria-hidden="true">·</span> {chapter.metaLine}
                </p>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#f4f1ea] text-balance mb-2.5">
                  {chapter.title}
                </h1>
                <p className="text-sm sm:text-base text-[#9caab8] font-medium mb-7">
                  {chapter.subtitle}
                </p>

                <div className="space-y-5 max-w-prose">
                  {chapter.paragraphs.map((paragraph, pIdx) => (
                    <motion.p
                      key={pIdx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.08 * pIdx, ease: [0.16, 1, 0.3, 1] }}
                      className={`text-[15px] sm:text-base text-[#e2e8f0] leading-[1.86] ${
                        pIdx === 0
                          ? 'first-letter:text-5xl first-letter:font-display first-letter:font-semibold first-letter:text-[#d49b54] first-letter:float-left first-letter:mr-3.5 first-letter:mt-1 first-letter:leading-none'
                          : ''
                      }`}
                    >
                      {paragraph}
                    </motion.p>
                  ))}
                </div>

                {chapter.highlightQuote && (
                  <blockquote className="py-5 my-6 border-y border-white/14 font-display italic text-base sm:text-lg text-[#f4f1ea] leading-relaxed">
                    „{chapter.highlightQuote}“
                  </blockquote>
                )}

                {/* Quantitative Hairline Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 mt-7 border-t border-white/14">
                  {chapter.metrics.map((metric) => (
                    <div key={metric.label}>
                      <p className="text-xs text-[#9caab8] mb-1">{metric.label}</p>
                      <p className="font-mono text-lg font-medium text-[#f4f1ea] tabular-nums">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Inline 3D-Tilt Photo Column */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className={`lg:col-span-5 ${photoFirst ? 'lg:order-1' : 'lg:order-2'}`}
            >
              <TiltPhotoCard
                src={chapter.image}
                alt={chapter.imageAlt}
                caption={chapter.imageCaption}
                aspectClass="aspect-[4/3]"
                onExpand={onExpandImage}
              />
            </motion.div>
          </div>
        )}

        {/* Include Interactive Elevation Cross-Section on Relief & Climate Page */}
        {chapter.id === 'relief-climate' && (
          <div className="mt-10">
            <ElevationProfileStrip />
          </div>
        )}

        <PageFooterNav activePage={chapter.id} onNavigate={onNavigate} />
      </div>
    </section>
  );
}
