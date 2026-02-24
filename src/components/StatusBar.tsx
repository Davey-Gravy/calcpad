import { useDocumentStore } from "../store/document-store";

export function StatusBar() {
  const angleMode = useDocumentStore((s) => s.document.settings.angleMode);
  const precision = useDocumentStore((s) => s.document.settings.precision);
  const blockCount = useDocumentStore((s) => s.document.blocks.length);

  return (
    <div className="flex items-center justify-between px-6 py-1.5 border-t border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] text-xs">
      <div className="flex items-center gap-4">
        <span className="font-medium">{angleMode.toUpperCase()}</span>
        <span>{precision} digits</span>
      </div>
      <div className="flex items-center gap-4">
        <span>{blockCount} block{blockCount !== 1 ? "s" : ""}</span>
        <span>Ready</span>
      </div>
    </div>
  );
}
