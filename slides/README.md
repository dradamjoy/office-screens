# Shared office TV slides

One slide design for every office. Each office changes one small file; the rest is shared.

| Slide | Content from | Theme |
| --- | --- | --- |
| Welcome (hours, Wi-Fi) | `content/offices/<office>.js` | dark |
| Announcements (one slide each) | `content/offices/<office>.js` | dark |
| Team (up to 5 per slide, split evenly) | `content/offices/<office>.js` | light |
| Services (each office picks which) | `content/shared.js` | dark |
| Insurance | `content/shared.js` | light |
| Crisis help (988 / 911) | `content/shared.js` | dark |
| Request an appointment | `content/shared.js` | dark |
| Reviews (off by default) | `content/shared.js` | light |

Each office file also sets the slide `order`; remove a name to skip that slide at that office.

## Placeholders

Any text in `[square brackets]` is a placeholder. It renders with a dashed underline and the slide gets a **DRAFT** tag, and `render.js` reports how many slides still have one. Replace them with real text before a slide goes on a TV.

Facts, team photos, colors and fonts come from the practice website (choosejoymi.com and its repo, Dec 2026). The practice's rules apply here too: no patient testimonials without written authorization, so the reviews slide is off until one is on file, and no asking current clients for reviews. This repo is public, so keep Wi-Fi passwords and anything about patients out of it.

## Preview and render

- Preview: open `template.html?office=ann-arbor` in a browser (Chrome needs `--allow-file-access-from-files`, or serve the folder with `npx serve`).
- Render: `node render.js` (or `node render.js west-bloomfield`). Needs Playwright.
  - `out/<office>/NN-kind.png`: 1920×1080 images
  - `out/<office>.pdf`: the whole deck, one page per slide

## Putting it on a TV

In the phone panel, open the TV, choose **Add photos, videos, PDF** and pick `out/<office>.pdf`. Every page becomes a slide. 12 seconds per slide reads well.

Team photos go in `photos/` (square) and are named in the office file. Brand fonts are in `fonts/`.

## New office

Copy `content/offices/ann-arbor.js` to `content/offices/<new-id>.js`, change `id`, `name`, phone, hours, team and announcements, then render.
