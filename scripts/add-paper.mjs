// Adds a paper from its DOI: node scripts/add-paper.mjs <doi> <theme id or "none">
// Details come from Crossref, the publishers' own registry. Cover and scheme pictures are added afterwards.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s.replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, n) => NAMED[n]).replace(/&#(x?)([\da-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)));
// Crossref text can hold tags (<i>, <sub>), doubly written codes (&amp;amp;), and stray spaces around the tags:
// "C(sp <sup> 3 </sup> )–H" must become "C(sp3)–H"
const clean = (s = '') => decode(decode(String(s)
  .replace(/\s*(<su[bp]>)/gi, '$1').replace(/(<[a-z][^>]*>)\s+/gi, '$1').replace(/\s+(<\/[a-z]+>)/gi, '$1')
  .replace(/([-‐–(])\s+(<[a-z])/gi, '$1$2').replace(/(<\/[a-z]+>)\s+([-‐–),.;:\]])/gi, '$1$2')
  .replace(/<\/?[a-z][^>]*>/gi, ''))).replace(/\s+/g, ' ').trim();

export const cleanDoi = (doi) => String(doi ?? '').trim().replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, '');

export function toPaper(w, number, doi, theme) {
  const year = (w['published-print'] ?? w.issued ?? w['published-online'])?.['date-parts']?.[0]?.[0];
  const paper = {
    number, title: clean(w.title?.[0]), authors: (w.author ?? []).map((a) => clean(a.name ?? `${a.given ?? ''} ${a.family ?? ''}`)).join(', '),
    journal: clean(w['container-title']?.[0]), year: String(year ?? ''), volume: String(w.volume ?? ''), pages: clean(w.page ?? w['article-number']), doi, theme,
  };
  return Object.fromEntries(Object.entries(paper).filter(([, v]) => v !== ''));
}

export async function lookUp(doi) {
  const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, { signal: AbortSignal.timeout(30_000) });
  if (res.status === 404) throw new Error(`Crossref does not know the DOI ${doi}. Check it on the journal's page. A brand new paper can take a day or two to appear.`);
  if (!res.ok) throw new Error(`Crossref is not answering now (${res.status}). Try again later.`);
  return (await res.json()).message;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const doi = cleanDoi(process.argv[2]);
    const theme = process.argv[3];
    if (!/^10\.\d{4,}\/\S+$/.test(doi) || !theme) throw new Error('Give a DOI such as 10.1021/acs.orglett.6c01234, and a research theme (or "none").');
    const papers = readdirSync('content/papers').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`content/papers/${f}`, 'utf8')));
    const same = papers.find((p) => cleanDoi(p.doi).toLowerCase() === doi.toLowerCase());
    if (same) throw new Error(`This paper is already on the site, as number ${same.number}.`);
    const paper = toPaper(await lookUp(doi), Math.max(0, ...papers.map((p) => Number(p.number))) + 1, doi, theme);
    if (!/Balaraman/i.test(paper.authors ?? '')) throw new Error(`Dr. Balaraman is not an author of this paper: "${paper.title}". Check the DOI.`);
    writeFileSync(`content/papers/${paper.number}.json`, `${JSON.stringify(paper, null, 2)}\n`);
    console.log(`Added paper ${paper.number}: ${paper.title}`);
  } catch (e) {
    console.error(`\nNo paper was added. ${e.message}\n`);
    process.exitCode = 1;
  }
}
