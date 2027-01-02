'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ZoomIn } from 'lucide-react';
import { publications } from '../publications_master';
import { researchThemes } from '../research-themes';
import ChemText from '../../components/ChemText';
import { PatentList, patentRows } from '@/components/PatentList';
import { PageHeader, chipClass, pageMain } from '@/components/ui';

type Pub = (typeof publications)[number];

const doiUrl = (doi: string) => (doi.startsWith('http') ? doi : `https://doi.org/${doi}`);

// One row per paper: cover, details, and the reaction scheme (enlarges in the row on click, shrinks on a second click or Esc)
function PublicationRow({ pub }: { pub: Pub }) {
  const [coverFailed, setCoverFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const schemeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) schemeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);
  const hasCover = !!pub.coverImage && !coverFailed;

  return (
    <li className={`py-4 md:py-5 px-2 -mx-2 rounded-lg flex flex-wrap ${open ? '' : 'md:flex-nowrap'} gap-3 md:gap-6 transition-colors duration-(--dur) hover:bg-raised/50`}>
      {hasCover ? (
        <div className="w-14 h-[74px] shrink-0 rounded-md bg-white border border-line p-1">
          <img
            src={pub.coverImage}
            alt={`Journal cover art for: ${pub.title}`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
            onError={() => setCoverFailed(true)}
          />
        </div>
      ) : (
        <div className="w-14 shrink-0 hidden sm:block" aria-hidden="true" />
      )}

      <div className="min-w-0 flex-1 basis-[calc(100%-5rem)] md:basis-auto">
        <p className="text-sm text-muted mb-1 tabular-nums">
          <span className="text-lg font-medium text-accent mr-2"><span className="sr-only">Paper </span>{pub.id}</span>
          {pub.journal && <em className="text-secondary">{pub.journal}</em>}
          {(pub.volume || pub.pages) && <> {[pub.volume, pub.pages].filter(Boolean).join(', ')}</>}
        </p>
        <h3 className="text-base md:text-lg font-medium leading-snug text-foreground">
          {pub.doi ? (
            <a href={doiUrl(pub.doi)} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors" aria-label={`${pub.title} (opens in a new tab)`}>
              <ChemText text={pub.title} />
            </a>
          ) : (
            <ChemText text={pub.title} />
          )}
        </h3>
        <p className="text-sm text-secondary leading-relaxed mt-1 line-clamp-1 md:line-clamp-none">{pub.authors}</p>

      </div>

      {pub.schemeImage && (
        <div ref={schemeRef} className={`scroll-mt-32 scroll-mb-6 ${open ? 'swap-in basis-full' : 'w-full md:w-72 shrink-0'}`}>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
            aria-expanded={open}
            aria-label={`Reaction scheme for: ${pub.title}`}
            className={`group relative block w-full rounded-lg bg-white border border-line hover:border-[var(--accent)] transition-colors ${open ? 'cursor-zoom-out p-3 md:p-5' : 'cursor-zoom-in p-1.5 md:p-2'}`}
          >
            <img
              src={pub.schemeImage}
              alt=""
              loading="lazy"
              decoding="async"
              className={`object-contain ${open ? 'mx-auto max-w-full max-h-[75vh]' : 'w-full h-24 sm:h-32 md:h-36'}`}
            />
            <span aria-hidden="true" className="absolute top-2 right-2 size-7 grid place-items-center rounded-md bg-surface border border-line text-secondary group-hover:text-accent">
              {open ? <X size={15} /> : <ZoomIn size={15} />}
            </span>
          </button>
          {open && (
            <a href={pub.schemeImage} target="_blank" rel="noopener noreferrer" className="inline-block py-2 text-sm text-accent hover:underline underline-offset-4">
              Open the picture in a new tab
            </a>
          )}
        </div>
      )}
    </li>
  );
}

const SPINES = ['bg-accent-fill text-on-accent', 'bg-foreground text-background', 'bg-raised text-foreground'];

// The journals we publish in most, as book spines: a thicker book means more papers. Click one to see its papers.
function JournalShelf({ journals, active, onPick }: { journals: [string, number][]; active: string; onPick: (journal: string) => void }) {
  return (
    <section aria-labelledby="shelf-title" className="mb-10">
      <h2 id="shelf-title" className="text-2xl text-foreground leading-tight mb-1">Journals we publish in most</h2>
      <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
        <ul className="flex w-max min-w-full items-end gap-1 pt-5 border-b-4 border-[var(--secondary)]">
          {journals.map(([name, papers], i) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => onPick(active === name ? '' : name)}
                aria-pressed={active === name}
                aria-label={`${name}, ${papers} papers`}
                style={{ width: `${3.2 + papers * 0.2}rem`, height: `${12 + (i % 3) * 0.5}rem` }}
                className={`flex flex-col items-center justify-between gap-2 rounded-t-sm py-3 text-sm font-medium leading-tight transition-[translate] duration-(--dur) ease-(--ease) hover:-translate-y-2 ${SPINES[i % 3]} ${active === name ? '-translate-y-2 ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-background' : ''}`}
              >
                <span className="min-h-0 flex-1 [writing-mode:vertical-rl] rotate-180 text-left flex items-center">{name}</span>
                <span className="tabular-nums">{papers}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function PublicationsPage() {
  const [stage, setStage] = useState<'independent' | 'early' | 'patents'>('independent');
  const [themeId, setThemeId] = useState(''); // '' = all themes; themes only cover the independent career
  const [journal, setJournal] = useState(''); // '' = all journals; picked on the shelf
  const [query, setQuery] = useState('');
  const theme = stage === 'independent' ? researchThemes.find((t) => t.id === themeId) : undefined;

  // Views with their own address: /publications#patents (old /patents links redirect to it) and
  // /publications#theme-<id> (linked from each theme on the Research page)
  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash === 'patents') setStage('patents');
      const t = researchThemes.find(({ id }) => hash === `theme-${id}`);
      if (t) { setStage('independent'); setThemeId(t.id); setJournal(''); }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);
  const pickStage = (key: typeof stage) => {
    setStage(key);
    setThemeId('');
    setJournal('');
    history.replaceState(null, '', key === 'patents' ? '#patents' : window.location.pathname);
  };
  const pickTheme = (id: string) => {
    setThemeId(id);
    setJournal('');
    history.replaceState(null, '', id ? `#theme-${id}` : window.location.pathname);
  };

  const pickJournal = (name: string) => {
    if (name) pickTheme(''); // one filter at a time, so a book never opens to an empty list
    setJournal(name);
  };

  const shelf = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of publications) if (p.journal && (stage === 'early' ? p.id < 28 : p.id >= 28)) counts.set(p.journal, (counts.get(p.journal) ?? 0) + 1);
    return [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [stage]);

  const patentsShown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patentRows.filter((p) => !q || `${p.title} ${p.inventors ?? ''} ${p.number} ${p.partner ?? ''}`.toLowerCase().includes(q));
  }, [query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publications.filter(
      (p) =>
        (stage === 'early' ? p.id < 28 : p.id >= 28) &&
        (!journal || p.journal === journal) &&
        (!theme || theme.papers.includes(p.id)) &&
        (!q || `${p.title} ${p.authors} ${p.journal} ${p.year}`.toLowerCase().includes(q))
    );
  }, [stage, theme, journal, query]);

  const byYear = useMemo(() => {
    const groups = new Map<string, Pub[]>();
    for (const p of filtered) groups.set(p.year, [...(groups.get(p.year) ?? []), p]);
    return [...groups.entries()]
      .sort((a, b) => parseInt(b[0]) - parseInt(a[0]))
      .map(([year, pubs]) => [year, pubs.sort((a, b) => b.id - a.id)] as const);
  }, [filtered]);

  return (
    <main id="main" className={pageMain}>
      <div className="max-w-6xl mx-auto">
        <PageHeader title="Publications" intro="Every paper and patent from Raman's Research Lab, newest first" className="mb-8" />

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
            {([['independent', 'Independent career'], ['early', 'Doctoral and postdoctoral'], ['patents', `Patents (${patentRows.length})`]] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => pickStage(key)}
                aria-pressed={stage === key}
                className={`h-10 px-4 text-sm font-medium ${chipClass(stage === key)}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative md:ml-auto md:w-80">
            <label htmlFor="pub-search" className="sr-only">Search publications</label>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true" />
            <input
              id="pub-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={stage === 'patents' ? 'Search title, inventor, number' : 'Search title, author, journal'}
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface border border-line text-sm text-foreground placeholder:text-muted"
            />
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-sm text-muted" aria-live="polite">
          {stage === 'patents'
            ? `${patentsShown.length} ${patentsShown.length === 1 ? 'patent' : 'patents'}`
            : `${filtered.length} ${filtered.length === 1 ? 'paper' : 'papers'}${journal && ` in ${journal}`}`}
          {journal && stage !== 'patents' && (
            <button type="button" onClick={() => setJournal('')} className="ml-3 py-1 text-accent hover:underline underline-offset-4">Show all journals</button>
          )}
        </p>
        {stage === 'independent' && (
          <div className="flex items-center gap-2 w-full md:w-auto">
            <label htmlFor="pub-theme" className="text-sm text-muted shrink-0">Theme</label>
            <select
              id="pub-theme"
              value={themeId}
              onChange={(e) => pickTheme(e.target.value)}
              className="h-10 px-3 min-w-0 flex-1 md:w-80 rounded-lg bg-surface border border-line text-sm text-foreground"
            >
              <option value="">All papers</option>
              {researchThemes.map((t) => (
                <option key={t.id} value={t.id}>{t.title} ({t.papers.length})</option>
              ))}
            </select>
          </div>
        )}
        </div>

        {stage === 'patents' ? (
          patentsShown.length === 0
            ? <p className="text-secondary py-10">No patents match &ldquo;{query}&rdquo;.</p>
            : <div className="swap-in"><h2 className="sr-only">Patents</h2><PatentList rows={patentsShown} /></div>
        ) : (<>

        <JournalShelf journals={shelf} active={journal} onPick={pickJournal} />

        {/* Jump to year, one line per decade */}
        {byYear.length > 1 && (
          <nav aria-label="Jump to year" className="mb-10 space-y-2">
            {[...new Set(byYear.map(([year]) => year.slice(0, 3)))].map((decade) => (
              <div key={decade} className="flex gap-3">
                <span className="w-12 shrink-0 pt-1 text-sm text-muted tabular-nums">{decade}0s</span>
                <div className="flex flex-wrap gap-1.5">
                  {byYear.filter(([year]) => year.startsWith(decade)).map(([year]) => (
                    <a
                      key={year}
                      href={`#y-${year}`}
                      onClick={(e) => {
                        if (!theme) return;
                        e.preventDefault(); // keep #theme-… in the address, so a refresh or shared link keeps the theme
                        document.getElementById(`y-${year}`)?.scrollIntoView();
                      }}
                      className={`h-8 px-2.5 text-sm tabular-nums ${chipClass()}`}
                    >
                      {year}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        )}

        {byYear.length === 0 ? (
          <p className="text-secondary py-10">No papers match &ldquo;{query}&rdquo;{theme && <> in {theme.title}</>}{journal && <> in {journal}</>}.</p>
        ) : (
          <div key={`${stage}-${themeId}-${journal}`} className="swap-in">
            {/* Timeline: the year stays in view beside its papers while you scroll past them */}
            {byYear.map(([year, pubs]) => (
              <section key={year} id={`y-${year}`} aria-labelledby={`y-${year}-title`} className="scroll-mt-28 md:scroll-mt-20 md:grid md:grid-cols-[7.5rem_1fr]">
                <div className="contents md:block">
                  <h2 id={`y-${year}-title`} className="sticky top-22 md:top-24 z-10 bg-background -mx-6 px-6 pt-4 pb-2 md:ml-0 md:mr-3 md:px-0 text-2xl md:text-3xl text-foreground">
                    {year}
                  </h2>
                </div>
                <ul className="relative border-l-2 border-[var(--accent)] pl-5 md:pl-8 pb-4 divide-y divide-[var(--line)] before:absolute before:-left-[7px] before:top-8 before:size-3 before:rounded-full before:bg-[var(--accent)]">
                  {pubs.map((pub) => (
                    <PublicationRow key={pub.id} pub={pub} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
        </>)}
      </div>
    </main>
  );
}
