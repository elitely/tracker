# Life Tracker V - 5.0 — Compact phone tracker view

This is a mobile-only layout adjustment to the previous word-wrap patch.

- The default mobile tracker column is approximately 150–160 CSS pixels rather than
  at least 205 pixels, and grows with the selected font size if required.
- The space before a tracker name is reduced: smaller horizontal gaps and a narrower
  grip (still 44 pixels tall for touch).
- Single words remain intact; multiple-word names wrap normally onto additional lines.
- The note indicator is placed beneath the tracker icon to free name-column space.
  The decorative detail arrow is hidden on mobile; tapping the tracker name still
  opens its details.
- Long unbroken tokens that exceed the available text area can be horizontally scrolled
  as in the previous patch, rather than being split.
- Daily measurement circles, tracker and subtask drag/drop, recorded data, Supabase
  sync, revision history policy and desktop layout are unchanged.

## Upgrade

If you already installed the V - 5.0 word-wrap patch, replace only these two files:

- index.html
- sw.js

If using an older version, upload all the web application files in this complete
archive. Wait for GitHub Pages deployment and close/reopen the app online on both
devices. The version label remains **V - 5.0**; the service-worker cache is refreshed
with a new patch identifier.

No database setup, clearing site storage or reinstall is required. Keep a JSON backup.

## Validation

All simulated tracker drag, subtask drag and cloud synchronization regression tests
passed. Checked the phone media-query CSS, retained word-wrap settings and byte-identical
application HTML/JavaScript outside the inline CSS, and unchanged standalone modules.
The approximate mobile widths are CSS values, not a real-device measurement.
The actual Android layout still needs visual confirmation on the user's device.
