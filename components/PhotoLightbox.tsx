'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDialogFocus } from '@/components/useDialogFocus';

// One photo large over the page, with arrows. index null = closed.
export function PhotoLightbox({ photos, index, onChange }: { photos: { src: string; caption: string }[]; index: number | null; onChange: (index: number | null) => void }) {
  const lightboxRef = useDialogFocus<HTMLDivElement>(index !== null);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (index === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChange(null);
      if (e.key === 'ArrowRight') onChange((index + 1) % photos.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [index, onChange, photos.length]);

  return (
    <AnimatePresence mode="wait">
      {index !== null && (
        <motion.div 
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Photo: ${photos[index].caption}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onChange(null)}
          className="fixed inset-0 z-[100] bg-[#090c10]/98 flex items-center justify-center p-6 md:p-20"
        >
          <motion.div 
            key={index}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative max-w-7xl w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img loading="lazy" decoding="async" 
              src={photos[index].src}
              alt={photos[index].caption} 
              className="max-w-full max-h-full object-contain rounded-lg"
            />

            {/* Close */}
            <button 
              aria-label="Close photo"
              onClick={() => onChange(null)}
              className="absolute top-0 right-0 -translate-y-12 md:translate-y-0 md:translate-x-12 w-12 h-12 rounded-full bg-raised hover:bg-raised flex items-center justify-center transition-colors border border-line"
            >
              <X size={24} className="text-foreground" />
            </button>

            {/* Previous arrow */}
            <button
              aria-label="Previous photo"
              onClick={(e) => { e.stopPropagation(); onChange((index - 1 + photos.length) % photos.length); }}
              className="absolute left-2 md:-left-16 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-raised hover:bg-raised border border-line flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={24} className="text-foreground" />
            </button>

            {/* Next arrow */}
            <button
              aria-label="Next photo"
              onClick={(e) => { e.stopPropagation(); onChange((index + 1) % photos.length); }}
              className="absolute right-2 md:-right-16 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-raised hover:bg-raised border border-line flex items-center justify-center transition-colors"
            >
              <ChevronRight size={24} className="text-foreground" />
            </button>

            {/* Counter */}
            <div className="absolute bottom-2 md:-bottom-12 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-raised border border-line text-xs font-mono text-secondary">
              {index + 1} / {photos.length}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
