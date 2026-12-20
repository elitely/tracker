# Life Tracker V4.2.0 — Cloud Sync Edition

This release adds optional built-in Supabase synchronization to V4.1.4. It continues to work as an offline-capable, installable website from the same GitHub Pages URL. Existing tasks, trackers, projects, recurring task rules, daily notes, exports, device-specific appearance settings and local JSON backups are retained. Local storage keys and backup data format are unchanged. No account is needed for local-only or Syncthing mode.

## Read this before upgrading

- Stop editing on both devices temporarily.
- On **each** device, use Workspace → Export & backup → JSON backup. Keep each backup separately outside the existing sync folder and do not upload personal data or backups to GitHub.
- Pause Syncthing. The app will also pause its own folder read/write operation once you select cloud sync; the old folder links and files are not deleted.
- Decide which device has the most complete data. If PC and mobile contain different important changes, compare the separate JSON backups before choosing a source during first connection.
- Keep the same GitHub repository and GitHub Pages URL. Do not clear browser site storage, uninstall the installed app, or delete its existing folder.
- Do not use two tabs/windows of the app on one device for editing. The existing local application stores records in memory per tab. The cloud controller stops publishing a stale tab after another tab saves, but this does not make concurrent local tabs safe.

## Part 1 — Create your private Supabase project (one time)

1. Go to https://supabase.com/dashboard and sign in or create a Supabase account.
2. Create an organization/project if prompted. Choose the **Free** plan for initial personal use. Choose a strong unique database password and keep it private. Pick a nearby available region. Allow project provisioning to complete.
3. Open **SQL Editor** → New query.
4. Open the included **supabase-setup.sql** on your PC. Copy its entire contents into the editor, then run the query. This creates two owner-scoped tables and an atomic commit function; it does not delete any application data. The script can be rerun.
5. Under **Authentication → Users**, create a user with your email address and a strong unique password. Use the dashboard's Add user / Create user action and confirm/auto-confirm the user if offered. The app supports existing email/password users, not email registration or password recovery. If adding a user is unavailable, review the project's Email authentication provider settings.
6. After the user is created, disable additional public signups in the project's Auth settings if this project is only for you. Keep the Email/password provider enabled.
7. Use your project's **Connect** dialog or API settings to find two values:
   - Project URL: e.g. `https://your-project-ref.supabase.co`
   - **Publishable key:** begins with `sb_publishable_`. If your project has only legacy keys, create a publishable key in API Keys. This version requires the new publishable key.
8. Keep your password and session tokens private. Do **not** copy the database password, secret API key, `service_role` key, or an access/refresh token into the app's configuration field or GitHub repository.

You use the same project URL, publishable key, email and login password on PC and phone. You do not need to install a native Android client or any file transfer utility for cloud sync.

### Security

The SQL enables Row Level Security for both tables. Only authenticated users can SELECT their own rows; anonymous users receive no grants. Neither anonymous nor authenticated users can directly INSERT, UPDATE, or DELETE through the Data API. The authenticated commit RPC derives the owner solely from `auth.uid()`, never a client-supplied owner, validates required snapshot fields, and performs an atomic compare-and-swap against the expected revision. Every successful commit also appends a history row in the same database transaction.

The publishable key identifies the project, not a privileged administrator. Passwords are not saved by Life Tracker; the browser stores the per-device authentication session and local tracker records in its site storage. Keep your device and browser profile private and secured. Signing out clears the local session, not your locally saved tracker/task data. The service does not provide application-level end-to-end encryption. Supabase project administrators can access stored records. Do not publish personal JSON or session tokens.

Optional database inspection (as project owner in SQL Editor):
```sql
select tablename, policyname, cmd, roles, qual
from pg_policies
where schemaname = 'public'
and tablename in ('life_tracker_heads', 'life_tracker_revisions');
```
Expect one owner-scoped SELECT policy on each table. For private use, verify setup before entering sensitive records. No live project is included in the ZIP.

## Part 2 — Update your GitHub Pages application

Extract this ZIP. At the root of your **existing** GitHub Pages repository, replace/upload these web application files (preserve filenames, including the new file):

- index.html
- tasks.js
- settings.js
- notes-export.js
- sync.js
- **cloud-sync.js** (new)
- sw.js
- manifest.webmanifest
- icon-192.png
- icon-512.png
- .nojekyll, if not already present

Upload the web files to the same folder where index.html already lives, not into a new subdirectory. The setup SQL, guides, and Node test do not need to be uploaded to GitHub.

Wait for GitHub Pages deployment. On both devices, close all installed app windows, reopen online, and verify **Version 4.2.0** in Workspace (also displayed under the Life Tracker logo). If still on the old version, reopen after the service worker has downloaded the new files. Do not clear site data.

## Part 3 — Connect the PC first

1. Open Life Tracker on the device with the complete data.
2. Select **Workspace → Cloud sync (Supabase)**.
3. Enter your project URL, publishable key, email address and login password.
4. Choose **Connect & sign in**, and confirm pausing the folder connection.
5. If your cloud account is empty, the app will show **Create your first cloud copy**. Download a local backup and select **Create cloud copy** only after verifying this device is your intended source.
6. Wait until the status reads **Cloud up to date**.

If the cloud account already contains records, it will ask which copy to keep if the data differs. Review/download the copies before choosing; nothing is automatically overwritten on initial connection.

## Part 4 — Connect Android

1. Open Life Tracker at the **same existing URL** in Chrome or your installed PWA. Check Version 4.2.0.
2. Open Workspace → Cloud sync (Supabase) and sign in using exactly the same details.
3. If the first connection reports different records, download both copies. If the PC cloud snapshot includes the correct data, choose **Use cloud copy**. That replaces the mobile app's current records after saving a local backup.
4. Wait until Cloud up to date.
5. Create a small test task on the PC. Leave the app open long enough to upload and ensure the PC says Cloud up to date. Reopen the mobile app (or choose Sync now) and verify the task appears.
6. Edit the test task or add a test daily note on the phone; check that it arrives on the PC.
7. Try an offline change on one device, reconnect, and verify that the change syncs.
8. After verifying both devices, leave the external Syncthing transfer paused if you no longer need it.

## How cloud sync works

- The browser saves your records locally immediately, including when offline.
- When the app is visible and online, it schedules a cloud check after a local save, on reopening/focus/reconnection, and approximately every 15 seconds. These checks can be delayed by networks, battery saving, foreground status, active editing, server errors or a temporarily unavailable project.
- Unchanged cloud checks retrieve only the current revision identifier/timestamp. The controller caches snapshots for the open session and downloads a full snapshot only when it needs one.
- The same data as the previous folder sync is included: tasks and their subtasks, recurrence rules and progress, categories, tags, project/list settings, trackers and dated values, daily notes, tracker/task notes, and shared navigation settings. Display zoom, personal appearance/sidebar preferences and credentials are local only.
- Each device remembers its last accepted common revision. If both devices edit different records, the existing three-way merge combines them. Overlapping edits, invalid data, missing ancestry, or first connection require explicit review.
- A compare-and-swap write in Supabase rejects a stale upload if another device has committed a newer revision. The app retries when it next checks.
- **Sync now** is available when connected. For important new data, ensure the source device reaches Cloud up to date before leaving it/the app offline. This is not operating-system-level background synchronization; a closed browser/PWA cannot reliably upload edits until reopened.
- **Cloud revision history** can list 30 recent snapshots and download a selected revision as a normal Life Tracker JSON backup. All successful cloud commits are retained; none are automatically pruned. To restore a history snapshot, keep your current independent backup, download the chosen snapshot and review it, then use the existing JSON import and explicitly review the subsequent cloud synchronization.
- Manual JSON backup/import, notes exports, and Syncthing remain available. To switch back to folder sync, download separate backups first, stop editing on both devices, turn off cloud sync on each device and review the previous folder history before accepting it. Do not actively synchronize through both mechanisms.

## Costs and limits

Supabase's published free plan currently includes a 500 MB database and 5 GB egress; project inactivity may result in pausing. The app uses revision snapshots for recoverability. Every changed revision increases database storage; monitor the project's usage over time, especially if you accumulate many long notes. If you reach limits, keep independent backups, review database usage and plan safe archival rather than deleting revisions that offline devices still depend on. Free-plan terms can change; see https://supabase.com/pricing.

## Troubleshooting

| Status or symptom | What to do |
| --- | --- |
| Cloud sync not configured | Connect with the correct project details in Workspace. |
| Authentication/database access denied | Confirm the user and password; verify the SQL ran in the correct project, Email provider is on, and publishable key matches the URL. |
| Tables/function not found | Run the entire included setup SQL in the SQL Editor. Check the project's Data API is enabled and includes the public schema. |
| Cloud unreachable/offline | Your records remain local. Check network and Supabase project health; reopen or use Sync now. |
| Session expired | Sign in again with the same account. The common revision is preserved. |
| Review required | Download both copies and compare. Selecting a copy is explicit and may replace records; don't select blindly. |
| Another tab changed local data | Export unsaved/local work if necessary; close extra instances and reopen the intended app tab. |
| Browser says old version | Wait for GitHub Pages and service-worker update; close and reopen all app windows online. Do not clear site storage. |
| Cloud up to date on one device, not the other | Confirm both use the same URL/account and version. Check the source online, then use Sync now on the other device. |
| Free project paused | Resume the project in Supabase dashboard; local app remains usable. |

## Validation and limitations

Tested with Node using the actual Life Tracker normalizer, three-way merge and cloud controller plus a simulated DOM and REST service: first upload and second-device download, offline independent changes, overlapping notes conflict and explicit resolution, backup and historical download, session reload and refresh, rejected stale writes, edits during an in-flight read, sign-out and switching cloud off. JavaScript syntax checked. The original V4.1.4 task, settings and export modules were retained.

The local Chromium launcher is installed but its executable was missing, so a real browser/PWA rendering test could not run. A live Supabase project and your Android/PC devices were not accessible; the included SQL and actual authentication/API/schema behavior still need real-project verification. Use the small test task procedure before transferring important new records. The source does not claim on-device testing or live database security testing.

References:
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/auth/sessions
- https://supabase.com/docs/guides/auth/signout
- https://supabase.com/pricing
