# CINEX OS

Static Android edition showcase. Serve this directory as the website root or at the existing GitHub Pages project path. No production dependencies, tracking, external fonts or device connections. The orbit is a decorative canvas drawing. Motion follows the browser preference and stops when hidden or offscreen.

## Check and preview

Run these commands from the checkout with Node 20 or newer.

- `node tests/build.cjs` checks script syntax, local active assets and fragment links, then copies the static site to a fresh temporary directory. No compilation is required for Pages.
- `node tests/browser.cjs` requires Playwright on the Node module path and Chrome installed. It serves the real index at the project path on loopback, tests six widths and saves two ignored QA screenshots. These are website previews only.
- Serve the checkout with a static server such as `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/ for manual review.

Previous section links resolve to relevant current content. The old archive URL forwards to release status. See [the media handoff](media/README.md) before enabling captures or publishing.
