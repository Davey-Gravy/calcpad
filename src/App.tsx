import { Toolbar } from "./components/Toolbar";
import { Document } from "./components/Document";
import { StatusBar } from "./components/StatusBar";
import { useShortcuts } from "./hooks/use-shortcuts";
import { useTheme } from "./hooks/use-theme";
import { useAutosave } from "./hooks/use-autosave";

export default function App() {
  useShortcuts();
  useAutosave();
  const { theme, setTheme } = useTheme();

  return (
    <div className="h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      {/* Title bar area */}
      <div className="flex items-center justify-between px-6 py-2 border-b border-[var(--color-border)] select-none" data-tauri-drag-region>
        <div className="w-20" />
        <h1 className="text-sm font-semibold tracking-wide text-[var(--color-text-muted)]">
          Calcpad
        </h1>
        <div className="w-20 flex justify-end">
          <button
            className="text-xs px-2 py-1 rounded text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg-hover)] transition-colors"
            onClick={() => {
              const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
              setTheme(next);
            }}
            title={`Theme: ${theme}`}
          >
            {theme === "light" ? "Light" : theme === "dark" ? "Dark" : "Auto"}
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <Toolbar />

      {/* Document area */}
      <Document />

      {/* Status bar */}
      <StatusBar />
    </div>
  );
}
