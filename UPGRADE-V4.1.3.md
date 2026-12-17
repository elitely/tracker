# Life Tracker V4.1.3 — Larger note windows

Daily Notes (in both Tasks and Trackers) and individual Tracker Notes now use an expanded writing dialog: up to 1080 px wide and 820 px tall on desktop, nearly full width and height on mobile. Text areas use more of the available space and retain resizing and scrolling. Note text is at least 16 px; the footer remains accessible while scrolling. Task Details also opens in a wider dialog with a larger note field. Other dialogs retain their original dimensions.

Existing date selection, insert-date, note contents, saving, export, offline storage and synchronization are unchanged. No data migration is required.

## Upgrade
Export a backup, then upload index.html, tasks.js, settings.js, sync.js and sw.js to the existing repository. Reopen online after deployment, verify Version 4.1.3. Do not clear storage.

Validation: JavaScript syntax, dialog mode routing and responsive CSS declarations checked. Actual desktop and mobile rendering and keyboard behavior have not been verified.
