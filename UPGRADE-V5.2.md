# Upgrade to Life Tracker V - 5.2

This package contains the latest compact-mobile update plus a versioned changelog.
The previously released 5.0 tracker drag feature remains 5.0; the previous
word-wrap patch is retrospectively recorded as 5.1; the compact-mobile release
is now formally labeled 5.2.

You can view the release history via **Workspace → Version history**.

## Upgrade

If already using any V5.0 variant (original, word-wrap or compact mobile),
replace these three files in your existing GitHub Pages repository:

- index.html
- sync.js
- sw.js

If using an older V4.2.0 release, upload the complete set of web application files,
including tasks.js and cloud-sync.js. Deploy the web files to the existing path,
rather than uploading the ZIP itself. Wait for the deployment and reopen the app
online; the sidebar and Workspace should now show **V - 5.2**.

Do not clear site storage, reinstall the app, or rerun Supabase setup.
Existing data, sign-in details and your configured revision-retention rule are
unchanged. Keep the usual independent JSON backups.

See CHANGELOG.md for the full release history.

## Validation

Version metadata, sidebar/title, offline cache, in-app history HTML generation,
JavaScript syntax, and simulated tracker/subtask/cloud synchronization regression
tests passed. Real browser and physical Android rendering were not available
during this update.
