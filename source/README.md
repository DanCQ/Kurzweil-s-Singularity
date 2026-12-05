# Kurzweil Singularity

A static Progressive Web App that puts Ray Kurzweil's public predictions on one vertical timeline: what he said, the year he said it for, what actually happened, and a status. The record runs from *The Age of Intelligent Machines* (1990) through *The Singularity Is Nearer* (2024), then past the 2045 Singularity into the scenarios he describes after it.

The site is a reading of the public record. It is not affiliated with Ray Kurzweil.

## Run it locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (port 43123).

Production build, including the service worker:

```bash
npm run build
npm run preview
```

`dist/` is a static site. Upload that folder to any static host. No build step is required on the host. See [INSTALL.md](INSTALL.md) for Netlify Drop, GitHub Pages, and Cloudflare Pages, and for installing the app on an Android home screen.

## Update a prediction or an outcome

All of the cards come from one file:

`public/data/predictions.json`

The built site copies it to `dist/data/predictions.json` and loads it at runtime. Edit the JSON, not the React components.

Each object has these fields:

| Field | Meaning |
| --- | --- |
| `id` | Unique kebab-case id. Used as the card's anchor. |
| `year` | Integer used for sort order. For a range, use a representative year (2032 for "the 2030s"). |
| `yearLabel` | Text shown on the card (`2009`, `2030s`, `After 2045`). |
| `era` | `pre` if `year` is before 2045, `singularity` if it is 2045, `post` if it is after. |
| `title` | Short claim. |
| `source` | Book or talk, with the year it was said. |
| `description` | What was predicted, in your own words. Do not paste long passages from the books. |
| `outcome` | What happened, with the year of the real event when you know it. For a future claim, say what is and is not true as of your update, and do not invent events. |
| `status` | One of `Accurate`, `Partial`, `Late`, `Inaccurate`, `Pending`, `On Track`. |
| `milestone` | `true` or `false`. Marks the cards called out as milestones. |

Status rules:

- **Accurate** — the stated claim was true by the date he gave.
- **Partial** — a substantial part was true by that date, and a substantial part was not.
- **Late** — the thing he described showed up, or is clearly showing up, after the date.
- **Inaccurate** — the specific claim was wrong.
- **On Track** — the date is still ahead, and public evidence is consistent with reaching it.
- **Pending** — the date is still ahead, and it is too early or the evidence is too thin to call it on track.

Keep the array ordered by `year`. The app sorts again on load, so a slightly disordered file still renders, but the file should stay ordered for the next editor.

Check the file before you build:

```bash
npm run validate
```

Then rebuild so the new file and a new service-worker cache are published:

```bash
npm run build
```

If you only replace `dist/data/predictions.json` on a host that is already deployed, online visitors will see the edit: the service worker fetches that file from the network first and falls back to the cache when offline. A rebuilt `sw.js` is still the right way to ship a change, because the shell cache updates with it.

Do not mark a future prediction Accurate or Inaccurate before its year. Do not add an outcome year you are not sure of. The copy in the app treats December 2026 as the last month the original record was checked.

## Icons

`npm run icons` redraws the PNG icons in `public/icons/` with `scripts/generate-icons.py` (needs Pillow). The manifest expects 192 and 512, a maskable pair, and the Apple touch icon.
