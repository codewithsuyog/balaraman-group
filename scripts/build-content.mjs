// Turns the simple files in content/ into the data the pages use (app/generated/, never edit by hand).
// Runs by itself before every start, build and check. If anything in content/ is wrong it stops with a
// plain message, so a mistake can't reach the live site: the last good version simply stays online.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import sharp from 'sharp';

const problems = [];
const bad = (file, message) => problems.push(`content/${file}: ${message}`);

// ---- Reading -------------------------------------------------------------------------------------------
const read = (file) => {
  try {
    return JSON.parse(readFileSync(`content/${file}`, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    bad(file, e.code === 'ENOENT' ? 'this file is missing' : `the file is damaged (${e.message}). Undo the last change to it.`);
    return null;
  }
};
const readFolder = (folder) =>
  readdirSync(`content/${folder}`).filter((f) => f.endsWith('.json')).map((f) => [`${folder}/${f}`, read(`${folder}/${f}`)]).filter(([, v]) => v);

// A form leaves unused boxes as "" or null; treat those as "not filled in"
const has = (v) => v !== undefined && v !== null && String(v).trim() !== '';
const need = (file, item, fields, where = '') => {
  for (const [key, label] of Object.entries(fields)) if (!has(item[key])) bad(file, `${where}"${label}" is empty`);
};
const noHtmlCodes = (file, item, keys) => {
  for (const k of keys) if (has(item[k]) && /&(amp|lt|gt|nbsp|#\d+);/.test(item[k])) bad(file, `${k} contains an HTML code such as "&amp;". Type the character itself.`);
};
const isLink = (v) => { try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };
const link = (file, v, where) => { if (has(v) && !isLink(v)) bad(file, `${where} is not a full web address (it should start with https://): ${v}`); };
const tidy = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => has(v)));

// ---- Photos ---------------------------------------------------------------------------------------------
// Any JPG or PNG, or a very large WebP or GIF, gets a small web copy in a "_web" folder beside it. The original is untouched.
const jobs = new Map();
const photo = (file, path, where, width) => {
  if (!has(path)) return undefined;
  const source = `public${path}`;
  if (!path.startsWith('/images/')) return void bad(file, `${where}: choose a photo from the site's own images: ${path}`);
  // Compare with the folder listing, because Windows ignores upper/lower case in names but the live server does not
  if (!existsSync(dirname(source)) || !readdirSync(dirname(source)).includes(basename(source))) return void bad(file, `${where} not found: ${path}`);
  if (/\.(webp|gif)$/i.test(source) && statSync(source).size <= 1_000_000) return path;
  const name = basename(path).replace(/[^\w-]+/g, '-');
  const target = `${dirname(path)}/_web/${name}.webp`;
  jobs.set(target, { source, width, file, where });
  return target;
};

// ---- People ---------------------------------------------------------------------------------------------
// The group chosen in the form decides which page and section the person appears in
const GROUPS = {
  'Postdoc': 'postdocs', 'Ph.D. scholar': 'currentPhd', 'Project associate': 'projectAssociates', "Master's student": 'masters',
  'Ph.D. alumni': 'alumniPhd', 'Postdoc alumni': 'alumniPostdoc', 'M.Sc. alumni': 'alumniMsc', 'Project fellow alumni': 'alumniProjectFellows',
  'Semester and summer alumni': 'alumniSemester', 'Lab rotation alumni': 'alumniLabRotation', 'B.Tech alumni': 'alumniBtech',
};
const team = Object.fromEntries(Object.values(GROUPS).map((k) => [k, []]));
for (const [file, p] of readFolder('people')) {
  need(file, p, { name: 'Name', group: 'Group' });
  if (has(p.group) && !GROUPS[p.group]) { bad(file, `unknown group "${p.group}". Use one of: ${Object.keys(GROUPS).join(', ')}`); continue; }
  if (has(p.email) && !/^\S+@\S+\.\S+$/.test(p.email)) bad(file, `email does not look right: ${p.email}`);
  if (!has(p.group)) continue;
  team[GROUPS[p.group]].push({ ...p, file, image: photo(file, p.photo, 'photo', 900) });
}
// Current members: by "order", then newcomers last. Alumni: by the date they started, oldest first; no dates go last.
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const started = (p) => {
  const [, month, year] = String(p.duration ?? '').match(/(?:([A-Z][a-z]{2})[a-z]* )?(\d{4})/) ?? [];
  return year ? Number(year) * 12 + Math.max(0, SHORT.indexOf(month)) : 999999;
};
const order = (p) => (has(p.order) ? Number(p.order) : 9999);
for (const [key, list] of Object.entries(team)) {
  list.sort((a, b) => (key.startsWith('alumni') ? started(a) - started(b) : 0) || order(a) - order(b) || a.file.localeCompare(b.file));
  team[key] = list.map((p) => tidy({ name: p.name, image: p.image, email: p.email, info: p.info, topic: p.topic, duration: p.duration, present: p.position, thesis: p.thesis, institution: p.institution, batch: p.batch }));
}

// ---- Papers ---------------------------------------------------------------------------------------------
const themeIds = [...readFileSync('app/research-themes.ts', 'utf8').matchAll(/^ {4}id: '([\w-]+)',$/gm)].map((m) => m[1]);
const themePapers = Object.fromEntries(themeIds.map((id) => [id, { papers: [], selected: [] }]));
const papers = []; const numbers = new Map(); const dois = new Map(); const highlights = [];
for (const [file, p] of readFolder('papers')) {
  need(file, p, { number: 'Number', title: 'Title', authors: 'Authors', journal: 'Journal', year: 'Year' });
  noHtmlCodes(file, p, ['title', 'authors', 'journal']);
  const id = Number(p.number);
  if (!Number.isInteger(id) || id < 1) { bad(file, `"Number" must be a whole number: ${p.number}`); continue; }
  if (numbers.has(id)) bad(file, `number ${id} is already used by content/${numbers.get(id)}`);
  numbers.set(id, file);
  if (has(p.year) && !/^(19|20)\d{2}$/.test(String(p.year))) bad(file, `"Year" must be four digits: ${p.year}`);
  const doi = String(p.doi ?? '').trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
  if (doi && !/^10\.\d{4,}\/\S+$/.test(doi)) bad(file, `the DOI does not look right: ${p.doi}`);
  if (doi && dois.has(doi.toLowerCase())) bad(file, `this paper is already on the site (same DOI) as content/${dois.get(doi.toLowerCase())}`);
  if (doi) dois.set(doi.toLowerCase(), file);
  if (has(p.theme) && p.theme !== 'none') {
    if (!themePapers[p.theme]) bad(file, `unknown research theme "${p.theme}". Use one of: ${themeIds.join(', ')}, none`);
    else { themePapers[p.theme].papers.push(id); if (has(p.highlight)) highlights.push([p.theme, Number(p.highlight), id]); }
  } else if (id >= 28 && !has(p.theme)) bad(file, '"Research theme" is empty. Choose one, or "none" if it fits no theme.');
  papers.push({
    id, title: p.title, authors: p.authors, journal: p.journal, year: String(p.year), volume: String(p.volume ?? ''), pages: String(p.pages ?? ''), doi,
    coverImage: photo(file, p.cover, 'cover picture', 600) ?? '', schemeImage: photo(file, p.scheme, 'scheme picture', 1400) ?? '',
  });
}
papers.sort((a, b) => b.id - a.id);
for (let id = 1; id < (papers[0]?.id ?? 0); id++) if (!numbers.has(id)) bad('papers', `paper number ${id} is missing. Numbers must run without gaps; the next new paper is ${papers.length + 1}.`);
highlights.sort((a, b) => a[1] - b[1] || b[2] - a[2]);
for (const t of Object.values(themePapers)) t.papers.sort((a, b) => b - a);
for (const [t, , id] of highlights) if (themePapers[t].selected.length < 4) themePapers[t].selected.push(id);

// ---- News, gallery --------------------------------------------------------------------------------------
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const news = readFolder('news').map(([file, n]) => {
  need(file, n, { date: 'Date', type: 'Type', title: 'Title', text: 'Text' });
  const [, y, m] = String(n.date ?? '').match(/^(\d{4})-(\d{2})/) ?? [];
  if (has(n.date) && !MONTHS[Number(m) - 1]) bad(file, `the date must be year and month, for example 2026-10: ${n.date}`);
  const images = (n.photos ?? []).filter((i) => has(i?.photo)).map((i) => {
    if (!has(i.description)) bad(file, 'a photo has no description (who or what it shows)');
    return { src: photo(file, i.photo, 'photo', 1200), alt: i.description };
  });
  return { id: basename(file, '.json'), sort: String(n.date), date: `${MONTHS[Number(m) - 1]} ${y}`, type: n.type, title: n.title, detail: n.text, ...(images.length && { images }) };
}).sort((a, b) => b.sort.localeCompare(a.sort) || a.id.localeCompare(b.id)).map(({ sort: _, ...n }) => n);

const gallery = (read('gallery.json') ?? []).map((g, i) => {
  need('gallery.json', g, { photo: 'Photo', caption: 'Caption' }, `photo ${i + 1}: `);
  return { src: photo('gallery.json', g.photo, `photo ${i + 1}`, 1920), caption: g.caption };
}).reverse(); // the form adds at the end; the site shows the newest first

// ---- PI, patents, resources, lab -------------------------------------------------------------------------
const pi = read('pi.json') ?? {};
need('pi.json', pi, { jobTitle: 'Job title', department: 'Department', citations: 'Citations', hIndex: 'h-index' });
for (const [key, label, max] of [['citations', 'Citations', 1_000_000], ['hIndex', 'h-index', 300]])
  if (has(pi[key]) && !(Number.isInteger(Number(pi[key])) && Number(pi[key]) > 0 && Number(pi[key]) < max)) bad('pi.json', `"${label}" must be a plain number without commas: ${pi[key]}`);
for (const [k, v] of Object.entries(pi.links ?? {})) if (k !== 'orcid') link('pi.json', v, `link "${k}"`);
for (const key of ['career', 'education']) for (const c of pi[key] ?? []) need('pi.json', c, { years: 'Years', role: 'Role', place: 'Place' }, `${key}: `);
for (const a of pi.awards ?? []) need('pi.json', a, { title: 'Award' }, 'awards: ');

const patents = read('patents.json') ?? [];
patents.forEach((p, i) => {
  need('patents.json', p, { type: 'Type', title: 'Title', number: 'Number' }, `patent ${i + 1}: `);
  if (has(p.type) && !['Indian filing', 'US patent', 'US application'].includes(p.type)) bad('patents.json', `patent ${i + 1}: unknown type "${p.type}"`);
});

const resources = read('resources.json') ?? [];
for (const g of resources) need('resources.json', g, { id: 'Short name', category: 'Category', title: 'Title' }, `${g.title}: `);
for (const g of resources) for (const item of g.items ?? []) { need('resources.json', item, { title: 'Title', url: 'Link' }, `${g.title}: `); link('resources.json', item.url, `${g.title}, "${item.title}"`); }
const linkSections = ['Start here', 'How to', 'Fix a problem', 'Tables and tools', 'Papers and reviews']; // same list in app/resources.ts and .pages.yml
for (const g of resources) for (const item of g.items ?? []) if (!linkSections.includes(item.section)) bad('resources.json', `${g.title}, "${item.title}": choose a Section (${linkSections.join(', ')})`);
const popular = resources.flatMap((g) => g.items ?? []).filter((i) => i.popular === true).length;
if (popular > 8) bad('resources.json', `${popular} links are ticked "Most used"; 8 is the most that fit. Untick some.`);

const lab = read('lab.json') ?? {};
for (const o of lab.openings ?? []) { need('lab.json', o, { title: 'Position' }, 'openings: '); link('lab.json', o.link, `opening "${o.title}"`); }
for (const w of lab.waysToJoin ?? []) for (const l of w.links ?? []) link('lab.json', l.url, `${w.title}, "${l.label}"`);

// ---- Result ---------------------------------------------------------------------------------------------
if (!problems.length) {
  for (const [target, job] of jobs) {
    const out = `public${target}`;
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(job.source).mtimeMs) continue;
    mkdirSync(dirname(out), { recursive: true });
    try {
      await sharp(job.source).rotate().resize({ width: job.width, height: job.width * 2, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(out); // rotate(): phone photos the right way up
    } catch {
      bad(job.file, `${job.where} can't be read: ${basename(job.source)}. Save it as JPG or PNG and upload it again (iPhone HEIC photos don't work).`);
    }
  }
}
if (problems.length) {
  console.error(`\nThe website was NOT updated. Please fix ${problems.length === 1 ? 'this' : `these ${problems.length} things`}:\n\n- ${problems.join('\n- ')}\n`);
  process.exit(1);
}

const stats = {
  publications: papers.length, citations: Number(pi.citations), hIndex: Number(pi.hIndex),
  // Counts granted numbers only; one entry can list two patents separated by ";"
  grantedUSPatents: patents.filter((p) => p.type === 'US patent').reduce((n, p) => n + p.number.split(';').length, 0),
  phdCompleted: team.alumniPhd.length, phdPursuing: team.currentPhd.length, currentPostdocs: team.postdocs.length,
  mscAlumni: team.alumniMsc.length, formerProjectFellows: team.alumniProjectFellows.length,
};
// Shape of each gallery photo (width divided by height), so the album can size it before it loads. Orientation 5 to 8 = lying on its side.
for (const g of gallery) {
  const { width, height, orientation } = await sharp(`public${g.src}`).metadata();
  g.ratio = Number((orientation >= 5 ? height / width : width / height).toFixed(3));
}
const OUT = 'app/generated';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const [name, data] of Object.entries({ team, papers, 'papers-newest': papers.slice(0, 5), 'theme-papers': themePapers, news, gallery, pi, stats, patents, resources, lab }))
  writeFileSync(join(OUT, `${name}.json`), JSON.stringify(data));
console.log(`Content OK: ${Object.values(team).flat().length} people, ${papers.length} papers, ${news.length} news items, ${gallery.length} gallery photos${jobs.size ? `, ${jobs.size} photo(s) resized` : ''}.`);
