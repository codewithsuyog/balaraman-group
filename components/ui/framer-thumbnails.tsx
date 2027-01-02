'use client';

import { animate, motion, useMotionValue } from 'framer-motion';
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import { gallery } from '@/app/data';

// Newest first; numbered from the oldest photo, so a photo keeps its number when new ones are added
const galleryItems = gallery.map((g, i) => ({ id: gallery.length - i, url: g.src, title: g.caption }));

// Read after hydration: the server cannot know the setting, and framer's useReducedMotion made the two renders differ
const REDUCE = '(prefers-reduced-motion: reduce)';
const watchReduce = (onChange: () => void) => {
  const query = window.matchMedia(REDUCE);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

const FULL_WIDTH_PX = 120;
const COLLAPSED_WIDTH_PX = 35;
const GAP_PX = 2;
const MARGIN_PX = 2;

function FramerCarouselThumbnails() {
  const [index, setIndex] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});
  // Autoplay stops while hovered or focused, when the visitor pauses it, or when they prefer reduced motion (WCAG 2.2.2).
  const [hovered, setHovered] = useState(false);
  const [userChoice, setUserChoice] = useState<boolean | null>(null); // null until Play or Pause is pressed
  const reduceMotion = useSyncExternalStore(watchReduce, () => window.matchMedia(REDUCE).matches, () => false);
  const playing = userChoice ?? !reduceMotion;
  const containerRef = useRef<HTMLDivElement | null>(null);

  const x = useMotionValue(0);

  useEffect(() => {
    if (!isDragging && containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth || 1;
      const targetX = -index * containerWidth;

      animate(x, targetX, {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      });
    }
  }, [index, x, isDragging]);

  const handleImgError = (id: number) => {
    setImgErrors((prev) => ({ ...prev, [id]: true }));
  };

  // Autoplay functionality
  useEffect(() => {
    if (isDragging || hovered || !playing) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % galleryItems.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isDragging, hovered, playing]);

  return (
    <div
      className='w-full mx-auto'
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false); }}
    >
      <div className='flex flex-col gap-3'>
        {/* Main Carousel */}
        <div className='relative overflow-hidden rounded-lg border border-line ' ref={containerRef}>
          <motion.div
            className='flex'
            drag='x'
            dragElastic={0.2}
            dragMomentum={false}
            onDragStart={() => setIsDragging(true)}
            onDragEnd={(e, info) => {
              setIsDragging(false);
              const containerWidth = containerRef.current?.offsetWidth || 1;
              const offset = info.offset.x;
              const velocity = info.velocity.x;

              let newIndex = index;

              if (Math.abs(velocity) > 500) {
                newIndex = velocity > 0 ? index - 1 : index + 1;
              } else if (Math.abs(offset) > containerWidth * 0.3) {
                newIndex = offset > 0 ? index - 1 : index + 1;
              }

              newIndex = Math.max(0, Math.min(galleryItems.length - 1, newIndex));
              setIndex(newIndex);
            }}
            style={{ x }}
          >
            {galleryItems.map((item) => (
              <div key={item.id} className='shrink-0 w-full h-[350px] md:h-[500px] bg-surface relative overflow-hidden'>
                {/* Cinematic blurred background to fill space */}
                <img
                  loading="lazy"
                  decoding="async"
                  src={imgErrors[item.id] ? '/logo.webp' : item.url} 
                  className='absolute inset-0 w-full h-full object-cover  opacity-40 scale-110'
                  alt="" 
                />
                {/* Main uncropped image */}
                <img
                  loading="lazy"
                  decoding="async"
                  src={imgErrors[item.id] ? '/logo.webp' : item.url}
                  alt={item.title}
                  className={`relative z-10 w-full h-full object-contain select-none pointer-events-none  ${
                    imgErrors[item.id] ? 'opacity-20 p-12' : ''
                  }`}
                  draggable={false}
                  onError={() => handleImgError(item.id)}
                />
              </div>
            ))}
          </motion.div>

          {/* Image caption overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-6 pointer-events-none z-10">
            <p className="text-xs font-mono text-accent mb-1">
              Moment #{galleryItems[index]?.id}
            </p>
            <p className="text-white text-lg font-medium tracking-tight">
              {galleryItems[index]?.title}
            </p>
          </div>

          {/* Previous Button */}
          <motion.button
            disabled={index === 0}
            aria-label='Previous photo'
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className={`absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center  transition-colors z-20  border
              ${
                index === 0
                  ? 'opacity-30 cursor-not-allowed bg-raised border-line'
                  : 'bg-raised border-line hover:border-[var(--accent)] opacity-70 hover:opacity-100'
              }`}
          >
            <ChevronLeft size={20} className="text-white" />
          </motion.button>

          {/* Next Button */}
          <motion.button
            disabled={index === galleryItems.length - 1}
            aria-label='Next photo'
            onClick={() => setIndex((i) => Math.min(galleryItems.length - 1, i + 1))}
            className={`absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center  transition-colors z-20  border
              ${
                index === galleryItems.length - 1
                  ? 'opacity-30 cursor-not-allowed bg-raised border-line'
                  : 'bg-raised border-line hover:border-[var(--accent)] opacity-70 hover:opacity-100'
              }`}
          >
            <ChevronRight size={20} className="text-white" />
          </motion.button>
        </div>

        <button
          type='button'
          onClick={() => setUserChoice(!playing)}
          aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
          className='self-end inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-secondary hover:text-foreground border border-line transition-colors'
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? 'Pause' : 'Play'}
        </button>

        {/* Thumbnails */}
        <Thumbnails index={index} setIndex={setIndex} imgErrors={imgErrors} onImgError={handleImgError} />
      </div>
    </div>
  );
}

function Thumbnails({
  index,
  setIndex,
  imgErrors,
  onImgError,
}: {
  index: number;
  setIndex: (index: number) => void;
  imgErrors: Record<number, boolean>;
  onImgError: (id: number) => void;
}) {
  const thumbnailsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (thumbnailsRef.current) {
      let scrollPosition = 0;
      for (let i = 0; i < index; i++) {
        scrollPosition += COLLAPSED_WIDTH_PX + GAP_PX;
      }

      scrollPosition += MARGIN_PX;

      const containerWidth = thumbnailsRef.current.offsetWidth;
      const centerOffset = containerWidth / 2 - FULL_WIDTH_PX / 2;
      scrollPosition -= centerOffset;

      thumbnailsRef.current.scrollTo({
        left: scrollPosition,
        behavior: 'smooth',
      });
    }
  }, [index]);

  return (
    <div
      ref={thumbnailsRef}
      className='overflow-x-auto'
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
      <div className='flex gap-1 h-20 pb-2' style={{ width: 'fit-content' }}>
        {galleryItems.map((item, i) => (
          <motion.button
            key={item.id}
            onClick={() => setIndex(i)}
            initial={false}
            animate={i === index ? 'active' : 'inactive'}
            variants={{
              active: {
                width: FULL_WIDTH_PX,
                marginLeft: MARGIN_PX,
                marginRight: MARGIN_PX,
              },
              inactive: {
                width: COLLAPSED_WIDTH_PX,
                marginLeft: 0,
                marginRight: 0,
              },
            }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className={`relative shrink-0 h-full overflow-hidden rounded-lg border transition-colors ${
              i === index
                ? 'border-line'
                : 'border-transparent hover:border-line'
            }`}
          >
            {/* next/image serves a small resized copy instead of the full-size photo */}
            <Image
              fill
              sizes='120px'
              src={imgErrors[item.id] ? '/logo.webp' : item.url}
              alt={item.title}
              className={`object-cover pointer-events-none select-none ${
                imgErrors[item.id] ? 'object-contain opacity-20 p-2' : ''
              }`}
              onError={() => onImgError(item.id)}
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export default FramerCarouselThumbnails;
