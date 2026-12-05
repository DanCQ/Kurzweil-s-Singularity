# Install Kurzweil Singularity

The app is a static site. The `dist` folder (or the zip of that folder) is the whole site: `index.html`, `manifest.json`, `sw.js`, `icons/`, `assets/`, and `data/predictions.json`. Paths are relative, and the service worker is at the site root, so a host does not need a build step.

## 1. Put it on the web

You need an `https://` address. A phone will not install a PWA from a `file://` folder.

### Netlify Drop

1. Build locally with `npm run build`, or unzip `kurzweil-singularity-pwa.zip`.
2. Open [https://app.netlify.com/drop](https://app.netlify.com/drop).
3. Drag the **contents** of `dist` onto the page: `index.html` must be at the top of what you drop, next to `manifest.json` and `sw.js`, not inside an extra folder.
4. Netlify gives you a URL like `https://something.netlify.app`. Open it and confirm the timeline loads.

### GitHub Pages

1. Push the contents of `dist` to the branch GitHub Pages serves (often `gh-pages`, or `main` with the site root set to `/`).
2. Use a user or organization site (`https://yourname.github.io/`) so the app lives at the domain root. A project site (`https://yourname.github.io/repo/`) also works, because the manifest, assets, and service worker use relative paths.
3. In the repository settings, set Pages to deploy that branch. Wait until the URL is live.

### Cloudflare Pages

1. Create a project and upload the `dist` folder as a direct-upload site, or connect the repository and set the build command to `npm run build` and the output directory to `dist`.
2. Open the `pages.dev` URL and confirm the timeline loads.

## 2. Install it on an Android home screen

Chrome on Android is the path these steps use.

1. Open the live `https://` URL in Chrome.
2. Wait for the timeline to finish loading. That first visit is what the service worker caches.
3. Tap the Chrome menu (the three dots at the top right).
4. Tap **Install app** or **Add to Home screen**. The wording depends on the Chrome version. If both appear, **Install app** is the one you want.
5. Confirm the name **Singularity** (the short name) or **Kurzweil Singularity**.
6. Open the new home-screen icon. It should launch without the Chrome address bar, as its own app, in the dark theme.

If the menu only shows **Add to Home screen** and not **Install app**, the shortcut still opens the site. Leave the tab open for a few seconds and try the menu again; Chrome sometimes waits until the manifest and service worker are both detected.

## 3. Check that it works offline

1. While online, open the installed app once and scroll until a few cards are visible.
2. Turn on airplane mode, or disable Wi-Fi and mobile data.
3. Force-close the app and open it again from the home-screen icon.
4. The timeline should still be there, including search and the cards you already loaded. A banner says you are offline.

The prediction file is fetched from the network when you are online, so an edit to `data/predictions.json` shows up on the next online visit. Offline, you see the last copy that was cached.

## Icons and manifest

The install uses:

- `manifest.json` — name, short name, `standalone` display, theme color `#07060f`, start URL `./`
- `icons/icon-192.png` and `icons/icon-512.png`
- `icons/icon-maskable-192.png` and `icons/icon-maskable-512.png`
- `icons/apple-touch-icon.png` for iOS
- `sw.js` at the site root, with a fetch handler and a precache of the shell

iPhone: in Safari, share sheet, **Add to Home Screen**. iOS uses the Apple touch icon and the `apple-mobile-web-app-capable` meta tag. Offline support on iOS is more limited than on Chrome for Android; the Android steps above are the ones this package is checked against.
