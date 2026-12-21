# Usama Fouad: Portfolio

Personal portfolio of Usama Fouad, iOS Developer. It's a static [Astro](https://astro.build) site built from small JSON content files, editable through a git-based CMS, and deployed to GitHub Pages.

**Live:** https://usamaeltmsah.github.io/

## Where everything is

| What | URL |
| --- | --- |
| Portfolio | https://usamaeltmsah.github.io/ |
| Printable CV (HTML) | https://usamaeltmsah.github.io/cv/ |
| CV as PDF | https://usamaeltmsah.github.io/cv.pdf |
| Resume as JSON ([JSON Resume](https://jsonresume.org/schema) schema) | https://usamaeltmsah.github.io/resume.json |
| CMS (edit content) | https://usamaeltmsah.github.io/admin/ |
| For AI agents | [`/llms.txt`](https://usamaeltmsah.github.io/llms.txt), [`/llms-full.txt`](https://usamaeltmsah.github.io/llms-full.txt), [`/index.md`](https://usamaeltmsah.github.io/index.md) |
| Sitemap | https://usamaeltmsah.github.io/sitemap-index.xml |
| Deploy runs | [GitHub Actions](https://github.com/usamaeltmsah/usamaeltmsah.github.io/actions) |

## How it works

```
src/content/            ──► validated (Zod) ──► buildResume() ──► /             portfolio
  profile.json                                                ──► /cv/          printable CV
  skills.json                                                 ──► /cv.pdf       PDF
  experience/*.json                                           ──► /resume.json  JSON Resume
  projects/*.json  …                                          ──► /llms.txt, /llms-full.txt, /index.md
      ▲
  CMS at /admin (each save = a commit to main)
```

- **Static content:** everything about you lives in [`src/content/`](src/content). There are two single files (profile, skills) and one small JSON file per role, project, activity, certificate and article. Change any of them, and the site, CV, PDF, JSON download and agent files all update.
- **Dynamic content:** dev.to articles and YouTube videos are fetched at build time ([`src/lib/data.ts`](src/lib/data.ts)). If an API is down, the build logs a warning and continues: the feed falls back to the **Writing** entries.
- **Deploys:** [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs the tests, then builds and deploys. It runs on every push to `main`, once a day at 03:17 UTC to refresh the live data, and on demand from the Actions tab (**Run workflow**). If the tests fail, nothing is deployed.

## Editing content

### The CMS

The sidebar is organized like your CV:

| Section | What's in it | Organized by |
| --- | --- | --- |
| **Profile** | Name, title, headline, photo, summary, availability, hero stats, social links | Single page |
| **Skills & languages** | Technical skill groups, soft skills, spoken languages, interests | Single page |
| **Experience** | One entry per job (Full-time, Part-time, Freelance, Contract, Internship) | Newest first; group by type; filter current or past roles |
| **Volunteering** | One entry per volunteer role, with an optional photo | Newest first; photo thumbnails |
| **Education** | One entry per school | |
| **Projects** | One entry per project, with a screenshot thumbnail | Drag and drop to set the order; filter featured, on CV, client work |
| **Activities** | Hackathons, conferences, challenges, communities | Drag and drop to set the order; photo thumbnails |
| **Client feedback** | Reviews from Upwork, LinkedIn recommendations or email, linked to a project and role | Drag and drop to set the order; group by source; filter on CV |
| **Certificates & awards** | One entry per credential | Newest first; group by kind or issuer |
| **Writing** | Articles (used when dev.to is unreachable, and in `resume.json`) | Newest first |

Every field has a hint, and dates are validated as you type (`YYYY-MM`). Leave **End** empty for a current role.

### Linked entries

Projects and activities are linked to the role they belong to, so you only describe each role once:

- A project's **Built at (role)** picks an Experience entry. The site shows "at Nugttah" or "via Upwork" on the project, and that role lists the project as a link. Rename or edit the role, and every linked project follows.
- On the Experience phones, a role's **Projects** tab lists only projects built in that role, and its **Skills** tab lists only skills its summary, highlights or those projects name. To give a role skills, name the technologies in its summary or highlights. A tab with nothing to show is hidden.
- An activity's **Related job** or **Related volunteering** works the same way, for example the Copilot hackathon → VOIS.
- Links are stored by the entry's file name. If you delete a role that something still links to, the build stops with a message naming the broken link, so nothing goes live half-updated. Re-link the entry in the CMS, or restore the role.

### Client feedback

Paste the client's words exactly as written into **Client feedback**, pick the **Source** and link the **Related project**. The site shows it under "What clients say" as a swipeable row with previous/next buttons, in your drag-and-drop order (the first one shows first), and the linked project gets a "★ Client review" link back to it. Tick **Show on CV** on two short quotes for the CV. The feedback is also published as `references` in `resume.json`.

- Keep clients anonymous ("Upwork client" plus what the work was) unless they agreed to be named. LinkedIn recommendations are already public, so you can use the person's name and title there.
- Include every client review longer than five words, whatever the engagement length. Skip one-liners like "Thank you!". Keep the client's words as written; mark any correction in brackets, e.g. "[Usama]" for a misspelt name.

### Case studies

Fill in **Case study: the problem** on a public project and it gets its own page at `/projects/<name>/`. The homepage card then shows a **Case study →** link, its phone mockup opens the page, the project's screen inside the Experience phones gets a **Read case study** row, and the page is added to the sitemap and `llms.txt`. The page has four sections, each skipped while its field is empty: the problem, your approach (followed by the project's highlights), the tricky part, and the result. Leave a blank line between paragraphs. **More screenshots** adds a gallery; like every screenshot, each one must be at least 700px wide.

Each case study also gets its own link-preview image for LinkedIn, X and Slack: a 1200×630 card with the project's name, description, tags and phone screenshot (or an app-style icon when there's no sharp screenshot). The build renders `src/pages/share/[id].astro` with headless Chrome into `/share/<name>.png` (`scripts/share-images.ts`), then removes the card pages, so only the images are published. To change the design, edit that page.

Write what the code really does, and only use numbers you can share. Hiring managers read the tricky part most. Private client work never gets a page.

### What I do

**Profile → What I do** holds the services shown before Selected work (up to six). Start each from the problem a client or team has, and never mention prices or rates. Remove every entry to hide the section.

### How I work

**Profile → How I work** holds the steps shown in the homepage section of the same name, after Client feedback (up to six, in order). Write them from the client's side and keep each to one or two sentences. Remove every step to hide the section.

### Client FAQ

**Profile → Client FAQ** holds up to eight questions shown after How I work, as an expandable list, and as `FAQPage` structured data. The first one starts open. Keep answers to two or three sentences and never mention prices or rates.

### Side projects phone

Public projects that aren't linked to a job (no **Experience** set) appear together on a **Side projects** phone in the Experience stack, labelled **Apps** on the year rail. Opening one shows its details and, when it has a case study, a **Read case study** row.

### Demo clips

Upload a short screen recording under **Case study: demo clip** on a project (MP4 or WebM, under 6 MB; the tests enforce the limit). It plays muted and on a loop in the phone on the case study page, with the screenshot as its poster. With reduced motion turned on it doesn't autoplay and shows controls instead. To record one, run the app in the Simulator, then:

```bash
xcrun simctl io booted recordVideo --codec=h264 clip.mp4
```

Press Ctrl+C to stop. To shrink it: `ffmpeg -i clip.mp4 -vf scale=590:-2 -an -crf 28 small.mp4`.

### Private client projects

Tick **Private client work** on a project to show it under **Client work** on the site and with a "Client work" label on the CV, with no links. Describe what you built, not who you built it for: no client or app names, no confidential numbers, no screenshots. Only list engagements that lasted more than a month, and never mention earnings or rates (a test blocks money amounts in all content).

### The CV

`/cv/` and `/cv.pdf` fit **two A4 pages at 100% scale** in a single column, the layout resume-screening tools parse most reliably: no photo, icons, tables or sidebars. For people, the body is 9.8pt with aligned dates and skill labels, so the page scans quickly. In order:

- Header (name, title, contact details written out), Summary, Skills.
- Experience: full-time and freelance roles in full; internships and part-time roles in one compact paragraph under "Earlier experience".
- Projects (those with **Show on CV** ticked, about 5), Education, Certifications (grouped by issuer, one line each), the first 2 activities with volunteering, and Languages.

Client quotes and the Top Rated award stay on the website only; screeners skip quotes, and Top Rated already appears in the summary and the Upwork role. Write the profile summary without "I" or "my" (the build checks this), and start highlights with a verb ("Built", "Led", "Shipped").

**ATS-friendly by construction.** After rendering, the build reads the PDF back the way an applicant tracking system does (with PDF.js) and fails the deploy if any of these break:

- every job title, company, date, summary and highlight is in the text, in order, under the right role (no bullets drifting to the end of the page, no columns interleaving the summary);
- standard section headings (Summary, Experience, Education, Skills, Projects, Certifications), each on its own line;
- contact details as plain text: name, email, website and the full LinkedIn URL;
- fonts embedded as real text fonts (no Type3), no ligature or broken glyphs, all skills readable;
- no embedded images and no first-person pronouns in the summary;
- at most 2 pages and under 2 MB.

The build also prints a warning, without failing, when something only you can fix would cost points with screening tools, such as a missing phone number.

To keep it that way, the CV avoids letter-spacing, positioned bullets, non-Latin scripts and symbols such as ★ and → (they are written out as "4.8/5" and "to"). The rules live in [`scripts/ats.ts`](scripts/ats.ts), with tests in `tests/ats.test.ts`. If a CMS edit breaks one, the Actions log lists exactly what to fix.

The PDF step also checks the page count. If edits push it past two pages, it shrinks the layout a little (down to 85%). If it still doesn't fit, the deploy fails with a message telling you what to trim. The CV uses the bundled Inter font, so it looks the same everywhere it's built.

### Signing in

1. Create a GitHub **fine-grained personal access token**: [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new)
   - Repository access: **Only select repositories** → `usamaeltmsah.github.io`
   - Permissions: **Contents → Read and write**
2. Open https://usamaeltmsah.github.io/admin/ and choose **Sign In Using Access Token**. **Sign In with GitHub** won't work, because it needs an OAuth server that GitHub Pages can't host.
3. Edit and **Save**. Each save is a commit such as `content: update projects safari-darkula`. The site, CV, PDF and JSON update about a minute later.

To edit without a token, run the site locally (see [Local development](#local-development)), open http://localhost:4321/admin/ in Chrome or Edge, choose **Work with Local Repository**, and select this folder. Then commit and push yourself.

Uploaded images go to `src/assets/images/` and are automatically resized and converted to WebP. Project screenshots must be at least 700px wide (a full-resolution simulator capture is about 1179px). Narrower ones would look blurry on retina phones, so the site leaves them out and the project shows without a phone mockup.

### Editing the files directly

| File | Notes |
| --- | --- |
| `src/content/profile.json` | `headline`: the word "polished" gets the gradient. `stats`: at most 4. |
| `src/content/skills.json` | `technical`, `soft` (name + evidence), `languages`, `interests` |
| `src/content/experience/<company>.json` | `type` is one of `Full-time`, `Part-time`, `Freelance`, `Contract`, `Internship` |
| `src/content/volunteering/<organization>.json` | `role`, dates, `summary`, `highlights`, optional `image` |
| `src/content/projects/<name>.json` | `order` sets the position; `featured` shows it large in a phone frame; `private` hides links; `onCv` puts it on the CV; `experience` links to a role by file name (e.g. `"nugttah"`) |
| `src/content/activities/<name>.json` | `order` sets the position; `date` can be `YYYY`, `YYYY-MM` or `YYYY-YYYY`; optional `experience` or `volunteering` link |
| `src/content/testimonials/<name>.json` | `quote` verbatim; `source` is `Upwork`, `LinkedIn`, `Email` or `Other`; `rating` 0–5 (0 hides stars); optional `project` and `experience` links; `onCv` |
| `src/content/credentials/<name>.json` | `kind` is `Certificate` or `Award` |
| `src/content/education/`, `src/content/writing/` | One file per school or article |

The rules for every field live in [`src/lib/schemas.ts`](src/lib/schemas.ts). Images are referenced as `/src/assets/images/<file>`, and the file must exist. Run `npm test` before pushing; it reports exactly which file and field is wrong.

## Local development

Requires Node.js 22.23.4 or later.

```bash
npm install
npm run dev          # http://localhost:4321 with hot reload (CMS at /admin/)
npm test             # Vitest: content, CMS config, data helpers
npm run build        # tests + site + dist/cv.pdf
npm run build:site   # site only, skips tests and the PDF
npx astro preview    # serve dist/
```

The PDF step uses headless Chrome through `puppeteer-core`. It looks for Chrome, Edge or Chromium in the usual install locations, or you can set `CHROME_PATH`. If none is found, the step is skipped with a warning.

## Tests

The Vitest suite in [`tests/`](tests) guards both the content and the CMS:

- **`case-study.test.ts`:** only public projects with a write-up get a page, paragraphs split on blank lines, and previous/next links wrap around.
- **`screenshot.test.ts`:** low-resolution project screenshots are dropped rather than shown blurry.
- **`content.test.ts`:** every content file matches its Zod schema, every referenced image exists, and every link points to an existing entry.
- **`cms-config.test.ts`:** `public/admin/config.yml` is valid against Sveltia CMS's official JSON Schema and uses only built-in widgets. Every CMS field exists in the Zod schema, every required schema field is editable in the CMS, and `index.html` loads the same Sveltia version the tests validate against.
- **`resume.test.ts`, `feeds.test.ts`:** date formatting, sorting, resume assembly, links between entries, and the GitHub and YouTube parsers.
- **`timeline.test.ts`:** the Experience phone stack's data: order, dates and durations, and that each role lists only its own projects and skills.
- **`lazy-entry.test.ts`:** filling in the phone stack's chunk URL after the build.
- **`pdf-fit.test.ts`:** page counting and the 2-page auto-fit for the CV PDF.
- **`links.test.ts`:** the internal link checker that runs at the end of every build (`scripts/check-links.ts`). It fails the build on a link to a missing page, file or `#anchor`.
- **`stats.test.ts`, `analytics.test.ts`:** the visitor stats summary, trends against the previous period, time-on-page buckets and the tracking helpers.
- **`ats.test.ts`:** the ATS rules themselves, including the failure cases they must catch.

When upgrading Sveltia, bump the version in both `package.json` and `public/admin/index.html` (and the `$schema` line in `config.yml`). The tests will flag a mismatch.

## Project structure

```
src/
  content/                # all content (one JSON file per entry)
    profile.json, skills.json
    experience/ volunteering/ education/ projects/ activities/ testimonials/ credentials/ writing/
  content.config.ts       # Astro collections for the folders above
  assets/images/          # photos and screenshots (optimized at build)
  lib/schemas.ts          # Zod schemas: the single definition of every field
  lib/resume.ts           # pure: entries → JSON Resume, date formatting, sorting
  lib/feeds.ts            # pure: GitHub summary, YouTube feed parsing
  lib/data.ts             # loads collections, fetches feeds, resolves images
  lib/markdown.ts         # resume → markdown (index.md, llms-full.txt)
  lib/timeline.ts         # pure: resume → roles for the Experience phone stack
  scripts/phone-stack/    # Three.js phone stack and the iOS-style app drawn on each screen
  layouts/Base.astro      # <head>, SEO meta, JSON-LD
  pages/index.astro       # portfolio
  pages/cv.astro          # printable A4 CV
  pages/projects/[id].astro # case study pages
  pages/*.ts              # resume.json, llms.txt, llms-full.txt, index.md, manifest
  styles/global.css       # design tokens, light/dark themes, layout
public/
  admin/                  # Sveltia CMS (index.html + config.yml)
  robots.txt, og.png, icon.svg, humans.txt
tests/                    # Vitest
scripts/cv-pdf.ts         # renders /cv/ to dist/cv.pdf, fitted to 2 pages
scripts/share-images.ts   # renders a link-preview image per case study
scripts/headless.ts       # finds Chrome and serves dist/ for the two scripts above
scripts/pdf-fit.ts        # page counting + auto-fit (tested)
scripts/ats.ts            # ATS check: reads the PDF back and verifies the text layer (tested)
scripts/stats-pull.ts     # pulls GoatCounter stats into src/content/stats.json (daily workflow)
scripts/stats.ts          # summarises the API responses for the CMS (tested)
scripts/links.ts          # internal link checker (tested); scripts/check-links.ts runs it on dist
scripts/lazy-entry.ts     # build integration: emits the phone stack as a lazy chunk for the inline loader
.github/workflows/deploy.yml
```

## Performance and agent readiness

- Lighthouse scores 100 in Performance, Accessibility, Best Practices, SEO and Agentic Browsing, on mobile and desktop, for both `/` and `/cv/`.
- No web fonts or frameworks. CSS is inlined, and images are responsive WebP. The only third-party script is GoatCounter's cookie-free counter (about 3 KB, loaded async).
- The page loads no JavaScript files up front. A small inline loader fetches the phone stack (with Three.js) only when you scroll near Experience, and only where WebGL works. Everywhere else, and for screen readers and crawlers, the section is a plain list.
- GitHub Pages serves every file with a 10-minute cache (`max-age=600`) and doesn't allow custom headers. File names under `/_astro/` are content-hashed, so a longer cache would be safe; it would need a CDN in front of Pages.
- Structured data: JSON-LD `Person`, `ProfilePage` and `WebSite`, all built from the content.
- Agent-friendly: `llms.txt`, a markdown copy of the page, a machine-readable resume, `robots.txt` content signals (search and AI input allowed, training disallowed), and WebMCP tools (`get_profile`, `list_projects`, `get_skills`, `get_contact`, `download_resume`) for browsers that support `navigator.modelContext`.

The **Lighthouse** workflow (`.github/workflows/lighthouse.yml`, settings in `lighthouserc.json`) audits `/`, `/cv/` and a case study on every push. It fails if Accessibility, Best Practices or SEO drop below 100, and warns if Performance drops below 90. The reports are attached to each run as `lighthouse-reports`. The `robots-txt` audit is skipped: the bundled Lighthouse flags the `Content-Signal` line (the no-AI-training signal) as an unknown directive. To check the live site by hand:

```bash
npx lighthouse https://usamaeltmsah.github.io/ --view
```

## Visitor analytics

[GoatCounter](https://usamaeltmsah.goatcounter.com) counts page views on every page, without cookies, so no consent banner is needed. Clicks on the CV PDF and JSON download buttons are recorded as the events `download-cv` and `download-json`; the event title says which button was used.

`src/scripts/analytics.ts` adds engagement events, each sent at most once per page view:

| Event | When |
|---|---|
| `section-<id>` | A homepage section (`work`, `experience`, `resume`, `contact`…) first reaches the top three quarters of the screen |
| `time-30s-<page>`, `time-2m-<page>`, `time-5m-<page>` | The page has been visible that long (time in a background tab doesn't count) |
| `visit-0-10s`, `visit-10-30s`, `visit-30-60s`, `visit-1-2m`, `visit-2-5m`, `visit-5-10m`, `visit-10m-plus` | Sent once per page view, the first time it's hidden (tab switch, close or navigation): how long the page was visible |
| `contact-email`, `contact-copy-email`, `cta-hire-me` | The email link, the Copy email button, or a link to `#contact` is clicked |
| `outbound-linkedin`, `outbound-upwork`, `outbound-github`… | A profile link is clicked |

The event title is the page it happened on (`home`, `cv`, `projects-uf-news`).

**Sharing the CV:** share `https://usamaeltmsah.github.io/cv-download/` rather than `/cv.pdf`. A PDF can't run the counter, so opens of a direct PDF link aren't counted; `/cv-download/` counts the visit, then forwards to the PDF. It's `noindex` and left out of the sitemap.

**Tracking channels:** add `?ref=<channel>` to links you share, e.g. `https://usamaeltmsah.github.io/?ref=upwork` on your Upwork profile or `/cv-download/?ref=linkedin` in a LinkedIn post. GoatCounter reads `ref` (and `utm_source`, `src`, `source`) as the referrer, so the channel shows under Referrers, while the canonical link keeps the counted page path clean. The CMS stats page lists ready-made links for each channel in `CHANNELS` (`src/lib/analytics.ts`).

### Visitor stats in the CMS

The CMS has a read-only **Visitor stats** page (`src/content/stats.json`). For the last 7 and 30 days it shows visitors, average time on a page, CV page views and downloads, contact clicks, top pages, how far people scroll, reading time, referrers and countries, plus the tagged links to share. Each headline number also shows its change against the same number of days just before, e.g. `+30% (was 32)`.

The average time on a page is approximate: each page view reports a range (`visit-1-2m`), the average uses the middle of each range (15 minutes for "10m-plus"), and GoatCounter counts visitors rather than page views, so one person viewing three short pages may add one to `0-10s`, not three.

- `.github/workflows/stats.yml` refreshes it every morning at 04:40 UTC, or run it from Actions → Visitor stats → Run workflow. It calls the GoatCounter API (`scripts/stats-pull.ts`), summarises the results (`scripts/stats.ts`, tested) and commits the file if it changed.
- It needs a repository secret `GOATCOUNTER_TOKEN`: in GoatCounter, open Settings → API, create a key with permission to read statistics, then add it under GitHub → Settings → Secrets and variables → Actions.
- Stats commits don't redeploy the site, and the site never reads the file. The repository is public, so the numbers are visible on GitHub.

- The site code is `GOATCOUNTER_CODE` in `src/lib/analytics.ts`. Set it to `''` to turn analytics off.
- `count.js` ignores localhost, so the dev server and the PDF and share-image builds aren't counted.
- To skip your own visits, open `https://usamaeltmsah.github.io/#toggle-goatcounter` once in each browser you use.

## Troubleshooting

- **The site didn't update after a CMS save:** check the [Actions](https://github.com/usamaeltmsah/usamaeltmsah.github.io/actions) tab. A failed **Run tests** step names the file and field to fix, such as a date in the wrong format or an image that was deleted.
- **The CMS says "Not found" after you sign in:** the token is missing access to this repository, or lacks Contents: Read and write.
- **A new project or activity appears last:** open the section in the CMS and drag it into place. New entries sort last until they're reordered.
- **The GitHub or YouTube sections disappeared:** an API was unreachable during that build. The next daily run restores them, or you can trigger **Run workflow** manually.
