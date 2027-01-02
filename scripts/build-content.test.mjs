// Checks that build-content.mjs accepts good content and stops, with a clear message, on each likely mistake.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const script = resolve('scripts/build-content.mjs');
const themes = resolve('app/research-themes.ts');
const paper = { number: 1, title: 'A paper', authors: 'E. Balaraman', journal: 'Org. Lett.', year: '2026', doi: '10.1021/test1', theme: 'none' };

async function run(change) {
  const dir = mkdtempSync(join(tmpdir(), 'content-'));
  const save = (path, data) => writeFileSync(join(dir, path), typeof data === 'string' ? data : JSON.stringify(data));
  try {
    for (const d of ['app', 'content/people', 'content/papers', 'content/news', 'public/images/team']) mkdirSync(join(dir, d), { recursive: true });
    cpSync(themes, join(dir, 'app/research-themes.ts'));
    // A sideways phone photo (4000 x 3000, marked "turn 90 degrees")
    await sharp({ create: { width: 4000, height: 3000, channels: 3, background: '#486', noise: { type: 'gaussian', mean: 128, sigma: 30 } } })
      .withMetadata({ orientation: 6 }).jpeg({ quality: 90 }).toFile(join(dir, 'public/images/team/a.jpg'));
    save('content/people/a.json', { name: 'A', group: 'Postdoc', photo: '/images/team/a.jpg', email: '', order: null });
    save('content/papers/1.json', paper);
    save('content/news/n.json', { date: '2026-10', type: 'News', title: 'T', text: 'X' });
    save('content/pi.json', { jobTitle: 'Professor', department: 'Chemistry', citations: 10000, hIndex: 50 });
    for (const f of ['gallery', 'patents', 'resources']) save(`content/${f}.json`, []);
    save('content/lab.json', {});
    change?.(save);
    const r = spawnSync(process.execPath, [script], { cwd: dir, encoding: 'utf8' });
    const small = join(dir, 'public/images/team/_web/a-jpg.webp');
    const team = join(dir, 'app/generated/team.json');
    return {
      code: r.status, out: r.stdout + r.stderr, original: statSync(join(dir, 'public/images/team/a.jpg')).size,
      photo: existsSync(small) && { size: statSync(small).size, ...(({ width, height }) => ({ width, height }))(await sharp(readFileSync(small)).metadata()) },
      team: existsSync(team) && JSON.parse(readFileSync(team, 'utf8')),
    };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('good content passes, and a big sideways phone photo comes out small and upright', { concurrency: true }, async () => {
  const r = await run();
  assert.equal(r.code, 0, r.out);
  assert.ok(r.original > 3_000_000 && r.photo.size < 400_000, `${r.original} -> ${r.photo.size}`);
  assert.ok(r.photo.height > r.photo.width && r.photo.width <= 900);
  assert.equal(r.team.postdocs[0].image, '/images/team/_web/a-jpg.webp');
});

const mistakes = {
  'missing photo': [(s) => s('content/people/a.json', { name: 'A', group: 'Postdoc', photo: '/images/team/b.jpg' }), /people\/a\.json: photo not found/],
  'wrong upper/lower case in a photo name': [(s) => s('content/people/a.json', { name: 'A', group: 'Postdoc', photo: '/images/team/A.jpg' }), /photo not found/],
  'wrong group': [(s) => s('content/people/a.json', { name: 'A', group: 'Boss' }), /unknown group "Boss"/],
  'damaged file': [(s) => s('content/people/a.json', '{"name": "A",'), /people\/a\.json: the file is damaged/],
  'picture that is not a picture': [(s) => s('public/images/team/a.jpg', 'not a photo'), /can't be read: a\.jpg/],
  'same paper twice': [(s) => s('content/papers/2.json', { ...paper, number: 2 }), /already on the site \(same DOI\)/],
  'paper number used twice': [(s) => s('content/papers/2.json', { ...paper, doi: '' }), /number 1 is already used/],
  'gap in paper numbers': [(s) => s('content/papers/3.json', { ...paper, number: 3, doi: '' }), /paper number 2 is missing/],
  'unknown theme': [(s) => s('content/papers/1.json', { ...paper, theme: 'magic' }), /unknown research theme "magic"/],
  'commas in citations': [(s) => s('content/pi.json', { jobTitle: 'P', department: 'C', citations: '10,500', hIndex: 50 }), /plain number without commas/],
  'bad news date': [(s) => s('content/news/n.json', { date: 'October', type: 'News', title: 'T', text: 'X' }), /year and month/],
  'broken link': [(s) => s('content/resources.json', [{ id: 'a', title: 'NMR', items: [{ title: 'X', url: 'www.x.com' }] }]), /not a full web address/],
  'link without a section': [(s) => s('content/resources.json', [{ id: 'a', category: 'Analysis', title: 'NMR', items: [{ title: 'X', url: 'https://x.com' }] }]), /NMR, "X": choose a Section/],
  'too many links ticked Most used': [(s) => s('content/resources.json', [{ id: 'a', category: 'Analysis', title: 'NMR', items: Array.from({ length: 9 }, (_, i) => ({ title: `L${i}`, url: `https://x.com/${i}`, section: 'How to', popular: true })) }]), /9 links are ticked "Most used"/],
};
for (const [name, [change, message]] of Object.entries(mistakes)) {
  test(`stops on: ${name}`, async () => {
    const r = await run(change);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /The website was NOT updated/);
    assert.match(r.out, message);
    assert.equal(r.team, false, 'nothing may be written');
  });
}

test('the link sections are the same in the form, the check and the page', () => {
  const list = (file, re) => readFileSync(file, 'utf8').match(re)[1].split(',').map((v) => v.trim().replace(/'/g, ''));
  const page = list('app/resources.ts', /linkSections = \[(.+?)\]/);
  assert.deepEqual(list('.pages.yml', /name: section,.+?values: \[(.+?)\]/), page);
  assert.deepEqual(list(script, /linkSections = \[(.+?)\]/), page);
});

test('the forms offer exactly the research themes and people groups the site knows', () => {
  const forms = readFileSync('.pages.yml', 'utf8');
  const ids = [...readFileSync(themes, 'utf8').matchAll(/^ {4}id: '([\w-]+)',$/gm)].map((m) => m[1]);
  const offered = [...forms.matchAll(/\{ value: ([\w-]+), label/g)].map((m) => m[1]);
  assert.deepEqual(offered, [...ids, 'none', ...ids, 'none']); // once in the DOI button, once in the paper form
  const groups = [...readFileSync(script, 'utf8').matchAll(/['"]([^'"]*(?:'s student)?)['"]: '(?:postdocs|currentPhd|projectAssociates|masters|alumni\w+)'/g)].map((m) => m[1]);
  assert.equal(groups.length, 11);
  for (const g of groups) assert.ok(forms.includes(g), `group missing in .pages.yml: ${g}`);
});
