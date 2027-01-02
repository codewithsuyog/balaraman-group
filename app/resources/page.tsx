'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight, Check, Search, X } from 'lucide-react';
import { linkSections, resourceGroups, type Resource, type ResourceGroup } from '../resources';
import { guides, type Guide } from '../resource-guides';
import { ResourceIllustration } from '@/components/ResourceIllustrations';
import { PageHeader, cardHover, pageMain } from '@/components/ui';

// Where a link goes, in words: "Paper", "PDF, epfl.ch" or the site's name
const sourceOf = (url: string) => {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, '');
  if (host === 'doi.org') return 'Paper';
  return pathname.toLowerCase().endsWith('.pdf') ? `PDF, ${host}` : host;
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Highlight every case-insensitive match of the search term
function Mark({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRe(q)})`, 'gi'));
  return <>{parts.map((part, i) => (i % 2 ? <mark key={i} className="bg-accent-fill/25 text-inherit rounded-sm">{part}</mark> : part))}</>;
}

function LinkList({ items, q = '' }: { items: Resource[]; q?: string }) {
  return (
    <ul className="divide-y divide-[var(--line)]">
      {items.map((item) => (
        <li key={item.url}>
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="group flex items-start justify-between gap-4 py-3">
            <span>
              <span className="block leading-snug text-foreground group-hover:text-accent transition-colors"><Mark text={item.title} q={q} /></span>
              <span className="block mt-1 text-sm text-muted break-words">{sourceOf(item.url)}</span>
            </span>
            <ArrowUpRight size={16} className="shrink-0 mt-1 text-muted group-hover:text-accent" aria-label="Opens in a new tab" role="img" />
          </a>
        </li>
      ))}
    </ul>
  );
}

// "Amines streak: add 1% Et₃N" -> the part before the colon stands out, so a list can be scanned.
// A colon inside brackets, as in "(CDCl₃: 7.26 ppm)", is not a lead.
function Line({ text }: { text: string }) {
  const at = text.indexOf(': ');
  const lead = text.slice(0, at);
  if (at < 0 || lead.split('(').length !== lead.split(')').length) return <>{text}</>;
  return <><span className="font-medium text-foreground">{lead}:</span>{text.slice(at + 1)}</>;
}

const sectionTitle = 'font-serif font-semibold text-2xl md:text-3xl text-foreground leading-tight';
const subTitle = 'text-base font-medium text-foreground';

function GuideBlock({ guide }: { guide: Guide }) {
  return (
    <section aria-labelledby="brief-title" className="rounded-lg bg-surface border border-line p-5 md:p-8">
      <h3 id="brief-title" className={`${sectionTitle} mb-3`}>In brief</h3>
      <p className="max-w-3xl text-lg text-foreground leading-relaxed">{guide.summary}</p>

      <h4 className={`${subTitle} mt-8 mb-4`}>Key steps</h4>
      <ol className="max-w-3xl space-y-3">
        {guide.steps.map((x, i) => (
          <li key={x} className="flex gap-3 text-secondary leading-relaxed">
            <span aria-hidden="true" className="shrink-0 size-7 grid place-items-center rounded-full border border-line text-sm tabular-nums text-accent">{i + 1}</span>
            <span><Line text={x} /></span>
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 pt-6 border-t border-line">
        {([['Tips', guide.tips, Check, 'text-accent'], ['Common mistakes', guide.mistakes, X, 'text-muted']] as const).map(([title, lines, Icon, tone]) => (
          <div key={title}>
            <h4 className={`${subTitle} mb-4`}>{title}</h4>
            <ul className="space-y-3">
              {lines.map((x) => (
                <li key={x} className="flex gap-3 text-secondary leading-relaxed">
                  <Icon size={18} className={`shrink-0 mt-1 ${tone}`} aria-hidden="true" />
                  <span><Line text={x} /></span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function MoreInformation({ items, ref }: { items: Resource[]; ref: React.Ref<HTMLHeadingElement> }) {
  return (
    <section aria-labelledby="more-title" className="mt-12">
      <h3 id="more-title" ref={ref} tabIndex={-1} className={`${sectionTitle} mb-2 scroll-mt-32 outline-none!`}>More information</h3>
      {linkSections.map((name) => {
        const links = items.filter((i) => i.section === name);
        return links.length > 0 && (
          <div key={name} className="grid grid-cols-1 md:grid-cols-[11rem_1fr] gap-x-8 py-4 border-t border-line first-of-type:border-t-0">
            <h4 className={`${subTitle} md:pt-3`}>{name}</h4>
            <LinkList items={links} />
          </div>
        );
      })}
    </section>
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
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                    <ResourceIllustration id={g.id} className="size-10" />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-snug text-foreground group-hover:text-accent">{g.title}</span>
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
  const moreRef = useRef<HTMLHeadingElement>(null);
  return (
    <section aria-labelledby="topic-title" className="swap-in max-w-5xl">
      <a href="#topics" className={`${textLink} mb-4`}><ArrowLeft size={14} aria-hidden="true" /> All topics</a>
      <div className="flex items-start gap-5 mb-6">
        <div className="shrink-0 rounded-lg bg-surface border border-line p-3">
          <ResourceIllustration id={group.id} className="size-12" />
        </div>
        <div className="min-w-0">
          <h2 id="topic-title" ref={headingRef} tabIndex={-1} className="text-3xl md:text-4xl text-foreground leading-[1] mb-2 outline-none!">{group.title}</h2>
          <p className="text-secondary">{group.description}</p>
          <button
            type="button"
            className={textLink}
            onClick={() => { moreRef.current?.focus({ preventScroll: true }); moreRef.current?.scrollIntoView({ block: 'start' }); }}
          >
            More information <ArrowDown size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {guide && <GuideBlock guide={guide} />}
      <MoreInformation items={group.items} ref={moreRef} />

      <nav aria-label="More topics" className="mt-10 pt-4 border-t border-line flex flex-wrap justify-between gap-x-6">
        {prev ? <a href={`#${prev.id}`} className={textLink}><ArrowLeft size={14} aria-hidden="true" /> {prev.title}</a> : <span />}
        {next && <a href={`#${next.id}`} className={textLink}>{next.title} <ArrowRight size={14} aria-hidden="true" /></a>}
      </nav>
    </section>
  );
}

export default function ResourcesPage() {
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
            catalysis tests. Open to everyone.</>}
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
