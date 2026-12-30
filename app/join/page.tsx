import Link from 'next/link';
import { Mail, ArrowUpRight } from 'lucide-react';
import { PageHeader, SectionHeading, pageMain } from '@/components/ui';
import { lab, pi } from '../data';

export default function JoinPage() {
  return (
    <main id="main" className={pageMain}>
      <div className="max-w-5xl mx-auto">
        <PageHeader
          title="Join the lab"
          intro={lab.joinIntro}
        />

        <section aria-labelledby="routes" className="mb-14">
          <SectionHeading id="routes">Ways to join</SectionHeading>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lab.waysToJoin.map((r) => (
              <li key={r.title} className="p-5 md:p-6 rounded-lg bg-surface border border-line">
                <h3 className="text-lg font-medium text-foreground mb-2">{r.title}</h3>
                <p className="text-secondary leading-relaxed">{r.text}</p>
                {r.links && r.links.length > 0 && (
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {r.links.map((l) => (
                      <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline underline-offset-4">
                        {l.label} <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="openings" className="mb-14">
          <SectionHeading id="openings">Current openings</SectionHeading>
          {(lab.openings?.length ?? 0) > 0 && (
            <ul className="mb-6 max-w-3xl divide-y divide-[var(--line)] border-y border-line">
              {lab.openings!.map((o) => (
                <li key={o.title} className="py-4">
                  <h3 className="text-lg font-medium text-foreground">{o.title}</h3>
                  {o.details && <p className="text-secondary leading-relaxed mt-1">{o.details}</p>}
                  {o.deadline && <p className="text-sm text-muted mt-1">Apply by {o.deadline}</p>}
                  {o.link && (
                    <a href={o.link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-accent hover:underline underline-offset-4" aria-label={`Details: ${o.title}`}>
                      Details <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="text-secondary leading-relaxed max-w-3xl">
            Openings may be posted on the lab&apos;s{' '}
            <a href={pi.links.x} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">X</a> or{' '}
            <a href={pi.links.linkedin} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">LinkedIn</a>.
            You can also email Dr. Balaraman to ask.
          </p>
        </section>

        <section aria-labelledby="apply" className="mb-14">
          <SectionHeading id="apply">How to apply</SectionHeading>
          <p className="text-secondary mb-4">Email Dr. Balaraman with:</p>
          <ol className="list-decimal pl-5 space-y-2 text-foreground max-w-3xl marker:text-muted">
            {lab.howToApply.map((a) => <li key={a}>{a}</li>)}
          </ol>
          <a
            href="mailto:eb.raman@iisertirupati.ac.in?subject=Joining%20the%20lab"
            className="mt-8 inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-accent-fill text-on-accent font-medium transition duration-(--dur-fast) hover:opacity-90 active:scale-[0.98]"
          >
            <Mail size={16} aria-hidden="true" /> Email Dr. Balaraman
          </a>
        </section>

        <p className="text-secondary">
          Want to see what the group works on first? Read about our{' '}
          <Link href="/research" className="text-accent underline underline-offset-4">research</Link> and meet the{' '}
          <Link href="/team" className="text-accent underline underline-offset-4">people</Link>.
        </p>
      </div>
    </main>
  );
}
