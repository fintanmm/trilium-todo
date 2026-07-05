const { defineWidget, useEffect, useState } = require("trilium:preact");

module.exports = defineWidget({
  parent: "note-detail-pane",
  position: 200,
  render() {
    const { note } = api.getActiveContextNote();
    const [show, setShow] = useState(false);

    useEffect(() => {
      setShow(note?.type === "text");
    }, [note?.noteId, note?.type]);

    if (!show) return null;

    async function handleClick() {
      const note = api.getActiveContextNote();
      if (!note) return;
      const text = await api.showPromptDialog({
        title: "Add to Todo",
        message: `Task from "${note.title}":`,
        defaultValue: note.title,
        okLabel: "Add",
        cancelLabel: "Cancel",
      });
      if (!text?.trim()) return;
      api.triggerEvent("addToTodo", {
        text: text.trim(),
        noteId: note.noteId,
        noteTitle: note.title,
      });
    }

    return (
      <div style="padding:4px 10px;border-top:1px solid var(--main-border-color)">
        <button class="tn-low-profile" onClick={handleClick} style="font-size:0.85em">
          <i class="bx bx-check-circle" /> Add to Todo
        </button>
      </div>
    );
  }
});
