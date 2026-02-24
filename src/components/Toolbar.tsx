import { useDocumentStore } from "../store/document-store";
import { applyOperation } from "../engine/compute";
import { saveDocument, saveDocumentAs, openDocument } from "../persistence/file-io";

export function Toolbar() {
  const addBlock = useDocumentStore((s) => s.addBlock);
  const focusedBlockId = useDocumentStore((s) => s.focusedBlockId);
  const blocks = useDocumentStore((s) => s.document.blocks);
  const setBlockDisplayMode = useDocumentStore((s) => s.setBlockDisplayMode);
  const updateBlockInput = useDocumentStore((s) => s.updateBlockInput);
  const angleMode = useDocumentStore((s) => s.document.settings.angleMode);
  const setAngleMode = useDocumentStore((s) => s.setAngleMode);
  const setDocument = useDocumentStore((s) => s.setDocument);
  const document = useDocumentStore((s) => s.document);

  function handleOperation(op: "simplify" | "expand" | "factor" | "solve") {
    if (!focusedBlockId) return;
    const block = blocks.find((b) => b.id === focusedBlockId);
    if (!block?.input) return;

    const result = applyOperation(block.input, op);
    if (result.latex && !result.error) {
      updateBlockInput(focusedBlockId, result.latex);
    }
  }

  function handleNumeric() {
    if (!focusedBlockId) return;
    setBlockDisplayMode(focusedBlockId, "numeric");
  }

  function toggleAngleMode() {
    setAngleMode(angleMode === "rad" ? "deg" : "rad");
  }

  async function handleSave() {
    await saveDocument(document);
  }

  async function handleSaveAs() {
    await saveDocumentAs(document);
  }

  async function handleOpen() {
    const doc = await openDocument();
    if (doc) setDocument(doc);
  }

  const btnClass = `
    px-3 py-1.5 rounded-md text-xs font-medium
    bg-[var(--color-bg-surface)] border border-[var(--color-border)]
    text-[var(--color-text-muted)] hover:text-[var(--color-text)]
    hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-light)]
    transition-colors cursor-pointer
  `;

  return (
    <div className="flex items-center gap-2 px-6 py-2 border-b border-[var(--color-border)] bg-[var(--color-bg)] overflow-x-auto">
      <button className={btnClass} onClick={handleOpen} title="Open document (Ctrl+O)">
        Open
      </button>
      <button className={btnClass} onClick={handleSave} title="Save document (Ctrl+S)">
        Save
      </button>
      <button className={btnClass} onClick={handleSaveAs} title="Save as...">
        Save As
      </button>

      <div className="w-px h-5 bg-[var(--color-border)]" />

      <button className={btnClass} onClick={() => addBlock()} title="Add new block">
        + Block
      </button>

      <div className="w-px h-5 bg-[var(--color-border)]" />

      <button className={btnClass} onClick={() => handleOperation("simplify")} title="Simplify (Ctrl+Shift+S)">
        Simplify
      </button>
      <button className={btnClass} onClick={() => handleOperation("expand")} title="Expand expression">
        Expand
      </button>
      <button className={btnClass} onClick={() => handleOperation("factor")} title="Factor expression">
        Factor
      </button>
      <button className={btnClass} onClick={() => handleOperation("solve")} title="Solve for x">
        Solve
      </button>

      <div className="w-px h-5 bg-[var(--color-border)]" />

      <button className={btnClass} onClick={handleNumeric} title="Numeric evaluation (Ctrl+Shift+N)">
        N( )
      </button>

      <button
        className={`${btnClass} ${angleMode === "deg" ? "bg-[var(--color-accent-light)] border-[var(--color-accent)]" : ""}`}
        onClick={toggleAngleMode}
        title="Toggle DEG/RAD (Ctrl+/)"
      >
        {angleMode.toUpperCase()}
      </button>
    </div>
  );
}
