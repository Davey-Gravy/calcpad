import { useEffect, useRef } from "react";
import { MathfieldElement } from "mathlive";
import "mathlive";
import { ResultDisplay } from "./ResultDisplay";
import { useEvaluation } from "../hooks/use-evaluation";
import { useDocumentStore } from "../store/document-store";

// Disable sounds globally
MathfieldElement.keypressSound = null;
MathfieldElement.plonkSound = null;

interface MathBlockProps {
  id: string;
  input: string;
  result: { latex: string; error: string | null } | null;
  displayMode: "symbolic" | "numeric";
  isFocused: boolean;
}

export function MathBlock({
  id,
  input,
  result,
  isFocused,
}: MathBlockProps) {
  const mathfieldRef = useRef<MathfieldElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const initializedRef = useRef(false);
  const { onInput } = useEvaluation(id);
  const setFocusedBlock = useDocumentStore((s) => s.setFocusedBlock);
  const deleteBlock = useDocumentStore((s) => s.deleteBlock);

  // Create and configure the MathfieldElement once
  useEffect(() => {
    if (initializedRef.current || !containerRef.current) return;
    initializedRef.current = true;

    const mf = new MathfieldElement();
    containerRef.current.appendChild(mf);
    mathfieldRef.current = mf;

    // Set initial value from props (e.g., restored from autosave)
    if (input) {
      mf.value = input;
    }

    mf.smartFence = true;
    mf.smartSuperscript = true;

    mf.addEventListener("input", () => {
      onInput(mf.value);
    });

    mf.addEventListener("focus", () => {
      useDocumentStore.getState().setFocusedBlock(id);
    });

    mf.addEventListener("keydown", (e: KeyboardEvent) => {
      const store = useDocumentStore.getState();
      const blocks = store.document.blocks;

      if (e.key === "Enter" && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        store.addBlock(id);
      }

      if (e.ctrlKey && e.key === "Backspace" && mf.value === "") {
        e.preventDefault();
        store.deleteBlock(id);
      }

      if (e.ctrlKey && !e.shiftKey && e.key === "ArrowUp") {
        e.preventDefault();
        const idx = blocks.findIndex((b) => b.id === id);
        if (idx > 0) store.setFocusedBlock(blocks[idx - 1].id);
      }

      if (e.ctrlKey && !e.shiftKey && e.key === "ArrowDown") {
        e.preventDefault();
        const idx = blocks.findIndex((b) => b.id === id);
        if (idx < blocks.length - 1) store.setFocusedBlock(blocks[idx + 1].id);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Focus the mathfield when this block becomes focused
  useEffect(() => {
    if (isFocused && mathfieldRef.current) {
      mathfieldRef.current.focus();
    }
  }, [isFocused]);

  const hasError = result?.error != null;
  const hasResult = result != null && (result.latex !== "" || result.error != null);

  return (
    <div
      className={`
        group relative flex items-start gap-3 px-4 py-2 rounded-lg
        transition-all duration-150 ease-in-out
        border-l-3
        ${isFocused ? "border-l-[var(--color-accent)] bg-[var(--color-bg-surface)]" : "border-l-transparent hover:bg-[var(--color-bg-surface)]"}
        ${hasError ? "border-l-[var(--color-error)]" : ""}
      `}
      onClick={() => setFocusedBlock(id)}
    >
      {/* Drag handle (visible on hover) */}
      <div className="absolute -left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span
          className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] text-xs cursor-grab select-none"
          title="Drag to reorder"
        >
          ⠿
        </span>
      </div>

      {/* Math input */}
      <div className="flex-1 min-w-0">
        <div ref={containerRef} />
        {hasError && result?.error && (
          <div className="text-[var(--color-error)] text-xs mt-1 pl-1">
            {result.error}
          </div>
        )}
      </div>

      {/* Equals sign + result */}
      {hasResult && !hasError && result?.latex && (
        <div className="flex items-center gap-2 shrink-0 pt-1">
          <span className="text-[var(--color-text-muted)] text-lg">=</span>
          <ResultDisplay latex={result.latex} error={result.error} />
        </div>
      )}

      {/* Delete button (visible on hover) */}
      <button
        className="absolute right-2 top-1 opacity-0 group-hover:opacity-100 transition-opacity text-[var(--color-text-muted)] hover:text-[var(--color-error)] text-sm cursor-pointer"
        title="Delete block (Ctrl+Backspace)"
        onClick={(e) => {
          e.stopPropagation();
          deleteBlock(id);
        }}
      >
        ×
      </button>
    </div>
  );
}
