import type { CSSProperties } from 'react';
import styles from './LogoIntro.module.css';

// Home page intro, about 3 seconds: three H2 molecules and one CO2 (both are in the lab's logo) drift in over the
// photo, each H-H bond stretches into one side of the hexagon, the other sides close, and the real logo appears.
// Plays once per browser tab, when the home page is the first page opened. Without it the finished logo simply shows.
const KEY = 'logo-intro';
const startOnce = `try{if(!sessionStorage.getItem('${KEY}')){sessionStorage.setItem('${KEY}','1');document.currentScript.parentElement.dataset.intro=''}}catch(e){}`;

const vars = (v: Record<string, string>) => v as CSSProperties;

// Where each H2 starts, and the side of the hexagon it lands on (logo units, 282 x 320)
const hydrogens = [
  { '--x0': '1150px', '--y0': '-260px', '--r0': '250deg', '--x': '208px', '--y': '46px', '--r': '29.6deg', '--bond': '#a6dc3c' },
  { '--x0': '900px', '--y0': '900px', '--r0': '-60deg', '--x': '208px', '--y': '278px', '--r': '150.4deg', '--bond': '#4f9a55' },
  { '--x0': '-950px', '--y0': '620px', '--r0': '290deg', '--x': '7px', '--y': '162px', '--r': '90deg', '--bond': '#7cbb3f' },
];

export function LogoIntro() {
  return (
    <span className={styles.stage} suppressHydrationWarning>
      {/* Runs while the page is being read, before anything is painted. On later in-site visits it must not run. */}
      <script
        type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: startOnce }}
      />
      <img src="/images/lab-logo-hex-320.webp" alt="" width={282} height={320} className={`${styles.logo} w-full h-auto drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]`} />
      <svg viewBox="0 0 282 320" className={styles.scene} aria-hidden="true">
        <defs>
          {[['h', '#ffffff', '#aeb6bd'], ['c', '#8b9299', '#23282d'], ['o', '#ff9b8a', '#b3200f']].map(([id, light, dark]) => (
            <radialGradient key={id} id={`atom-${id}`} cx="0.36" cy="0.32" r="0.75">
              <stop offset="0" stopColor={light} /><stop offset="1" stopColor={dark} />
            </radialGradient>
          ))}
        </defs>

        {/* The three sides not made by a hydrogen molecule */}
        <g fill="none" strokeWidth="9" strokeLinecap="round">
          <path className={styles.side} pathLength="1" stroke="#7cbb3f" d="M275 84V240" />
          <path className={styles.side} pathLength="1" stroke="#4f9a55" d="M141 316 7 240" />
          <path className={styles.side} pathLength="1" stroke="#a6dc3c" d="M7 84 141 8" />
        </g>

        <g className={styles.co2} style={vars({ '--x0': '-820px', '--y0': '-380px', '--r0': '-200deg', '--x': '141px', '--y': '162px', '--r': '0deg' })}>
          <path d="M-42-6H42M-42 6H42" stroke="#d6dade" strokeWidth="5" />
          <circle r="21" fill="url(#atom-c)" /><circle cx="-48" r="19" fill="url(#atom-o)" /><circle cx="48" r="19" fill="url(#atom-o)" />
        </g>

        {hydrogens.map((h) => (
          <g key={h['--r']} className={styles.h2} style={vars(h)}>
            <path className={styles.bond} d="M-1 0H1" strokeWidth="9" />
            <circle className={styles.atom} style={vars({ '--side': '-1' })} r="15" fill="url(#atom-h)" />
            <circle className={styles.atom} style={vars({ '--side': '1' })} r="15" fill="url(#atom-h)" />
          </g>
        ))}
      </svg>
    </span>
  );
}
