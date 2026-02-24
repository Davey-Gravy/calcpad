import { create } from "zustand";
import { evaluateBlocks } from "../engine/evaluator";

export type AngleMode = "rad" | "deg";
export type DisplayMode = "symbolic" | "numeric";

export interface MathBlock {
  id: string;
  input: string; // LaTeX string from MathLive
  result: {
    latex: string;
    error: string | null;
  } | null;
  displayMode: DisplayMode;
}

export interface DocumentSettings {
  angleMode: AngleMode;
  precision: number;
}

export interface Document {
  id: string;
  title: string;
  blocks: MathBlock[];
  settings: DocumentSettings;
}

interface DocumentStore {
  document: Document;
  focusedBlockId: string | null;

  // Block operations
  addBlock: (afterId?: string) => string;
  deleteBlock: (id: string) => void;
  updateBlockInput: (id: string, latex: string) => void;
  setBlockDisplayMode: (id: string, mode: DisplayMode) => void;
  moveBlock: (id: string, direction: "up" | "down") => void;
  reorderBlock: (fromIndex: number, toIndex: number) => void;

  // Focus
  setFocusedBlock: (id: string | null) => void;

  // Settings
  setAngleMode: (mode: AngleMode) => void;
  setPrecision: (precision: number) => void;

  // Evaluation
  evaluateAll: () => void;

  // Document
  setDocument: (doc: Document) => void;
  getDocumentJSON: () => string;
}

function createBlockId(): string {
  return crypto.randomUUID();
}

function createEmptyBlock(): MathBlock {
  return {
    id: createBlockId(),
    input: "",
    result: null,
    displayMode: "symbolic",
  };
}

const initialBlock = createEmptyBlock();

export const useDocumentStore = create<DocumentStore>((set, get) => ({
  document: {
    id: createBlockId(),
    title: "Untitled",
    blocks: [initialBlock],
    settings: {
      angleMode: "rad",
      precision: 15,
    },
  },
  focusedBlockId: initialBlock.id,

  addBlock: (afterId?: string) => {
    const newBlock = createEmptyBlock();
    set((state) => {
      const blocks = [...state.document.blocks];
      if (afterId) {
        const idx = blocks.findIndex((b) => b.id === afterId);
        if (idx !== -1) {
          blocks.splice(idx + 1, 0, newBlock);
        } else {
          blocks.push(newBlock);
        }
      } else {
        blocks.push(newBlock);
      }
      return {
        document: { ...state.document, blocks },
        focusedBlockId: newBlock.id,
      };
    });
    return newBlock.id;
  },

  deleteBlock: (id: string) => {
    set((state) => {
      const blocks = state.document.blocks;
      if (blocks.length <= 1) return state; // Keep at least one block

      const idx = blocks.findIndex((b) => b.id === id);
      const newBlocks = blocks.filter((b) => b.id !== id);

      // Focus the previous or next block
      const newFocusIdx = Math.min(idx, newBlocks.length - 1);
      const newFocusId = newBlocks[newFocusIdx]?.id ?? null;

      return {
        document: { ...state.document, blocks: newBlocks },
        focusedBlockId: newFocusId,
      };
    });
    // Re-evaluate after deletion
    get().evaluateAll();
  },

  updateBlockInput: (id: string, latex: string) => {
    set((state) => {
      const blocks = state.document.blocks.map((b) =>
        b.id === id ? { ...b, input: latex } : b
      );
      return { document: { ...state.document, blocks } };
    });
    // Re-evaluate all blocks (maintains variable scope)
    get().evaluateAll();
  },

  setBlockDisplayMode: (id: string, mode: DisplayMode) => {
    set((state) => {
      const blocks = state.document.blocks.map((b) =>
        b.id === id ? { ...b, displayMode: mode } : b
      );
      return { document: { ...state.document, blocks } };
    });
    get().evaluateAll();
  },

  moveBlock: (id: string, direction: "up" | "down") => {
    set((state) => {
      const blocks = [...state.document.blocks];
      const idx = blocks.findIndex((b) => b.id === id);
      if (idx === -1) return state;

      const newIdx = direction === "up" ? idx - 1 : idx + 1;
      if (newIdx < 0 || newIdx >= blocks.length) return state;

      [blocks[idx], blocks[newIdx]] = [blocks[newIdx], blocks[idx]];
      return { document: { ...state.document, blocks } };
    });
    get().evaluateAll();
  },

  reorderBlock: (fromIndex: number, toIndex: number) => {
    set((state) => {
      const blocks = [...state.document.blocks];
      const [moved] = blocks.splice(fromIndex, 1);
      blocks.splice(toIndex, 0, moved);
      return { document: { ...state.document, blocks } };
    });
    get().evaluateAll();
  },

  setFocusedBlock: (id: string | null) => {
    set({ focusedBlockId: id });
  },

  setAngleMode: (mode: AngleMode) => {
    set((state) => ({
      document: {
        ...state.document,
        settings: { ...state.document.settings, angleMode: mode },
      },
    }));
    get().evaluateAll();
  },

  setPrecision: (precision: number) => {
    set((state) => ({
      document: {
        ...state.document,
        settings: { ...state.document.settings, precision },
      },
    }));
    get().evaluateAll();
  },

  evaluateAll: () => {
    const state = get();
    const results = evaluateBlocks(
      state.document.blocks,
      state.document.settings
    );

    set((s) => {
      const blockMap = new Map(results.map((r) => [r.id, r.result]));
      const blocks = s.document.blocks.map((b) => ({
        ...b,
        result: blockMap.has(b.id) ? blockMap.get(b.id)! : b.result,
      }));
      return { document: { ...s.document, blocks } };
    });
  },

  setDocument: (doc: Document) => {
    set({ document: doc, focusedBlockId: doc.blocks[0]?.id ?? null });
    get().evaluateAll();
  },

  getDocumentJSON: () => {
    const doc = get().document;
    return JSON.stringify(doc, null, 2);
  },
}));
