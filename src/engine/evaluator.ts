import type { MathBlock, DocumentSettings } from "../store/document-store";
import { resetEngine, evaluate } from "./compute";

export interface EvaluationResult {
  id: string;
  result: {
    latex: string;
    error: string | null;
  } | null;
}

/**
 * Re-evaluate all blocks from `startIndex` onward.
 * Resets the Compute Engine and replays all blocks from the beginning
 * to maintain consistent variable scope.
 */
export function evaluateBlocks(
  blocks: MathBlock[],
  settings: DocumentSettings
): EvaluationResult[] {
  // Reset the engine to clear all previous assignments
  resetEngine();

  const results: EvaluationResult[] = [];

  for (const block of blocks) {
    if (!block.input || block.input.trim() === "") {
      results.push({ id: block.id, result: null });
      continue;
    }

    const result = evaluate(
      block.input,
      block.displayMode,
      settings.angleMode,
      settings.precision
    );

    results.push({
      id: block.id,
      result: {
        latex: result.latex,
        error: result.error,
      },
    });
  }

  return results;
}
