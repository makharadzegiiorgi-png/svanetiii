import { motion } from 'motion/react';
import { ArrowRight, Box } from 'lucide-react';
import { HERO_MEDIA, PageId, SVANETI_CHAPTERS } from '../data/svanetiContent';
import { ResilientImage } from './ResilientImage';
import { TiltPhotoCard } from './TiltPhotoCard';
import { PageFooterNav } from './PageFooterNav';

interface HeroSectionProps {
  onNavigate: (page: PageId) => void;
  onExpandImage: (src: string, alt: string, caption: string) => void;
}

export function HeroSection({ onNavigate, onExpandImage }: HeroSectionProps) {
  return (
    <section className="relative pt-4 pb-16 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
        {/* Main Hero Split: Frosted Editorial Intro + 3D Tilt Lead Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between rounded-2xl bg-[#0b1119]/62 backdrop-blur-2xl border border-white/14 p-6 sm:p-9 lg:p-10 shadow-2xl relative overflow-hidden"
          >
            {/* Subtle Animated Topographic SVG behind hero card */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 400"
              className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
              preserveAspectRatio="xMidYMid slice"
            >
              <motion.path
                d="M-40,320 Q180,220 390,270 T840,210"
                fill="none"
                stroke="#d49b54"
                strokeWidth="1.2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.path
                d="M-40,360 Q210,260 430,305 T840,255"
                fill="none"
                stroke="#7bb3e0"
                strokeWidth="0.9"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>

            <div className="relative z-10">
              <p className="text-xs sm:text-sm font-mono tracking-wider text-[#d49b54] mb-4 tabular-nums">
                გეოგრაფიული ატლასი · 43°02′ ჩ.გ. · 42°43′ ა.გ. · მაქს. სიმაღლე 5,193 მ
              </p>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold text-[#f4f1ea] leading-[1.16] text-balance mb-5">
                სვანეთი — კავკასიონის მარადიული ციტადელი
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-[#dce3eb] leading-[1.82] max-w-2xl mb-8">
                საქართველოს ჩრდილო-დასავლეთით, ცენტრალური კავკასიონის მაღალმთიან სარტყელში გაშლილი
                ისტორიულ-გეოგრაფიული მხარე, სადაც ხუთიათასიანი მყინვარული მწვერვალები, ენგურისა
                და ცხენისწყლის ღრმა ხეობები და შუა საუკუნეების ქვის კოშკები ერთიან ბუნებრივ და
                კულტურულ ლანდშაფტს ქმნის.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onNavigate('introduction')}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#d49b54] text-[#090d12] font-semibold text-sm hover:bg-[#e1ac69] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>თავების დათვალიერება</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('terrain-3d')}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/18 text-[#f4f1ea] border border-white/16 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Box className="w-4 h-4 text-[#d49b54]" />
                <span>ინტერაქტიული 3D რელიეფი</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-center"
          >
            <TiltPhotoCard
              src={HERO_MEDIA.background}
              alt={HERO_MEDIA.alt}
              caption="მწვერვალი უშბა (4,710 მ) და სვანური კოშკები დილის ნისლში"
              aspectClass="aspect-[4/3] lg:aspect-[4/4]"
              onExpand={onExpandImage}
            />
          </motion.div>
        </div>

        {/* Full-Width 4-Column Geographic KPI Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl bg-[#0b1119]/62 backdrop-blur-2xl border border-white/14 p-5 sm:p-6 shadow-xl"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            <div>
              <p className="text-xs text-[#9caab8] mb-1">უმაღლესი წერტილი (შხარა)</p>
              <p className="font-mono text-xl sm:text-2xl font-medium text-[#f4f1ea] tabular-nums">
                5,193 მ
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9caab8] mb-1">მთავარი მდინარე (ენგური)</p>
              <p className="font-mono text-xl sm:text-2xl font-medium text-[#f4f1ea] tabular-nums">
                213 კმ
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9caab8] mb-1">უმაღლესი თემი (უშგული)</p>
              <p className="font-mono text-xl sm:text-2xl font-medium text-[#f4f1ea] tabular-nums">
                2,150 მ
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9caab8] mb-1">მხარის ფართობი</p>
              <p className="font-mono text-xl sm:text-2xl font-medium text-[#f4f1ea] tabular-nums">
                4,389 კმ²
              </p>
            </div>
          </div>
        </motion.div>

        {/* Interactive Multi-Page Chapter Directory */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-xs font-mono tracking-wider text-[#d49b54] mb-1">
                სარჩევი · 8 ინტერაქტიული გვერდი
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f4f1ea]">
                გეოგრაფიული თავები და 3D ატლასი
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {SVANETI_CHAPTERS.map((ch, idx) => (
              <motion.button
                key={ch.id}
                type="button"
                onClick={() => onNavigate(ch.id)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.04 * idx, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4 }}
                className="group text-left rounded-2xl overflow-hidden bg-[#0b1119]/62 backdrop-blur-2xl border border-white/12 hover:border-[#d49b54]/60 transition-colors flex flex-col cursor-pointer shadow-lg"
              >
                <div className="aspect-[16/10] w-full overflow-hidden relative bg-[#0f1722]">
                  <ResilientImage
                    src={ch.image}
                    alt={ch.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0b1119] via-transparent to-transparent"
                  />
                </div>
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-mono text-[#d49b54] mb-1">
                      0{idx + 1} · {ch.metrics[0]?.value}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#f4f1ea] mb-1.5 group-hover:text-[#d49b54] transition-colors">
                      {ch.title}
                    </h3>
                    <p className="text-xs text-[#9caab8] line-clamp-2 leading-relaxed">
                      {ch.subtitle}
                    </p>
                  </div>
                </div>
              </motion.button>
            ))}

            {/* 8th Directory Card: 3D Terrain Page */}
            <motion.button
              type="button"
              onClick={() => onNavigate('terrain-3d')}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4 }}
              className="group text-left rounded-2xl overflow-hidden bg-[#101c28]/72 backdrop-blur-2xl border border-[#d49b54]/35 hover:border-[#d49b54] transition-colors flex flex-col cursor-pointer shadow-lg"
            >
              <div className="aspect-[16/10] w-full overflow-hidden relative bg-[#0c141e]">
                <ResilientImage
                  src={HERO_MEDIA.glacierBackdrop}
                  alt="სვანეთის 3D ტოპოგრაფიული მოდელი"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#101c28] via-[#101c28]/20 to-transparent"
                />
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-mono text-[#7dd3e8] mb-1">WEBGL · 3D მოდელი</p>
                  <h3 className="font-display text-lg font-semibold text-[#f4f1ea] mb-1.5 group-hover:text-[#d49b54] transition-colors">
                    3D რელიეფის ატლასი
                  </h3>
                  <p className="text-xs text-[#b5c0cc] line-clamp-2 leading-relaxed">
                    შხარა, უშბა, ენგურის ხეობა და სვანური კოშკები ინტერაქტიულ 3D სივრცეში.
                  </p>
                </div>
              </div>
            </motion.button>
          </div>
        </div>

        <PageFooterNav activePage="home" onNavigate={onNavigate} />
      </div>
    </section>
  );
}
