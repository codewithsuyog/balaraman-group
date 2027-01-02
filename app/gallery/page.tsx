'use client';
import React from 'react';
import { PageHeader, chipClass, pageMain } from '@/components/ui';
import { PhotoAlbum } from '@/components/PhotoAlbum';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, X, Maximize2, ChevronLeft, ChevronRight, BookOpen, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { gallery as photos } from '../data';
import { useDialogFocus } from '@/components/useDialogFocus';

const GalleryCard = ({ src, caption, index, onOpen }: { src: string, caption: string, index: number, onOpen: (index: number) => void }) => {
  const [failed, setFailed] = React.useState(false);

  return (
    <motion.div 
      initial={index < 3 ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (index % 6) * 0.05 }}
      whileHover={{ scale: 1.03 }}
      className="group relative aspect-[16/10] rounded-lg overflow-hidden border border-line bg-surface cursor-pointer"
      onClick={() => !failed && onOpen(index)}
      role="button"
      tabIndex={0}
      aria-label={`Open photo: ${caption}`}
      onKeyDown={(e) => { if (!failed && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen(index); } }}
    >
      <div className="w-full h-full relative p-2 bg-surface-alt/40">
        <Image 
          src={failed ? "/logo.webp" : src} 
          alt="" // the card's aria-label already names the photo
          fill
          sizes="(max-width: 1024px) 50vw, 33vw"
          className={`object-contain transition-transform duration-200  ${failed ? 'opacity-20' : ''}`}
          priority={index < 3}
          onError={() => setFailed(true)}
        />
      </div>
      
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-8">
        <p className="text-white text-sm">{caption}</p>
      </div>

      <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-colors duration-200 scale-50 group-hover:scale-100">
        <Maximize2 size={20} className="text-white" />
      </div>
    </motion.div>
  );
};

export default function GalleryPage() {
  const [view, setView] = React.useState<'album' | 'grid'>('album');
  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null);
  const lightboxRef = useDialogFocus<HTMLDivElement>(selectedIndex !== null);

  // Keyboard navigation for lightbox
  React.useEffect(() => {
    if (selectedIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') setSelectedIndex((prev) => prev !== null ? (prev + 1) % photos.length : null);
      if (e.key === 'ArrowLeft') setSelectedIndex((prev) => prev !== null ? (prev - 1 + photos.length) % photos.length : null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex]);


  return (
    <main id="main" className={pageMain}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <PageHeader
            title="Gallery"
            className="mb-0"
            intro="Milestones, celebrations and everyday life in Raman's Research Lab."
          />
          <div role="group" aria-label="Show the photos as" className="flex gap-2">
            <button type="button" aria-pressed={view === 'album'} onClick={() => setView('album')} className={`${chipClass(view === 'album')} gap-2 px-4 py-2.5 text-sm`}><BookOpen size={16} aria-hidden="true" />Album</button>
            <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')} className={`${chipClass(view === 'grid')} gap-2 px-4 py-2.5 text-sm`}><LayoutGrid size={16} aria-hidden="true" />Grid</button>
          </div>
        </div>

        {view === 'album' ? <PhotoAlbum photos={photos} onOpen={setSelectedIndex} /> : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {photos.map((p, i) => <GalleryCard key={p.src} src={p.src} caption={p.caption} index={i} onOpen={setSelectedIndex} />)}
          </div>
        )}
      </div>

      {/* LIGHTBOX WITH ARROW NAVIGATION */}
      <AnimatePresence mode="wait">
        {selectedIndex !== null && (
          <motion.div 
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Photo: ${photos[selectedIndex].caption}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-[100] bg-[#090c10]/98 flex items-center justify-center p-6 md:p-20"
          >
            <motion.div 
              key={selectedIndex}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative max-w-7xl w-full h-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img loading="lazy" decoding="async" 
                src={photos[selectedIndex].src}
                alt={photos[selectedIndex].caption} 
                className="max-w-full max-h-full object-contain rounded-lg"
              />

              {/* Close */}
              <button 
                aria-label="Close photo"
                onClick={() => setSelectedIndex(null)}
                className="absolute top-0 right-0 -translate-y-12 md:translate-y-0 md:translate-x-12 w-12 h-12 rounded-full bg-raised hover:bg-raised flex items-center justify-center transition-colors border border-line"
              >
                <X size={24} className="text-foreground" />
              </button>

              {/* Previous arrow */}
              <button
                aria-label="Previous photo"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length); }}
                className="absolute left-2 md:-left-16 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-raised hover:bg-raised border border-line flex items-center justify-center transition-colors"
              >
                <ChevronLeft size={24} className="text-foreground" />
              </button>

              {/* Next arrow */}
              <button
                aria-label="Next photo"
                onClick={(e) => { e.stopPropagation(); setSelectedIndex((selectedIndex + 1) % photos.length); }}
                className="absolute right-2 md:-right-16 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-raised hover:bg-raised border border-line flex items-center justify-center transition-colors"
              >
                <ChevronRight size={24} className="text-foreground" />
              </button>

              {/* Counter */}
              <div className="absolute bottom-2 md:-bottom-12 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-raised border border-line text-xs font-mono text-secondary">
                {selectedIndex + 1} / {photos.length}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
