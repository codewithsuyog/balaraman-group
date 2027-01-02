// A gold medal with the award year struck into it. Two years ("2021 & 2022") go on two lines; no year gives a star.
const SCALLOPS = Array.from({ length: 24 }, (_, i) => {
  const a = (i * Math.PI) / 12;
  return [(40 + 27 * Math.cos(a)).toFixed(2), (62 + 27 * Math.sin(a)).toFixed(2)];
});

// Shared gradients; draw once per page
export function MedalDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="medal-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f9e3a0" /><stop offset=".45" stopColor="#c58f2c" /><stop offset=".7" stopColor="#f0cd74" /><stop offset="1" stopColor="#9a6a1a" />
        </linearGradient>
        <radialGradient id="medal-face" cx=".35" cy=".3" r=".9">
          <stop offset="0" stopColor="#fdeebb" /><stop offset=".55" stopColor="#e6bd5c" /><stop offset="1" stopColor="#c8942f" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function AwardMedal({ year = '', className }: { year?: string; className?: string }) {
  const years = year.match(/\d{4}/g) ?? [];
  return (
    <svg viewBox="0 0 80 94" className={className} aria-hidden="true">
      <path d="M20 0h16l10 34-12 6Z" fill="#1f3350" /><path d="M25 0h5l11 36-4 2Z" fill="#f4ead2" />
      <path d="M60 0H44L34 34l12 6Z" fill="#8a3a12" /><path d="M55 0h-5L39 36l4 2Z" fill="#f4ead2" />
      {SCALLOPS.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="4" fill="url(#medal-rim)" />)}
      <circle cx="40" cy="62" r="27.5" fill="url(#medal-rim)" />
      <circle cx="40" cy="62" r="22.5" fill="url(#medal-face)" stroke="#9a6a1a" strokeWidth="1" />
      <circle cx="40" cy="62" r="20" fill="none" stroke="#a87722" strokeWidth=".8" strokeDasharray="1 2" />
      {years.length === 0 && <path d="M40 48.5l4 8.7 9.5 1.1-7 6.5 1.8 9.4-8.3-4.7-8.3 4.7 1.8-9.4-7-6.5 9.5-1.1Z" fill="#7a4d12" />}
      {years.map((y, i) => (
        <text key={y} x="40" y={years.length > 1 ? 60.5 + i * 12 : 67} textAnchor="middle" fontSize={years.length > 1 ? 11.5 : 14.5} fontWeight="700" fill="#4f300a" className="font-serif" style={{ fontVariantNumeric: 'lining-nums' }}>{y}</text>
      ))}
    </svg>
  );
}
