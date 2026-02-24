import { useEffect, useRef } from "react";
import { useDocumentStore } from "../store/document-store";

const AUTOSAVE_KEY = "calcpad-autosave";
const AUTOSAVE_INTERVAL = 5000; // 5 seconds

export function useAutosave() {
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Restore from autosave on mount
    try {
      const saved = localStorage.getItem(AUTOSAVE_KEY);
      if (saved) {
        const doc = JSON.parse(saved);
        if (doc?.blocks?.length > 0) {
          useDocumentStore.getState().setDocument(doc);
        }
      }
    } catch {
      // Invalid autosave data, ignore
    }

    // Set up periodic autosave
    timerRef.current = setInterval(() => {
      const json = useDocumentStore.getState().getDocumentJSON();
      localStorage.setItem(AUTOSAVE_KEY, json);
    }, AUTOSAVE_INTERVAL);

    // Save on beforeunload
    const handleBeforeUnload = () => {
      const json = useDocumentStore.getState().getDocumentJSON();
      localStorage.setItem(AUTOSAVE_KEY, json);
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      // Final save on unmount
      handleBeforeUnload();
    };
  }, []);
}
