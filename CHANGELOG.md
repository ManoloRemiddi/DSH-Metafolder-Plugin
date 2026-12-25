# Changelog

All notable changes to this plugin. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Durable Host-side persistence: the meta-folder document is stored through the
  DSH storage domain (`~/.dsh/storages/metafolder.json` with the default json
  backend) and served to the browser on an owner-authenticated route. The
  localStorage document is migrated once; without the Host half the plugin
  keeps working from localStorage as before.
- Auto colour assignment for meta folders without an explicit colour, plus a
  left colour bar on meta-folder rows; workspace rows get an auto colour tint
  on their icon and name (no colour bar), keeping the visual hierarchy clear.
- Per-workspace colour override from the workspace row menu, with an
  auto-by-name default.
- Session colour dot, pin-to-top and emoji marker (16-emoji palette) from the
  session row menu.
- Drag-and-drop session reordering within a group; pinned sessions stay on
  top.

### Fixed

- Session rows did not open on DSH 0.2.2 (the `sessions.open` capability was
  removed); they now route through `uiWorkspace.openSession` with a fallback.

## [1.2.1] — 2026-09-13

- Include the locally used directory browser: navigate folders, show hidden
  folders, return home, and fall back to a native picker when unavailable.
- Fix a web boot hang by treating the optional Metafolder Remote namespace as
  optional instead of a required dependency.
- Include workspace and session grouping from the unreleased 1.2.0 source.
- Document the actual storage boundary: browser localStorage is the persistence
  mechanism; the optional Host service is in-memory only.
- Add a ready-to-install GitHub package and directory-picker regression checks.

## [1.1.0] — 2026-09-10

### Added

- **New workspace in this meta folder** — the meta folder's `⋯` menu now creates a
  real workspace and files it straight into that folder, expanding it and opening a
  session. It uses the new path dialog below.

### Fixed

- **The Add workspace action works again.** It no longer depends on the declared
  `sidebar.workspaces.directoryFlow` hole, which the shipped registration also
  declares; that dependency left the toolbar action dead. The new path dialog types
  a folder path directly (the picker is optional), so creating a workspace can no
  longer be blocked by a missing picker backend.
- **The Add workspace icon is the shipped one again.** The toolbar had been showing
  a plain plus; it now renders the original `IconProjectAddOutline16` glyph.
- The child hole declaration and its rejected-registration fallback are gone, so the
  seat registers once, cleanly, at `priority: -1`.

## [1.0.0] — 2026-09-10

First public release.

### Added

- Visual meta-folders over the DeepSeek Harness sidebar workspaces: nest real
  workspace folders under named, collapsible groups with session counts.
  Display-only — paths, permissions, sessions and workspace order are untouched.
- **Pointer-driven drag and drop**: drag a workspace folder onto a meta folder to
  file it, drop it on the list background to take it out, `Escape` cancels.
- **Per-meta-folder colour**, chosen when creating a folder and changeable from
  *Rename meta folder*: an eight-swatch palette, a theme-colour default, and a
  custom colour input. The colour applies to the folder glyph and its label, and
  to the drop-target outline.
- Row menu per workspace: file into a meta folder, remove from it, rename, move
  up/down, delete workspace.
- Session search merging the local list with the Host message index, with
  rename / fork / archive per session row.
- View options, matching the shipped browser: group by **Workspace** / **Flat**,
  order by **Manual** / **Updated** (manual order is inherited read-only from the
  shipped `dsh.workspace.view.v5` store).
- "Add workspace…" kept working in both the wide sidebar and the collapsed rail,
  through the composed directory-flow picker with a Host directory-picker
  fallback when that hole is not ours to fill.

### Fixed

- The seat now registers with `priority: -1`. A `single` slot keeps one
  registration per priority and renders the lowest, so registering at the
  default `0` was rejected and the plugin silently never appeared.
- Drag and drop was reimplemented without HTML5 drag events: in this host
  `dragstart` fired and the drag was then cancelled before any `dragover`, so no
  drop target could ever activate. The gesture now rides plain mouse events with
  `elementFromPoint` hit-testing.

[1.1.0]: https://github.com/ManoloRemiddi/DSH-Metafolder-Plugin/releases/tag/v1.1.0
[1.0.0]: https://github.com/ManoloRemiddi/DSH-Metafolder-Plugin/releases/tag/v1.0.0
