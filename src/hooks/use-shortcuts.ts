import { useEffect } from "react";
import { useDocumentStore } from "../store/document-store";
import { applyOperation } from "../engine/compute";
import { saveDocument, openDocument } from "../persistence/file-io";

export function useShortcuts() {
  const store = useDocumentStore();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const { focusedBlockId } = useDocumentStore.getState();
      const { blocks, settings } = useDocumentStore.getState().document;

      // Ctrl+S: Save
      if (e.ctrlKey && !e.shiftKey && e.key === "s") {
        e.preventDefault();
        saveDocument(useDocumentStore.getState().document);
        return;
      }

      // Ctrl+O: Open
      if (e.ctrlKey && !e.shiftKey && e.key === "o") {
        e.preventDefault();
        openDocument().then((doc) => {
          if (doc) store.setDocument(doc);
        });
        return;
      }

      // Ctrl+Up/Down: Navigate between blocks
      if (e.ctrlKey && !e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        if (!focusedBlockId) return;
        const idx = blocks.findIndex((b) => b.id === focusedBlockId);
        const newIdx = e.key === "ArrowUp" ? idx - 1 : idx + 1;
        if (newIdx >= 0 && newIdx < blocks.length) {
          store.setFocusedBlock(blocks[newIdx].id);
        }
        return;
      }

      // Ctrl+Shift+Up/Down: Reorder blocks
      if (e.ctrlKey && e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        if (!focusedBlockId) return;
        store.moveBlock(focusedBlockId, e.key === "ArrowUp" ? "up" : "down");
        return;
      }

      // Ctrl+Backspace: Delete focused block
      if (e.ctrlKey && e.key === "Backspace") {
        e.preventDefault();
        if (focusedBlockId) {
          store.deleteBlock(focusedBlockId);
        }
        return;
      }

      // Ctrl+Shift+S: Simplify
      if (e.ctrlKey && e.shiftKey && e.key === "S") {
        e.preventDefault();
        if (!focusedBlockId) return;
        const block = blocks.find((b) => b.id === focusedBlockId);
        if (block?.input) {
          const result = applyOperation(block.input, "simplify");
          if (result.latex && !result.error) {
            store.updateBlockInput(focusedBlockId, result.latex);
          }
        }
        return;
      }

      // Ctrl+Shift+N: Numeric evaluation
      if (e.ctrlKey && e.shiftKey && e.key === "N") {
        e.preventDefault();
        if (!focusedBlockId) return;
        store.setBlockDisplayMode(focusedBlockId, "numeric");
        return;
      }

      // Ctrl+/: Toggle DEG/RAD
      if (e.ctrlKey && e.key === "/") {
        e.preventDefault();
        store.setAngleMode(settings.angleMode === "rad" ? "deg" : "rad");
        return;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [store]);
}
