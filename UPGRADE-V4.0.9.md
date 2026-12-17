# Life Tracker V4.0.9 — Remember sidebar sections

Views, Lists / Projects, and Tags each remember whether they were last expanded or collapsed. The preference is saved automatically in local browser storage, restored on refresh or reopening the PWA, and kept separate for each device. First-time users see all three expanded. Existing behavior of opening a section after saving a project or tag is retained and remembered.

No changes to task records, trackers, dates, sync data, or other settings. Clearing browser/site storage resets these UI preferences.

## Upgrade
Back up your data, upload index.html, tasks.js, settings.js, sync.js and sw.js to the existing GitHub Pages repository, then reopen online after deployment. Confirm Version 4.0.9. Do not clear site storage.

Validation: JavaScript syntax and simulated collapse/expand, refresh, tab switch, and unavailable/invalid local storage tests passed. Actual device rendering and deployment not verified.
