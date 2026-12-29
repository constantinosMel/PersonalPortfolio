# HapticSync pattern pages

Builds the library, the topic pages, the featured cards on the app page and `hapticsync-sitemap.xml`:

    node tools/hapticsync-patterns/build.mjs

- `patterns.json`: the patterns. All timing comes from each link, read with `public/js/haptic-link.js`.
- `pages.mjs`: the words on each topic page. Patterns that are variations of each other share a page.
- `swift/`: the code shown on the pages. Compile it before you publish a change.
- The timelines are drawn by `public/js/haptic-timeline.js`, the same code as `/hs`.

The `.ahap` and `-qr.svg` files in `public/apps/hapticsync/ahap-patterns/` are not built here.
