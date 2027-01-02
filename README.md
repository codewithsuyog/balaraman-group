# Raman's Research Lab: ebalaraman.com

Website of Dr. Ekambaram Balaraman's research group, Department of Chemistry, IISER Tirupati.

**Only want to update people, papers, news or numbers? You don't need any code.** Use the forms at
[app.pagescms.org](https://app.pagescms.org), or tell an AI agent (Claude Code, Antigravity) what to change;
it reads [AGENTS.md](AGENTS.md) for the steps. The lab's Word document "Website handover guide" explains both with pictures.

## How it works

1. All information is in `content/`: one small file per person, paper and news item, plus a few lists.
2. Saving a form (or merging a pull request) changes `content/` on the `master` branch on GitHub.
3. Vercel sees the change, runs `npm run build`, and puts the new site online in about two minutes.
4. The build first runs `scripts/build-content.mjs`, which checks everything and makes photos small. If something is
   wrong (a missing photo, a paper added twice), it stops with a plain message and **the old site stays online**.

## Where things are

| What | Where |
|------|-------|
| People and alumni | `content/people/`; `group` decides the page and section |
| Papers | `content/papers/<number>.json`; the home page, counts and theme lists follow by themselves |
| News | `content/news/` |
| Gallery | `content/gallery.json` (newest last) |
| Citations, h-index, awards, career, CV link | `content/pi.json` |
| Patents, Resources links | `content/patents.json`, `content/resources.json` (`"popular": true` = shown under Most used, 8 at most; `"section"` = its heading when the topic is open) |
| Join page, openings, instruments, funding | `content/lab.json` |
| Photos | `public/images/` (JPG and PNG are fine) |
| Research theme texts | `app/research-themes.ts` |
| Page design | `app/<page>/page.tsx`, `components/`, `app/globals.css` |
| The forms | `.pages.yml` |

## Automatic jobs (GitHub, "Actions" tab)

| Job | When | What it does |
|-----|------|--------------|
| Check site | every pull request | content, mistakes test, lint and build |
| Check saved content | every save | if something is wrong, opens an issue that says what to fix |
| Check resource links | 1st of each month | opens an issue if a Resources link is broken |
| Add paper from DOI | the button in the Papers form | fills in a new paper from Crossref |

## Run it on your computer

Needs [Node.js](https://nodejs.org) 24 or newer.

```bash
npm ci
npm run dev      # http://localhost:3000
npm run check    # checks content/ only, takes a few seconds
npm test         # makes sure the checks catch mistakes
npm run lint
npm run build    # exactly what Vercel runs
npm run add-paper -- 10.1002/adsc.70358 none   # DOI, then research theme id or "none"
```

After changing a file in `content/` while `npm run dev` is running, run `npm run check` to see it.

Built with Next.js (App Router), React, Tailwind CSS and framer-motion.

## Changing the design or code

Don't push code to `master` directly; it goes live at once.

1. `git switch -c short-description`
2. Change, then `npm test && npm run lint && npm run build`.
3. Push the branch and open a pull request. Vercel adds a preview link and "Check site" must be green.
4. Merge. To undo a bad change, open its pull request on GitHub and choose **Revert**.
