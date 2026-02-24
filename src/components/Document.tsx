import { useRef, useState } from "react";
import { useDocumentStore } from "../store/document-store";
import { MathBlock } from "./MathBlock";

export function Document() {
  const blocks = useDocumentStore((s) => s.document.blocks);
  const focusedBlockId = useDocumentStore((s) => s.focusedBlockId);
  const addBlock = useDocumentStore((s) => s.addBlock);
  const reorderBlock = useDocumentStore((s) => s.reorderBlock);

  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const dragRef = useRef<number | null>(null);

  function handleDragStart(index: number) {
    dragRef.current = index;
    setDragIndex(index);
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    setDropIndex(index);
  }

  function handleDrop(index: number) {
    if (dragRef.current !== null && dragRef.current !== index) {
      reorderBlock(dragRef.current, index);
    }
    dragRef.current = null;
    setDragIndex(null);
    setDropIndex(null);
  }

  function handleDragEnd() {
    dragRef.current = null;
    setDragIndex(null);
    setDropIndex(null);
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4">
      <div className="max-w-4xl mx-auto flex flex-col gap-[var(--block-gap)]">
        {blocks.map((block, index) => (
          <div
            key={block.id}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={() => handleDrop(index)}
            onDragEnd={handleDragEnd}
            className={`
              ${dragIndex === index ? "opacity-50" : ""}
              ${dropIndex === index && dragIndex !== index ? "border-t-2 border-t-[var(--color-accent)]" : ""}
            `}
          >
            <MathBlock
              id={block.id}
              input={block.input}
              result={block.result}
              displayMode={block.displayMode}
              isFocused={focusedBlockId === block.id}
            />
          </div>
        ))}

        {/* Add Block button */}
        <button
          className="
            flex items-center gap-2 px-4 py-2 mt-2
            text-[var(--color-text-muted)] hover:text-[var(--color-text)]
            hover:bg-[var(--color-bg-surface)]
            rounded-lg transition-colors text-sm cursor-pointer
          "
          onClick={() => addBlock()}
        >
          <span className="text-lg leading-none">+</span>
          Add Block
        </button>
      </div>
    </div>
  );
}
