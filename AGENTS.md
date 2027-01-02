<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# How to update this site

This is the website of Dr. Ekambaram Balaraman's research group. The people asking you are chemists, often with no
coding background. Explain in simple words, and ask when a detail is missing.

## Where information lives

Everything the lab updates is in `content/` (plain JSON). Pages, counts and lists follow by themselves.
Never edit `app/generated/`; `scripts/build-content.mjs` rewrites it. Field hints and examples: `.pages.yml`.

| Request | Do this |
|---|---|
| New member | New file `content/people/<name>.json` with `name`, `group`, and what is known of `photo`, `email`, `info`, `topic`. Photo goes in `public/images/team/`. |
| Someone left | In their file change `group` to the matching alumni group and set `duration` ("Aug 2021 – Jul 2026"), `position` (where they are now) and `thesis`. Remove `order`. Don't delete the file. |
| New paper | `npm run add-paper -- <doi> <theme id or none>`. Then add `cover` and `scheme` if the lab supplies pictures. Never type a paper from memory. |
| Paper changed (volume, pages) | Edit `content/papers/<number>.json`; check against the DOI. |
| News | New file `content/news/<YYYY-MM>-<short-title>.json` with `date`, `type` (Award, Joining, Milestone), `title`, `text`, `photos`. |
| Citations, h-index, award, job title, CV | `content/pi.json`. Awards are newest first. |
| Gallery photo | Photo in `public/images/gallery/`, entry at the **end** of `content/gallery.json`. |
| Patents, Resources links | `content/patents.json`, `content/resources.json` (`"popular": true` = shown under Most used, 8 at most; `"section"` = its heading when the topic is open) |
| Opening, Join text, instruments, funding | `content/lab.json` |
| Research theme texts or a new theme | `app/research-themes.ts`; a new theme also needs both theme lists in `.pages.yml`. |

Groups (exact spelling): Postdoc, Ph.D. scholar, Project associate, Master's student, Ph.D. alumni, Postdoc alumni,
M.Sc. alumni, Project fellow alumni, Semester and summer alumni, Lab rotation alumni, B.Tech alumni.

## Before you say it is done

1. `npm run check` after every content change. It names the file and the problem in plain words; fix the cause.
2. For code or design changes also run `npm test`, `npm run lint` and `npm run build`, and look at the page.
3. Show the user what changed. Work on a branch and open a pull request; ask before you push or merge.
   `master` goes live in about two minutes.

## Never

- Never push or merge when a check fails, and never remove a check to get past it.
- Never invent or guess names, dates, numbers, DOIs, awards or thesis titles. Ask, or leave the field out.
- Never copy figures, graphical abstracts, covers or PDFs from publishers' sites. Use pictures the lab made or was given for its own paper.
- Never add someone's photo or email without their agreement.
- Never put passwords, tokens or private documents in this repository. It is public.
- Never move face photos out of `public/images/team/` and `public/images/gallery/`; `app/robots.ts` keeps those folders out of Google image results.
