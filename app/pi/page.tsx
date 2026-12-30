import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { pi, piStats } from '../data';
import { pageMain } from '@/components/ui';

export default function PIPage() {
  return (
    <main id="main">
    {/* This page is the PI's profile; the PI photo is its main image (used by search engines) */}
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url: 'https://www.ebalaraman.com/pi',
          mainEntity: { '@id': 'https://www.ebalaraman.com/#person' },
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: 'https://www.ebalaraman.com/pi-photo.webp',
            width: 1024,
            height: 619,
            caption: `Dr. Ekambaram Balaraman, ${pi.jobTitle.replace('&', 'and')}, ${pi.department}, IISER Tirupati`,
          },
        }),
      }}
    />
    <section className={pageMain}>
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">

        <div className="flex flex-col">
          <div className="w-full aspect-square rounded-lg overflow-hidden relative bg-raised">
            <Image
              src="/images/pi/PI Photo 2.webp"
              alt="Dr. Ekambaram Balaraman, Principal Investigator of Raman's Research Lab at IISER Tirupati"
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover object-center"
            />
          </div>

          <div className="mt-5 flex items-center gap-2">
            <a href={pi.links.googleScholar} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg border border-line flex items-center justify-center text-secondary hover:text-foreground hover:bg-raised transition-colors" title="Google Scholar" aria-label="Google Scholar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269z"/><circle cx="12" cy="16.5" r="5.5"/></svg>
            </a>
            <a href={`https://orcid.org/${pi.links.orcid}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg border border-line flex items-center justify-center text-secondary hover:text-foreground hover:bg-raised transition-colors" title="ORCID" aria-label="ORCID">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-1.847-1.188-3.722-3.978-3.722h-2.341z"/></svg>
            </a>
            <a href="mailto:eb.raman@iisertirupati.ac.in" className="ml-1 text-sm font-mono text-secondary hover:text-accent transition-colors">eb.raman@iisertirupati.ac.in</a>
          </div>
        </div>

        <div className="lg:col-span-2 flex flex-col">
          <p className="text-sm text-muted mb-3">Principal investigator</p>
          <h1 className="text-4xl md:text-6xl text-foreground leading-[1.04] mb-3">Dr. Ekambaram Balaraman</h1>
          <p className="text-lg text-secondary mb-8">{pi.jobTitle}, {pi.department}, IISER Tirupati</p>

          <p className="text-xl md:text-2xl text-foreground leading-relaxed mb-12 max-w-2xl">
            {pi.summary}
          </p>

          {/* Scholarly metrics: plain figures, accent only on citations */}
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line rounded-lg overflow-hidden border border-line mb-4">
            <div className="bg-surface p-5">
              <dt className="text-sm text-muted mb-1">Publications</dt>
              <dd className="text-3xl font-medium tabular-nums text-foreground"><AnimatedCounter target={piStats.publications} suffix="+" /></dd>
            </div>
            <div className="bg-surface p-5">
              <dt className="text-sm text-muted mb-1">Citations</dt>
              <dd className="text-3xl font-medium tabular-nums text-accent"><AnimatedCounter target={piStats.citations} formatCommas /></dd>
            </div>
            <div className="bg-surface p-5">
              <dt className="text-sm text-muted mb-1">h-index</dt>
              <dd className="text-3xl font-medium tabular-nums text-foreground"><AnimatedCounter target={piStats.hIndex} /></dd>
            </div>
            <div className="bg-surface p-5">
              <dt className="text-sm text-muted mb-1">US patents granted</dt>
              <dd className="text-3xl font-medium tabular-nums text-foreground"><AnimatedCounter target={piStats.grantedUSPatents} /></dd>
            </div>
          </dl>
          <p className="font-mono text-xs text-muted mb-12 tabular-nums">
            {piStats.phdCompleted} Ph.D. completed · {piStats.phdPursuing} Ph.D. pursuing · {piStats.currentPostdocs} current postdocs · {piStats.mscAlumni} M.Sc. thesis alumni · {piStats.formerProjectFellows} former project fellows
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-12 mb-14">
            <section aria-labelledby="career" className="reveal">
              <h2 id="career" className="text-3xl text-foreground leading-[1] mb-4">Career</h2>
              <ol className="divide-y divide-[var(--line)] border-y border-line">
                {pi.career.map((item) => (
                  <li key={item.years} className="py-4 grid grid-cols-[7.5rem_1fr] gap-4">
                    <span className="font-mono text-sm text-muted tabular-nums pt-0.5">{item.years}</span>
                    <div>
                      <p className="font-medium text-foreground leading-snug">{item.role}</p>
                      <p className="text-sm text-secondary leading-relaxed">{item.place}</p>
                      {item.details && <p className="text-sm text-muted leading-relaxed mt-1">{item.details}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="education" className="reveal">
              <h2 id="education" className="text-3xl text-foreground leading-[1] mb-4">Education</h2>
              <ol className="divide-y divide-[var(--line)] border-y border-line">
                {pi.education.map((item) => (
                  <li key={item.years} className="py-4 grid grid-cols-[7.5rem_1fr] gap-4">
                    <span className="font-mono text-sm text-muted tabular-nums pt-0.5">{item.years}</span>
                    <div>
                      <p className="font-medium text-foreground leading-snug">{item.role}</p>
                      <p className="text-sm text-secondary leading-relaxed">{item.place}</p>
                      {item.details && <p className="text-sm text-muted leading-relaxed mt-1">{item.details}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <blockquote className="mb-14 border-l-2 border-accent pl-5 max-w-2xl">
            <p className="text-lg text-foreground leading-relaxed">{pi.quote}</p>
          </blockquote>

          <section aria-labelledby="honours" className="reveal mb-14">
            <h2 id="honours" className="text-3xl text-foreground leading-[1] mb-4">
              Honours and awards <span className="font-mono text-sm text-muted ml-1 tabular-nums">{pi.awards.length}</span>
            </h2>
            <ul className="divide-y divide-[var(--line)] border-y border-line">
              {pi.awards.map((h) => (
                <li key={h.title} className="py-3.5 grid grid-cols-[7.5rem_1fr] gap-4">
                  <span className="font-mono text-sm text-muted tabular-nums pt-0.5">{h.year || '—'}</span>
                  <span className="text-foreground leading-relaxed">{h.title}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="courses" className="reveal mb-14">
            <h2 id="courses" className="text-3xl text-foreground leading-[1] mb-4">Courses taught</h2>
            <ul className="divide-y divide-[var(--line)] border-y border-line">
              {pi.courses.map((c) => (
                <li key={c.code} className="py-3.5 grid grid-cols-[7.5rem_1fr] gap-4">
                  <span className="font-mono text-sm text-muted">{c.code}</span>
                  <span className="text-foreground">{c.name}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex flex-wrap gap-3">
            <a href={pi.links.cv} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-foreground text-background font-medium transition-opacity hover:opacity-90">
              <ExternalLink size={16} /> View CV
            </a>
            <a href={pi.links.googleScholar} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-line text-foreground font-medium hover:bg-raised transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269z"/><circle cx="12" cy="16.5" r="5.5"/></svg>
              Google Scholar
            </a>
          </div>
        </div>
      </div>
    </section>
    </main>
  );
}
