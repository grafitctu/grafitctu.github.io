# EGG Courses material

Source snapshot: `ANI-EGG/ani-egg` commit `7d18dbca27877d2e0ab076229ba6372bb5efcc0a`, acquired once through the authenticated FIT browser on 2027-01-02. Full source bytes are retained under `courses-source/`; SHA-256 and per-file Git identities are registered in the teaching manifests.

- 8 Unity labs by Petr Pauš and 7 Godot labs by Jan Matoušek, linked from the actual tutorials plan (AsciiDoc `xref:` syntax).
- 35 sections of the existing AI-expanded lecture 03 commentary, published by the lecturer in Courses. The `.adoc` file contains Markdown and is rendered accordingly.
- Original author slides remain at the existing `vyuka/paus/presentations/egg/` routes. This import creates no new PDF conversion or additional numbered lecture.

The source titles in Godot 06G and 07G incorrectly say 05. Public cards follow the source directory/plan and explain that discrepancy. Historical versions, TODO items and uncertain dates are retained, not silently updated. Bare URL labels are shortened while their destinations remain unchanged. Compound words and API identifiers remain whole; long identifiers shrink to available width.

For subsequent checks, inspect both current `lectures/index.adoc` and `tutorials/index.adoc` on **master**, their linked pages and local assets. A GitLab `.html` blob miss is not proof that generated Courses HTML is absent: resolve the `.adoc` counterpart. Match current per-file Git identity to retained full SHA-256 before any transfer. The pinned snapshot above is provenance, not a future freshness claim. Download only a missing or demonstrably changed source; do not download another full archive just to check.

`python tools/audit-egg-courses.py <checkout>` checks the completeness of an already verified current local snapshot without network requests. It must not be presented as live freshness verification. Both canonical plans and every retained source are in `upstream-sources.json`.

The offline ZIP includes all labs, the commentary, source files and five author assets. External project repositories, asset stores and online course overviews remain external links. Opening `file:` pages is blocked by the automated browser policy; ZIP dependency closure is checked statically, and the same page code is tested through the local HTTP preview.
