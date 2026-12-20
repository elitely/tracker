# Life Tracker V - 5.0 — Tracker name word-wrap patch

This patch corrects the letter-breaking introduced by the narrower text area after
tracker drag handles were added. It also changes the displayed version format
to **V - 5.0**.

## What changed

- Tracker names wrap normally at word boundaries instead of breaking individual
  English letters (for example, "Meditation" and "Messages" remain whole words).
- The tracker-name column is slightly wider and adjusts to the chosen font size.
  The grip, tracker icon, note indicator and detail arrow are retained.
- Extremely long unbroken tokens that cannot fit in the available column can be
  horizontally scrolled rather than split. Hovering the tracker button on desktop
  shows its full name. The existing workspace zoom is unchanged.
- The weekly and completed tracker tables have the corrected name style.
- The sidebar, workspace version and browser title display the new format.
- The service-worker cache identifier was refreshed so an installed PWA can update
  without clearing site storage.

## Upgrade

If already using Life Tracker V5.0, replace these three files in the existing
GitHub Pages repository:

- index.html
- sync.js
- sw.js

The archive is also a complete package. If upgrading from an older version,
upload all the web application files instead. Wait for GitHub Pages deployment,
close/reopen the app online on PC and phone, and verify the new **V - 5.0** label.

Do not uninstall the application, clear its browser storage, or rerun Supabase setup.
Existing tracker data, drag ordering, subtask ordering, cloud credentials, database
schema and revision-cleanup policy are unchanged. Keep your independent JSON backup.

## Validation

JavaScript syntax checks and the existing simulated tracker reordering, subtask
reordering and cloud synchronization regression tests passed. The stylesheet was
checked to remove the letter-breaking rules for tracker names, including the
desktop/mobile column sizing and new version labels. Actual visual rendering and
physical Android testing were unavailable; verify the result on your devices.
