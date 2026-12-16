# Life Tracker 3.1 — Syncthing edition

No Google OAuth, Drive API, account, database or cloud-data backend. GitHub Pages hosts only the app. Syncthing transfers private JSON files between your devices. Local records save immediately, independently of the network or linked folder.

## 1. Back up first
In your old Life Tracker choose **Export & backup → JSON backup**. Store this file outside the website repository. If updating an already hosted V3 app on the exact same URL/origin, the old local browser data should remain available; still back up first. Use a dedicated GitHub Pages hostname/origin if possible: browser localStorage is shared by apps on the same origin.

## 2. Publish on GitHub Pages (one time)
1. Create a repository named `life-tracker` (public is the simplest for free Pages hosting).
2. Extract the ZIP. Upload all files from its root, including `index.html`, `sync.js`, `sw.js`, `manifest.webmanifest`, the two PNG icons, and `.nojekyll`. Do **not** upload any personal JSON backup or your Syncthing folder.
3. Go to Settings → Pages → Build and deployment → Deploy from a branch. Select `main` and `/ (root)`, then Save. Enable Enforce HTTPS if available.
4. Open the actual Pages URL shown by GitHub, normally `https://YOUR-USERNAME.github.io/life-tracker/` (not the repository or raw-file URL).
5. Load online once and reload. Confirm the app works, then turn off internet and reload to verify offline cache. The service worker caches all required application assets. When updating, replace all files together; close/reopen the app after visiting online. Cache eviction or clearing browser storage can remove offline availability and records.

## 3. Set up Syncthing
Create a dedicated shared subfolder, e.g. Windows `D:\Syncthing\LifeTrackerData` and Android `Internal storage/Documents/LifeTrackerData`. Configure Syncthing to share it between your devices (send & receive). Use a normal user-accessible subfolder, not an Android protected directory or Downloads root. Enable Syncthing file versioning if desired. Wait until the folder is up to date. Never put the app files or personal records in the public website repository's data path.

## 4. Initialize on Windows
Open the hosted app in current Chrome or Edge. Import your original JSON backup via Export & backup if needed. Select **Syncthing sync → Link Syncthing folder**, select the local data subfolder, and allow read/write. On an empty folder, the app writes its initial JSON revision. Wait until Syncthing transfers it to Android before linking the phone. Check / save now triggers an immediate folder check. When the folder is linked and access granted, the app checks on startup, focus, after edits (about 1 second), and every 12 seconds while visible. Use only one open Life Tracker tab/window per device.

## 5. Android installation
Open the same HTTPS URL using an up-to-date Chrome for Android. Select Install Life Tracker in the sidebar or Chrome ⋮ → Add to Home screen / Install app. Open the installed PWA from the home screen. In Syncthing sync, link the Android copy of the shared folder (not the Windows path), grant access, and wait for the initial revision to load. If the device has no saved local data, the received revision loads automatically. If both copies already have data, choose **Use received copy** only if it is the intended desktop history, or keep your local copy if appropriate. Export a backup before choosing. Browser/Android file picker support and permission persistence vary; use a current Chrome, and use Grant access again when prompted. No website can bypass the permission prompt.

## 6. Everyday use
Use the tracker offline as normal. With folder permission it writes immutable JSON revision files with unique names; Syncthing sends them whenever the devices can connect. Incoming revisions are checked automatically while the app is open, even without internet. A clean device automatically imports a newer revision. An app closed or suspended by Android cannot reliably monitor folders. The status 'Folder up to date' only means the local folder check succeeded; verify transfer status in Syncthing. Wait for Syncthing to finish and the receiving app to load the changes before switching devices.

Each revision includes all records (except workspace zoom, which stays device-specific), with parent IDs to detect diverging history. Do not delete or rename revisions; the app needs earlier files to detect conflicts. They accumulate over time. If both devices change records before receiving each other's updates, the app stops automatic import and shows a conflict in Syncthing sync. Download each copy and preserve backups; select the correct received copy or keep your device. This version does not automatically merge divergent records. Your unselected revisions remain in the folder. If parent files are still transferring, wait rather than resetting. The app uses only local file APIs; it does not talk to Syncthing's management API or require its API key.

## 7. Manual fallback
If the browser cannot grant folder access, use Export & backup → JSON backup and move/save that file into the shared Syncthing folder with your file manager. Once transferred, on the other device choose Export & backup → Restore/import JSON backup and select it. Import replaces the current data; back it up first. You can also import a revision JSON (its data is extracted). This fallback is manual, not an automatic import. All other features (including notes-only export and Excel) still work offline. If linking is unavailable, fully automatic external file access requires a native Android app or another supported browser/device. No APK is included.

## Security
The app does not request any account access and has no built-in login. Your phone/computer lock protects access. JSON files contain your personal records in readable form; protect the shared folder and Syncthing device access. GitHub hosts public code only; keep your repository and deployment free of personal data. The hosted app itself has access to the folder you explicitly grant, so only install trusted code and updates. Do not clear site data without a backup.
