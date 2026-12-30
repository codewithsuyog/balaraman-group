import { patents, type Patent } from '@/app/data';

export const patentRows = patents;

export function PatentList({ rows }: { rows: Patent[] }) {
  return (
    <ul className="divide-y divide-[var(--line)] border-y border-line">
      {rows.map((p) => (
        <li key={p.number ?? p.title} className="py-5">
          <p className="font-mono text-xs text-muted mb-1 tabular-nums">
            <span className="text-accent">{p.type === 'Indian filing' && p.partner ? 'Indian filing with industry' : p.type}</span>
            {p.year && <> · {p.year}</>}
            {p.number && <> · {p.number}</>}
            {p.partner && <> · with {p.partner}</>}
          </p>
          <h3 className="text-base md:text-lg font-medium leading-snug text-foreground">{p.title}</h3>
          {p.inventors && <p className="text-sm text-secondary leading-relaxed mt-1">{p.inventors}</p>}
        </li>
      ))}
    </ul>
  );
}
