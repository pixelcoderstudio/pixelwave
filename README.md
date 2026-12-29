# PixelWave

Template 38 in the PixelCoderStudio premium collection. PixelWave is a fictional independent creative studio. Its work, outcomes, staff, testimonials, job openings and statistics are demonstration content, not real commissions or hiring activity.

This is a static React frontend. It does not require credentials, a database, an API, a CMS or a server application. All photography, graphics, fonts and content used for rendering are local. The contact, hiring, project and newsletter forms **do not transmit anything**. Standard external social links and `mailto:` links only open when a visitor follows them.

## Install and run

Use Node.js 20.19+ or 22.12+ and npm. From the project root:

```sh
npm ci
npm run dev
```

Open the address printed by Vite (usually `http://localhost:5173`). There are no environment variables to set. `npm install` can be used instead of `npm ci` when intentionally changing the lockfile.

## Build and deploy

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Publish **all of `dist/`** at the web root of a static host. Vite inlines the application JS and CSS in `index.html` and copies everything under `public/` alongside it, including icons and audio. The site uses React Router DOM with browser history, so configure an SPA fallback: serve existing static files as usual, then rewrite unmatched paths to `/index.html` with status 200. For example, a static host supporting a `_redirects` file can use the single rule `/* /index.html 200`. Do not redirect the browser away from the requested URL. The router supplies the visual 404 for unknown paths.

Test a direct refresh on `/work/phase-shift` and `/journal/future-of-visual-identity`. Opening `index.html` via `file://` or publishing under a subdirectory without adjusting the router and root-relative assets is not supported. Use `npm run preview` for local production testing, not as a public server.

## Browser branding

- **Tabs and bookmarks:** `public/favicon.svg` is the scalable violet mark. `favicon.ico` contains 16, 32 and 48 px alternatives, with separate 16 and 32 px PNG fallbacks. `public/mark.svg` is the monochrome Safari pinned-tab mask. Update the corresponding `index.html` links if you rename files.
- **Home screens:** `public/apple-touch-icon.png` is an opaque 180 px icon. `public/site.webmanifest` supplies the app title, colors, shortcuts, and 192 and 512 px icons in `public/icons/`. For the separate 512 px maskable icon, keep the symbol inside the central 80%-diameter circle. The manifest does not enable offline caching.
- **Initial load:** The home page preloads just the matching mobile or desktop version of `shift.webp`. If you rename the first artwork in `src/data/site.js`, update the preload paths in `index.html` and replace or disable `hero.lightTrails`.
- **Link previews:** The branded preview is `public/pixelwave-share.jpg` (1200 x 630). Before publishing, set the optional `VITE_SITE_ORIGIN` in `.env` or the build environment to your full public origin without a trailing slash, then rebuild. This provides absolute URLs to social crawlers. When left blank, the app uses the current browser origin and the static HTML uses root-relative paths.
- **Page metadata:** `Page` in `src/components/UI.jsx` updates the title, description, canonical URL, Open Graph and X card metadata. The 404 is marked `noindex`. Crawlers that do not run JavaScript see the shared initial tags in `index.html`, not the per-route overrides. Update the preview text there and in `src/data/site.js` when rebranding.

## Editing content

`src/main.tsx` mounts `src/App.tsx`. These two Vite entry files wrap the JavaScript/JSX pages and components. Routing, the local data provider, scroll behavior, navigation and footer are shared. Add or change route patterns in `src/App.tsx` and update matching links in `src/data/navigation.js`.

| Local module | Contents |
| --- | --- |
| `src/data/site.js` | Studio details, email, social destinations, required credit, home slides, introduction, statistics, capabilities, closing CTA and image descriptions |
| `src/data/reel.js` | Showreel cue times, images, soundtrack sources, scene effects and project links |
| `src/data/pages.js` | Page metadata and editorial introductions |
| `src/data/navigation.js` | Desktop dropdowns, mobile menu and footer groups |
| `src/data/services.js` | Five disciplines, process steps, deliverables, accents and service FAQs |
| `src/data/projects.js` | 15 case studies, industry, service relationships, featured flags, image galleries and wordmark colors |
| `src/data/studio.js` | Studio values, timeline, team bios, related work and client testimonials |
| `src/data/experiments.js` | Exhibition works, categories, dates, creative notes and featured experiment |
| `src/data/playground.js` | Default palette, type, shape, gradient, layout, project presets, export sizes and tool labels |
| `src/data/articles.js` | Journal entries, dates, author slugs, chapters and optional figures |
| `src/data/careers.js` | Culture, benefits and job openings |
| `src/data/forms.js`, `src/data/faq.js` | Form fields, choices, demo notes, wizard steps and FAQ groups |

Use short, unique, lowercase hyphenated slugs. Keep relationships intact: a project lists service slugs, team members and testimonials reference projects, and articles reference a team member in `author`. A project with `featured: true` appears in the home selection. Use `gallery` for secondary photography. Dates are `YYYY-MM-DD`. Each journal chapter starts with its heading, followed by any number of paragraphs. Reading time and the table of contents are derived from these chapters. Put the lead story first. A figure's `after` is the one-based chapter position. Set `featured: true` on one experiment to promote it on the home page. Study transformations live in `src/pages/Experiments.jsx` and are keyed by artwork name.

Studio social links use public platform landing pages in the demo. Replace them and the example email with your own destinations. Member pages offer plain profile-sharing links by default. To show individual profiles instead, add a `socials` list of `[label, url]` pairs to each person. Additional UI labels are next to the controls in `src/components/` and `src/pages/`. Keep the required footer line: **Designed by PixelCoderStudio at Megamart.**

## Interactive features

- **Showreel:** Play from Home or About. This is a real-time canvas sequence, not an external video player. The 30-second instrumental track in `public/sound/` was synthesized for this demo and is supplied in Opus/Ogg and MP3 formats. Sound is off until enabled. Drag the timeline to scrub, press K to play/pause, M to toggle audio, or Esc to close. Select the current scene name to visit its case study. The renderer in `src/utils/reelFrames.js` adjusts the framing for portrait screens and displays still frames when reduced motion is requested. To change the running order, update the cues in `src/data/reel.js` in increasing order starting at zero. Keep the duration and both audio encodings in sync.
- **Portfolio:** Each case has a full-screen image viewer with previous/next controls, swipe, click-to-zoom and drag-to-pan. Left/Right navigate, Z zooms and Esc closes. A project's final application is `campaign-<cover>.webp` plus its `-sm` variant, both in `public/art/`. To override this convention, give the project a `campaign` image name, or set it to `false` to omit the application. Update image descriptions in `src/data/site.js`. The palette below each case lets visitors copy individual HEX values or remix the entire set. Set the three supporting colors and shape by cover name in `src/data/playground.js`.
- **Archives:** Work, Journal and Experiments store their active filters in the URL for reloading or sharing. A saved-work filter is always relative to the current device. Article readers have a progress line and an active chapter in the contents list.
- **Experiments:** The live canvas studies in `src/utils/studyFrames.js` are mapped to their image IDs. Drag directly on the artwork or use the labeled range and playback controls. The Signal Loss poster also accepts custom text. Image-based studies use the transforms in `src/pages/Experiments.jsx`.
- **Playground:** Drag the shape on the Composition canvas, or focus the canvas and use the arrow keys (Shift for larger increments). Changes across tools have a 50-step local undo history. Use the toolbar or Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z. Each drag is one edit. Choose landscape, square or portrait in Composition. Export PNG renders the currently visible tool at the selected size (1984x1600, 2000x2000 or 1600x2000), with no network upload. Font rendering can vary by device. Applying a preset replaces the current editor contents and can be undone.

## Art direction

- **Images:** Replace `public/art/example.webp` and `public/art/example-sm.webp`, keeping the same crop and naming pattern. For new files, use the base name without extension in the data and add descriptive alt text to `images` in `src/data/site.js`. The `team-` and `client-` prefixes use a single portrait file. Regular images load lazily; hero art is prioritized. The shared `Art` component uses the small source on mobile, retries the main source when necessary and falls back to an inline brand graphic. Large square campaign images work best for the home slides. Aim for 1600-2048 px for full-bleed images and 680-900 px for small variants.
- **Sources:** [PHOTOGRAPHY.md](PHOTOGRAPHY.md) lists stock photography and corresponding source URLs. Campaign treatments, concept mockups, studio and fictional portrait sheets also use AI-generated imagery. Pattern studies, poster art, the waveform and the Meridian dial use original digital drawings. Do not imply stock subjects or depicted products endorse your business. Verify image and trademark permissions for your particular release; replace sample artwork, copy and personas as appropriate.
- **Color and layout:** Edit the Tailwind CSS v4 `@theme` block in `src/index.css` and the layout variables in `src/styles/base.css`. The `@tailwindcss/vite` plugin in `vite.config.ts` supplies the build configuration. No separate Tailwind JS configuration is required. Individual stylesheets under `src/styles/` cover the homepage, navigation, galleries, editor, forms and other page families. The hero has dedicated landscape, tablet and mobile compositions.
- **Typography:** Space Grotesk and Inter are bundled locally from Fontsource. Change the `@font-face` sources and `--font-display`/`--font-sans` values in `src/index.css`, then update the playground's font choices. The default font files contain the Latin subset. Supply other subsets if localizing. Keep the applicable notices in `public/licenses/`.
- **Motion:** Entrance transitions, the waveform, counters and hover states respect the browser's reduced-motion preference. Visitors can explicitly play, pause, scrub or reset individual studies. The hero artwork changes by arrow buttons or touch swipes, not an automatic timer.

## Frontend data

`src/context/LocalData.jsx` owns seven independent localStorage collections with the prefix `pixelwave:v1:`. Data persists across reloads for the same browser profile and origin only. Different ports, protocols or host names do not share entries. Draft forms and unsaved edits are in React state only. Local storage is not encrypted; use sample information, particularly on shared devices. Blocked storage or an exhausted quota produces an error instead of a false confirmation.

| Key suffix | Use and management |
| --- | --- |
| `shortlist` | Use the bookmark on a project or gallery to add or remove it. Choose Saved on `/work` to view the list. Bookmarks are preselected as references when a new project brief opens. |
| `inquiries` | Open `/start-a-project`, choose the service, type, budget and timeline, enter details and contact information, then review and submit. Step 5 lets you add or remove project references and saved compositions. These selections do not change the shortlist. Back and Edit preserve answers. Use Saved inquiries, expand a brief and choose Delete inquiry followed by Confirm delete to remove it. |
| `palettes` | In `/playground` choose Color, edit or randomize and save. Load a favorite by selecting its swatch strip or remove it with the trash button. |
| `compositions` | Combine the tools in Composition. Select Gradient or Solid to use the gradient or the shape background. Optionally name the piece, then save. Saved compositions opens the local collection; open a piece to edit it or delete it with the trash button. Saving edits creates a new copy. Reset only changes the current editor. |
| `messages`, `applications`, `subscriptions` | Local demo entries from Contact, job forms and newsletter forms. No real messages, hiring submissions or mailing lists are created. |

Choose **Use in a brief** from a saved composition to preselect that design in the planner. Attached compositions are snapshots, so later changes to the gallery will not change a saved brief. Each completed brief can be downloaded as text or printed with its visual references. Choose Save as PDF in the browser's print dialog if your device supports it. Removing a local record does not remove previously downloaded files.

Inspect or remove individual collections in the browser's developer tools under Application/Storage > Local Storage, then reload. To clear just this template's data, remove the seven keys beginning `pixelwave:v1:`. No installation, account or administrator screen is needed. Clipboard actions use the browser clipboard when available and fall back to manual copying if permission is unavailable.

## Verification

Start the production preview on `127.0.0.1:4173` as above. In another terminal, install the Playwright Chromium binary once and run:

```sh
npx playwright install chromium
node tests/routes.mjs
node tests/interactions.mjs
WIDTH=390 node tests/interactions.mjs
npx tsc --noEmit
```

On Linux, `npx playwright install --with-deps chromium` also installs missing browser libraries. `PIXELWAVE_URL` can override the preview origin. The route check follows internal links and validates the rendered routes plus a missing URL at 1440, 1024, 768, 390 and 360 px. Interaction tests use temporary browser contexts for navigation, filters, articles, study controls, forms, persistence, deletion and fallback imagery. To run only selected groups, for example, use `node tests/interactions.mjs wizard playground`."# pixelwave" 
