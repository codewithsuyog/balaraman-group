import Image from 'next/image';
import type { ReactNode } from 'react';
import { FileText, GraduationCap, Mail } from 'lucide-react';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { pi, piStats } from '../data';
import { AwardMedal, MedalDefs } from '@/components/AwardMedal';
import styles from './pi.module.css';

// "2018 - 2022" in the form reads "2018–2022" on the page
const years = (text: string) => text.replace(/ - (?=\d)/, '–').replace(' - ', ' – ');

// Section title with the hexagon of the lab's logo
function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="flex items-center gap-3 text-3xl md:text-4xl text-foreground leading-tight mb-7">
      <svg viewBox="0 0 24 26" className="w-7 shrink-0" aria-hidden="true"><path d="M12 1.5l10.5 6v11L12 24.5l-10.5-6v-11Z" fill="var(--accent)" /><path d="M12 7.5l5.2 3v5.5L12 19l-5.2-3v-5.5Z" fill="none" stroke="var(--background)" strokeWidth="1.8" /></svg>
      {children}
    </h2>
  );
}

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
    <section className="relative isolate">
      {/* The campus wall with scientists' names cut into the concrete */}
      <div className="absolute inset-0 -z-10 overflow-hidden bg-[#1f1b16]" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-[max(26.5vw,20rem)] mask-b-from-55% mask-b-to-95% mask-no-repeat">
          <Image src="/images/pi/campus-wall.webp" alt="" fill priority sizes="(max-width: 700px) 1200px, 100vw" className="object-cover object-left" />
          <div className="absolute inset-0 bg-linear-to-r from-black/35 via-black/65 to-black/50" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-[#d08a2c]" />
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-32 md:pt-24 lg:pt-28 pb-10 md:pb-0 grid grid-cols-1 md:grid-cols-[15rem_1fr] lg:grid-cols-[19rem_1fr] gap-8 md:gap-10 lg:gap-14">
        <div className={`${styles.mount} w-52 sm:w-60 md:w-full md:-mb-24 lg:-mb-28 self-end`}>
          <div className="relative aspect-4/5 overflow-hidden rounded-[2px]">
            <Image
              src="/images/pi/PI Photo 2.webp"
              alt="Dr. Ekambaram Balaraman, Principal Investigator of Raman's Research Lab at IISER Tirupati"
              fill
              priority
              sizes="(max-width: 1024px) 480px, 608px"
              className="object-cover object-center"
            />
          </div>
        </div>

        <div className="md:py-10 lg:py-12 text-white">
          <p className="text-base text-[#f6c978] mb-3">Principal investigator</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl leading-[1.04] mb-4">Dr. Ekambaram Balaraman</h1>
          <p className="text-lg md:text-xl text-white/90 mb-5">{pi.jobTitle}, {pi.department}, IISER Tirupati</p>
          <p className="text-lg text-white/85 leading-relaxed max-w-2xl mb-7">{pi.summary}</p>
          <div className="flex flex-wrap gap-2.5">
            <a href={pi.links.cv} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#f5a524] text-[#161513] font-medium transition-opacity hover:opacity-90"><FileText size={17} aria-hidden="true" /> View CV</a>
            {[
              { href: 'mailto:eb.raman@iisertirupati.ac.in', label: 'eb.raman@iisertirupati.ac.in', icon: <Mail size={17} aria-hidden="true" /> },
              { href: pi.links.googleScholar, label: 'Google Scholar', icon: <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269z"/><circle cx="12" cy="16.5" r="5.5"/></svg> },
              { href: `https://orcid.org/${pi.links.orcid}`, label: 'ORCID', icon: <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-1.847-1.188-3.722-3.978-3.722h-2.341z"/></svg> },
            ].map(({ href, label, icon }) => (
              <a key={label} href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })} className="inline-flex items-center gap-2 h-11 px-4 rounded-lg border border-white/35 bg-black/25 text-white hover:bg-white/15 transition-colors">{icon} {label}</a>
            ))}
          </div>
        </div>
      </div>
    </section>

    <div className="max-w-6xl mx-auto px-6 pb-20">
      <div className="md:pl-[17.5rem] lg:pl-[22.5rem] pt-8">
        <dl className="grid grid-cols-2 sm:flex sm:justify-between gap-x-6 gap-y-5">
          {([['Publications', piStats.publications], ['Citations', piStats.citations], ['h-index', piStats.hIndex], ['US patents granted', piStats.grantedUSPatents]] as const).map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-secondary whitespace-nowrap">{label}</dt>
              <dd className="font-serif text-4xl lg:text-5xl font-bold lining-nums tabular-nums text-accent leading-tight"><AnimatedCounter target={value} formatCommas /></dd>
            </div>
          ))}
        </dl>
      </div>

      <section aria-labelledby="mentoring" className="mt-14">
        <h2 id="mentoring" className="sr-only">People mentored</h2>
        <ul className="flex flex-wrap gap-x-8 gap-y-2 py-4 border-y border-line text-secondary">
          {([[piStats.phdCompleted, 'Ph.D. completed'], [piStats.phdPursuing, 'Ph.D. pursuing'], [piStats.currentPostdocs, 'current postdocs'], [piStats.mscAlumni, 'M.Sc. thesis alumni'], [piStats.formerProjectFellows, 'former project fellows']] as const).map(([n, label]) => (
            <li key={label}><strong className="font-semibold text-foreground tabular-nums">{n}</strong> {label}</li>
          ))}
        </ul>
      </section>

      <div className="mt-14 grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-x-14 gap-y-14">
        <section aria-labelledby="career">
          <Heading id="career">Career</Heading>
          <ol className="relative ml-2 border-l-2 border-[var(--accent)]">
            {pi.career.map((item, i) => (
              <li key={item.years} className="relative pl-8 pb-8 last:pb-0">
                <span aria-hidden="true" className={`absolute -left-[11px] top-1 size-5 rounded-full border-[3px] border-[var(--accent)] ${i === 0 ? 'bg-accent ring-4 ring-[var(--accent)]/20' : 'bg-background'}`} />
                <p className="font-serif text-lg font-bold lining-nums text-accent leading-snug">{years(item.years)}</p>
                <p className="mt-0.5 text-lg font-medium text-foreground leading-snug">{item.role}</p>
                <p className="mt-1 text-secondary leading-relaxed">{item.place}</p>
                {item.details && <p className="mt-1 text-sm text-muted leading-relaxed">{item.details}</p>}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="education">
          <Heading id="education">Education and training</Heading>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pi.education.map((item) => (
              <li key={item.years} className="relative overflow-hidden rounded-lg border border-line bg-surface p-5">
                <GraduationCap aria-hidden="true" size={76} strokeWidth={1} className="absolute -right-3 -top-3 text-accent opacity-15" />
                <p className="font-serif text-lg font-bold lining-nums text-accent">{years(item.years)}</p>
                <p className="mt-1 text-lg font-medium text-foreground leading-snug">{item.role}</p>
                <p className="mt-1 text-secondary leading-relaxed">{item.place}</p>
                {item.details && <p className="mt-3 pt-3 border-t border-line text-sm text-muted leading-relaxed">{item.details}</p>}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section aria-labelledby="honours" className="mt-20">
        <MedalDefs />
        <Heading id="honours">Honours and awards</Heading>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pi.awards.map((h) => (
            <li key={h.title} className="flex items-center gap-4 rounded-lg border border-line bg-surface p-4">
              <AwardMedal year={h.year} className="w-16 shrink-0" />
              <p className="text-foreground leading-snug">{h.title}{h.year && <span className="sr-only">, {h.year}</span>}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-20 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-x-14 gap-y-16 items-center">
        <section aria-labelledby="courses">
          <Heading id="courses">Courses taught</Heading>
          <div className={styles.board}>
            <ul className="relative z-10 space-y-4">
              {pi.courses.map((c) => (
                <li key={c.code}>
                  <span className="block text-sm text-[#f6d27a]">{c.code}</span>
                  <span className="font-serif italic text-2xl md:text-3xl leading-tight">{c.name}</span>
                </li>
              ))}
            </ul>
            {/* Chalk sketch: an octahedral complex */}
            <svg viewBox="0 0 120 130" fill="none" stroke="#f4f1e6" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="hidden sm:block absolute right-6 top-1/2 -translate-y-1/2 w-32 md:w-36 opacity-80">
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
    </main>
  );
}
