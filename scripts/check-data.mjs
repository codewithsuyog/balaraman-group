// Checks the site's data files for mistakes that are easy to make by hand. Run: npm run check
// Node 24+ reads the .ts data files directly (it strips the types), so this needs no packages.
import { existsSync } from 'node:fs';
import { publications } from '../app/publications_master.ts';
import { featuredPublications } from '../app/publications_featured.ts';
import { researchThemes } from '../app/research-themes.ts';
import { news, team } from '../app/data.ts';

const problems = [];
const bad = (msg) => problems.push(msg);
const image = (path, where) => {
  if (path && !existsSync(`public${path}`)) bad(`${where}: image not found: ${path}`);
};

// Papers: numbered 1..N with no gaps or repeats, complete, one DOI each
const byId = new Map();
const byDoi = new Map();
for (const p of publications) {
  if (byId.has(p.id)) bad(`[${p.id}] number used twice`);
  byId.set(p.id, p);
  for (const field of ['title', 'authors', 'journal', 'year']) if (!p[field]) bad(`[${p.id}] has no ${field}`);
  for (const field of ['title', 'authors', 'journal']) if (/&(amp|lt|gt|#\d+);/.test(p[field])) bad(`[${p.id}] ${field} contains an HTML code: ${p[field]}`);
  const doi = p.doi.toLowerCase();
  if (doi && byDoi.has(doi)) bad(`[${p.id}] has the same DOI as [${byDoi.get(doi)}]: ${p.doi}`);
  if (doi) byDoi.set(doi, p.id);
  image(p.coverImage, `[${p.id}] cover`);
  image(p.schemeImage, `[${p.id}] scheme`);
}
for (let id = 1; id <= Math.max(...byId.keys()); id++) if (!byId.has(id)) bad(`[${id}] is missing from the paper list`);

// The home page keeps its own copy of the newest papers; it must match the main list
for (const f of featuredPublications) {
  const main = byId.get(f.id);
  if (!main) bad(`home page paper [${f.id}] is not in the main list`);
  else for (const key of Object.keys(main)) if (main[key] !== f[key]) bad(`home page paper [${f.id}]: ${key} differs from the main list`);
}

// Themes: known papers only, each in one theme, selected papers belong to the theme
const themeOf = new Map();
for (const t of researchThemes) {
  for (const id of t.papers) {
    if (!byId.has(id)) bad(`theme "${t.title}" lists unknown paper [${id}]`);
    if (themeOf.has(id)) bad(`[${id}] is in two themes: "${themeOf.get(id)}" and "${t.title}"`);
    themeOf.set(id, t.title);
  }
  for (const id of t.selected) if (!t.papers.includes(id)) bad(`theme "${t.title}" selects [${id}], which is not in its list`);
}

// People and news photos
for (const [group, members] of Object.entries(team)) for (const m of members) image(m.image, `${group}: ${m.name}`);
for (const n of news) for (const i of n.images ?? []) image(i.src, `news "${n.title}"`);

if (problems.length) {
  console.error(`${problems.length} problem(s) found:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Data OK: ${publications.length} papers, ${themeOf.size} in ${researchThemes.length} themes.`);
