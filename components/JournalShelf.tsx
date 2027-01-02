import type { CSSProperties } from 'react';
import s from './JournalShelf.module.css';

// Cloth colours: dark enough for the gold lettering to pass 4.5:1 even on the light part of the spine
const CLOTH = ['#6e1a1c', '#1f3350', '#24452f', '#8a2a25', '#2a2622', '#54331d', '#5a1630', '#1d474c'];
const HEIGHTS = [18.5, 17.25, 19, 17.75, 18.25, 16.75, 19.25];

function Flask() {
  return (
    <svg viewBox="0 0 88 150" className={s.flask} aria-hidden="true">
      <defs>
        <linearGradient id="shelf-liquid" x1="0" x2="1">
          <stop offset="0" stopColor="#8f1d1d" /><stop offset=".4" stopColor="#d2553f" /><stop offset="1" stopColor="#7a1717" />
        </linearGradient>
        <linearGradient id="shelf-cork" x1="0" x2="1">
          <stop offset="0" stopColor="#8b6137" /><stop offset=".4" stopColor="#d3a36b" /><stop offset="1" stopColor="#7d5530" />
        </linearGradient>
      </defs>
      <path d="M14 136q30 9 60 0l4 14H10Z" fill="url(#shelf-cork)" />
      <path d="M10 100a34 34 0 0 0 68 0q-17 6-34 0t-34 0Z" fill="url(#shelf-liquid)" />
      <circle cx="36" cy="116" r="2.5" fill="#fff" opacity=".45" /><circle cx="50" cy="121" r="1.8" fill="#fff" opacity=".4" /><circle cx="45" cy="110" r="1.5" fill="#fff" opacity=".4" />
      <path d="M36 24v43.5a34 34 0 1 0 16 0V24" fill="#fff" fillOpacity=".12" stroke="var(--secondary)" strokeWidth="2" />
      <rect x="32" y="18" width="24" height="7" rx="2.5" fill="var(--surface)" stroke="var(--secondary)" strokeWidth="2" />
      <path d="M37 18l1.5-12h11L51 18Z" fill="url(#shelf-cork)" />
      <path d="M19 90q3-9 11-13" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".75" />
    </svg>
  );
}

// The journals we publish in most, as bound volumes: a thicker book means more papers. Click one to see its papers.
export default function JournalShelf({ journals, active, onPick }: { journals: [string, number][]; active: string; onPick: (journal: string) => void }) {
  return (
    <section aria-labelledby="shelf-title" className="mb-6">
      <h2 id="shelf-title" className="text-2xl md:text-3xl text-foreground leading-tight">Journals we publish in most</h2>
      <p className="mt-1 text-secondary">Pick a book to see our papers in that journal. The thicker the book, the more papers.</p>
      <div className={s.scroller}>
        <div className={s.case}>
          <ul className={s.row}>
            {journals.map(([name, papers], i) => (
              <li
                key={name}
                className={s.slot}
                style={{ '--c': CLOTH[i % CLOTH.length], '--w': `${4.3 + Math.min(papers, 12) * 0.15}rem`, '--h': `${HEIGHTS[i % HEIGHTS.length]}rem` } as CSSProperties}
              >
                <button type="button" onClick={() => onPick(active === name ? '' : name)} aria-pressed={active === name} aria-label={`${name}, ${papers} papers`} className={s.book}>
                  <span className={s.band} />
                  <span className={s.count}><b>{papers}</b>papers</span>
                  <span className={s.band} />
                  <span className={s.title}>{name}</span>
                  <span className={s.band} />
                  <svg viewBox="0 0 20 22" className={s.mark} aria-hidden="true"><path d="M10 1.5l8.200 4.75v9.500L10 20.500 1.800 15.750v-9.500ZM10 6.500l4 2.250v4.500L10 15.500l-4-2.250v-4.500Z" /></svg>
                  {active === name && <span className={s.ribbon} />}
                </button>
              </li>
            ))}
            <li aria-hidden="true" className="ml-auto flex"><Flask /></li>
          </ul>
          <div className={s.board} />
        </div>
      </div>
    </section>
  );
}
