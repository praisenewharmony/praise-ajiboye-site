# praiseajiboye.com

Personal website of Praise Ajiboye. Designed and built by Praise Ajiboye.

This repository is the only source of truth for the site. The live site at
https://www.praiseajiboye.com is published from the `main` branch. Anything not
saved here does not exist.

Publishing is automatic: Vercel is connected to this repository, and every
commit that lands on `main` goes live within about a minute.

## Rules for anyone editing (people and AI assistants)

1. Pull the latest `main` before changing anything. Never work from an old copy.
2. Make changes on a branch, then merge to `main`. Do not publish the site from
   a local copy by any other route.
3. Write a commit message that says what changed and why, so the next editor
   can follow it.
4. Do not invent accomplishments, numbers, credentials, testimonials or opinions.
   Praise supplies the facts and approves anything published under her name.
5. The site is about Praise as a person and professional. Do not add
   job-seeking language ("open to roles", "hire me", recruiter modes).
6. Screens shown on the site use sample or demonstration data. Never add patient
   information, employee records, credentials or infrastructure details.
7. Do not add a "Book a call" button, a GPA, or The Harmony Herald.
8. Keep the footer line "Designed and built by Praise Ajiboye."
9. On the Praise Labs pages: no em dashes; keep measured results and projections
   visibly separate; roadmaps are estimates, never completed work; the builds are
   AI-assisted on fictional data and run locally. Text under "In my words" is
   Praise's own and changes only with her approval. The demo maths in `labs.js`
   is copied from each project's `domain.mjs`; do not alter it.

## The Gallery theme (current look)

The whole site is styled as an exhibition: walls, framed work, museum placards, a
floor and a bench. Praise chose this on 20 Dec 2026.

- `assets/gallery.css` loads after `site.css` on every page and holds the whole
  theme. Change the look there, not in `site.css`.
- Fonts: Hanken Grotesk (text and headings, light weight) and Instrument Serif
  italic (accents and room numerals).
- Section headings are "room signs": the big italic numeral comes from a CSS
  counter, so do not type numbers into headings.
- Images in cards and on the About photo wall are framed by CSS. Photo captions are
  a place label plus a short, lowercase, text-message-style line. Praise found full-sentence jokes corny; keep them brief. Captions are
  the placards.
- About's photo section tells a story in four chapters (museums, travelling,
  sunsets/skylines/streets, cool things). The intro and chapter titles are
  Praise's own words. New photos go into the chapter they fit.
- Home opens on the entrance wall (portrait in a frame). Blog is "The reading
  room". Contact is the "Visitor desk" with a guest book form.
- The four Praise Labs pages keep their own colours on purpose.
- The desk progression section was removed at Praise's request.

## Layout

| Path | What it is |
| --- | --- |
| `pages/*.html` | The nine pages: `index`, `about`, `work`, `case-studies`, `approach`, `blog`, `presentations`, `resume`, `contact`. Content only; no inline styles or scripts. |
| `pages/nexus-ai.html`, `governai.html`, `pulse.html`, `cio-lens.html` | The four Praise Labs project pages, served at `/work/<name>`. Each has its own look. They share `assets/labs.css` and `assets/js/labs.js`, and nothing in them uses the main site's section styles. A few inline styles are allowed here. |
| `lab/<name>/prototype.html` | The original first-version prototype of each lab project, kept as built. Its embedded write-up was replaced by a link to the project page. |
| `assets/site.css` | All styling for every page. The design tokens are the `:root` variables near the end (search for `--stone`). Later rules override earlier ones. |
| `assets/js/core.js` | Menus, search palette, older interactions. |
| `assets/js/motion.js` | Scroll and reveal motion. |
| `assets/js/site.js` | Current behaviour: active menu item, charts, slideshows, the certifications marquee, blog topic filter, contact form. |
| `cms.js` | Applies content Praise saved in the admin, and powers on-page editing. Loads before the scripts above. |
| `admin.html` | The admin at `/admin`. |
| `api/page.js` | Serves each page with saved admin content merged in. |
| `api/feed.js` | RSS feed at `/feed.xml`, built from the blog posts. |
| `vercel.json` | URL routing (`/about` serves `pages/about.html` through `api/page.js`, and so on). |
| `img/`, `lab/`, `samples/`, `research/` | Images, project screenshots, sample documents, research PDFs. |
| `resume.pdf`, `og.png`, `favicon.svg`, `sitemap.xml`, `robots.txt` | Site-wide files. |

## How the pieces fit

- The header, footer and the "Let's connect" band are repeated in each page
  file. A change to one of them must be made in all nine pages.
- Some sections appear on two pages (for example the About intro is on the home
  page and the About page). Change both.
- Content edited in the admin is stored in Supabase and applied on top of these
  files when a page is served. If text on the live site differs from the file,
  it was edited in the admin. The admin's "Start over" removes those edits.
- Elements the admin can edit are matched by CSS class (see the `CARD` list at
  the top of `cms.js`). Renaming classes on existing cards can detach saved
  edits. Add new classes freely; rename existing ones with care.
- The contact form posts to Web3Forms (emails Praise) and to the Supabase
  `messages` table (the admin inbox). Both keys in the code are public by design.
- Blog posts live in the admin, with defaults in `pages/blog.html`. The category
  on each post becomes a filter button.

## Interactive features and where they live

All of these are in `assets/js/site.js` (styles at the end of `assets/site.css`),
except search, which is in `assets/js/core.js`.

- Search (the magnifier in the header, or Ctrl/Cmd+K) reads the other pages the
  first time it opens, so new sections, case studies and blog posts are found
  without any index to maintain.
- Screenshot viewer: clicking a project image or a case study screen opens it
  large. Left and right arrows move, Esc closes, clicking the image zooms.
- Guided tour pins on the service desk screen in the intranet case study. Their
  positions are percentages of `img/in-queue.jpg`; if that image changes, move
  the pins (search for `QUEUE` in `site.js`).
- Hero cards carry a caption in `data-cap`.
- Copy-email buttons are added next to email links in the footer and on Contact.
- The career chart and the role cards on About highlight each other on hover.
- The dot rail on Case studies lists the case studies on that page.
- The first post on Blog is laid out as the lead.
- On phones (760px and under) the Outside of work cards, the home page projects
  and the testimonials become swipe rows with dots; the long bio and the role
  descriptions on About fold behind a "Read the rest" / "More" button; the tour
  pins are hidden. The rules are in the "Phone pass" block at the end of
  `assets/site.css`.
- About has a travel wall ("Out of office") and a desk timeline. Photos are in
  `img/life/`. Every photo there has had its location data removed, and every
  screen in the desk photos is blurred. Do the same for any photo you add: no
  readable screens, no other people, no addresses.
- The home page block "Ten seconds with Praise" cycles through her own fun facts
  and mottos. Do not add lines she has not said.
- The numbers sections sit on the dark olive and testimonials on the highlight colour.
- There is no scroll tuck effect. Praise asked for it to be removed; do not add it back.
- Typing "why" shows a small message; a sent contact form triggers confetti.
- None of these run in the admin's edit mode, which loads the page without scripts.

## Design system

Cream sheets on a stone background, Newsreader serif headlines with one
highlighted italic phrase, Inter for body text.

- `--stone #C9C8B5` page background
- `--bg #EFECDF` sheet
- `--card #F8F6EE` cards
- `--ink #1B1E19` text
- `--forest #22271E` dark panels
- `--champ #E7DFB4` highlight

Every page must work at 1440, 768, 390 and 320 pixels wide with no sideways
scrolling, keep visible keyboard focus, and respect reduced motion.

## Checking a change

Open the page you changed at desktop and phone widths, check the browser
console for errors, and click through the menu. For anything touching the
contact form, send one real test message from a normal browser.

### Home page entrance (December 2026)
The home entrance stays on the white gallery wall (Praise rejected a green wall and a red wall: do not paint it a colour). The portrait is a collage of twelve rounded tiles, built by the last-but-one block in `assets/js/site.js` from the normal `<img>` in `.h7me` (the image stays in the page for search engines, the admin page and no-script visitors). The layout is the normal two columns (name and text on the left, collage on the right) at every width. Praise rejected the version where her name ran across the collage with project frames beside it: do not bring that back, and do not show the small project frames. The turning gold stamp (`.stamp`) stays. Rules are in the "Home portrait" and "Home entrance on wide screens" blocks of `assets/gallery.css`.

### Blog essays (December 2026)
The Blog page lists four illustrated essays. Each has its own page: `pages/post-build.html`, `post-security.html`, `post-phone.html`, `post-comfort.html`, served at `/blog/<slug>` (see `vercel.json` and the allowlist in `api/page.js`). Styles are in `assets/essay.css`, interactions in `assets/js/essay.js`. The essay text is Praise's own and must stay word for word. Figures are illustrations of ideas in the text: never add numbers or charts that look like measured data. Cover art is drawn in SVG inside the page. Posts added in the admin page still appear on `/blog` as plain text posts next to the essays (`cms.js` keeps the built-in essay cards).
Essay photos live in `img/blog/` and are free stock photos from Pexels (credited on the page). To swap one, replace the file with a new image of the same name. The dark "Outside the essay: published research" panels hold figures from named public sources with links; they are not Praise's own results and must keep their source line.

### Header (December 2026)
Site-wide header: gold "PA" seal, name in the italic serif, round gold-outlined buttons (the phone menu button is a pill labelled "Menu"), and after scrolling it shrinks and a gold progress line fills along its bottom edge. Rules are in the "Header" block at the end of `assets/gallery.css`; `site.js` sets `--navh` so the progress line sits on the header's bottom edge.

### Case studies page (December 2026)
`pages/case-studies.html` has a framed index of the six studies at the top, a headline result (`.csbig`) and a placard (`.chips`) on each, and three tap-through views per study (the problem, the approach, the result, plus "Show everything"). Elements carry `data-part="problem|approach|result"`; `assets/js/cases.js` builds the tabs and sets `data-view` on the article, and without the script everything is shown. Diagrams (`.csviz`) and before-and-after panels (`.csba`) only restate what the study text already says. Styles are in `assets/cases.css`. Every figure on this page must already exist in the study text: do not add new numbers.

### Approach page (December 2026)
`assets/js/approach.js` and `assets/approach.css` turn the plain lists on `pages/approach.html` into counters (computed from the page), a skill finder, icon cards and a playable eight-step route. All text comes from the lists in the HTML, so edit the lists and the page follows. Without the script the plain lists show.
The Approach page also has a spin wheel of the six areas and a "toolbox" where the skill tags are physics chips you can drag and throw (`assets/js/approach-play.js`, using Matter.js, MIT, vendored at `assets/js/vendor/matter.min.js`). Both read their words from the lists in the HTML. With reduced motion on, the toolbox is a plain list of chips.

### Menu, 404, link preview (December 2026)
The header menu is four sections (About, Work, Blog, Contact) and is visible on every screen size; on phones it shows as a row under the name and tucks away after scrolling. Work, Case studies, Approach and Presentations share a strip of links (`.subnav`) at the top of each of those pages; the side Menu still lists every page. `404.html` at the repo root is the not-found page. `og.png` is the link preview image (1200 by 630), generated from the home design. Tested in Chromium and in WebKit (Safari engine) at iPhone and desktop sizes.

The Blog index header is a museum photograph (`img/blog/reading-room.jpg`, Pexels, credited on the page) with the title on a white card. On About, each "Out of office" chapter is one row of photos swiped sideways. The Contact ticket has notched edges, a barcode and a validity line.

The home entrance has no small label above the name (Praise removed "Now on view, permanent collection"; the stamp still carries it). The name sits on one line from 901px up and stacks as two lines below that; the tagline shows one sentence per line (split by `site.js`); name, tagline, intro and buttons share one left edge, set by measuring where each first letter's ink starts.

## Home review pass (December 2026)
- Stats: no count-up; figures are final from the first frame. Home shows six cards, each drawn from its own number (ring, dial, or Before/Now bars indexed to 100), plus a plain `ul.scale` line for the four scale figures. Count cards (`k-count`) no longer get a dot grid anywhere.
- Praise Labs wall is ivory, ink and gold on Home and Work. Do not bring back the coloured blocks.
- Only the sections are numbered; the menu is not.
- "Inside the work" strip was removed from Home (it repeated Featured work).
- Testimonials are set in the sans. A role and company line (`small.vt`) shows when a title is saved in Admin, Testimonials. Never invent titles.
- The progress line is moved into `#nav` by `site.js` (`.prog.innav`) so it always sits on the header's bottom edge.
- The portrait collage crops in (`Z`, `OX`, `OY` in `site.js`) so the top row shows her, not backdrop.

- Sixth essay: "When the Internet Forgot Where to Go" (`pages/post-internet.html`, December 21, 2026, date and category chosen by Claude pending Praise). Header image is her upload (`img/blog/internet-hero.jpg`), no credit given. The 1,100 of 4,306 figure is from Cloudflare's incident post.
- No accent stripes or rails anywhere (the rule under the home header, coloured top or left edges on cards, quotes, figures and lists). Praise was told they read as AI-made; do not add them back.
- Motion on every page lives in `assets/js/motion.js`: scroll reveals (`.rv`), page titles rising word by word (`.wsplit`), frames that lean toward the pointer (`.tilt`), hover lifts. All of it is off for reduced motion and in the admin editor. The scroll tuck effect stays removed.
- Vertical rhythm was tightened site-wide (section top padding, heading gaps, hero, closing block, essay header). The block is at the end of gallery.css; keep new sections on the same scale.
- Work sub-menu (`.subnav`) is labelled "Explore my work", sticks under the header, and each of the four work pages ends with a `.morework` row linking to the others.
- Testimonials carry where and when each person worked with Praise (her words): MedAssist, June to December 2024; SUNY Brockport, 2019; Spear, 2023.
- `admin.html` line with `DEF_NOTES` also defines `DEF_T` and `SECS` on the same statement. When replacing the notes, keep both (they were lost once and the admin page stopped loading).
- A small camera (`.cam`) sits on the home bench and flashes on hover or tap. `og.png` now shows the collage; pages reference `og.png?v=3`.

- "Off the clock" (books shelf, record crate, lamp) was built on About and removed the same day at Praise's request: she wanted the real book spines and album covers, which cannot be copied. Do not bring it back with drawn covers.
- Each page's og:url must equal its canonical URL, and twitter:title must equal og:title (eight pages once pointed their preview at the home page). The blog generator keys off blog.html's "Blog | Praise Ajiboye" titles.
- Work page projects are alternating rows (screenshot one side, text the other). Praise approved this one item from the December polish preview; the other seven (pill buttons, 14px floor, stat cards, phone tweaks, heading notes, cert marks, home rows) are parked on branch claude/polish and are NOT approved.
- Home portrait is a round cameo with a slowly turning ring of text (built in assets/js/site.js; the ring's words come from the name card `.plq`, so they stay editable in admin). The tile collage and the gold star stamp were removed at Praise's request; do not bring them back.
- Bench and camera removed everywhere at Praise's request (home floor strip, every footer); do not bring them back. Phones (700px and under): section headings are a fixed grid (number, title, note), stat cards share one picture height, and nothing is hidden until scroll (reveals, stat drawings and the logo-strip edge fade are off) because a full-page iPhone screenshot showed blank and black areas. Keep `<meta name="twitter:title">` lines ending in a single `>`: a doubled one printed a stray character at the top of 12 pages.
- RSS: the footer link is a chip with a gold feed mark (CSS only, in gallery.css). `/feed.xml` (api/feed.js) returns a readable HTML page when a browser navigates to it (Accept has text/html and Sec-Fetch-Dest is document) and the RSS XML to everything else; `/feed.xml?raw` always gives XML. Do not use an XSL stylesheet for this: Chrome removed XSLT.
- Phone number removed from the whole site at Praise's request (footers, contact page, résumé page, résumé PDF, admin field, page builder). Do not add a phone number back anywhere, including in a new résumé PDF.
- Security pass (Dec 2026): vercel.json sends a Content-Security-Policy and other security headers on every route. If you add a new outside service (script, font, image host, API, embed), add its address to the policy or the browser will block it. The Supabase client is self-hosted at assets/js/vendor/supabase.js (v2.121.0), not loaded from a CDN. api/page.js writes email addresses as character codes outside script blocks (404.html is done by hand); keep plain email addresses out of JS files and JSON-LD. `.well-known/security.txt` expires 2027-12-21. The database trigger `messages_guard` caps contact messages (30 an hour, 150 a day) and checks lengths, email format and link count.
- Seventh essay "Are We Becoming Too Comfortable With Cyberattacks?" (pages/post-attacks.html, Dec 26 2026, Cybersecurity). Body is Praise's text word for word; figure labels and captions are Claude's wording. The hero image is an original drawing (img/blog/attacks-hero.jpg), used instead of the photo she attached, which was 236px wide and looked like a news-agency photo. The old blog generator was lost; this essay was added by /home/claude/blogbuild/add_attacks.py using post-internet.html as the template, and a new essay must be registered in vercel.json, api/page.js, api/feed.js, admin.html DEF_NOTES, core.js, sitemap.xml and pages/blog.html.
- Résumé updated Dec 29 2026 from Praise's PDF "Praise Ajiboye - IT Manager" (two pages; it replaced a three-page version sent the same evening). Titles, dates and bullets on pages/resume.html are her résumé word for word; the About journey uses the same roles and dates (New Harmony from Sep 2025, My Therapy Nov 2024 to Sep 2025, Spear Mar 2022 to Nov 2024, Kaizen Vibes, SUNY Brockport Aug 2017 to Feb 2020). MedAssist and Campus Advantage roles were removed; Racheal's MedAssist testimonial stays. resume.pdf is her PDF with only the phone number taken out of the contact line (done with PyMuPDF); any future résumé PDF must have the phone removed the same way. She chose to keep all existing certifications and the extra stats (40% faster, 15 minutes, 35%, 65%, teams of up to 10). The Certified Service Desk Manager issuer is left off because her PDF says "TKADefault".
- og.png (link preview image) was redrawn Dec 30 2026 to match the round portrait: no tiles, bench or camera. When the home hero changes, redraw og.png and raise the `?v=` number on every page so social sites fetch the new one.
- Images (Dec 30 2026): pages load `.webp` copies of the photos and screenshots (63 files, about half the size; personal photos capped at 720px wide, the portrait at 900px). The original `.jpg`/`.png` files stay in the repo and are still used by scripts, the screenshot viewer, og.png and structured data. When adding a photo, save a `.webp` next to it and point the `<img>` at that. `/img`, `/lab` and `/samples` are cached by browsers for a day.
- Phone motion (Dec 30 2026): on screens 700px and under, items settle into place as they scroll in (keyframes `mset`, cue fires 140px before the item is visible in motion.js). Opacity is never reduced on phones, so nothing can appear blank. Do not go back to hide-until-scroll on phones.
- Technology budget figure changed from $500K to $700K+ at Praise's instruction (Dec 30 2026): Home stat line, Approach page, Résumé page and the résumé PDF (two lines patched with PyMuPDF). The $500,000 in the CIO Lens demo is fictional sample data and was left alone.
- Approach page has an "Operating rhythm" section (Dec 30 2026): a year view of eleven recurring IT routines with a cadence filter (approach.js, table `.yc-t`) and a sample monthly IT report (`.rp-doc`). All report figures are sample data for a fictional 100-person organisation, sized to a $700K yearly budget, and labelled as such. Praise confirmed she sends a regular report to the leadership team, senior directors, department heads and the CEO; the monthly frequency and the calendar cadences were Claude's draft, which she approved from the preview. Styles are at the end of approach.css.

- Approach, Operating rhythm (Dec 30, 2026): year view on a dark panel with a routines-per-month row and a how-to-read line. The monthly IT report is an executive document (verdict, 12-month chart, scorecard table, causes and fixes, projects, decisions) with a steady month and a hard month, a plain explanation under each section, and a two-page PDF at /samples/monthly-it-report-sample.pdf. All report figures are sample data; the two results under "What this report has led to" are real. The report block is generated, so edit its text in pages/approach.html directly.

- Portrait replaced (Dec 30, 2026): new photo in img/praise-portrait.jpg and .webp (pages load it with ?v=2), link preview og.png redrawn and bumped to ?v=5.

- Debug pass (Dec 30, 2026): reveal-on-scroll has a 250ms fallback so sections cannot stay hidden after a fast jump; favicon.ico added.

- Menu drawer (Dec 30, 2026): Case studies, Approach and Presentations sit indented under Work, two thin lines separate the clusters, and each page except Contact has a one-line description. The markup is the same nav block in every page and 404.html; styles are at the end of assets/gallery.css.
