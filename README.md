# Life Tracker v7.2 — XMind Markdown Importer

## What's new
- Import an XMind Markdown export or paste a Markdown outline directly into Outliner.
- Choose an existing topic or create a new one. Every import creates a new subject; existing subjects are not overwritten.
- Uses the first level-one heading as the subject title, or the filename when no such heading is present.
- Preserves nested headings and lists, content, Markdown inline text, checkbox completion, blockquote notes, and clickable website addresses.
- Preview the subject name, node count, branch count, depth and first nodes before confirming.
- Optionally fold deeper branches at import, and view the imported outline in either Mind Map style.
- Imports are stored locally first and synchronize through the existing Supabase configuration.

Supports Markdown files up to 2 MB and 5,000 nodes. XMind-specific visual colors, graphics and positions are not encoded in ordinary Markdown and are not recreated.

No Supabase schema migration or extra library is required. The app title, in-app changelog and PWA cache have been updated to 7.2.



# Life Tracker v7.1 — Compact Mind Map Workspace

## What's new
- Topic and subject share a single breadcrumb heading, such as **Work › Make a client brief extractor**.
- Outline/Mind Map, zoom, Fit, Boxed/Lined, Center and Add Node controls share the left side of a compact toolbar.
- Search, Expand All and Fold All appear on the right. On narrow screens, controls wrap rather than overflow.
- The mind map canvas automatically fills the remaining browser height instead of being limited to 65% of the viewport.
- All existing v7.0 features, including clickable website links, right-click panning, sidebar collapse, and Supabase synchronization, remain unchanged.

No data migration or Supabase SQL changes are required. Updated application version, in-app history and PWA cache to 7.1.
