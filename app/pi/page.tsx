import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { FileText, Mail } from 'lucide-react';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { pi, piStats } from '../data';
import { chipClass, pageMain, SectionHeading } from '@/components/ui';
import styles from './pi.module.css';

// "2018 - 2022" in the form reads "2018–2022" on the page
const years = (text: string) => text.replace(/ - (?=\d)/, '–').replace(' - ', ' – ');

const headingClass = 'text-3xl md:text-4xl text-foreground leading-tight mb-7';

// One timeline for career, education and awards: a line with a dot per entry, each entry a card headed by its date
function Timeline({ items }: { items: { when: string; body: ReactNode }[] }) {
  return (
    <ol className="relative space-y-4 pl-8 before:absolute before:left-[7px] before:top-6 before:bottom-6 before:w-0.5 before:rounded-full before:bg-linear-to-b before:from-[var(--accent)] before:to-[var(--line)]">
      {items.map(({ when, body }, i) => (
        <li key={when} className="relative rounded-lg border border-line bg-surface px-5 py-4">
          <span aria-hidden="true" className={`absolute -left-[33px] top-[1.375rem] size-4 rounded-full border-[3px] border-[var(--accent)] ring-4 ring-[var(--background)] ${i === 0 ? 'bg-accent' : 'bg-background'}`} />
          {when && <p className="mb-1 font-serif text-xl font-semibold leading-7 text-accent lining-nums">{when}</p>}
          {body}
        </li>
      ))}
    </ol>
  );
}

// A titled row of figures: the publication record, and the people trained in the group
function Figures({ id, title, link, items }: { id: string; title: string; link: { href: string; label: string }; items: [string, number][] }) {
  return (
    <section aria-labelledby={id}>
      <SectionHeading id={id} className="mb-5" action={<Link href={link.href} className="shrink-0 text-accent hover:underline underline-offset-4">{link.label}</Link>}>{title}</SectionHeading>
      <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line ${items.length === 5 ? 'md:grid-cols-5' : 'md:grid-cols-4'}`}>
        {items.map(([label, value]) => (
          <div key={label} className="flex flex-col justify-between gap-1 bg-surface p-5 max-md:odd:last:col-span-2">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-3xl md:text-4xl font-medium tabular-nums text-foreground"><AnimatedCounter target={value} formatCommas /></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const posts = (items: typeof pi.career | typeof pi.education) => items.map((item) => ({
  when: years(item.years),
  body: (
    <>
      <p className="font-medium text-foreground leading-6">{item.role}</p>
      <p className="mt-0.5 text-secondary leading-relaxed">{item.place}</p>
      {'details' in item && item.details && <p className="mt-1 text-sm text-muted leading-relaxed">{item.details}</p>}
    </>
  ),
}));

// Awards of the same year share one point on the timeline
const awardYears = [...new Set(pi.awards.map((a) => a.year ?? ''))].map((year) => ({
  when: year.replace('-', '–'),
  body: (
    <ul className="space-y-2">
      {pi.awards.filter((a) => (a.year ?? '') === year).map((a) => <li key={a.title} className="text-foreground leading-6">{a.title}</li>)}
    </ul>
  ),
}));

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
    <div className={pageMain}>
      <div className="max-w-6xl mx-auto">
        <header className="grid grid-cols-1 md:grid-cols-[16rem_1fr] lg:grid-cols-[20rem_1fr] gap-8 md:gap-10 lg:gap-14">
          <div className="relative aspect-4/5 w-56 md:w-full overflow-hidden rounded-lg bg-raised">
            <Image
              src="/images/pi/PI Photo 2.webp"
              alt="Dr. Ekambaram Balaraman, Principal Investigator of Raman's Research Lab at IISER Tirupati"
              fill
              priority
              sizes="(max-width: 1024px) 512px, 640px"
              className="object-cover object-center"
            />
          </div>

          <div className="self-center">
            <p className="text-sm text-muted mb-3">Principal investigator</p>
            <h1 className="text-4xl lg:text-6xl text-foreground leading-[1.04] mb-3">Dr. Ekambaram Balaraman</h1>
            <p className="text-lg text-secondary mb-5">{pi.jobTitle}, {pi.department}, IISER Tirupati</p>
            <p className="text-lg lg:text-xl text-foreground leading-relaxed max-w-2xl mb-6">{pi.summary}</p>
            <div className="flex flex-wrap gap-2">
              <a href={pi.links.cv} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-foreground text-background text-sm font-medium transition-opacity hover:opacity-90"><FileText size={16} aria-hidden="true" /> View CV</a>
              {[
                { href: 'mailto:eb.raman@iisertirupati.ac.in', label: 'eb.raman@iisertirupati.ac.in', icon: <Mail size={16} aria-hidden="true" /> },
                { href: pi.links.googleScholar, label: 'Google Scholar', icon: <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269z"/><circle cx="12" cy="16.5" r="5.5"/></svg> },
                { href: `https://orcid.org/${pi.links.orcid}`, label: 'ORCID', icon: <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-1.847-1.188-3.722-3.978-3.722h-2.341z"/></svg> },
              ].map(({ href, label, icon }) => (
                <a key={label} href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })} className={`h-10 px-4 gap-2 text-sm ${chipClass()}`}>{icon} {label}</a>
              ))}
            </div>

          </div>
        </header>

        <div className="mt-14 md:mt-16 space-y-12">
          <Figures
            id="publications"
            title="Publications"
            link={{ href: '/publications', label: 'See all publications' }}
            items={[['Publications', piStats.publications], ['Citations', piStats.citations], ['h-index', piStats.hIndex], ['US patents granted', piStats.grantedUSPatents]]}
          />
          <Figures
            id="mentoring"
            title="Students and researchers"
            link={{ href: '/team', label: 'Meet the group' }}
            items={[['Ph.D. completed', piStats.phdCompleted], ['Ph.D. pursuing', piStats.phdPursuing], ['Current postdocs', piStats.currentPostdocs], ['M.Sc. thesis alumni', piStats.mscAlumni], ['Former project fellows', piStats.formerProjectFellows]]}
          />
        </div>

        <div className="mt-14 md:mt-16 grid grid-cols-1 lg:grid-cols-2 gap-x-14 gap-y-14">
          <section aria-labelledby="career">
            <h2 id="career" className={headingClass}>Career</h2>
            <Timeline items={posts(pi.career)} />
          </section>
          <section aria-labelledby="education">
            <h2 id="education" className={headingClass}>Education</h2>
            <Timeline items={posts(pi.education)} />
          </section>
        </div>

        <div className="mt-16 md:mt-20 grid grid-cols-1 lg:grid-cols-2 gap-x-14 gap-y-14">
          <section aria-labelledby="honours">
            <h2 id="honours" className={headingClass}>Honours and awards</h2>
            <Timeline items={awardYears} />
          </section>
          <div className="space-y-14 lg:sticky lg:top-28 lg:self-start">
            <section aria-labelledby="courses">
              <h2 id="courses" className={headingClass}>Courses taught</h2>
          <div className={styles.board}>
            <ul className="relative z-10 space-y-4">
              {pi.courses.map((c) => (
                <li key={c.code}>
                  <span className="block text-sm text-[#f6d27a]">{c.code}</span>
                  <span className="font-serif italic text-2xl leading-tight">{c.name}</span>
                </li>
              ))}
            </ul>
            {/* Chalk sketch: an octahedral complex */}
            <svg viewBox="0 0 120 130" fill="none" stroke="#f4f1e6" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="hidden sm:block lg:hidden xl:block absolute right-5 top-1/2 -translate-y-1/2 w-28 opacity-80">
              <path d="M60 52V24M60 78v28" /><path d="M48 60 22 46M72 70l26 14" strokeWidth="6" strokeLinecap="butt" strokeDasharray="1.5 3" /><path d="M50 72 26 88l6 5ZM70 58l22-16 6 6Z" fill="#f4f1e6" />
              <g fill="#f4f1e6" stroke="none" fontSize="16" fontStyle="italic" textAnchor="middle" className="font-serif">
                <text x="60" y="71" fontSize="20" fill="#f6d27a">M</text><text x="60" y="18">L</text><text x="60" y="124">L</text><text x="14" y="46">L</text><text x="107" y="92">L</text><text x="18" y="100">L</text><text x="104" y="42">L</text>
              </g>
            </svg>
            <span className={styles.tray} aria-hidden="true" />
          </div>
            </section>
        <figure className="relative pt-10">
          <span aria-hidden="true" className="absolute -top-6 -left-2 font-serif text-[9rem] leading-none text-accent opacity-25 select-none">“</span>
          <blockquote className="relative font-serif text-3xl md:text-4xl text-foreground leading-snug text-balance">{pi.quote}</blockquote>
          <figcaption className="mt-5 text-secondary">Dr. Ekambaram Balaraman</figcaption>
        </figure>
          </div>
        </div>
      </div>
    </div>
    </main>
  );
}
