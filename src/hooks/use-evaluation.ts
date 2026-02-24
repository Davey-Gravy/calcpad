import { useCallback, useRef } from "react";
import { useDocumentStore } from "../store/document-store";

/**
 * Per-block evaluation hook. Debounces input updates to avoid
 * re-evaluating on every keystroke.
 */
export function useEvaluation(blockId: string) {
  const updateBlockInput = useDocumentStore((s) => s.updateBlockInput);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onInput = useCallback(
    (latex: string) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        updateBlockInput(blockId, latex);
      }, 150);
    },
    [blockId, updateBlockInput]
  );

  return { onInput };
}
