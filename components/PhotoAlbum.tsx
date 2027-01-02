'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from 'react';
import Image from 'next/image';
import { animate } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './PhotoAlbum.module.css';

// The gallery as a bound album: two pages side by side, one on phones. Pages turn with the buttons, the arrow keys,
// a swipe or the small photos below. A turning page is cut into strips, so it bends like paper.
type Photo = { src: string; caption: string; ratio: number };
type Page = { kind: 'cover' } | { kind: 'plate' } | { kind: 'blank' } | { kind: 'photo'; index: number };

const STRIPS = 8;

const media = (query: string) => ({
  watch: (onChange: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  },
  read: () => window.matchMedia(query).matches,
});
const WIDE = media('(min-width: 768px)'), CALM = media('(prefers-reduced-motion: reduce)');
const useMedia = (m: typeof WIDE) => useSyncExternalStore(m.watch, m.read, () => false);

export function PhotoAlbum({ photos, onOpen }: { photos: Photo[]; onOpen: (index: number) => void }) {
  const wide = useMedia(WIDE), calm = useMedia(CALM);
  const pages: Page[] = [{ kind: 'cover' }, { kind: 'plate' }, ...photos.map((_, index): Page => ({ kind: 'photo', index }))];
  if (pages.length % 2) pages.push({ kind: 'blank' });
  // What lies open at step i: [left page, right page]. Step 0 is the closed album. Phones go from the cover to the first photo.
  const open = (i: number): [Page | undefined, Page | undefined] => (wide ? [pages[2 * i - 1], pages[2 * i] ?? { kind: 'blank' }] : [undefined, pages[i && i + 1]]);
  const last = wide ? Math.floor(pages.length / 2) : photos.length;
  const stepOf = (index: number) => (wide ? Math.ceil((index + 2) / 2) : index + 1);

  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState<{ from: number; to: number } | null>(null);
  const [layout, setLayout] = useState(wide);
  if (layout !== wide) { // window resized across the limit: stay at the same photos
    setLayout(wide);
    setTurn(null);
    setAt(wide ? Math.ceil((at + 1) / 2) * (at ? 1 : 0) : at && Math.max(1, at * 2 - 2));
  }

  const book = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const progress = useRef(0); // 0 page lies on the right, 1 on the left
  const running = useRef<{ stop(): void } | null>(null);
  const drag = useRef<{ x: number; active: boolean } | null>(null);
  const moved = useRef(false); // a swipe also ends in a click on the photo, which must not open it

  const pose = useCallback((p: number) => {
    progress.current = p;
    const style = book.current?.style;
    style?.setProperty('--turn', `${-180 * p}deg`);
    style?.setProperty('--bend', `${-Math.sin(2 * Math.PI * p) * 7}deg`);
    style?.setProperty('--shade', String(Math.sin(Math.PI * p)));
  }, []);

  const settle = useCallback((step: { from: number; to: number }, done: boolean) => {
    const end = (done ? step.to : step.from) > Math.min(step.from, step.to) ? 1 : 0;
    running.current = animate(progress.current, end, {
      duration: 0.25 + 0.65 * Math.abs(end - progress.current), ease: [0.45, 0.05, 0.3, 1],
      onUpdate: pose,
      onComplete: () => { running.current = null; setAt(done ? step.to : step.from); setTurn(null); },
    });
  }, [pose]);

  const go = (to: number) => {
    const from = turn ? turn.to : at;
    running.current?.stop();
    running.current = null;
    if (to < 0 || to > last || to === from) { setAt(from); setTurn(null); return; }
    setAt(from);
    if (calm) { setAt(to); setTurn(null); return; }
    const step = { from, to };
    pose(to > from ? 0 : 1);
    setTurn(step);
    settle(step, true);
  };

  const latest = useRef(go);
  useLayoutEffect(() => { latest.current = go; });
  const now = turn ? turn.to : at;
  const nowRef = useRef(now);
  useLayoutEffect(() => { nowRef.current = now; });

  // Photos load when the album comes near the screen. It opens by itself once, when most of it can be seen.
  const [near, setNear] = useState(false);
  const visible = useRef(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const coming = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); coming.disconnect(); } }, { rootMargin: '600px' });
    const seen = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      if (e.isIntersecting) timer ??= setTimeout(() => { if (nowRef.current === 0 && !drag.current) latest.current(1); }, 1000);
    }, { threshold: 0.6 });
    if (book.current) { coming.observe(book.current); seen.observe(book.current); }
    return () => { clearTimeout(timer); coming.disconnect(); seen.disconnect(); running.current?.stop(); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!visible.current || document.querySelector('[role="dialog"]') || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') latest.current(nowRef.current + 1);
      if (e.key === 'ArrowLeft') latest.current(nowRef.current - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const down = (e: PointerEvent) => { moved.current = false; if (e.button === 0 && !turn) drag.current = { x: e.clientX, active: false }; };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (calm) { // no animation: the swipe turns the page at once
      if (Math.abs(dx) > 40) { drag.current = null; moved.current = true; go(dx < 0 ? at + 1 : at - 1); }
      return;
    }
    if (!d.active) {
      const to = dx < 0 ? at + 1 : at - 1;
      if (Math.abs(dx) < 10 || to < 0 || to > last) return;
      d.active = moved.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      pose(to > at ? 0 : 1);
      setTurn({ from: at, to });
      return;
    }
    if (!turn) return;
    const pulled = Math.min(1, Math.max(0, (turn.to > turn.from ? -dx : dx) / ((book.current?.offsetWidth ?? 800) * (wide ? 0.8 : 1))));
    pose(turn.to > turn.from ? pulled : 1 - pulled);
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.active || !turn) return;
    settle(turn, (turn.to > turn.from ? progress.current : 1 - progress.current) > 0.15);
  };

  // Keep the small photo of the open page in view
  const shown = open(now).flatMap((page) => (page?.kind === 'photo' ? [page.index] : []));
  const first = shown[0];
  useEffect(() => {
    const row = strip.current, item = row?.children[first ?? 0] as HTMLElement | undefined;
    if (row && item) row.scrollTo({ left: item.offsetLeft - row.clientWidth / 2 + item.offsetWidth, behavior: calm ? 'auto' : 'smooth' });
  }, [first, calm]);

  const low = turn ? Math.min(turn.from, turn.to) : at, high = turn ? Math.max(turn.from, turn.to) : at;
  const under = [open(low)[0], open(high)[1]];
  const face = (page: Page | undefined, side: 'left' | 'right', live = false) => <PageFace page={page} side={side} photos={photos} onOpen={live ? (i) => { if (!moved.current) onOpen(i); } : undefined} onCover={live ? () => { if (!moved.current) go(1); } : undefined} />;
  const label = shown.length ? `${shown.length > 1 ? `Photos ${shown[0] + 1} and ${shown[1] + 1}` : `Photo ${shown[0] + 1}`} of ${photos.length}` : now === 0 ? 'Cover' : 'Title page';
  // Pages on each side of the album, as a share of the whole
  const read = last ? (now / last) : 0;

  return (
    <section aria-label="Photo album" className={styles.album}>
      <div className={styles.table}>
        <div
          ref={book}
          className={styles.book}
          data-closed={now === 0 || undefined}
          style={{ '--read': read } as React.CSSProperties}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          onDragStart={(e) => e.preventDefault()}
        >
          {/* Cloth boards under the pages */}
          <div className={styles.boards} data-hidden={(low === 0 && !turn) || undefined} aria-hidden="true" />
          {wide && <div className={`${styles.half} ${styles.left}`}>{under[0] && face(under[0], 'left', !turn)}</div>}
          <div className={`${styles.half} ${styles.right}`}>{face(under[1], 'right', !turn)}</div>
          {turn && (
            <div className={styles.leaf} aria-hidden="true">
              <Strips left={STRIPS} front={face(open(low)[1], 'right')} back={wide ? face(open(high)[0], 'left') : <div className={styles.paper} />} />
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button type="button" aria-label="Previous page" disabled={now === 0} onClick={() => go(now - 1)} className={styles.arrow}><ChevronLeft size={22} /></button>
        <p aria-live="polite" className="min-w-44 text-center text-sm text-secondary tabular-nums">{label}</p>
        <button type="button" aria-label="Next page" disabled={now === last} onClick={() => go(now + 1)} className={styles.arrow}><ChevronRight size={22} /></button>
      </div>

      <div ref={strip} className={styles.strip} role="group" aria-label="Go to a photo">
        {photos.map((photo, i) => (
          <button key={photo.src} type="button" aria-label={`Photo ${i + 1}: ${photo.caption}`} aria-current={shown.includes(i) || undefined} onClick={() => go(stepOf(i))} className={styles.thumb}>
            <Image src={photo.src} alt="" fill sizes="88px" className="object-cover" />
          </button>
        ))}
      </div>

      {/* Photos of the next and previous pages, loaded ahead so a page never turns to an empty one */}
      <div className={styles.ahead} aria-hidden="true">
        {near && [now - 1, now + 1, now + 2].flatMap((i) => (i > 0 && i <= last ? open(i) : [])).map((page) => page?.kind === 'photo' && (
          <AlbumImage key={page.index} photo={photos[page.index]} alt="" />
        ))}
      </div>
    </section>
  );
}

const AlbumImage = ({ photo, alt }: { photo: Photo; alt: string }) => (
  <Image src={photo.src} alt={alt} width={Math.round(1200 * photo.ratio)} height={1200} loading="eager" sizes="(min-width: 768px) 47vw, 90vw" draggable={false} className={styles.photo} style={{ '--ratio': photo.ratio } as React.CSSProperties} />
);

// One strip of the turning page; the next strip hangs on its free edge
function Strips({ left, front, back }: { left: number; front: ReactNode; back: ReactNode }) {
  const i = STRIPS - left;
  return (
    <div className={i ? styles.next : styles.hinge}>
      <div className={styles.front}><div className={styles.slice} style={{ left: `${-100 * i}%` }}>{front}</div></div>
      <div className={styles.back}><div className={styles.slice} style={{ left: `${-100 * (left - 1)}%` }}>{back}</div></div>
      {left > 1 && <Strips left={left - 1} front={front} back={back} />}
    </div>
  );
}

function PageFace({ page, side, photos, onOpen, onCover }: { page?: Page; side: 'left' | 'right'; photos: Photo[]; onOpen?: (index: number) => void; onCover?: () => void }) {
  if (!page || page.kind === 'blank') return <div className={styles.paper} data-side={side} />;
  if (page.kind === 'cover') {
    const inside = (
      <>
        <span className={styles.frame} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/lab-logo-hex-320.webp" alt="" width={282} height={320} draggable={false} loading="lazy" className={styles.emblem} />
        <span className={styles.title}>Raman&apos;s Research Lab</span>
        <span className={styles.subtitle}>Photographs</span>
      </>
    );
    return onCover ? <button type="button" aria-label="Open the album" onClick={onCover} className={styles.cover}>{inside}</button> : <div className={styles.cover}>{inside}</div>;
  }
  if (page.kind === 'plate') {
    return (
      <div className={`${styles.paper} ${styles.end}`} data-side={side}>
        <div className={styles.plate}>
          <p className={styles.plateTitle}>Lab album</p>
          <p>{photos.length} photographs of the group, newest first</p>
          <p>IISER Tirupati</p>
        </div>
      </div>
    );
  }
  const photo = photos[page.index];
  const picture = <><AlbumImage photo={photo} alt={photo.caption} /><i /><i /><i /><i /></>;
  return (
    <figure className={styles.paper} data-side={side}>
      {onOpen ? <button type="button" aria-label={`Enlarge: ${photo.caption}`} onClick={() => onOpen(page.index)} className={styles.mount}>{picture}</button> : <div className={styles.mount}>{picture}</div>}
      <figcaption className={styles.caption}>{photo.caption}</figcaption>
      <span className={styles.number} aria-hidden="true">{page.index + 1}</span>
    </figure>
  );
}
