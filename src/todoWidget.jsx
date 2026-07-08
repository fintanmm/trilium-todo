const preact = require("trilium:preact");
const { defineWidget, useState, useEffect, useRef } = preact;

const styles = `
.todotxt-widget {
  font-size: var(--main-font-size);
  color: var(--main-text-color);
  padding: 12px 10px;
  user-select: none;
}

/* ── Header ── */
.todotxt-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--main-border-color);
  margin-bottom: 8px;
}
.todotxt-header strong {
  font-size: 0.78em;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--muted-text-color);
  opacity: 0.8;
}
.todotxt-header button {
  color: var(--muted-text-color);
  padding: 3px 8px;
  transition: all 0.15s;
}
.todotxt-header button:hover {
  color: var(--main-text-color);
}

/* ── Add task input ── */
.todotxt-add {
  position: relative;
  margin-bottom: 6px;
}
.todotxt-add input {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 14px;
  border-radius: 8px;
  border: 1.5px solid var(--main-border-color);
  background: var(--input-background-color);
  color: var(--input-text-color);
  font-size: 0.85em;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.todotxt-add input:focus {
  border-color: var(--active-item-background-color);
  box-shadow: 0 0 0 3px rgba(67, 133, 245, 0.12);
  outline: none;
}
.todotxt-add input::placeholder {
  color: var(--muted-text-color);
  opacity: 0.5;
}
.todotxt-autocomplete {
  position: absolute;
  z-index: 100;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--menu-background-color, var(--main-background-color));
  border: 1px solid var(--main-border-color);
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  max-height: 170px;
  overflow-y: auto;
  margin-top: 2px;
}
.todotxt-autocomplete-item {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  cursor: pointer;
  font-size: 0.82em;
  color: var(--main-text-color);
  transition: background 0.1s;
}
.todotxt-autocomplete-item:hover,
.todotxt-autocomplete-item.selected {
  background: var(--active-item-background-color, rgba(67,133,245,0.12));
}
.todotxt-autocomplete-item .bx {
  font-size: 1em;
  color: var(--muted-text-color);
}

/* ── Search input ── */
.todotxt-search {
  margin-bottom: 6px;
}
.todotxt-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.todotxt-search-wrap input {
  width: 100%;
  box-sizing: border-box;
  padding: 7px 30px 7px 32px;
  border-radius: 20px;
  border: 1.5px solid var(--main-border-color);
  background: var(--input-background-color);
  color: var(--input-text-color);
  font-size: 0.8em;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.todotxt-search-wrap input:focus {
  border-color: var(--active-item-background-color);
  box-shadow: 0 0 0 3px rgba(67, 133, 245, 0.1);
  outline: none;
}
.todotxt-search-wrap input::placeholder {
  color: var(--muted-text-color);
  opacity: 0.5;
}
.todotxt-search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted-text-color);
  opacity: 0.5;
  pointer-events: none;
  font-size: 0.85em;
  z-index: 1;
}
.todotxt-search-clear {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted-text-color);
  opacity: 0.4;
  transition: opacity 0.15s, color 0.15s;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 0.85em;
  z-index: 1;
}
.todotxt-search-clear:hover {
  opacity: 1;
  color: var(--main-text-color);
  background: var(--accented-background-color);
}

/* ── Filter pills ── */
.todotxt-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 0 0 8px;
}
.todotxt-filters button {
  background: var(--accented-background-color);
  border: 1px solid transparent;
  color: var(--muted-text-color);
  font-size: 0.72em;
  padding: 4px 12px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.15s;
  font-weight: 500;
}
.todotxt-filters button:focus-visible {
  outline: 2px solid var(--active-item-background-color);
  outline-offset: 2px;
}
.todotxt-filters button:hover {
  color: var(--main-text-color);
  border-color: var(--main-border-color);
}
.todotxt-filters button.active {
  background: var(--primary-button-background-color);
  color: var(--primary-button-text-color);
  border-color: var(--primary-button-border-color);
  font-weight: 600;
}
.todotxt-filters .todotxt-clear {
  background: none;
  color: var(--muted-text-color);
  font-size: 0.75em;
  padding: 3px 7px;
  opacity: 0.5;
}
.todotxt-filters .todotxt-clear:hover {
  opacity: 1;
}

/* ── Task list body ── */
.todotxt-body {
  max-height: 50vh;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--main-border-color) transparent;
}
.todotxt-body::-webkit-scrollbar {
  width: 5px;
}
.todotxt-body::-webkit-scrollbar-thumb {
  background: var(--main-border-color);
  border-radius: 3px;
}

/* ── Empty state ── */
.todotxt-empty {
  color: var(--muted-text-color);
  font-size: 0.82em;
  text-align: center;
  padding: 24px 0 16px;
  opacity: 0.6;
  line-height: 1.6;
}

/* ── Task row ── */
.todotxt-task {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 8px;
  margin-bottom: 3px;
  border: 1px solid transparent;
  transition: all 0.15s;
  font-size: 0.85em;
  line-height: 1.5;
}
.todotxt-task:hover {
  background: var(--hover-item-background-color);
  border-color: var(--main-border-color);
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}
.todotxt-task.focused {
  background: var(--hover-item-background-color);
  border-color: var(--active-item-background-color);
  box-shadow: 0 0 0 2px rgba(67, 133, 245, 0.08);
}
.todotxt-task.completed {
  opacity: 0.55;
}

/* ── Checkbox ── */
.todotxt-task .tn-checkbox {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--main-border-color);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.2s;
  padding: 0 !important;
  margin-top: 1px;
}
.todotxt-task .tn-checkbox input[type="checkbox"] {
  opacity: 0;
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  margin: 0;
  cursor: pointer;
  z-index: 1;
}
.todotxt-task .tn-checkbox::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(0);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  transition: transform 0.15s;
}
.todotxt-task .tn-checkbox:has(input:checked) {
  background: var(--primary-button-background-color);
  border-color: var(--primary-button-background-color);
}
.todotxt-task .tn-checkbox:has(input:checked)::after {
  transform: translate(-50%, -50%) scale(1);
}

/* ── Priority badge ── */
.todotxt-prio {
  font-weight: 700;
  font-size: 0.7em;
  flex-shrink: 0;
  min-width: 26px;
  text-align: center;
  padding: 3px 8px;
  border-radius: 10px;
  letter-spacing: 0.3px;
  line-height: 1.5;
  cursor: pointer;
}
.todotxt-prio[data-prio="A"] { background: rgba(192, 57, 43, 0.15); color: #c0392b; }
.todotxt-prio[data-prio="B"] { background: rgba(211, 84, 0, 0.15); color: #d35400; }
.todotxt-prio[data-prio="C"] { background: rgba(243, 156, 18, 0.18); color: #b7950b; }
.todotxt-prio[data-prio="D"] { background: rgba(127, 140, 141, 0.15); color: #7f8c8d; }
.todotxt-prio[data-prio="E"] { background: rgba(149, 165, 166, 0.15); color: #95a5a6; }

/* ── Priority popover ── */
.todotxt-prio-popover {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  background: var(--menu-background-color, var(--main-background-color));
  border: 1px solid var(--main-border-color);
  border-radius: 8px;
  padding: 3px 6px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.12);
}
.todotxt-prio-opt {
  font-weight: 700;
  font-size: 0.68em;
  min-width: 24px;
  text-align: center;
  padding: 2px 6px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: none;
  color: var(--muted-text-color);
  cursor: pointer;
  line-height: 1.6;
  transition: all 0.1s;
}
.todotxt-prio-opt:hover {
  border-color: var(--main-border-color);
  color: var(--main-text-color);
}
.todotxt-prio-opt[data-prio="A"]:hover,
.todotxt-prio-opt.active[data-prio="A"] { background: rgba(192,57,43,0.15); color: #c0392b; }
.todotxt-prio-opt[data-prio="B"]:hover,
.todotxt-prio-opt.active[data-prio="B"] { background: rgba(211,84,0,0.15); color: #d35400; }
.todotxt-prio-opt[data-prio="C"]:hover,
.todotxt-prio-opt.active[data-prio="C"] { background: rgba(243,156,18,0.18); color: #b7950b; }
.todotxt-prio-opt[data-prio="D"]:hover,
.todotxt-prio-opt.active[data-prio="D"] { background: rgba(127,140,141,0.15); color: #7f8c8d; }
.todotxt-prio-opt[data-prio="E"]:hover,
.todotxt-prio-opt.active[data-prio="E"] { background: rgba(149,165,166,0.15); color: #95a5a6; }
.todotxt-prio-opt-clear {
  font-size: 0.7em;
  padding: 1px 3px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: none;
  color: var(--muted-text-color);
  cursor: pointer;
  line-height: 1.6;
  opacity: 0.4;
  transition: all 0.1s;
}
.todotxt-prio-opt-clear:hover {
  opacity: 1;
  color: #c0392b;
}

/* ── Task description ── */
.todotxt-desc {
  flex: 1;
  min-width: 0;
  word-break: break-word;
  cursor: default;
  padding: 1px 0;
}
.todotxt-desc:hover {
  color: var(--main-text-color);
}

.todotxt-done {
  flex: 1;
  min-width: 0;
  word-break: break-word;
  text-decoration: line-through;
  color: var(--muted-text-color);
  font-style: italic;
}

/* ── Inline edit ── */
.todotxt-edit-input {
  flex: 1;
  min-width: 0;
  background: var(--input-background-color);
  color: var(--input-text-color);
  border: 1.5px solid var(--active-item-background-color);
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 0.85em;
  font-family: inherit;
  outline: none;
  box-shadow: 0 0 0 3px rgba(67, 133, 245, 0.12);
}

/* ── Context tag ── */
.todotxt-ctx {
  color: #2e86c1;
  font-size: 0.72em;
  flex-shrink: 0;
  cursor: pointer;
  padding: 2px 8px;
  border-radius: 10px;
  background: rgba(46, 134, 193, 0.08);
  transition: all 0.12s;
  font-weight: 500;
}
.todotxt-ctx:hover {
  background: rgba(46, 134, 193, 0.18);
  color: #1b4f72;
  text-decoration: none;
}

/* ── Project tag ── */
.todotxt-proj {
  color: #27ae60;
  font-size: 0.72em;
  flex-shrink: 0;
  cursor: pointer;
  padding: 2px 8px;
  border-radius: 10px;
  background: rgba(39, 174, 96, 0.08);
  transition: all 0.12s;
  font-weight: 500;
}
.todotxt-proj:hover {
  background: rgba(39, 174, 96, 0.18);
  color: #1e8449;
  text-decoration: none;
}

/* ── Date ── */
.todotxt-date {
  color: var(--muted-text-color);
  font-size: 0.72em;
  flex-shrink: 0;
  word-break: break-word;
  opacity: 0.7;
  padding: 3px 0;
}

/* ── Key-value metadata ── */
.todotxt-kv {
  color: var(--muted-text-color);
  font-size: 0.72em;
  flex-shrink: 0;
  background: var(--accented-background-color);
  padding: 2px 7px;
  border-radius: 6px;
  word-break: break-word;
  max-width: 200px;
  font-family: monospace;
  line-height: 1.6;
}
.todotxt-kv.due {
  font-weight: 600;
  font-family: monospace;
}
.todotxt-kv.due.tomorrow {
  color: #f1c40f;
  background: rgba(241, 196, 15, 0.1);
}
.todotxt-kv.due.future {
  color: var(--muted-text-color);
  background: var(--accented-background-color);
}
.todotxt-kv.due.today {
  color: #d35400;
  background: rgba(211, 84, 0, 0.1);
}
.todotxt-kv.due.overdue {
  color: #c0392b;
  background: rgba(192, 57, 43, 0.12);
  box-shadow: 0 0 0 1px rgba(192, 57, 43, 0.15);
}
.todotxt-ref {
  cursor: pointer;
  text-decoration: underline dotted;
  text-underline-offset: 2px;
  font-family: inherit;
}
.todotxt-ref:hover {
  text-decoration: underline solid;
  color: var(--main-text-color);
  background: var(--hover-item-background-color);
}
.todotxt-ref .bx {
  font-size: 1.1em;
  vertical-align: middle;
  margin-right: 2px;
}
.todotxt-ref-remove {
  display: none;
  margin-left: 3px;
  cursor: pointer;
  opacity: 0.4;
  font-size: 0.85em;
  line-height: 1;
  vertical-align: middle;
}
.todotxt-ref:hover .todotxt-ref-remove {
  display: inline-block;
}
.todotxt-ref-remove:hover {
  opacity: 1;
}

/* ── Delete button ── */
.todotxt-del {
  color: var(--muted-text-color);
  padding: 2px 5px;
  font-size: 1em;
  opacity: 0;
  transition: opacity 0.15s, color 0.15s, transform 0.15s;
  flex-shrink: 0;
  line-height: 1;
  border-radius: 4px;
}
.todotxt-del:focus-visible {
  opacity: 0.8;
  outline: 1px solid var(--active-item-background-color);
}
.todotxt-task:hover .todotxt-del {
  opacity: 0.4;
}
.todotxt-task .todotxt-del:hover {
  opacity: 1;
  color: #e74c3c;
  background: rgba(231, 76, 60, 0.1);
  transform: scale(1.1);
}

/* ── Footer ── */
.todotxt-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid var(--main-border-color);
  margin-top: 6px;
  font-size: 0.74em;
  color: var(--muted-text-color);
  gap: 8px;
}
.todotxt-footer select {
  font-size: 0.78em;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid var(--main-border-color);
  background: var(--accented-background-color);
  color: var(--main-text-color);
  cursor: pointer;
}

/* ── Collapsed state ── */
.todotxt-collapsed {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px !important;
  cursor: pointer;
  border: 1.5px dashed var(--main-border-color);
  border-radius: 8px;
  transition: all 0.2s;
  opacity: 0.65;
  margin: 4px;
}
.todotxt-collapsed:hover {
  opacity: 1;
  border-color: var(--active-item-background-color);
  background: var(--hover-item-background-color);
}
.todotxt-collapsed button {
  background: var(--accented-background-color);
  border: none;
  color: var(--muted-text-color);
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 1.1em;
  transition: all 0.15s;
}
.todotxt-collapsed:hover button {
  color: var(--main-text-color);
  background: var(--primary-button-background-color);
  color: var(--primary-button-text-color);
}
.todotxt-collapsed-label {
  font-size: 0.78em;
  color: var(--muted-text-color);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* ── Archive button ── */
.todotxt-archive-btn {
  color: var(--muted-text-color);
  padding: 2px 5px;
  font-size: 0.95em;
  opacity: 0;
  transition: opacity 0.15s, color 0.15s, transform 0.15s;
  flex-shrink: 0;
  line-height: 1;
  border-radius: 4px;
}
.todotxt-archive-btn:focus-visible {
  opacity: 0.8;
  outline: 1px solid var(--active-item-background-color);
}
.todotxt-task:hover .todotxt-archive-btn {
  opacity: 0.4;
}
.todotxt-task .todotxt-archive-btn:hover {
  opacity: 1;
  color: #2980b9;
  background: rgba(41, 128, 185, 0.1);
  transform: scale(1.1);
}
.todotxt-task .todotxt-del:hover {
  opacity: 1;
  color: #e74c3c;
  background: rgba(231, 76, 60, 0.1);
  transform: scale(1.1);
}

/* ── Footer link ── */
.todotxt-footer-link {
  cursor: pointer;
  padding: 3px 8px;
  border-radius: 6px;
  transition: all 0.15s;
  color: var(--muted-text-color);
  font-weight: 500;
}
.todotxt-day-header {
  font-weight: 700;
  font-size: 0.8em;
  padding: 10px 4px 4px;
  color: var(--muted-text-color);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}
.todotxt-footer-link:hover {
  background: var(--accented-background-color);
  color: var(--main-text-color);
}
`;

function dateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatDayHeader(dateStr) {
  const today = dateOffset(0);
  const tomorrow = dateOffset(1);
  if (dateStr === today) return "Today";
  if (dateStr === tomorrow) return "Tomorrow";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });
}

function sortDisplayed(tasks, sortKey, filters, searchQuery) {
  let result = [...tasks];

  for (const f of filters) {
    if (f.type === "context") {
      result = todoTxtParser.filter.byContext(result, f.value);
    } else if (f.type === "project") {
      result = todoTxtParser.filter.byProject(result, f.value);
    } else if (f.type === "priority") {
      result = todoTxtParser.filter.byPriority(result, f.value);
    } else if (f.type === "due") {
      const today = dateOffset(0);
      if (f.value === "today") {
        result = result.filter((t) => t.keyValues.due === today);
      } else if (f.value === "tomorrow") {
        result = result.filter((t) => t.keyValues.due === dateOffset(1));
      } else if (f.value === "next-week") {
        const end = dateOffset(6);
        result = result.filter((t) => t.keyValues.due && t.keyValues.due >= today && t.keyValues.due <= end);
      } else if (f.value === "overdue") {
        result = result.filter((t) => t.keyValues.due && t.keyValues.due < today);
      }
    }
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    result = result.filter((t) => t.description.toLowerCase().includes(q));
  }

  result = todoTxtParser.sort.byCompleted(result, false);
  if (sortKey === "priority") result = todoTxtParser.sort.byPriority(result);
  else if (sortKey === "created")
    result = todoTxtParser.sort.byCreationDate(result, true);
  else if (sortKey === "completed")
    result = todoTxtParser.sort.byCompletionDate(result, true);

  return result;
}

module.exports = defineWidget({
  parent: "right-pane",
  position: 100,

  render() {
    const [tasks, setTasks] = useState([]);
    const [visible, setVisible] = useState(
      () => localStorage.getItem("todotxt-visible") !== "false",
    );
    const [filter, setFilter] = useState([]);
    const [sortKey, setSortKey] = useState("priority");
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [editingIdx, setEditingIdx] = useState(null);
    const [editingDueIdx, setEditingDueIdx] = useState(null);
    const [editingPrioIdx, setEditingPrioIdx] = useState(null);
    const [viewArchived, setViewArchived] = useState(false);
    const [archivedTasks, setArchivedTasks] = useState([]);
    const [focusedIdx, setFocusedIdx] = useState(null);
    const [inputValue, setInputValue] = useState("");
    const [autocomplete, setAutocomplete] = useState({
      active: false, trigger: null, query: "", idx: 0, wordStart: 0, wordEnd: 0,
    });
    const [noteTitles, setNoteTitles] = useState({});

    const tasksRef = useRef(tasks);
    const filterRef = useRef(filter);
    const searchRefState = useRef(searchQuery);
    const editingRef = useRef(editingIdx);
    const focusedIdxRef = useRef(focusedIdx);
    const autoRef = useRef(null);
    const importInputRef = useRef(null);
    const prioPopoverRef = useRef(null);

    function getWordAtCursor(value, cursorPos) {
      if (!value || cursorPos == null) return null;
      let start = cursorPos;
      while (start > 0 && value[start - 1] !== " ") start--;
      const word = value.slice(start, cursorPos);
      return { word, start, end: cursorPos };
    }

    function getAutocompleteItems(trigger, query) {
      const source = trigger === "@"
        ? todoTxtParser.uniqueContexts(tasks)
        : trigger === "+"
          ? todoTxtParser.uniqueProjects(tasks)
          : [];
      if (!query) return source;
      const q = query.toLowerCase();
      return source.filter((s) => s.toLowerCase().includes(q));
    }

    function selectAutocomplete(item) {
      const { trigger, wordStart, wordEnd } = autocomplete;
      const before = inputValue.slice(0, wordStart);
      const after = inputValue.slice(wordEnd);
      const newValue = `${before}${trigger}${item} ${after}`;
      setInputValue(newValue);
      setAutocomplete({
        active: false, trigger: null, query: "", idx: 0, wordStart: 0, wordEnd: 0,
      });
      setTimeout(() => {
        const input = addInputRef.current;
        if (input) {
          const pos = wordStart + trigger.length + item.length + 1;
          input.setSelectionRange(pos, pos);
          input.focus();
        }
      }, 0);
    }

    function exportTodoTxt() {
      const content = todoTxtParser.serialize(tasks);
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "todo.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function handleImportFile(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const content = ev.target.result;
          const parsed = todoTxtParser.parse(content);
          saveTasks(parsed);
        } catch (err) {
          console.error("Import failed:", err);
          alert("Failed to import todo.txt: " + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    }

    useEffect(() => {
      tasksRef.current = tasks;
    }, [tasks]);
    useEffect(() => {
      filterRef.current = filter;
    }, [filter]);
    useEffect(() => {
      searchRefState.current = searchQuery;
    }, [searchQuery]);
    useEffect(() => {
      editingRef.current = editingIdx;
    }, [editingIdx]);
    useEffect(() => {
      focusedIdxRef.current = focusedIdx;
    }, [focusedIdx]);
    const editRef = useRef(null);
    const editDueRef = useRef(null);
    const searchRef = useRef(null);
    const addInputRef = useRef(null);
    const displayedRef = useRef([]);
    const notifiedDueToday = useRef(false);

    useEffect(() => {
      localStorage.setItem("todotxt-visible", visible);
    }, [visible]);

    const loadTasks = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const content = await todoStore.load();
        setTasks(todoTxtParser.parse(content));
      } catch (e) {
        console.error("Failed to load tasks:", e);
        setLoadError("Failed to load tasks.");
      }
      setLoading(false);
    };

    useEffect(() => {
      loadTasks();
      const unsub = todoStore.onChange(() => {
        if (visible) loadTasks();
      });
      function onKeyDown(e) {
        const tag = e.target.tagName;
        const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

        if (e.ctrlKey && e.shiftKey && (e.key === 'T' || e.key === 't')) {
          e.preventDefault();
          setVisible((v) => !v);
          return;
        }

        if (
          e.key === "Escape" &&
          editingRef.current === null &&
          !e.target.closest(".todotxt-search") &&
          !e.target.closest(".todotxt-edit-input")
        ) {
          if (editingPrioIdx !== null) {
            setEditingPrioIdx(null);
          } else if (searchRefState.current) {
            setSearchQuery("");
            searchRef.current?.focus();
          } else if (filterRef.current.length) setFilter([]);
          return;
        }

        const inWidget = e.target.closest(".todotxt-widget");

        if (!inInput && inWidget) {
          const displayed = displayedRef.current;

          if (e.key === "j" || e.key === "ArrowDown") {
            e.preventDefault();
            setFocusedIdx((prev) =>
              prev === null || prev >= displayed.length - 1 ? 0 : prev + 1
            );
            return;
          }

          if (e.key === "k" || e.key === "ArrowUp") {
            e.preventDefault();
            setFocusedIdx((prev) =>
              prev === null || prev <= 0 ? displayed.length - 1 : prev - 1
            );
            return;
          }

          if (e.key === "x" && focusedIdxRef.current !== null) {
            const task = displayed[focusedIdxRef.current];
            if (task) {
              e.preventDefault();
              const idx = tasksRef.current.indexOf(task);
              if (idx !== -1) {
                const wasCompleted = task.completed;
                saveTasks((prev) => {
                  const next = [...prev];
                  next[idx] = todoTxtParser.toggleComplete(next[idx]);
                  if (!wasCompleted && next[idx].keyValues.rec) {
                    const recurring = todoTxtParser.processRecurrence(next[idx]);
                    if (recurring) {
                      next.push(recurring);
                      delete next[idx].keyValues.rec;
                    }
                  }
                  return next;
                });
              }
            }
            return;
          }

          if (e.key === "e" && focusedIdxRef.current !== null) {
            const task = displayed[focusedIdxRef.current];
            if (task) {
              e.preventDefault();
              setEditingIdx(tasksRef.current.indexOf(task));
            }
            return;
          }

          if (e.key === "p" && focusedIdxRef.current !== null) {
            const task = displayed[focusedIdxRef.current];
            if (task) {
              e.preventDefault();
              setEditingPrioIdx(tasksRef.current.indexOf(task));
            }
            return;
          }

          if (e.key === "d" && focusedIdxRef.current !== null) {
            const task = displayed[focusedIdxRef.current];
            if (task) {
              e.preventDefault();
              const idx = tasksRef.current.indexOf(task);
              if (idx !== -1) {
                saveTasks((prev) => todoTxtParser.removeTask(prev, idx));
                setFocusedIdx((prev) => Math.min(prev, displayed.length - 2));
              }
            }
            return;
          }

          if (e.key === "a" && focusedIdxRef.current !== null) {
            const task = displayed[focusedIdxRef.current];
            if (task && task.completed) {
              e.preventDefault();
              const line = todoTxtParser.serialize([task]);
              saveTasks((prev) => {
                const idx = prev.indexOf(task);
                if (idx === -1) return prev;
                const next = [...prev];
                next.splice(idx, 1);
                return next;
              });
              todoStore.appendToArchive(line, todoTxtParser);
              setFocusedIdx((prev) => Math.min(prev, displayed.length - 2));
            }
            return;
          }
        }

        if (e.key === "n" && !inInput && inWidget) {
          e.preventDefault();
          addInputRef.current?.focus();
          return;
        }

        if (e.key === "/" && !inInput && inWidget) {
          e.preventDefault();
          searchRef.current?.focus();
          return;
        }
      }
      window.addEventListener("keydown", onKeyDown);
      return () => {
        unsub();
        window.removeEventListener("keydown", onKeyDown);
      };
    }, [visible]);

    useEffect(() => {
      if (editingIdx !== null && editRef.current) {
        editRef.current.focus();
        editRef.current.select();
      }
    }, [editingIdx]);

    useEffect(() => {
      if (editingDueIdx !== null && editDueRef.current) {
        editDueRef.current.focus();
      }
    }, [editingDueIdx]);

    useEffect(() => {
      if (loading || tasks.length === 0) return;

      const today = dateOffset(0);
      const dueTodayTasks = tasks.filter(
        t => !t.completed && t.keyValues.due === today
      );

      if (dueTodayTasks.length > 0 && !notifiedDueToday.current) {
        notifiedDueToday.current = true;
        const msg = `${dueTodayTasks.length} task${dueTodayTasks.length > 1 ? 's' : ''} due today`;
        api.showMessage(msg);
      }
    }, [tasks, loading]);

    const saveTasks = (updater) => {
      setTasks((prev) => {
        const next = updater(prev);
        todoStore.saveDebounced(todoTxtParser.serialize(next));
        return next;
      });
    };

    function toggleFilter(type, value) {
      setFilter((prev) => {
        const idx = prev.findIndex((f) => f.type === type && f.value === value);
        if (idx !== -1) return prev.filter((_, i) => i !== idx);
        if (type === "due") return [...prev.filter((f) => f.type !== "due"), { type, value }];
        return [...prev, { type, value }];
      });
    }

    function findRealIdx(task) {
      return tasksRef.current.indexOf(task);
    }

    function commitEdit(task, newDesc) {
      const idx = findRealIdx(task);
      if (idx === -1) return;
      setEditingIdx(null);
      if (!newDesc.trim()) return;
      saveTasks((prev) => {
        const next = [...prev];
        next[idx] = todoTxtParser.updateTask(next[idx], {
          description: newDesc.trim(),
        });
        return next;
      });
    }

    function commitDue(task, newDate) {
      const idx = findRealIdx(task);
      if (idx === -1) return;
      setEditingDueIdx(null);
      const oldDate = task.keyValues.due || null;
      if (newDate === oldDate) return;
      saveTasks((prev) => {
        const next = [...prev];
        const updated = { ...next[idx], keyValues: { ...next[idx].keyValues } };
        if (newDate) {
          updated.keyValues.due = newDate;
        } else {
          delete updated.keyValues.due;
        }
        next[idx] = updated;
        return next;
      });
    }

    function commitPriority(task, newPrio) {
      const idx = findRealIdx(task);
      if (idx === -1) return;
      setEditingPrioIdx(null);
      if (newPrio === task.priority) return;
      saveTasks((prev) => {
        const next = [...prev];
        next[idx] = { ...next[idx], priority: newPrio };
        return next;
      });
    }

    useEffect(() => {
      if (editingPrioIdx === null) return;
      function handleClick(e) {
        if (prioPopoverRef.current && !prioPopoverRef.current.contains(e.target)) {
          setEditingPrioIdx(null);
        }
      }
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }, [editingPrioIdx]);

    function openRefNote(noteId) {
      api.openTabWithNote(noteId, true);
    }

    function commitRef(task, noteId) {
      const idx = findRealIdx(task);
      if (idx === -1) return;
      saveTasks((prev) => {
        const next = [...prev];
        const updated = { ...next[idx], refs: [...next[idx].refs] };
        if (!updated.refs.includes(noteId)) {
          updated.refs.push(noteId);
        }
        next[idx] = updated;
        return next;
      });
    }

    function removeRef(task, noteId) {
      const idx = findRealIdx(task);
      if (idx === -1) return;
      saveTasks((prev) => {
        const next = [...prev];
        const updated = { ...next[idx], refs: next[idx].refs.filter((r) => r !== noteId) };
        next[idx] = updated;
        return next;
      });
    }

    async function addRefClick(task) {
      const input = await api.showPromptDialog({
        title: "Link Note",
        message: "Search by note title, or paste a note ID:",
        okLabel: "Link",
        cancelLabel: "Cancel",
      });
      if (!input) return;
      const q = input.trim();
      if (!q) return;
      if (/^[a-zA-Z0-9]{5,20}$/.test(q)) {
        try {
          const note = await api.getNote(q);
          commitRef(task, note.noteId);
          setNoteTitles((prev) => ({ ...prev, [note.noteId]: note.title }));
          return;
        } catch {
          // fall through to search
        }
      }
      const results = await api.searchForNotes(q);
      if (results.length === 0) {
        api.showMessage(`No notes found matching "${q}"`);
        return;
      }
      if (results.length === 1) {
        const note = results[0];
        commitRef(task, note.noteId);
        setNoteTitles((prev) => ({ ...prev, [note.noteId]: note.title }));
        return;
      }
      const choices = results.slice(0, 20).map((n, i) =>
        `${i + 1}. ${n.title} (${n.noteId})`
      ).join("\n");
      const choice = await api.showPromptDialog({
        title: "Multiple Notes Found",
        message: `Enter the number or ID of the note to link:\n\n${choices}`,
        okLabel: "Link",
        cancelLabel: "Cancel",
      });
      if (!choice) return;
      const parsed = parseInt(choice.trim(), 10);
      if (parsed >= 1 && parsed <= Math.min(results.length, 20)) {
        const note = results[parsed - 1];
        commitRef(task, note.noteId);
        setNoteTitles((prev) => ({ ...prev, [note.noteId]: note.title }));
        return;
      }
      const trimmed = choice.trim();
      if (/^[a-zA-Z0-9]{5,20}$/.test(trimmed)) {
        try {
          const note = await api.getNote(trimmed);
          commitRef(task, note.noteId);
          setNoteTitles((prev) => ({ ...prev, [note.noteId]: note.title }));
          return;
        } catch {
          api.showMessage(`Note "${trimmed}" not found`);
        }
      } else {
        api.showMessage(`"${trimmed}" is not a valid choice`);
      }
    }

    useEffect(() => {
      const ids = new Set();
      for (const t of tasks) {
        for (const r of t.refs) {
          if (!noteTitles[r]) ids.add(r);
        }
      }
      if (ids.size === 0) return;
      let cancelled = false;
      Promise.all(
        [...ids].map(async (id) => {
          try {
            const note = await api.getNote(id);
            return [id, note.title];
          } catch {
            return null;
          }
        }),
      ).then((results) => {
        if (cancelled) return;
        const updates = {};
        for (const r of results) {
          if (r) updates[r[0]] = r[1];
        }
        if (Object.keys(updates).length > 0) {
          setNoteTitles((prev) => ({ ...prev, ...updates }));
        }
      });
      return () => { cancelled = true; };
    }, [tasks]);

    function archiveTask(idx) {
      const task = tasksRef.current[idx];
      if (!task || !task.completed) return;
      const line = todoTxtParser.serialize([task]);
      saveTasks((prev) => {
        const next = [...prev];
        next.splice(idx, 1);
        return next;
      });
      todoStore.appendToArchive(line, todoTxtParser);
    }

    function archiveAllCompleted() {
      const completed = tasksRef.current.filter((t) => t.completed);
      if (completed.length === 0) return;
      const lines = todoTxtParser.serialize(completed);
      saveTasks((prev) => prev.filter((t) => !t.completed));
      todoStore.appendToArchive(lines, todoTxtParser);
    }

    async function unarchiveTask(idx) {
      const task = archivedTasks[idx];
      if (!task) return;
      const updated = [...archivedTasks];
      updated.splice(idx, 1);
      setArchivedTasks(updated);
      todoStore.saveArchive(todoTxtParser.serialize(updated));
      const unarchived = todoTxtParser.toggleComplete(
        { ...task, keyValues: { ...task.keyValues } }
      );
      saveTasks((prev) => [...prev, unarchived]);
    }

    function deleteArchivedTask(idx) {
      const updated = [...archivedTasks];
      updated.splice(idx, 1);
      setArchivedTasks(updated);
      todoStore.saveArchive(todoTxtParser.serialize(updated));
    }

    async function loadAndViewArchived() {
      const content = await todoStore.loadArchive();
      setArchivedTasks(todoTxtParser.parse(content));
      setViewArchived(true);
    }

    if (!visible) {
      return (
        <div>
          <style>{styles}</style>
          <div
            class="todotxt-widget todotxt-collapsed"
            onClick={() => {
              setVisible(true);
              loadTasks();
            }}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setVisible(true);
                loadTasks();
              }
            }}
          >
            <button
              class="bx bx-list-check"
              aria-label="Show todo.txt"
              title="Show todo.txt"
            ></button>
            <span class="todotxt-collapsed-label">Show todo.txt</span>
          </div>
        </div>
      );
    }

    if (viewArchived) {
      return (
        <div>
          <style>{styles}</style>
          <div class="todotxt-widget" tabIndex={-1}>
            <div class="todotxt-header">
              <strong>todo.txt Archive</strong>
              <button
                class="bx bx-list-ul tn-low-profile"
                onClick={() => setViewArchived(false)}
                aria-label="Back to active tasks"
                title="Active tasks"
                style="margin-left: auto;"
              ></button>
              <button
                class="bx bx-hide tn-low-profile"
                onClick={() => setVisible(false)}
                aria-label="Hide"
                title="Hide"
              ></button>
            </div>
            <div class="todotxt-body">
              {archivedTasks.length === 0 && (
                <p class="todotxt-empty">No archived tasks.</p>
              )}
              {archivedTasks.map((task, i) => (
                <div class="todotxt-task" key={i}>
                  <span class="todotxt-done">{task.description}</span>
                  {task.completionDate && (
                    <span class="todotxt-date">{task.completionDate}</span>
                  )}
                  {task.creationDate && (
                    <span class="todotxt-date">{task.creationDate}</span>
                  )}
                  <button
                    class="bx bx-archive-out tn-low-profile todotxt-archive-btn"
                    aria-label="Unarchive"
                    title="Unarchive"
                    onClick={() => unarchiveTask(i)}
                  />
                  <button
                    class="bx bx-x tn-low-profile todotxt-del"
                    aria-label="Delete archived task"
                    title="Delete"
                    onClick={() => deleteArchivedTask(i)}
                  />
                </div>
              ))}
            </div>
            <div class="todotxt-footer">
              <span>{archivedTasks.length} archived</span>
            </div>
          </div>
        </div>
      );
    }

    const displayed = sortDisplayed(tasks, sortKey, filter, searchQuery);
    displayedRef.current = displayed;

    const isGroupedByDay = filter.some(f => f.type === "due" && f.value === "next-week");

    let dayGroups = null;
    if (isGroupedByDay) {
      const groups = {};
      for (const task of displayed) {
        const due = task.keyValues.due || "__unscheduled__";
        if (!groups[due]) groups[due] = [];
        groups[due].push(task);
      }
      const sortedKeys = Object.keys(groups).sort((a, b) => {
        if (a === "__unscheduled__") return 1;
        if (b === "__unscheduled__") return -1;
        return a.localeCompare(b);
      });
      dayGroups = sortedKeys.map(date => ({ date, tasks: groups[date] }));
    }

    const isGroupedByPriority = filter.some(
      f => f.type === "due" && (f.value === "today" || f.value === "tomorrow" || f.value === "overdue")
    );

    let priorityGroups = null;
    if (isGroupedByPriority) {
      const groups = { A: [], B: [], C: [], D: [], E: [], __none__: [] };
      for (const task of displayed) {
        const key = task.priority || "__none__";
        groups[key].push(task);
      }
      priorityGroups = ["A", "B", "C", "D", "E", "__none__"]
        .filter(k => groups[k].length > 0)
        .map(key => ({
          label: key === "__none__" ? "No Priority" : `Priority ${key}`,
          tasks: groups[key],
        }));
    }

    const hasFilter = filter.length > 0 || searchQuery !== "";
    const allContexts = todoTxtParser.uniqueContexts(tasks);
    const allProjects = todoTxtParser.uniqueProjects(tasks);
    const prios = ["A", "B", "C", "D", "E"].filter((p) =>
      tasks.some((t) => t.priority === p),
    );
    const filteredCount = displayed.length;
    const hasDueTasks = tasks.some((t) => t.keyValues.due);

    const todayStats = dateOffset(0);
    const completedDates = new Set(
      tasks.filter(t => t.completed && t.completionDate).map(t => t.completionDate)
    );
    const doneToday = tasks.filter(t => t.completed && t.completionDate === todayStats).length;
    let streak = 0;
    if (completedDates.has(todayStats)) {
      streak = 1;
      const d = new Date();
      while (true) {
        d.setDate(d.getDate() - 1);
        const ds = d.toISOString().slice(0, 10);
        if (completedDates.has(ds)) streak++;
        else break;
      }
    }

    function renderTask(task, i) {
      const realIdx = findRealIdx(task);
      const isEditing = editingIdx === realIdx;

      return (
        <div
          class={{ "todotxt-task": true, completed: task.completed, focused: focusedIdx === i }}
          key={realIdx}
          onClick={() => setFocusedIdx(i)}
        >
          <label class="tn-checkbox">
            <input
              type="checkbox"
              checked={task.completed}
              onClick={() => {
                const idx = findRealIdx(task);
                if (idx === -1) return;
                const wasCompleted = task.completed;
                saveTasks((prev) => {
                  const next = [...prev];
                  next[idx] = todoTxtParser.toggleComplete(next[idx]);
                  if (!wasCompleted && next[idx].keyValues.rec) {
                    const recurring = todoTxtParser.processRecurrence(next[idx]);
                    if (recurring) {
                      next.push(recurring);
                      delete next[idx].keyValues.rec;
                    }
                  }
                  return next;
                });
              }}
            />
          </label>
          {editingPrioIdx === realIdx ? (
            <span class="todotxt-prio-popover" ref={prioPopoverRef}>
              {["A","B","C","D","E"].map((p) => (
                <button
                  class={"todotxt-prio-opt" + (p === task.priority ? " active" : "")}
                  data-prio={p}
                  onMouseDown={(e) => { e.preventDefault(); commitPriority(task, p); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commitPriority(task, p); } }}
                >{p}</button>
              ))}
              <span style="width:1px;height:16px;background:var(--main-border-color);margin:0 2px"></span>
              <button
                class="todotxt-prio-opt-clear"
                onMouseDown={(e) => { e.preventDefault(); commitPriority(task, null); }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commitPriority(task, null); } }}
                title="Remove priority"
              >✕</button>
            </span>
          ) : task.priority && !task.completed ? (
            <span class="todotxt-prio" data-prio={task.priority}
                  onClick={() => setEditingPrioIdx(realIdx)} role="button" tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter") setEditingPrioIdx(realIdx); }}>
              {task.priority}
            </span>
          ) : !task.completed ? (
            <span class="todotxt-kv" onClick={() => setEditingPrioIdx(realIdx)}
                  role="button" tabIndex={0}
                  style="cursor:pointer;opacity:0.3;font-size:0.75em"
                  onKeyDown={(e) => { if (e.key === "Enter") setEditingPrioIdx(realIdx); }}>
              +prio
            </span>
          ) : null}

          {isEditing ? (
            <input
              class="todotxt-edit-input"
              ref={editRef}
              defaultValue={task.description}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitEdit(task, e.target.value);
                else if (e.key === "Escape") setEditingIdx(null);
              }}
              onBlur={(e) => commitEdit(task, e.target.value)}
            />
          ) : (
            <span
              class={task.completed ? "todotxt-done" : "todotxt-desc"}
              onDblClick={() => setEditingIdx(realIdx)}
            >
              {task.description}
            </span>
          )}

          {task.contexts.map((c) => (
            <span
              class="todotxt-ctx"
              onClick={() => toggleFilter("context", c)}
            >
              <i class="bx bx-at" /> {c}
            </span>
          ))}
          {task.projects.map((p) => (
            <span
              class="todotxt-proj"
              onClick={() => toggleFilter("project", p)}
            >
              <i class="bx bx-briefcase-alt-2" /> {p}
            </span>
          ))}
          {editingDueIdx === realIdx ? (
            <span style="display:inline-flex;align-items:center;gap:3px">
              <input
                class="todotxt-edit-input"
                type="date"
                ref={editDueRef}
                defaultValue={task.keyValues.due || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  commitDue(task, val || null);
                }}
                onBlur={() => setEditingDueIdx(null)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setEditingDueIdx(null);
                  }
                }}
                style="width:135px"
              />
              <span
                class="bx bx-calendar tn-low-profile"
                onClick={() => editDueRef.current?.showPicker()}
                aria-label="Pick date"
                title="Pick date"
              />
            </span>
          ) : task.keyValues.due ? (
            <span
              class={"todotxt-kv due" + (task.keyValues.due < dateOffset(0) ? " overdue" : task.keyValues.due === dateOffset(0) ? " today" : task.keyValues.due === dateOffset(1) ? " tomorrow" : " future")}
              onClick={() => setEditingDueIdx(realIdx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") setEditingDueIdx(realIdx);
              }}
            >
              due:{task.keyValues.due}
            </span>
          ) : (
            <span
              class="todotxt-kv"
              onClick={() => setEditingDueIdx(realIdx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") setEditingDueIdx(realIdx);
              }}
              style="cursor:pointer;opacity:0.3;font-size:0.75em"
            >
              +due
            </span>
          )}
          {Object.entries(task.keyValues)
            .filter(([k]) => k !== "pri" && k !== "due")
            .map(([k, v]) => (
              <span class="todotxt-kv">
                {k}:{v}
              </span>
            ))}
          {task.refs.map((noteId) => {
            const title = noteTitles[noteId];
            return (
              <span
                class="todotxt-kv todotxt-ref"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter") openRefNote(noteId); }}
                title={title ? `${title} (${noteId})` : noteId}
              >
                <i class="bx bx-link" /><span onClick={() => openRefNote(noteId)}>{title ? (title.length > 30 ? title.slice(0, 27) + "…" : title) : noteId}</span>
                <span class="todotxt-ref-remove" onClick={(e) => { e.stopPropagation(); removeRef(task, noteId); }}>✕</span>
              </span>
            );
          })}
          {!task.completed && (
            <span
              class="todotxt-kv"
              onClick={() => addRefClick(task)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter") addRefClick(task); }}
              style="cursor:pointer;opacity:0.3;font-size:0.75em"
            >
              +ref
            </span>
          )}
          {task.creationDate && (
            <span class="todotxt-date">{task.creationDate}</span>
          )}
          {task.completed && (
            <button
              class="bx bx-archive-in tn-low-profile todotxt-archive-btn"
              aria-label="Archive task"
              title="Archive"
              onClick={() => {
                const idx = findRealIdx(task);
                if (idx === -1) return;
                archiveTask(idx);
              }}
            />
          )}
          <button
            class="bx bx-x tn-low-profile todotxt-del"
            aria-label="Delete task"
            title="Delete"
            onClick={() => {
              const idx = findRealIdx(task);
              if (idx === -1) return;
              saveTasks((prev) => todoTxtParser.removeTask(prev, idx));
            }}
          />
        </div>
      );
    }

    return (
      <div>
        <style>{styles}</style>
        <div class="todotxt-widget" tabIndex={-1}>
          <div class="todotxt-header">
            <strong>todo.txt</strong>
            <button
              class="bx bx-download tn-low-profile"
              onClick={exportTodoTxt}
              aria-label="Export todo.txt"
              title="Export"
            ></button>
            <button
              class="bx bx-upload tn-low-profile"
              onClick={() => importInputRef.current?.click()}
              aria-label="Import todo.txt"
              title="Import"
            ></button>
            <button
              class="bx bx-hide tn-low-profile"
              onClick={() => setVisible(false)}
              aria-label="Hide"
              title="Hide"
              style="margin-left: auto;"
            ></button>
            <input
              ref={importInputRef}
              type="file"
              accept=".txt"
              style="display:none"
              onInput={handleImportFile}
            />
          </div>

          <div class="todotxt-add">
            <input
              ref={addInputRef}
              type="text"
              placeholder="+ Add task…"
              value={inputValue}
              onInput={(e) => {
                const val = e.target.value;
                setInputValue(val);
                const cursor = e.target.selectionStart;
                const wordInfo = getWordAtCursor(val, cursor);
                if (wordInfo && (wordInfo.word.startsWith("@") || wordInfo.word.startsWith("+"))) {
                  const trigger = wordInfo.word[0];
                  const query = wordInfo.word.slice(1);
                  const items = getAutocompleteItems(trigger, query);
                  setAutocomplete({
                    active: items.length > 0,
                    trigger,
                    query,
                    idx: 0,
                    wordStart: wordInfo.start,
                    wordEnd: wordInfo.end,
                  });
                } else {
                  setAutocomplete((prev) =>
                    prev.active ? { ...prev, active: false } : prev,
                  );
                }
              }}
              onKeyDown={(e) => {
                if (autocomplete.active) {
                  const items = getAutocompleteItems(autocomplete.trigger, autocomplete.query);
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setAutocomplete((prev) => ({
                      ...prev,
                      idx: Math.min(prev.idx + 1, items.length - 1),
                    }));
                    return;
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setAutocomplete((prev) => ({
                      ...prev,
                      idx: Math.max(prev.idx - 1, 0),
                    }));
                    return;
                  }
                  if (e.key === "Enter" || e.key === "Tab") {
                    e.preventDefault();
                    if (items.length > 0) {
                      selectAutocomplete(items[autocomplete.idx]);
                    }
                    return;
                  }
                  if (e.key === "Escape") {
                    e.preventDefault();
                    setAutocomplete({
                      active: false, trigger: null, query: "", idx: 0, wordStart: 0, wordEnd: 0,
                    });
                    return;
                  }
                }
                if (e.key === "Enter" && inputValue.trim()) {
                  const text = inputValue.trim();
                  setInputValue("");
                  saveTasks((prev) => todoTxtParser.addTask(prev, text));
                }
              }}
              onBlur={() => {
                setTimeout(() => {
                  setAutocomplete((prev) =>
                    prev.active ? { ...prev, active: false } : prev,
                  );
                }, 150);
              }}
            />
            {autocomplete.active && (() => {
              const items = getAutocompleteItems(autocomplete.trigger, autocomplete.query);
              if (items.length === 0) return null;
              return (
                <div class="todotxt-autocomplete" ref={autoRef}>
                  {items.map((item, i) => (
                    <div
                      class={`todotxt-autocomplete-item${i === autocomplete.idx ? " selected" : ""}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectAutocomplete(item);
                      }}
                    >
                      <span class={autocomplete.trigger === "@" ? "bx bx-at" : "bx bx-briefcase-alt-2"}></span>
                      {item}
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          <div class="todotxt-search">
            <div class="todotxt-search-wrap">
              <span class="bx bx-search todotxt-search-icon"></span>
              <input
                ref={searchRef}
                type="text"
                placeholder="Search…"
                value={searchQuery}
                onInput={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    setSearchQuery("");
                    e.target.blur();
                  }
                }}
              />
              {searchQuery !== "" && (
                <button
                  class="tn-low-profile todotxt-search-clear"
                  aria-label="Clear search"
                  title="Clear search"
                  onClick={() => {
                    setSearchQuery("");
                    searchRef.current?.focus();
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {(allContexts.length > 0 ||
            allProjects.length > 0 ||
            prios.length > 0 ||
            hasDueTasks) && (
            <div class="todotxt-filters">
              {allContexts.map((c) => (
                <button
                  class={
                    filter.some((f) => f.value === c && f.type === "context")
                      ? "active"
                      : ""
                  }
                  onClick={() => toggleFilter("context", c)}
                >
                  <i class="bx bx-at" /> {c}
                </button>
              ))}
              {allProjects.map((p) => (
                <button
                  class={
                    filter.some((f) => f.value === p && f.type === "project")
                      ? "active"
                      : ""
                  }
                  onClick={() => toggleFilter("project", p)}
                >
                  <i class="bx bx-briefcase-alt-2" /> {p}
                </button>
              ))}
              <div style="width:100%"></div>
              {prios.map((p) => (
                <button
                  class={
                    filter.some((f) => f.value === p && f.type === "priority")
                      ? "active"
                      : ""
                  }
                  onClick={() => toggleFilter("priority", p)}
                >
                  {p}
                </button>
              ))}
              <div style="width:100%"></div>
              {hasDueTasks && (
                <>
                  {["today", "tomorrow", "next-week", "overdue"].map((range) => (
                    <button
                      class={
                        filter.some((f) => f.type === "due" && f.value === range)
                          ? "active"
                          : ""
                      }
                      onClick={() => toggleFilter("due", range)}
                    >
                      <i class={{
                        today: "bx bx-calendar-check",
                        tomorrow: "bx bx-calendar-plus",
                        "next-week": "bx bx-calendar-week",
                        overdue: "bx bx-calendar-exclamation"
                      }[range]} /> {range === "next-week" ? "Next 7 days" : range.charAt(0).toUpperCase() + range.slice(1)}
                    </button>
                  ))}
                </>
              )}
              {hasFilter && (
                <button
                  class="todotxt-clear"
                  onClick={() => {
                    setFilter([]);
                    setSearchQuery("");
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          )}

          <div class="todotxt-body">
            {loading && <p class="todotxt-empty">Loading…</p>}
            {loadError && (
              <p class="todotxt-empty" style="color:#e74c3c">
                {loadError}
              </p>
            )}
            {!loading && !loadError && displayed.length === 0 && (
              <p class="todotxt-empty">
                {hasFilter ? "No matching tasks." : "No tasks yet."}
              </p>
            )}
            {isGroupedByDay && dayGroups ? (
              dayGroups.map(group => (
                <>
                  <div class="todotxt-day-header">{formatDayHeader(group.date)}</div>
                  {group.tasks.map(task => renderTask(task, displayed.indexOf(task)))}
                </>
              ))
            ) : isGroupedByPriority && priorityGroups ? (
              priorityGroups.map(group => (
                <>
                  <div class="todotxt-day-header">{group.label}</div>
                  {group.tasks.map(task => renderTask(task, displayed.indexOf(task)))}
                </>
              ))
            ) : (
              displayed.map((task, i) => renderTask(task, i))
            )}
          </div>

          <div class="todotxt-footer">
            <span>
              {tasks.filter((t) => !t.completed).length} / {tasks.length}
              {hasFilter && (
                <span style="margin-left:4px;color:var(--primary-button-background-color)">
                  ({filteredCount})
                </span>
              )}
              {(doneToday > 0 || streak > 1) && (
                <span style="margin-left:5px;opacity:0.6;font-size:0.92em">
                  {doneToday > 0 && <>{doneToday} done today</>}
                  {doneToday > 0 && streak > 1 && <>, </>}
                  {streak > 1 && <>{streak}-day streak</>}
                </span>
              )}
              {tasks.some(t => t.completed) && (
                <>
                  <span style="margin:0 5px">·</span>
                  <span class="todotxt-footer-link" onClick={archiveAllCompleted}>
                    Archive all
                  </span>
                </>
              )}
              <span style="margin:0 5px">·</span>
              <span class="todotxt-footer-link" onClick={loadAndViewArchived}>
                Archived
              </span>
            </span>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value)}
            >
              <option value="priority">Priority</option>
              <option value="created">Created</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>
    );
  },
});
