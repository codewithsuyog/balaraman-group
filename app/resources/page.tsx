'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, FileText, FileDown, Database, Book, BookOpen, Search } from 'lucide-react';
import { resourceGroups, type Resource, type ResourceGroup } from '../resources';
import { guides, type Guide } from '../resource-guides';
import { ResourceIllustration } from '@/components/ResourceIllustrations';
import { PageHeader, cardHover, pageMain } from '@/components/ui';

// "paper" for DOI links, otherwise the site's host name
const sourceOf = (url: string) => {
  const host = new URL(url).hostname.replace(/^www\./, '');
  return host === 'doi.org' ? 'paper' : host;
};

// Link type, worked out from the URL so new links get an icon automatically
const DATABASE_HOSTS = ['pubchem.ncbi.nlm.nih.gov', 'sdbs.db.aist.go.jp', 'chemcalc.org', 'acsgcipr.org', 'reagents.acsgcipr.org', 'organicchemistrydata.org', 'glassware.cheminfo.org'];
const BOOK_HOSTS = ['nap.nationalacademies.org'];
const linkType = (url: string) => {
  const u = new URL(url);
  const host = u.hostname.replace(/^www\./, '');
  if (u.pathname.toLowerCase().endsWith('.pdf')) return 'pdf';
  if (host === 'doi.org') return 'paper';
  if (BOOK_HOSTS.includes(host) || u.pathname.includes('/doi/book/')) return 'book';
  if (DATABASE_HOSTS.includes(host)) return 'database';
  return 'guide';
};
const TYPE_ICON = { paper: FileText, pdf: FileDown, database: Database, book: Book, guide: BookOpen } as const;
const TYPE_LABEL = { paper: 'Paper', pdf: 'PDF', database: 'Database or tool', book: 'Book', guide: 'Guide' } as const;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Highlight every case-insensitive match of the search term
function Mark({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRe(q)})`, 'gi'));
  return <>{parts.map((part, i) => (i % 2 ? <mark key={i} className="bg-accent-fill/25 text-inherit rounded-sm">{part}</mark> : part))}</>;
}

function LinkList({ items, q = '' }: { items: Resource[]; q?: string }) {
  return (
    <ul className="divide-y divide-[var(--line)] border-y border-line">
      {items.map((item) => {
        const t = linkType(item.url);
        const Icon = TYPE_ICON[t];
        return (
          <li key={item.url}>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-4 py-3.5 text-foreground hover:text-accent transition-colors"
            >
              <span className="flex items-start gap-2.5 leading-snug">
                <Icon size={16} className="shrink-0 mt-0.5 text-muted group-hover:text-accent" aria-label={TYPE_LABEL[t]} role="img" />
                <span><Mark text={item.title} q={q} /></span>
              </span>
              <span className="shrink-0 inline-flex items-center gap-1 font-mono text-xs text-muted group-hover:text-accent pt-1">
                {sourceOf(item.url)} <ArrowUpRight size={12} aria-hidden="true" />
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function GuideBlock({ guide }: { guide: Guide }) {
  return (
    <div className="mb-8">
      <p className="text-lg text-foreground leading-relaxed mb-6">{guide.summary}</p>
      <h3 className="text-lg font-medium text-foreground mb-3">Key steps</h3>
      <ol className="list-decimal pl-5 space-y-1.5 text-secondary leading-relaxed marker:text-muted marker:font-mono">
        {guide.steps.map((x) => <li key={x}>{x}</li>)}
      </ol>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div>
          <h3 className="text-lg font-medium text-foreground mb-3">Tips</h3>
          <ul className="list-disc pl-5 space-y-1.5 text-secondary leading-relaxed marker:text-muted">
            {guide.tips.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-medium text-foreground mb-3">Common mistakes</h3>
          <ul className="list-disc pl-5 space-y-1.5 text-secondary leading-relaxed marker:text-muted">
            {guide.mistakes.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

const guideLines = (g?: Guide) => (g ? [g.summary, ...g.steps, ...g.tips, ...g.mistakes] : []);

const ids = resourceGroups.map((g) => g.id);
const categories = [...new Set(resourceGroups.map((g) => g.category))];
// Topics in the order they appear on the page, for previous/next
const ordered = categories.flatMap((cat) => resourceGroups.filter((g) => g.category === cat));
const popular = ordered.flatMap((g) => g.items.filter((i) => i.popular).map((item) => ({ item, group: g })));

const textLink = 'inline-flex items-center gap-1.5 py-2 text-sm text-accent hover:underline underline-offset-4';

// Start view: the most used links, then every topic at once under its category
function Overview() {
  return (
    <div className="swap-in">
      {popular.length > 0 && (
        <section aria-labelledby="popular-title" className="mb-10">
          <h2 id="popular-title" className="text-2xl md:text-3xl text-foreground leading-[1] mb-4">Most used</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {popular.map(({ item, group }) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex h-full items-start justify-between gap-3 p-4 rounded-lg bg-surface border border-line ${cardHover}`}
                >
                  <span>
                    <span className="block font-medium leading-snug text-foreground group-hover:text-accent">{item.title}</span>
                    <span className="block mt-1 text-sm text-muted">{group.title}</span>
                  </span>
                  <ArrowUpRight size={16} className="shrink-0 mt-0.5 text-muted group-hover:text-accent" aria-label="Opens in a new tab" role="img" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="topics" aria-labelledby="topics-title">
        <h2 id="topics-title" className="text-2xl md:text-3xl text-foreground leading-[1] mb-2">All topics</h2>
        {categories.map((cat) => (
          <div key={cat} className="grid grid-cols-1 lg:grid-cols-[9rem_1fr] gap-x-8 gap-y-2 py-4 border-b border-line last:border-b-0">
            <h3 className="text-base font-medium text-foreground lg:pt-4">{cat}</h3>
            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
              {resourceGroups.filter((g) => g.category === cat).map((g) => (
                <li key={g.id}>
                  <a id={`card-${g.id}`} href={`#${g.id}`} className={`group flex h-full flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 p-3 rounded-lg bg-surface border border-line ${cardHover}`}>
                    <span className="block w-16 h-10 shrink-0"><ResourceIllustration id={g.id} /></span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-snug text-foreground group-hover:text-accent">{g.title}</span>
                      <span className="block mt-0.5 text-xs text-muted">{g.items.length} links</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}

function Topic({ group, headingRef }: { group: ResourceGroup; headingRef: React.Ref<HTMLHeadingElement> }) {
  const guide = guides[group.id];
  const at = ordered.indexOf(group);
  const prev = ordered[at - 1];
  const next = ordered[at + 1];
  return (
    <section aria-labelledby="topic-title" className="swap-in max-w-4xl">
      <a href="#topics" className={`${textLink} mb-4`}><ArrowLeft size={14} aria-hidden="true" /> All topics</a>
      <div className="flex items-start gap-5 mb-6">
        <div className="w-28 h-[68px] shrink-0 rounded-lg bg-surface border border-line p-1.5">
          <ResourceIllustration id={group.id} />
        </div>
        <div className="min-w-0">
          <h2 id="topic-title" ref={headingRef} tabIndex={-1} className="text-3xl md:text-4xl text-foreground leading-[1] mb-2 outline-none">{group.title}</h2>
          <p className="text-secondary">{group.description}</p>
        </div>
      </div>

      {guide && <GuideBlock guide={guide} />}
      {guide && <h3 className="text-lg font-medium text-foreground mb-2">Further reading</h3>}
      <LinkList items={group.items} />

      <ul aria-label="Link types" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
        {(Object.keys(TYPE_ICON) as (keyof typeof TYPE_ICON)[]).map((k) => {
          const LegendIcon = TYPE_ICON[k];
          return (
            <li key={k} className="inline-flex items-center gap-1.5">
              <LegendIcon size={15} aria-hidden="true" /> {TYPE_LABEL[k]}
            </li>
          );
        })}
      </ul>

      <nav aria-label="More topics" className="mt-10 pt-4 border-t border-line flex flex-wrap justify-between gap-x-6">
        {prev ? <a href={`#${prev.id}`} className={textLink}><ArrowLeft size={14} aria-hidden="true" /> {prev.title}</a> : <span />}
        {next && <a href={`#${next.id}`} className={textLink}>{next.title} <ArrowRight size={14} aria-hidden="true" /></a>}
      </nav>
    </section>
  );
}

export default function ResourcesPage() {
  const total = resourceGroups.reduce((n, g) => n + g.items.length, 0);
  const [activeId, setActiveId] = useState<string | null>(null); // null = the overview
  const shownId = useRef<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [query, setQuery] = useState('');
  const q = query.trim().length >= 2 ? query.trim() : '';

  // Matching links and guide lines in every topic
  const results = useMemo(() => {
    if (!q) return [];
    const needle = q.toLowerCase();
    return resourceGroups
      .map((g) => ({
        group: g,
        links: g.items.filter((i) => i.title.toLowerCase().includes(needle)),
        lines: guideLines(guides[g.id]).filter((l) => l.toLowerCase().includes(needle)),
      }))
      .filter((r) => r.links.length || r.lines.length || r.group.title.toLowerCase().includes(needle));
  }, [q]);

  // Each topic has its own address (/resources#workup), so it can be shared and the Back button works
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      setActiveId(ids.includes(id) ? id : null);
      setQuery('');
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  // Move to what was just opened: the topic's title, or on the way back the card it was opened from
  useEffect(() => {
    const before = shownId.current;
    shownId.current = activeId;
    if (before === activeId) return;
    const target = activeId ? headingRef.current : document.getElementById(`card-${before}`);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [activeId]);

  const group = resourceGroups.find((g) => g.id === activeId);

  return (
    <main id="main" className={pageMain}>
      <div className="max-w-6xl mx-auto">
        <PageHeader
          title="Resources"
          className="mb-8"
          intro={<>Practical references we use in the lab, from NMR impurity tables and column chromatography to Schlenk line technique and
            catalysis tests. Open to everyone; {total} links in {resourceGroups.length} topics, checked every month.</>}
        />

        <div className="relative max-w-2xl mb-10">
          <label htmlFor="resource-search" className="sr-only">Search guides and links</label>
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true" />
          <input
            id="resource-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search, e.g. streaking, Celite, degas"
            className="w-full h-12 pl-11 pr-3 rounded-lg bg-surface border border-line text-base text-foreground placeholder:text-muted"
          />
        </div>

        {q ? (
          <section aria-labelledby="results-title" className="swap-in max-w-4xl" aria-live="polite">
            <h2 id="results-title" className="text-3xl md:text-4xl text-foreground leading-[1] mb-6">
              {results.length ? `Results for “${q}”` : `Nothing found for “${q}”`}
            </h2>
            <div className="space-y-10">
              {results.map(({ group: g, links, lines }) => (
                <div key={g.id}>
                  <h3 className="text-lg font-medium text-foreground mb-3">
                    <a href={`#${g.id}`} onClick={() => setQuery('')} className="hover:text-accent underline underline-offset-4 decoration-1 decoration-[var(--line)] hover:decoration-[var(--accent)]">
                      {g.title}
                    </a>
                    <span className="ml-2 font-mono text-xs text-muted">{g.category}</span>
                  </h3>
                  {lines.length > 0 && (
                    <ul className="mb-4 space-y-2 text-secondary leading-relaxed">
                      {lines.map((l) => <li key={l} className="pl-3 border-l-2 border-line"><Mark text={l} q={q} /></li>)}
                    </ul>
                  )}
                  {links.length > 0 && <LinkList items={links} q={q} />}
                </div>
              ))}
            </div>
          </section>
        ) : group ? <Topic key={group.id} group={group} headingRef={headingRef} /> : <Overview />}
      </div>
    </main>
  );
}
