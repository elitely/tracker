# Life Tracker V3.2.1 — Mobile grid fix

This patch fixes the sticky tracker-name column overlapping tick labels when scrolling horizontally. The sync engine, storage schema and file formats are unchanged. Back up your data, upload index.html and sw.js together to the existing GitHub Pages repository, then open online and refresh/reopen. Check the sidebar for V3.2.1. Do not clear site storage.

# Life Tracker V3.2 — Syncthing Recovery Edition

## Upgrade safely from V3.1

1. Stop editing on both devices. Export a JSON backup from each device (Export & backup → JSON backup). Keep these outside the shared Syncthing folder. Keep both if they contain different records. Never upload personal JSON data to GitHub.
2. Extract the V3.2 ZIP. Upload the contents to the **same GitHub repository and branch** used by V3.1, replacing the application files. In particular, replace index.html, sync.js and sw.js together. Keep the same GitHub Pages URL; this preserves local browser storage and the saved folder handle when available.
3. After GitHub Pages deploys, open the site online on each device. Close/reopen or refresh again to activate the new service worker. The sidebar displays V3.2. Do not clear browser site data or uninstall the app to force the update. Once the new version is loaded, it can work offline. Use V3.2 on both devices before resuming edits.
4. If necessary, open Syncthing sync and grant folder access again. Wait until Syncthing is up to date, then Check / save now. Missing historical parent files no longer make the entire folder unreadable.

## If you deleted the revision files

1. Make sure the device you choose as the source contains all records you want to keep. Compare your independent backups. If the other device has unique changes, preserve those before continuing.
2. On this source device, open Syncthing sync → Recover / reset from this device. Read the confirmation. This downloads a JSON backup, writes a separate recovery JSON backup in the linked folder, and creates a new full revision. It does not delete any existing revision files. Use the recovery action on **one device only** initially.
3. Let Syncthing transfer the new files. On the other device, open Life Tracker V3.2 and select Check / save now. If a review is requested, download the received copy and compare it with your local backup. Choose Use received copy only if it contains the data you want, or Keep this device if you want the local data instead. Overlapping edits require review.
4. Verify trackers, notes, daily entries and completed projects on both devices. Make a small test change on one, allow Syncthing to finish, and verify it arrives on the other. Then test offline use.

## What's changed

- Missing revision references are listed by filename, but no longer automatically block synchronization.
- Every new revision stores a full snapshot and its known ancestry. The app also attempts to retain the last common snapshot in local storage, subject to browser quota.
- Three-way merging combines compatible changes when a common base is known and ancestry can be verified (e.g., separate tracker ticks, separate dates or separate notes). Conflicting edits to the same value or text, incompatible structural edits, or uncertain history require a choice; no blind last-write-wins.
- Recovery/reset creates a backed-up full snapshot. If files are corrupt or still transferring, the app stops rather than ignoring them. Wait for transfer or move the corrupt file to a safe backup outside the shared folder before retrying. If needed, link a fresh shared folder after backing up both devices.
- Optional automatic cleanup is OFF by default. Enable it in Syncthing sync → Automatically clean old history. It removes only verified ancestors older than 30 days, retaining at least 30 newest revisions and all independent heads. Syncthing propagates deletions. Keep separate JSON backups. Cleanup is not a hard cap; young revisions, independent histories and recovery backup files are retained.
- No Google Drive or login; GitHub Pages hosts code only. Data remains local and in the linked folder. The private JSON data is not encrypted by Life Tracker. Folder access needs a supported browser and permission; manual import/export remains available. Automatic folder checks run while the app is open, and Syncthing handles transfer separately.

## New installation

Create a GitHub repository, upload the application files at its root, enable Settings → Pages → Deploy from a branch → main → / (root), and open its HTTPS URL in Chrome. Install via Chrome's Install app / Add to Home screen option. Create a dedicated Syncthing shared folder, link it on the first device, let files transfer completely, then link it on the second device. Import any previous JSON backup on the source device first. Never upload the shared data folder to GitHub.

## Testing

JavaScript syntax checks and simulated folder tests passed for independent edit merging, overlapping-edit conflict detection, missing ancestor recovery, empty-folder recovery/reset, unknown ancestry safety, and retention of 30 snapshots. Actual Chrome/Android file permissions, service worker installation/update, and Syncthing transfer were not tested in this environment.
