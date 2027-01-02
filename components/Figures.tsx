import Link from 'next/link';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { SectionHeading } from '@/components/ui';

// A titled row of figures: the publication record on the PI page, the people on the Group members and Alumni pages
export function Figures({ id, title, link, items }: { id: string; title: string; link?: { href: string; label: string }; items: [string, number][] }) {
  return (
    <section aria-labelledby={id}>
      <SectionHeading id={id} className="mb-5" action={link && <Link href={link.href} className="shrink-0 text-accent hover:underline underline-offset-4">{link.label}</Link>}>{title}</SectionHeading>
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
