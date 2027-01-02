'use client';
import React from 'react';
import { PageHeader, chipClass, pageMain } from '@/components/ui';
import { PhotoAlbum } from '@/components/PhotoAlbum';
import { PhotoLightbox } from '@/components/PhotoLightbox';
import { motion } from 'framer-motion';
import { Maximize2, BookOpen, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { gallery as photos } from '../data';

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

      <PhotoLightbox photos={photos} index={selectedIndex} onChange={setSelectedIndex} />
    </main>
  );
}
