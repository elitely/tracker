# Life Tracker V - 7.3

## Mind map node transfers
- In either Mind Map style, open the node to reveal **Copy branch** and **Cut branch**. The selected node and all its descendants are included, along with notes, completion states and folding settings.
- Switch to the destination topic/subject, open the desired parent node and choose **Paste as child**. Alternatively, use **Paste at root** on the mind map toolbar.
- Copy can be pasted repeatedly and creates new unique IDs. Cut retains the original IDs and only removes the source after successful persistence. An invalid move or storage failure leaves the existing records untouched.
- Use the × beside the toolbar paste button to cancel a pending clipboard operation. The app clipboard lasts until the page is reloaded; it is not the operating system clipboard and does not synchronize across devices.
- Save any pending node edits before copying, cutting or pasting.

## Note editors
- All five note editors (Daily Notes, Trackers, Tasks, Outliner bullets and Mind Map nodes) initialize their text cursor at the beginning of the note. New task/node creation still begins with the title/text.
- Every note editor has **Insert today’s date**. It inserts the local date in YYYY-MM-DD format at the cursor, without deleting existing text. You can move the cursor to insert a date elsewhere.
- Existing note content and prior dated entries are retained.

## Upgrade
Export a JSON backup before updating. In the same GitHub Pages repository, replace the files from the update archive, keeping the same website URL. Do not clear the browser's site data. Reload after the Pages deployment completes (the offline cache version is updated to 7.3). Update all devices before editing. The existing data schema and synchronization settings are unchanged.

The supplied regression tests, including cross-topic transfers, save-failure rollback, recurrence, sync simulation, and note-date behavior, pass. Live desktop/mobile verification could not be completed in the development environment.
