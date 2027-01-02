'use client';

import { useEffect, useRef } from 'react';
import styles from './LogoIntro.module.css';

// Home page intro: a short 3D film inside the logo's test tube that ends with the logo in its place (see logoScene.ts).
// Plays once per browser tab, when the home page is the first page opened, and not for visitors who prefer less motion.
// Use: className={introHero} on the hero section, data-logo on its logo, <LogoIntro /> as the section's last child.
// The section's data-intro attribute holds the stage: wait, play, land, done. Without it the hero simply shows.
export const introHero = styles.hero;

// On a slow connection the page matters more than the film: not started by now (ms), not played. Same time in the CSS.
const PATIENCE = 3000;

// On the developer's own computer, /?intro plays the film every time
const markFirstVisit = `try{if((!sessionStorage.getItem('logo-intro')||location.hostname=='localhost'&&location.search=='?intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){sessionStorage.setItem('logo-intro','1');document.currentScript.parentElement.dataset.intro='wait'}}catch(e){}`;

export function LogoIntro() {
  const overlay = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const finish = useRef(() => {});

  useEffect(() => {
    const hero = overlay.current?.parentElement;
    const logo = hero?.querySelector('[data-logo]');
    if (!hero || !logo || !canvas.current || !hero.dataset.intro || hero.dataset.intro === 'done') return;
    let stop = () => {};
    let over = false;
    const end = () => { over = true; stop(); hero.dataset.intro = 'done'; };
    finish.current = end;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') end(); };
    window.addEventListener('keydown', onKey);
    import('./logoScene').then(({ playLogoScene }) => {
      if (over || !canvas.current) return;
      if (performance.now() > PATIENCE && window.location.hostname !== 'localhost') return end();
      stop = playLogoScene(canvas.current, logo.getBoundingClientRect(), {
        firstFrame: () => { hero.dataset.intro = 'play'; },
        landing: () => { hero.dataset.intro = 'land'; },
        end,
      });
    }).catch(end);
    return () => { over = true; stop(); window.removeEventListener('keydown', onKey); };
  }, []);

  return (
    <>
      <div ref={overlay} className={styles.overlay}>
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        <button type="button" onClick={() => finish.current()} className={styles.skip}>Skip intro</button>
      </div>
      {/* Runs while the page is being read, before it is painted. On later in-site visits it must not run. */}
      <script
        type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: markFirstVisit }}
      />
    </>
  );
}
