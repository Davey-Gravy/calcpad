// Web Worker for heavy symbolic operations.
// Currently unused - evaluation runs on the main thread which is fast enough
// for typical math expressions. This worker can be activated for expensive
// operations like large matrix computations or complex symbolic integration
// if/when they cause UI jank.

import { ComputeEngine } from "@cortex-js/compute-engine";

const ce = new ComputeEngine();

self.onmessage = (e: MessageEvent<{ latex: string; operation: string }>) => {
  const { latex, operation } = e.data;

  try {
    const expr = ce.parse(latex);
    let result;

    switch (operation) {
      case "simplify":
        result = expr.simplify();
        break;
      case "evaluate":
        result = expr.evaluate();
        break;
      case "N":
        result = expr.N();
        break;
      default:
        result = expr;
    }

    self.postMessage({ latex: result.latex, error: null });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Worker error";
    self.postMessage({ latex: "", error: message });
  }
};
