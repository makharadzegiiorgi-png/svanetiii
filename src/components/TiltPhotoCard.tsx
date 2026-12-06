import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Maximize2 } from 'lucide-react';
import { ResilientImage } from './ResilientImage';

interface TiltPhotoCardProps {
  src: string;
  alt: string;
  caption: string;
  aspectClass?: string;
  onExpand: (src: string, alt: string, caption: string) => void;
}

export function TiltPhotoCard({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  onExpand,
}: TiltPhotoCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-7, 7]);
  const sheenX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const sheenY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <figure className="group" style={{ perspective: '1100px' }}>
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ scale: 1.015 }}
        transition={{ duration: 0.25 }}
        className={`relative w-full ${aspectClass} rounded-2xl overflow-hidden border border-white/15 bg-[#0e151f] shadow-2xl`}
      >
        <ResilientImage
          src={src}
          alt={alt}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Subtle bottom contrast scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#090d12]/70 via-transparent to-transparent pointer-events-none"
        />

        {/* Dynamic specular glare on pointer hover */}
        <motion.div
          aria-hidden="true"
          style={{
            opacity: hovered ? 0.28 : 0,
            background: 'radial-gradient(circle at center, rgba(255,255,255,0.45), transparent 65%)',
            left: sheenX,
            top: sheenY,
          }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full transition-opacity duration-300"
        />

        <button
          type="button"
          onClick={() => onExpand(src, alt, caption)}
          aria-label={`ფოტოს გადიდება: ${caption}`}
          className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090d12]/75 backdrop-blur-md border border-white/15 text-xs font-medium text-[#f4f1ea] hover:bg-[#d49b54] hover:text-[#090d12] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>გადიდება</span>
        </button>
      </motion.div>

      <figcaption className="mt-3 text-xs sm:text-sm text-[#9caab8] italic leading-relaxed">
        {caption}
      </figcaption>
    </figure>
  );
}
