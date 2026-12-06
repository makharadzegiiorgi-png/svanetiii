import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { ResilientImage } from './ResilientImage';

interface PhotoLightboxProps {
  image: { src: string; alt: string; caption: string } | null;
  onClose: () => void;
}

export function PhotoLightbox({ image, onClose }: PhotoLightboxProps) {
  useEffect(() => {
    if (!image) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [image, onClose]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={image.caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#05080c]/88 backdrop-blur-2xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full rounded-2xl overflow-hidden bg-[#0e151f] border border-white/15 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="დახურვა"
              className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#090d12]/80 backdrop-blur-md border border-white/15 text-[#f4f1ea] hover:bg-[#d49b54] hover:text-[#090d12] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="max-h-[78vh] overflow-hidden bg-[#090d12]">
              <ResilientImage
                src={image.src}
                alt={image.alt}
                className="w-full h-full max-h-[78vh] object-contain"
              />
            </div>

            <div className="px-6 py-4 border-t border-white/10 bg-[#0c121b]">
              <p className="text-sm text-[#d7dfe7]">{image.caption}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
