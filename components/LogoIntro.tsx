import type { CSSProperties } from 'react';
import styles from './LogoIntro.module.css';

// Home page intro, about 4 seconds: three H2 molecules and one CO2 (both are in the lab's logo) drift in over the
// photo, each H-H bond stretches into one side of a large hexagon, the other sides close, and the real logo appears.
// It then glides to its usual place and the title follows. Plays once per browser tab, when the home page is the
// first page opened. Without it the finished logo and title simply show.
// Use: className={introHero} on the hero section, <LogoIntro /> as the logo, <LogoIntroStart /> last in the section.
export const introHero = styles.hero;

// Measures how far the logo's place is from the middle of the hero, and how large the logo can be there
const startOnce = `try{if(!sessionStorage.getItem('logo-intro')){sessionStorage.setItem('logo-intro','1');
var h=document.currentScript.parentElement;h.dataset.intro='';
var l=h.querySelector('[data-logo]').getBoundingClientRect(),b=h.getBoundingClientRect(),s=h.style;
s.setProperty('--dx',b.left+b.width/2-l.left-l.width/2+'px');
s.setProperty('--dy',b.top+innerHeight*.53-l.top-l.height/2+'px');
s.setProperty('--big',Math.max(1,Math.min(innerHeight*.68/l.height,innerWidth*.8/l.width)))}}catch(e){}`;

export function LogoIntroStart() {
  // Runs while the page is being read, before it is painted. On later in-site visits it must not run.
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: startOnce }}
    />
  );
}

const vars = (v: Record<string, string>) => v as CSSProperties;

// Where each H2 starts, and the side of the hexagon it lands on (logo units, 282 x 326)
const hydrogens = [
  { '--x0': '560px', '--y0': '-90px', '--r0': '250deg', '--x': '209px', '--y': '44px', '--r': '29.8deg', '--bond': '#a6dc3c' },
  { '--x0': '540px', '--y0': '430px', '--r0': '-60deg', '--x': '209px', '--y': '281px', '--r': '150.2deg', '--bond': '#4f9a55' },
  { '--x0': '-380px', '--y0': '380px', '--r0': '290deg', '--x': '5px', '--y': '162.5px', '--r': '90deg', '--bond': '#7cbb3f' },
];

export function LogoIntro() {
  return (
    <span className={styles.stage} data-logo="">
      <img src="/images/lab-logo-hex-320.webp" alt="" width={282} height={320} className={`${styles.logo} w-full h-auto drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]`} />
      <span className={styles.large} />
      <svg viewBox="0 0 282 326" className={styles.scene} aria-hidden="true">
        <defs>
          {[['h', '#ffffff', '#aeb6bd'], ['c', '#8b9299', '#23282d'], ['o', '#ff9b8a', '#b3200f']].map(([id, light, dark]) => (
            <radialGradient key={id} id={`atom-${id}`} cx="0.36" cy="0.32" r="0.75">
              <stop offset="0" stopColor={light} /><stop offset="1" stopColor={dark} />
            </radialGradient>
          ))}
        </defs>

        {/* The three sides not made by a hydrogen molecule */}
        <g fill="none" strokeWidth="8" strokeLinecap="round">
          <path className={styles.side} pathLength="1" stroke="#7cbb3f" d="M277 83V242" />
          <path className={styles.side} pathLength="1" stroke="#4f9a55" d="M141 320 5 242" />
          <path className={styles.side} pathLength="1" stroke="#a6dc3c" d="M5 83 141 5" />
        </g>

        <g className={styles.co2} style={vars({ '--x0': '-330px', '--y0': '-110px', '--r0': '-200deg', '--x': '141px', '--y': '162.5px', '--r': '0deg' })}>
          <path d="M-42-6H42M-42 6H42" stroke="#d6dade" strokeWidth="5" />
          <circle r="21" fill="url(#atom-c)" /><circle cx="-48" r="19" fill="url(#atom-o)" /><circle cx="48" r="19" fill="url(#atom-o)" />
        </g>

        {hydrogens.map((h) => (
          <g key={h['--r']} className={styles.h2} style={vars(h)}>
            <path className={styles.bond} d="M-1 0H1" strokeWidth="8" />
            <circle className={styles.atom} style={vars({ '--side': '-1' })} r="14" fill="url(#atom-h)" />
            <circle className={styles.atom} style={vars({ '--side': '1' })} r="14" fill="url(#atom-h)" />
          </g>
        ))}
      </svg>
    </span>
  );
}
