# DSH Metafolder Plugin

Visual **meta-folders** for the DeepSeek Harness sidebar.

Nest real workspace folders and individual sessions under named, collapsible groups — for example every
Resonant OS project under one "Resonant OS" meta folder. The safe organization layer changes how
sessions and workspace folders are visualised and persists durably on the Host (`~/.dsh/storages/metafolder.json`),
with a localStorage copy as the fallback for compositions without the Host half:

- workspace paths, permissions, and session working directories are untouched;
- workspace and session grouping is metadata-only;
- physical workspace moves remain guarded until DSH exposes a supported path-migration API;
- ungrouping returns a folder to the main list unchanged;
- the AI's permissions stay attached to the real folder, because the real folder
  is what the plugin renders.

## Features

- **Meta-folders** over the real workspace rows, with per-folder session counts.
- **Drag and drop**: drag a workspace or session row onto a meta folder to file it;
  drop it on the list background to take it out again.
- **Drag sessions into the order you work through them**: grab a session row
  and drop it above or below another one in the same group; a thin line shows
  where it will land, and `Esc` cancels. The order persists per group and
  coexists with pinning — pinned rows stay on top, the rest follow your order.
  Moving a session to a *different* group keeps using the drop-onto-folder
  gesture above.
- **Local assignments**: groups and assignments survive page reloads in the same
  browser. Clearing browser storage removes them. The optional Host service uses
  memory only; it is not durable storage or cross-device sync.
- **Physical move boundary**: actual workspace/project moves are intentionally guarded until
  DSH provides a workspace/session migration API or a dedicated atomic Host capability.
- **Row menu**: `→ <meta folder>` to file, `Remove from meta folder` to unfile,
  plus rename / move up / move down, and delete workspace.
- **Two-level colour, automatic by default**: once you have more than a handful
  of folders every row looks the same. Meta folders now get a stable colour
  derived from their name (no two folders share a shade by accident) and a 3px
  left colour bar; workspace rows are tinted from their label with **no** bar,
  so the two levels read differently at a glance. Pick a colour when you create
  a folder — eight swatches, the theme colour, or a custom value — and change it
  any time from *Rename meta folder*; change a workspace row's colour from its
  own menu, or pick *Auto (by name)* to go back to the derived colour.
- **Session markers**: with dozens of sessions per workspace there is no way to
  spot the ones you keep coming back to. From the session row menu, give a
  session a **colour dot**, **pin it to the top of its group**, or tag it with
  one of a fixed 16-emoji palette (📌 🔴 🟠 🟢 🔵 🟣 ⭐ 🔥 ⚠️ ✅ 🎯 💡 🧪 📝 🚀 🧩).
  Pinned sessions sort first everywhere a session list is shown, including
  search results; everything else keeps its usual order.
- **View options** (the shipped menu, preserved): group by **Workspace** /
  **Flat**, order by **Manual** / **Updated**. Manual order honours the order
  already stored by the shipped browser (`dsh.workspace.view.v5`).
- **Add workspace** still works, from both the wide sidebar and the collapsed
  rail, via the composed directory-flow picker with a Host-picker fallback.
- Session search (local + Host index), rename / fork / archive per session,
  per-workspace new session.

Everything the shipped browser offered is still here — the meta-folder layer is
an addition to the toolbar, not a replacement.

## Requirements

- DeepSeek Harness `>= 0.1.5-rc.1` on the `web` profile. Sessions open through
  `uiWorkspace.openSession` on DSH 0.2.2 and newer; older releases use the
  `sessions.open` fallback.
- The shipped `@deepseek-ai/dsh-client-ui-sidebar` and
  `@deepseek-ai/dsh-client-ui-workspace` client packages (the seat it shadows).
- Node `^22.19.0 || >=24.0.0` to build the browser half.

## Install

One package, two halves:

| file | role |
| --- | --- |
| `lib/index.js` | host half — stores the document through the DSH storage domain (`metafolder`, json backend → `~/.dsh/storages/metafolder.json`) and serves it to the browser on an owner-authenticated route; needs `storageDomain` and `webServer`, both present in the `web` composition |
| `lib/client.js` | browser half — shadows the `sidebar.workspaces` seat and renders the meta-folder browser |
| `client.js` | **source of truth** (dynamic-Cordis form, also usable with the `cordis_define` runtime tool) |

`lib/client.js` is generated from `client.js`; regenerate and check it after
editing:

```sh
npm run check     # build + syntax + export smoke test
```

### Download and install

[Download version 1.2.1](https://github.com/ManoloRemiddi/DSH-Metafolder-Plugin/releases/tag/v1.2.1).
The `.tgz` asset is ready to install; no build or manual symlink is needed:

```sh
dsh plugin --profile web add https://github.com/ManoloRemiddi/DSH-Metafolder-Plugin/releases/download/v1.2.1/dsh-metafolder-plugin-1.2.1.tgz
```

Finish any running tasks, restart your existing DSH process, and reload its web
page. Use your actual profile if it is not `web`. The shipped sidebar and workspace
packages must be present. This release was checked with DSH 0.1.5-rc.1; newer
releases may change the UI interfaces it uses.

For an existing manual symlink installation, update that checkout to `v1.2.1`
and keep its existing registration. Do not add a second copy or duplicate patch row.

For development, clone the repository and run `npm run check` and `npm test`.
The built browser file is included in both the repository and the release.

> **Registration note:** a `single` slot takes one registration per priority and
> the lowest renders, so the seat is registered with `priority: -1` to shadow
> the shipped browser at `0`. Registering at the default `0` is rejected with
> *"already has a registration at priority 0 … register at a different priority
> to shadow it"*.

### Remove

For a CLI installation:

```sh
dsh plugin --profile web remove dsh-metafolder-plugin
```

For the older manual installation, remove only its `metafolder-plugin` insert
row and its package symlink. Restart DSH and reload the page. The document stays in
`~/.dsh/storages/metafolder.json` (plus the `dsh.wsmeta.v1` localStorage cache);
uninstalling does not move workspace files.

### Where the document lives

- The Host half opens storage domain `metafolder` (version 1). With the default
  json backend this is `~/.dsh/storages/metafolder.json`, record
  `tables.doc.current`, written atomically on every change.
- The browser half loads the Host copy first. If the Host has nothing stored
  yet, the existing localStorage document is migrated there once. If the Host
  route does not answer (older DSH, a composition without `storageDomain` /
  `webServer`, a storage failure), the plugin keeps working from localStorage
  exactly as before, and retries the Host on the next page load.
- The Host copy is authoritative: opening the page in another browser profile
  shows the same groups. The Host only checks that the record is one JSON
  object with a `groups` array; field-level validation lives in the browser
  half. A record that fails that check is never overwritten — fix or remove
  the file by hand and the plugin keeps running from localStorage meanwhile.
- Shared over Syncthing or a backup: copy `~/.dsh/storages/metafolder.json`.
  There is no multi-writer merge; the last write wins, as with localStorage.

## Support and related plugins

[Report a problem](https://github.com/ManoloRemiddi/DSH-Metafolder-Plugin/issues)
with your DSH version, browser version, install method and reproduction steps.
Do not attach credentials or private session logs.

Browse the [DeepSeek Harness Plugins collection](https://github.com/ManoloRemiddi/deepseek-harness-plugins).

## Verified against

- `@deepseek-ai/dsh-client-ui-workspace` — `sidebar.workspaces` registration,
  the `sidebar.workspaces.directoryFlow` hole, `WorkspaceBrowserProps`.
- `@deepseek-ai/dsh-client-ui-sidebar` — owner share `{ wide, expandSidebar }`.
- `@deepseek-ai/dsh-api-workspace-controller` / `dsh-api-session-controller` —
  workspace and session service methods and snapshot shapes.
- DSH 0.2.2 (`web` profile) — `sessions.open` is gone there; session rows open via
  `uiWorkspace.openSession`, verified by clicking history sessions and the
  new-session button after install.
- DSH physical move boundary: the remaining work for true physical moves requires an
  upstream DSH workspace/session migration API or a dedicated Host capability that atomically
  updates the filesystem, workspace registry, and session metadata.

MIT © 2026 Manolo Remiddi
