# Life Tracker v7.0 — Clickable Website Links

## What's new

- Website addresses in Outliner nodes automatically become clickable hyperlinks in both the Boxed and Lined Mind Map views.
- A node containing a single website link opens that website when its text is clicked. Nodes containing multiple websites provide individual clickable links.
- Links are visually distinguished by underlined text and an external-link arrow.
- Websites open in a new browser tab, keeping Life Tracker open.
- Linked nodes have a separate pencil button to edit their text and notes.
- Outline bullets and notes display clickable website links beneath the editable text, updating as the text changes.
- Supports HTTP, HTTPS and www-prefixed addresses. Existing links are recognized without re-entering them.

## Preserved functionality

- Outliner, both Mind Map layouts, fold/unfold, right-button panning, zoom, and full-width sidebar collapse.
- Supabase synchronization, offline local storage, subject transfers, Tasks and Trackers.
- Existing records and the database schema remain unchanged.

## Upgrade

Replace the existing application files with the contents of the v7.0 ZIP. Refresh Life Tracker on each device. No Supabase SQL changes or additional dependencies are required.

The PWA cache, app title, sidebar version label and in-app version history have been updated to 7.0.

## Verification

Automated regression tests passed, including URL recognition, multiple links, note links, safe new-tab anchor attributes, editing linked nodes and preservation of existing records. Live browser launch and rendering have not been visually verified.
