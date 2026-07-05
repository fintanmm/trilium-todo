# Trilium todo.txt Plugin

A [Trilium Notes](https://github.com/TriliumNext/Trilium) widget plugin that implements the [todo.txt](http://todotxt.org/) format.

## Features

- **todo.txt compliant** — Full format support: priorities `(A)`, projects `+Project`, contexts `@context`, creation/completion dates, `key:value` metadata.
- **Preact widget** — Mounts in the right-pane using Trilium's modern widget framework.
- **Toggle visibility** — Hide/show the widget with a button or `Ctrl+Shift+T` keyboard shortcut.
- **Keyboard shortcuts** — Focus mode (`j`/`k` navigate, `x` complete, `e` edit, `p` priority, `d` delete, `a` archive), `n` → add input, `/` → search.
- **Collapsed bar** — When hidden, shows a compact bar with a "Show" button instead of disappearing entirely.
- **Task management** — Add, complete, delete, and filter tasks inline.
- **Inline edit** — Double-click any task to edit its text inline.
- **Due date picker** — Click a `due:date` tag to change it, or click `+due` to add one. Cleared input removes the due date.
- **Due date filters** — Filter tasks by Today, Tomorrow, Next 7 days, or Overdue.
- **Due today toast** — On load, shows a notification with the count of tasks due today.
- **Multi-filter** — Combine context, project, priority, due-date range, and text search simultaneously.
- **Priority filter pills** — Clickable A–E pills for priority filtering (only priorities present in your tasks appear).
- **Inline priority editor** — Click a task's priority badge (A–E) or `+prio` to open a popover for setting or removing priority.
- **Note linking** — Click `+ref` on any task to link a Trilium note (search by title or paste a note ID). Linked notes show as clickable tags; hover to reveal an ✕ remove button. Multiple refs per task are supported.
- **Recurring tasks** — Add `rec:1d` / `2w` / `1m` / `1y` to a task; completing it creates a new copy with an incremented due date.
- **Color-coded due dates** — Overdue (red), due today (orange), due tomorrow (yellow), future (muted).
- **Autocomplete** — Type `@` or `+` in the add input to get live suggestions of existing contexts and projects.
- **Boxicons** — Context, project, and due-date tags display with matching Boxicon icons (`bx bx-at`, `bx bx-briefcase-alt-2`, `bx bx-calendar-*`).
- **Text search** — Search across task descriptions with live filtering.
- **Sort options** — Sort by priority, creation date, or completion date (completed tasks always sort to the bottom).
- **Export/Import** — Download your task list as `todo.txt` or upload a `todo.txt` file to replace it.
- **Streak & daily stats** — Footer shows tasks completed today and your current completion streak.
- **Clear-all filter** — A ✕ button appears in the filter bar when any filter or search is active, clearing everything at once.
- **Task counter** — Shows incomplete / total tasks, plus filtered count when a filter is active.
- **Archive** — Completed tasks can be archived to a separate note for a clean working list, with unarchive and permanent delete options.
- **Add from notes** — A small "Add to Todo" bar appears at the bottom of any text note; click it to quickly create a todo item pre-filled with the note title and a `ref:` back to the source note.
- **Persistent storage** — Tasks are stored in standard text notes inside Trilium (active and archive).
- **Focus indicator** — The keyboard-focused task gets a highlighted border for visual feedback.
- **Dark/light theme** — Automatically adapts to Trilium's theme via CSS variables.

## Requirements

- TriliumNext (or Trilium v0.101+) with JSX support enabled
- Node.js 14+ (for the installer script)
- ETAPI token (for automated installation)

## Installation

### Automated (ETAPI)

```bash
export TRILIUM_URL=http://localhost:8080
export TRILIUM_TOKEN=your-etapi-token
node install.js
```

Get your ETAPI token from Trilium → Options → ETAPI.

### Manual

Create the following notes in Trilium:

| Note                              | Type                | Labels                                                            | Content                  |
| --------------------------------- | ------------------- | ----------------------------------------------------------------- | ------------------------ |
| `todoTXT Widget`                  | JS frontend (JSX)   | `#widget`, `#run=frontendStartup`, `#codeMime=text/x-trilium-jsx` | `src/todoWidget.jsx`     |
| `todoTxtParser` (child of widget) | JS frontend         | `#codeMime=application/javascript;env=frontend`                   | `src/todoTxtParser.js`   |
| `todoStore` (child of widget)     | JS frontend         | `#codeMime=application/javascript;env=frontend`                   | `src/todoStore.js`       |
| `todoLauncher` (child of widget)  | JS frontend (JSX)   | `#widget`, `#run=frontendStartup`, `#codeMime=text/x-trilium-jsx` | `src/todoLauncher.jsx`   |
| `todo.txt`                        | Code (`text/plain`) | `#todotxtStore`                                                   | (empty, will hold tasks) |
| `todo.txt (archive)`              | Code (`text/plain`) | `#todotxtArchive`                                                 | (empty)                  |

The resulting note tree must look like this (bundle child notes as direct children of the widget):

```
Trilium todo.txt (text folder)
└── TodoTXT Widget (code JSX, #widget, #run=frontendStartup, #codeMime=text/x-trilium-jsx)
    ├── todoTxtParser (code JS, #codeMime=application/javascript;env=frontend)
    ├── todoStore (code JS, #codeMime=application/javascript;env=frontend)
    └── todoLauncher (code JSX, #widget, #run=frontendStartup, #codeMime=text/x-trilium-jsx)

todo.txt (code, text/plain, #todotxtStore — anywhere in the tree)
todo.txt (archive) (code, text/plain, #todotxtArchive — anywhere in the tree)
```

After creating the notes, reload Trilium.

## Usage

- The widget appears in the right sidebar.
- Type a task in the input field and press Enter to add it. Supports `(A)` priority, `@context`, `+project`, `due:YYYY-MM-DD`, and any `key:value` metadata. Type `@` or `+` for autocomplete suggestions from existing contexts and projects.
- Click the checkbox to complete a task. Completed tasks sort to the bottom. Tasks with `rec:Nd` create a recurring copy with an incremented due date.
- **Double-click** a task to edit its text inline (Enter to save, Escape to cancel).
- **Due dates**: click a `due:date` tag to open a date picker, or click `+due` to add one. Clearing the input removes the date. Due dates are color-coded: red (overdue), orange (today), yellow (tomorrow), muted (future 2+ days).
- **Priority**: click the `(A)`–`(E)` badge on any task to open a popover with all priority options plus a ✕ to clear. Tasks without a priority show a `+prio` click target.
- **Note linking**: click `+ref` on any task to link a Trilium note. A dialog prompts for a note title or ID; matching notes are resolved and their titles displayed as clickable tags. Hover a linked note tag to reveal an ✕ remove button. Click the title text to open the note in a new tab. When multiple notes match, a choice dialog lists them by number. Multiple refs per task are supported.
- **Add from notes**: open any text note and look for the "☑ Add to Todo" bar at the bottom. Click it, optionally edit the task text (pre-filled with the note title), then confirm. The task is added with a `ref:` back to the source note automatically.
- **Archive**: click the archive button (📥) on a completed task, or use **Archive all** in the footer. Click **Archived** in the footer to view, unarchive, or permanently delete archived tasks.
- **Keyboard shortcuts** (focus mode — widget must be focused, not typing in an input):
  - `j` / `ArrowDown`, `k` / `ArrowUp` — move focus between tasks
  - `x` — toggle complete, `e` — edit description, `p` — open priority popover
  - `d` — delete, `a` — archive (completed tasks only)
  - `n` — focus the add-task input, `/` — focus the search input
  - `Escape` — clear search, clear filters, or close popover
- **Filter bar**: click context (`@work`) or project (`+project`) tags in any task to filter by them. Use priority pills (A–E, only existing priorities shown) to filter by priority.
- **Search**: type in the search box to filter tasks by description text.
- **Multi-filter**: all filters stack — you can search while filtering by context, project, priority, and due-date range simultaneously.
- **Sort**: use the sort dropdown to reorder by priority, creation date, or completion date (completed tasks always sort to the bottom).
- **Today toast**: when the widget loads, a toast shows the count of tasks due today.
- **Due date filters**: click **Today**, **Tomorrow**, **Next 7** or **Overdue** in the footer to filter by due date range.
- **Export/Import**: click the download (↓) button in the header to download your task list as `todo.txt`. Click the upload (↑) button to load a `todo.txt` file, replacing the current list.
- **Streak & daily stats**: the footer shows tasks completed today and your current consecutive-day completion streak.
- **Task counter**: the footer shows `incomplete / total` tasks. When a filter is active, it shows `filtered / total (incomplete)`.
- Click the hide button or press `Ctrl+Shift+T` to toggle the widget.

## Development

```
├── .github/workflows/release.yml   # CI/CD: builds zip and publishes GitHub Release on tag push
├── install.js                       # ETAPI installer
├── package.json                     # Build scripts (npm run build)
└── src/
    ├── todoWidget.jsx               # Preact widget (main entry)
    ├── todoLauncher.jsx             # Preact launcher widget (add from notes)
    ├── todoTxtParser.js             # todo.txt parse/serialize module
    └── todoStore.js                 # Note storage module
```

### Build

```bash
npm run build
```

Creates `dist/trilium-todo.zip` containing `src/`, `install.js`, and `README.md`.

### Release

```bash
git tag v0.2.0 && git push --tags
```

GitHub Actions builds the zip and creates a GitHub Release with auto-generated release notes.

## License

MIT
