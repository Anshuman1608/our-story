# Our Story — from a simple Yes to a lifetime ahead

A one-page, scroll-led storybook of the couple's milestones. It opens on a sunset title screen with the couple mascots and the question **"Will you relive our beautiful journey with me?"** (answers: **Yes** / **Definitely Yes**). The plain **Yes** button is a tease: it runs away from the pointer, shrinks and shows a cheeky line each time, so only **Definitely Yes** can be pressed. After the answer, each of the 12 moments is its own full-screen page that appears only when it is scrolled to, followed by a closing "to be continued" screen with a replay button.

The site is fully static: no backend, account, analytics or countdown service.

## Run locally

Requirements: Node.js 18 or newer. There are no npm dependencies.

```bash
npm run dev        # http://localhost:4173
npm run build      # writes the deployable site to dist/
npm run validate   # content and asset checks (run after build)
npm run preview    # serves dist/ on http://localhost:4174
```

Serve the folder over HTTP; opening `index.html` via `file://` does not load the module script.

## How it is put together

| File | What it holds |
|---|---|
| `index.html` | Opening screen, side menu shell, closing screen |
| `src/config.js` | All text, dates, the list of moments and their pictures |
| `src/main.js` | Builds the pages, scroll reveal, side menu, countdown |
| `src/styles.css` | The sunset look, page frames, phone layout |
| `assets/scenes/01.webp` … `12.webp` | The 12 scene pictures (4:3, 1152 × 864) |
| `assets/couple-mascot.png` | Transparent mascot cut-out for the opening and closing screens |
| `Our_Love_Story_Timeline_Images/` | Original full-size scene PNGs (not deployed) |

### Changing a scene picture

Each picture already has its date tag, title and caption painted in. To replace one, export the new picture at 4:3 and convert it over the matching file:

```bash
cwebp -q 88 new-picture.png -o assets/scenes/08.webp
```

### Changing text

Edit `src/config.js`:

| Setting | What it changes |
|---|---|
| `opening`, `closing` | Title screen, question, button labels, closing screen |
| `opening.teaseLines` | The lines shown each time she tries to press the plain "Yes" |
| `MILESTONES[].navLabel` | Name in the side menu |
| `MILESTONES[].title` / `story` / `date` | Screen-reader description, and the readable caption shown under the picture on phones |
| `MILESTONES[].mood` | Sky colour behind that page: `dusk`, `gold`, `rose` or `night` |
| `MILESTONES[].dateTagFix` | Text painted over the picture's own date tag (see below) |
| `ENGAGEMENT_TARGET_ISO` | The single countdown target, as an ISO timestamp with the `+05:30` India offset |
| `ENGAGEMENT_STATUS` | `planned` by default; set to `completed` only when appropriate |
| `SHOW_ENGAGEMENT_COUNTDOWN` | `false` leaves the picture's painted clock as it is |
| `VISUALS` | Falling petals |

## Things to know

- **Date assumption.** The brief contained "13 july 206"; this is treated as **13 July 2026** (`FIRST_YES_DATE_LABEL`).
- **Picture 08 date tag.** The supplied picture reads "After 19 Sep **2027**", which does not fit the timeline. The site covers the tag with "After 19 Sep 2026" via `dateTagFix`. If the picture is regenerated with the right year, delete that line.
- **Live countdown.** The engagement picture has a painted clock showing fixed numbers. The site lays a live Days : Hours : Mins : Secs clock over it that ticks every second, counting to the start of 30 January 2027 in India time. Midnight is a calendar-date placeholder, not the ceremony time. On the day it shows "Today!"; afterwards it shows the date. It never says the engagement happened unless `ENGAGEMENT_STATUS` is changed to `completed`.
- **Phones.** The painted captions get small on a narrow screen, so the same date, title and story are repeated as text under each picture below 700px wide. The side menu appears only on screens 1100px and wider; smaller screens rely on the "Moment 03 of 12" label above each picture. There is no top header bar.
- **Reduced motion.** With `prefers-reduced-motion`, pages are shown without the reveal animation and the petals are hidden.
- **Fonts.** Great Vibes and Nunito load from Google Fonts, with system fallbacks if the request fails.

## Deployment

Run `npm run build` and upload the contents of `dist/` to any static host. No environment variables or server runtime are needed.
