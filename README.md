# Kurzweil Singularity

**Live site:** [https://dancq.github.io/Kurzweil-s-Singularity/](https://dancq.github.io/Kurzweil-s-Singularity/)

An interactive timeline of Ray Kurzweil's predictions on the road to the Technological Singularity (~2045) and the post-singularity scenarios after it. Predictions are ordered by year. Each one shows what was predicted, what actually happened (with years), and a status: Accurate, Partial, Late, Inaccurate, Pending, or On Track.

It covers 66 predictions drawn from *The Age of Spiritual Machines* (1999), *The Singularity Is Near* (2005), and *The Singularity Is Nearer* (2024), in three sections: Pre-Singularity, The Singularity (~2045), and Post-Singularity. The theme is a dark cyan and purple neon design.

## What's in this repo

- `index.html`, `assets/` (bundled CSS, JS, and fonts), `icons/`, `manifest.json`, `sw.js`: a ready-to-serve static Progressive Web App (PWA) that works offline and installs on Android. No build step is needed.
- `data/predictions.json`: all prediction data (year, prediction, outcome, status, source).
- `_headers`: cache and content-type headers for Netlify-style hosts.
- `page-source/kurzweil-singularity.canvas.tsx`: source of the Grok Bot Page version of the same timeline, kept for reference. It runs inside Grok Bot's canvas runtime, not as a standalone file.
- `source/`: the readable Vite/React project used to build this app.
- `INSTALL.md`: hosting (Netlify, GitHub Pages, Cloudflare Pages) and Android install instructions.

## Readable source

The readable Vite/React source is in `source/`. To rebuild the app, go into that folder, run `npm install`, then `npm run build`.

## Run locally

Serve the repo root over HTTP, for example `npx serve .` or `python3 -m http.server 8080`, then open the printed URL.

## Deploy on GitHub Pages

In the repo settings, set Pages to deploy from the `main` branch with the root folder `/`. All paths are relative, so a project site URL works.

## Accuracy notes

Of the 50 predictions whose dates have passed, 14 (28%) are rated Accurate and 36 (72%) are directionally right. Kurzweil's own self-assessment claims 86% (127 of 147). Outside reviews generally put his specific accuracy at about 40–55% and his directional accuracy at about 70%.
