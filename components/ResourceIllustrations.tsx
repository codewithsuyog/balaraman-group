// Topic icons for the Resources page. One style for all: 48 x 48 grid, 2-unit round outline in the text
// colour, and one part picked out in the accent, so they stay crisp at 40 to 56 px. Decorative: aria-hidden.
import type { ReactElement } from 'react';

const fill = { fill: 'var(--accent)', stroke: 'none' } as const;
const line = { stroke: 'var(--accent)' } as const;

const art: Record<string, ReactElement> = {
  // 1H NMR spectrum with one highlighted peak
  nmr: (
    <>
      <path d="M4 38H11L14 24L17 38H21M29 38H32L35 17L38 38H44" />
      <path {...line} strokeWidth={2.5} d="M21 38L25 7L29 38" />
    </>
  ),
  // Mass spectrum with the molecular ion highlighted
  characterization: (
    <>
      <path d="M6 6V41H43" />
      <path strokeWidth={3} d="M14 40V29M21 40V20M28 40V32" />
      <path {...line} strokeWidth={3} d="M35 40V9" />
    </>
  ),
  // Flash column with two bands and a falling drop
  column: (
    <>
      <rect {...fill} x="17" y="12" width="14" height="6" />
      <rect x="17" y="23" width="14" height="4" fill="currentColor" stroke="none" opacity="0.35" />
      <path d="M14 4H34M17 4V29L22 35V39M31 4V29L26 35V39M18 36H30" />
      <circle {...fill} cx="24" cy="44" r="2" />
    </>
  ),
  // TLC plate with baseline, solvent front and spots
  tlc: (
    <>
      <rect x="12" y="4" width="24" height="40" rx="2.5" />
      <path strokeWidth={1.5} d="M12 36H36" />
      <path strokeWidth={1.5} strokeDasharray="2 3.5" d="M14 11H34" />
      <circle {...fill} cx="19" cy="21" r="3" />
      <circle cx="29" cy="29" r="3" fill="currentColor" stroke="none" opacity="0.5" />
      <circle {...fill} cx="29" cy="17" r="3" />
    </>
  ),
  // Separating funnel with a lower layer
  workup: (
    <>
      <path {...fill} d="M12 20H36C35.6 23.4 34.2 25.8 32 28L26 34H22L16 28C13.8 25.8 12.4 23.4 12 20Z" />
      <path d="M19 4H29M21 4V8C13 10.5 9.5 21 16 28L22 34V44M27 4V8C35 10.5 38.5 21 32 28L26 34V44M18 39H30" />
    </>
  ),
  // Crystals
  isolation: (
    <>
      <path {...fill} d="M24 15L32 11V34L24 41Z" />
      <path d="M24 5L32 11V34L24 41L16 34V11ZM16 11L24 15L32 11M24 15V41" />
      <path d="M16 24L11 20L5 24V36L11 40L16 36M32 24L37 20L43 24V36L37 40L32 36" />
    </>
  ),
  // Round-bottom flask on a stirrer hotplate
  reactions: (
    <>
      <path {...fill} d="M14.2 21H33.800A10 10 0 0 1 14.2 21Z" />
      <path d="M21 9.500V4M27 9.500V4M19 4H29" />
      <circle cx="24" cy="19" r="10" />
      <rect x="8" y="33" width="32" height="11" rx="2.5" />
      <path d="M14 38.500H23" />
      <circle cx="33" cy="38.5" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  // Schlenk flask with side arm and tap
  'air-sensitive': (
    <>
      <path {...fill} d="M8.3 34H31.700A12 12 0 0 1 8.3 34Z" />
      <path d="M16 20.700V5M24 20.700V5M13 5H27M24 13H43M43 9V17" />
      <circle cx="20" cy="32" r="12" />
      <circle {...fill} cx="34" cy="13" r="4" />
    </>
  ),
  // Glovebox: window, two glove ports, antechamber
  glovebox: (
    <>
      <rect x="4" y="8" width="33" height="30" rx="3" />
      <path strokeWidth={1.5} d="M10 14H31V20H10Z" />
      <circle {...fill} cx="14" cy="29" r="4" />
      <circle {...fill} cx="27" cy="29" r="4" />
      <path d="M37 17H44V30H37M10 38V43M31 38V43" />
    </>
  ),
  // Reagent bottle with label
  reagents: (
    <>
      <rect {...fill} x="11" y="25" width="26" height="11" />
      <path d="M18 4H30V9H18ZM19 9V13C13.5 15 11 18.5 11 23V41A3 3 0 0 0 14 44H34A3 3 0 0 0 37 41V23C37 18.5 34.5 15 29 13V9" />
    </>
  ),
  // Lab notebook with a tick
  practice: (
    <>
      <rect x="8" y="4" width="32" height="40" rx="3" />
      <path d="M15 4V44M22 28H33M22 35H30" />
      <path {...line} strokeWidth={2.5} d="M22 16L26 20L33 12" />
    </>
  ),
  // Safety goggles
  safety: (
    <>
      <path d="M7 20C7 16 9 14 13 14H35C39 14 41 16 41 20V26C41 31 38.5 34 34.5 34H32C29 34 27.5 32 26.5 29.500C25.5 27.5 22.5 27.5 21.5 29.500C20.5 32 19 34 16 34H13.500C9.5 34 7 31 7 26Z" />
      <path d="M7 21H3M41 21H45" />
      <path {...line} strokeWidth={2.5} d="M13 20L18 26M30 20L35 26" />
    </>
  ),
  // Leaf
  greener: (
    <>
      <path {...fill} opacity="0.9" d="M14 35C23 26 30 18 41 7C42 29 29 42 14 35Z" />
      <path d="M14 35C7 20 18 8 41 7C42 29 29 42 14 35ZM6 43C13 35 20 28 28 20" />
    </>
  ),
  // Catalytic cycle around the metal
  catalysis: (
    <>
      <circle {...fill} cx="24" cy="24" r="6.5" />
      <path d="M7 24A17 17 0 0 1 38 14.500M39 6V15H30M41 24A17 17 0 0 1 10 33.500M9 42V33H18" />
    </>
  ),
  // Data table with a highlighted header row
  data: (
    <>
      <path {...fill} d="M8 8H40A3 3 0 0 1 43 11V18H5V11A3 3 0 0 1 8 8Z" />
      <rect x="5" y="8" width="38" height="32" rx="3" />
      <path d="M5 18H43M5 29H43M18 18V40" />
    </>
  ),
  // Coil reactor: in on the left, out on the right
  flow: (
    <>
      <path d="M4 10H33A5.5 5.5 0 0 1 33 21H15A5.5 5.5 0 0 0 15 32H43M37 26L43 32L37 38" />
      <circle {...fill} cx="12" cy="10" r="4" />
      <circle {...fill} cx="24" cy="21" r="2.5" />
    </>
  ),
  // Open book
  learning: (
    <>
      <path d="M24 12C19.5 8.5 13 7.5 5 8V38C13 37.5 19.5 38.5 24 42C28.5 38.5 35 37.5 43 38V8C35 7.5 28.5 8.5 24 12ZM24 12V42" />
      <path {...line} d="M11 16C14 16.2 16 16.7 18 17.700M11 24C14 24.2 16 24.7 18 25.700M37 16C34 16.2 32 16.7 30 17.700M37 24C34 24.2 32 24.7 30 25.7" />
    </>
  ),
};

export function ResourceIllustration({ id, className = '' }: { id: string; className?: string }) {
  const content = art[id];
  if (!content) return null;
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 text-foreground ${className}`}>
      {content}
    </svg>
  );
}
